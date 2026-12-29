import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	clan_zhugeguo: {
		sex: "female",
		group: "shu",
		hp: 3,
		skills: ["clanfuyao", "clanfenshi"],
		names: "诸葛|果",
		clans: ["琅琊诸葛氏"],
	},
};

export const skill = {
	//族诸葛果
	clanfuyao: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			if (player.storage.clanfuyao) return true;
			if (player.countCards("h") % 2 !== 0) return false;
			const hidden = player.countCards("h", card => !card.hasGaintag("clanfuyao_shown"));
			const shown = player.countCards("h", card => card.hasGaintag("clanfuyao_shown"));
			return hidden !== shown;
		},
		filterCard(card, player) {
			if (player.storage.clanfuyao) return lib.filter.cardDiscardable(card, player, "clanfuyan");
			return !card.hasGaintag("clanfuyao_shown");
		},
		selectCard() {
			const player = get.player();
			const hidden = player.countCards("h", card => !card.hasGaintag("clanfuyao_shown"));
			const shown = player.countCards("h", card => card.hasGaintag("clanfuyao_shown"));
			return player.storage.clanfuyao ? [Math.abs(shown - hidden), Infinity] : (hidden - shown) / 2;
		},
		filterOk() {
			const player = get.player();
			const hidden = player.countCards("h", card => !ui.selected.cards.includes(card) && !card.hasGaintag("clanfuyao_shown"));
			const shown = player.countCards("h", card => {
				if (!player.storage.clanfuyao) return ui.selected.cards.includes(card) || card.hasGaintag("clanfuyao_shown");
				return !ui.selected.cards.includes(card) && card.hasGaintag("clanfuyao_shown");
			});
			return hidden === shown;
		},
		check(card) {
			const player = get.player();
			if (!player.storage.clanfuyao) return player.getUseValue(card, true, true);
			const hidden = player.countCards("h", card => !card.hasGaintag("clanfuyao_shown"));
			const shown = player.countCards("h", card => card.hasGaintag("clanfuyao_shown"));
			if (hidden > shown === card.hasGaintag("clanfuyao_shown") || ui.selected.cards.length >= Math.abs(shown - hidden)) return 0;
			return 7 - get.value(card);
		},
		lose: false,
		discard: false,
		delay: false,
		async content(event, trigger, player) {
			const storage = !!player.storage[event.name];
			player.changeZhuanhuanji(event.name);
			if (!storage) await player.showCards(event.cards, `${get.translation(player)}发动了【${get.translation(event.name)}】`);
			else await player.discard(event.cards);
			const list = get
				.inpileVCardList(infox => {
					if (infox[0] !== "trick") return false;
					const name = infox[2];
					if (player.getStorage("clanfuyao_use").includes(name)) return false; //不用used，这个不能被刷新
					const info = lib.card[name];
					if (!info || info.notarget || (info.selectTarget && info.selectTarget !== 1)) return false;
					return true;
				})
				.filter(info => player.hasUseTarget(new lib.element.VCard({ name: info[2] })));
			if (list.length > 0) {
				const result =
					list.length > 1
						? await player
								.chooseButton([`${get.translation(event.name)}：请选择你要视为使用的普通锦囊牌`, [list, "vcard"]], true)
								.set("ai", button => {
									const player = get.player();
									return player.getUseValue(new lib.element.VCard({ name: button.link[2] }));
								})
								.forResult()
						: { bool: true, links: list };
				if (result?.bool && result.links?.length) {
					const card = new lib.element.VCard({ name: result.links[0][2] });
					player.addTempSkill("clanfuyao_use", "phaseUseAfter");
					player.markAuto("clanfuyao_use", [result.links[0][2]]);
					await player.chooseUseTarget(card, true, false);
				}
			}
		},
		ai: {
			order(item, player) {
				player = player || get.player();
				const list = get
					.inpileVCardList(infox => {
						if (infox[0] !== "trick") return false;
						const name = infox[2];
						if (player.getStorage("clanfuyao_use").includes(name)) return false;
						const info = lib.card[name];
						if (!info || info.notarget || (info.selectTarget && info.selectTarget !== 1)) return false;
						return true;
					})
					.filter(info => player.hasValueTarget(new lib.element.VCard({ name: info[2] })));
				if (!list.length) return 0;
				return Math.max(...list.map(info => get.order({ name: info[2] }, player))) + 0.1;
			},
			result: { player: 1 },
		},
		zhuanhuanji: true,
		mark: true,
		marktext: "☯",
		intro: {
			content(storage) {
				const str = storage ? "展示未展示过的手牌至两者数量相同" : "弃置展示过或未展示过的手牌至两者数量相同";
				return `出牌阶段，你可以${str}，然后你视为使用一张本阶段未以此法使用过的单目标普通锦囊牌`;
			},
		},
		init(player, skill) {
			player.addSkill(`${skill}_shown`);
		},
		onremove(player, skill) {
			player.removeSkill(`${skill}_shown`);
		},
		subSkill: {
			use: {
				charlotte: true,
				onremove: true,
			},
			shown: {
				charlotte: true,
				trigger: { player: "showCardsEnd" },
				filter(event, player) {
					return get.itemtype(event.cards) == "cards";
				},
				silent: true,
				async content(event, trigger, player) {
					game.broadcastAll(cards => {
						cards.forEach(card => card.addGaintag("clanfuyao_shown"));
					}, trigger.cards);
				},
			},
		},
	},
	clanfenshi: {
		audio: 2,
		audioname: ["clan_zhugeguo", "clan_zhugezhan"],
		trigger: { player: "useCard" },
		clanSkill: true,
		filter(event, player) {
			if (get.type(event.card) !== "trick") return false;
			const num = game.countGroup();
			return game.hasPlayer(current => (current === player || current.hasClan("琅琊诸葛氏")) && current.countCards("h") === num);
		},
		prompt2(event) {
			return `令${get.translation(event.card)}额外结算一次`;
		},
		check(event, player) {
			if (get.tag(event.card, "norepeat")) return false;
			return event.targets.reduce((sum, target) => sum + get.effect(target, event.card, player, player), 0) > 0;
		},
		usable: 1,
		async content(event, trigger, player) {
			trigger.effectCount++;
			game.log(trigger.card, "额外结算一次");
		},
	},
};

