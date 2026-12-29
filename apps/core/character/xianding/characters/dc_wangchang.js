import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_wangchang: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["dckaiji", "dcpingxi"],
		clans: ["太原王氏"],
	},
};

export const skill = {
	//王昶
	dckaiji: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			if (player.maxHp <= 0) {
				return false;
			}
			if (!player.storage.dckaiji) {
				return true;
			}
			return player.hasCard(card => lib.filter.cardDiscardable(card, player, "phaseUse"), "he");
		},
		filterCard(card, player) {
			if (!player.storage.dckaiji) {
				return false;
			}
			return true;
		},
		position: "he",
		selectCard() {
			const player = _status.event.player;
			return player.storage.dckaiji ? [1, player.maxHp] : -1;
		},
		check(card) {
			const player = _status.event.player;
			if (!player.hasSkill("dcpingxi")) {
				if (ui.selected.cards.length) {
					return 0;
				}
				if (player.needsToDiscard()) {
					return 12 - get.value(card);
				}
				return 2 * player.hp + 1.5 - get.value(card);
			}
			const num = lib.skill.dcpingxi.getNum() + ui.selected.cards.length;
			if (
				num <
				game.countPlayer(current => {
					if (current === player || current.countCards("he") === 0) {
						return false;
					}
					return get.effect(current, { name: "guohe_copy2" }, player, player) + get.effect(current, { name: "sha" }, player, player) > 0;
				})
			) {
				if (
					get.position(card) === "h" &&
					player.needsToDiscard(0, (i, player) => {
						return !ui.selected.cards.includes(i) && !player.canIgnoreHandcard(i);
					})
				) {
					return 7 + 1 / Math.max(1, get.value(card));
				}
				return 7 - get.value(card);
			}
			return 0;
		},
		allowChooseAll: true,
		async content(event, trigger, player) {
			player.changeZhuanhuanji("dckaiji");
			const cards = event.cards;
			if (!cards.length) {
				player.draw(Math.min(player.maxHp, 5));
			}
		},
		zhuanhuanji: true,
		mark: true,
		marktext: "☯",
		intro: {
			content: storage => `转换技。出牌阶段限一次，你可以${storage ? "弃置至多X张牌" : "摸X张牌"}（X为你的体力上限且至多为5）。`,
		},
		ai: {
			threaten: 1.6,
			order(item, player) {
				if (player.storage.dckaiji) {
					return 0.1;
				}
				return 8;
			},
			result: { player: 1 },
		},
	},
	dcpingxi: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		getNum() {
			let num = 0;
			game.getGlobalHistory("cardMove", evt => {
				if (evt.name === "lose" && evt.type === "discard") {
					num += evt.cards2.length;
				}
			});
			return num;
		},
		filter(event, player) {
			return lib.skill.dcpingxi.getNum() > 0 && game.hasPlayer(current => current !== player);
		},
		async cost(event, trigger, player) {
			const num = get.info(event.skill).getNum();
			event.result = await player
				.chooseTarget([1, num], lib.filter.notMe, get.prompt(event.skill), `选择至多${get.cnNumber(num)}名其他角色。弃置这些角色的各一张牌，然后视为对这些角色各使用一张【杀】`)
				.set("ai", target => {
					const player = get.player();
					return get.effect(target, { name: "guohe_copy2" }, player, player) + get.effect(target, { name: "sha" }, player, player);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			for (const target of event.targets.sortBySeat()) {
				if (!target.isIn() || !target.countDiscardableCards(player, "he")) {
					continue;
				}
				await player.discardPlayerCard(target, "he", true);
			}
			const sha = get.autoViewAs({ name: "sha", isCard: true });
			for (const target of event.targets.sortBySeat()) {
				if (!target.isIn() || !player.canUse(sha, target, false)) {
					continue;
				}
				await player.useCard(sha, target, false);
			}
		},
	},
};

export const translate = {
	dc_wangchang: "王昶",
	dckaiji: "开济",
	dckaiji_info: "转换技，出牌阶段限一次，你可以：阳：摸X张牌；阴：弃置至多X张牌（X为你的体力上限且至多为5）。",
	dcpingxi: "平袭",
	dcpingxi_info: "结束阶段，若X大于0，则你可以选择至多X名其他角色（X为本回合内因弃置而进入弃牌堆的牌数）。你依次弃置这些角色的各一张牌，然后视为对这些角色各使用一张【杀】。",
	"#dckaiji1": "谋虑渊深，料远若近。",
	"#dckaiji2": "视昧而察，筹不虚运。",
	"#dcpingxi1": "地有常险，守无常势。",
	"#dcpingxi2": "国有常众，战无常胜。",
	"#dc_wangchang:die": "志存开济，人亡政息……",
};

export const dynamicTranslate = {
	dckaiji(player, skill) {
		const bool = player.storage[skill];
		let yang = "摸X张牌",
			yin = "弃置至多X张牌";
		if (bool) {
			yin = `<span class="bluetext">${yin}</span>`;
		} else {
			yang = `<span class="firetext">${yang}</span>`;
		}
		const start = `转换技，出牌阶段限一次，你可以：`,
			end = `（X为你的体力上限且至多为5）。`;
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
};

export const characterTitle = {
	dc_wangchang: "攥策及江",
};

export const rank = "bp";

export const rarity = "rare";
