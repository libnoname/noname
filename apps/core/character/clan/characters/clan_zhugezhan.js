import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	clan_zhugezhan: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["clanchengwang", "clanfenshi"],
		names: "诸葛|瞻",
		clans: ["琅琊诸葛氏"],
	},
};

export const skill = {
	//族诸葛瞻
	clanchengwang: {
		audio: 2,
		enable: "chooseToUse",
		filter(event, player) {
			if (event.type === "wuxie") return false;
			if (!player.storage.clanchengwang) return !player.isMaxHandcard();
			if (player.isMinHandcard()) return false;
			const num = player.countCards("h") - Math.min(...game.filterPlayer().map(i => i.countCards("h")));
			return (_status.connectMode ? player.countDiscardableCards(player, "h") : player.countCards("h")) >= num;
		},
		filterCard(card, player) {
			if (!player.storage.clanchengwang) return false;
			return lib.filter.cardDiscardable(card, player, "clanchengwang");
		},
		selectCard() {
			const player = get.player();
			if (!player.storage.clanchengwang) return -1;
			return player.countCards("h") - Math.min(...game.filterPlayer().map(i => i.countCards("h")));
		},
		check(card) {
			return 7 - get.value(card);
		},
		lose: false,
		discard: false,
		delay: false,
		usable: 1,
		async content(event, trigger, player) {
			const evt = event.getParent(2);
			const storage = !!player.storage[event.name];
			player.changeZhuanhuanji(event.name);
			if (!storage) {
				await game.delayx();
				await player.drawTo(Math.max(...game.filterPlayer().map(i => i.countCards("h"))));
				player.addTempSkill(`${event.name}_buff1`);
				player.markAuto(`${event.name}_buff1`, [evt]);
			} else {
				await player.discard(event.cards);
				player.addTempSkill(`${event.name}_buff2`);
				player.markAuto(`${event.name}_buff2`, [evt]);
			}
			evt.goto(0);
		},
		hiddenCard(player, name) {
			if (name === "wuxie") return false;
			return !player.getStat().skill?.clanchengwang;
		},
		subSkill: {
			buff1: {
				charlotte: true,
				onremove: true,
				trigger: { player: "chooseToUseAfter" },
				filter(event, player) {
					return player.getStorage("clanchengwang_buff1").includes(event);
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					if (trigger.result?.bool) {
						if (game.hasPlayer(target => target.countDiscardableCards(target, "he"))) {
							const result = await player
								.chooseTarget(`${get.translation(event.name)}：是否令一名角色弃置两张牌？`, (card, player, target) => {
									return target.countDiscardableCards(target, "he") > 0;
								})
								.set("ai", target => {
									const player = get.player();
									const num = Math.sqrt(Math.min(2, target.countDiscardableCards(target, "he")));
									return get.effect(target, { name: "guohe_copy2" }, target, player) * num;
								})
								.forResult();
							if (result?.bool && result.targets?.length) {
								const target = result.targets[0];
								player.line(target);
								await target.chooseToDiscard("he", 2, true);
							}
						}
					} else {
						await player.loseHp();
						const target = _status.currentPhase;
						if (_status.currentPhase?.isIn()) {
							player.line(target);
							await target.loseHp();
						}
					}
				},
			},
			buff2: {
				charlotte: true,
				onremove: true,
				trigger: { player: "chooseToUseAfter" },
				filter(event, player) {
					return player.getStorage("clanchengwang_buff2").includes(event);
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					if (trigger.result?.bool) {
						const result = await player
							.chooseTarget(`${get.translation(event.name)}：是否令一名角色摸两张牌？`)
							.set("ai", target => {
								const player = get.player();
								return get.effect(target, { name: "draw" }, player, player);
							})
							.forResult();
						if (result?.bool && result.targets?.length) {
							const target = result.targets[0];
							player.line(target);
							await target.draw(2);
						}
					} else {
						await player.loseHp();
						const target = _status.currentPhase;
						if (_status.currentPhase?.isIn()) {
							player.line(target);
							await target.loseHp();
						}
					}
				},
			},
		},
	},
};

export const translate = {
	clan_zhugezhan_prefix: "族",
	clan_zhugezhan: "族诸葛瞻",
	clanchengwang: "承望",
	clanchengwang_info: "转换技。每回合限一次，当你需要使用【无懈可击】以外的牌时，你可将手牌：阳，摸至全场最多，然后若你使用了牌，你可令一名角色弃置两张牌；阴，弃至全场最少，然后若你使用了牌，你可令一名角色摸两张牌。若你未使用牌，你与当前回合角色各失去1点体力。",
};

export const dynamicTranslate = {
	clanchengwang(player, skill) {
		const bool = player.storage[skill];
		let yang = "摸至全场最多，然后若你使用了牌，你可令一名角色弃置两张牌",
			yin = "弃至全场最少，然后若你使用了牌，你可令一名角色摸两张牌";
		if (bool) {
			yin = `<span class='bluetext'>${yin}</span>`;
		} else {
			yang = `<span class='firetext'>${yang}</span>`;
		}
		let start = "转换技。每回合限一次，当你需要使用【无懈可击】以外的牌时，你可将手牌：",
			end = "。若你未使用牌，你与当前回合角色各失去1点体力。";
		return `${start}阳，${yang}；阴，${yin}${end}`;
	},
};

export const rank = "bm";

export const rarity = "epic";