export const translate = {
	clan_zhugeguo_prefix: "族",
	clan_zhugeguo: "族诸葛果",
	clanfuyao: "扶摇",
	clanfuyao_shown: "已展示",
	clanfuyao_info: "转换技，出牌阶段，你可以将手牌中展示过和未展示过的牌：阳，展示未展示过的手牌至两者数量相同；阴，弃置任意手牌至两者数量相同。然后你视为使用一张本阶段未以此法使用过的单目标普通锦囊牌。",
	clanfenshi: "纷势",
	clanfenshi_info: "宗族技，每回合限一次，若你或一名琅琊诸葛氏的手牌数等于场上势力数，则你使用的普通锦囊牌可额外结算一次。",
};

export const dynamicTranslate = {
	clanfuyao(player, skill) {
		const bool = player.storage[skill];
		let yang = "展示未展示过的手牌至两者数量相同",
			yin = "弃置任意手牌至两者数量相同";
		if (bool) {
			yin = `<span class='bluetext'>${yin}</span>`;
		} else {
			yang = `<span class='firetext'>${yang}</span>`;
		}
		let start = "转换技，出牌阶段，你可以将手牌中展示过和未展示过的牌：",
			end = "。然后你视为使用一张本阶段未以此法使用过的单目标普通锦囊牌。";
		return `${start}阳，${yang}；阴，${yin}${end}`;
	},
};

export const rank = "bm";

export const rarity = "epic";
