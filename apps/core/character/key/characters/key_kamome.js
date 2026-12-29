import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_kamome: {
		sex: "female",
		group: "key",
		hp: 3,
		skills: ["kamome_yangfan", "kamome_huanmeng", "kamome_jieban"],
		names: "久岛|鸥",
	},
};

export const skill = {
	//久岛鸥
	kamome_suitcase: {
		trigger: {
			player: ["phaseJudgeBefore", "phaseDiscardBefore", "turnOverBefore"],
		},
		forced: true,
		popup: false,
		equipSkill: true,
		async content(event, trigger, player) {
			trigger.cancel();
		},
	},
	kamome_yangfan: {
		trigger: {
			player: ["loseAfter", "enterGame"],
			global: ["equipAfter", "addJudgeAfter", "phaseBefore", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		forced: true,
		filter(event, player) {
			if (typeof event.getl != "function") {
				return event.name != "phase" || game.phaseNumber == 0;
			}
			let evt = event.getl(player);
			return evt && evt.player == player && evt.es && evt.es.length;
		},
		async content(event, trigger, player) {
			if (trigger.getl) {
				await player.draw(2 * trigger.getl(player).es.length);
			} else {
				await player.equip(game.createCard2("kamome_suitcase", "spade", 1));
			}
		},
		ai: {
			noe: true,
			reverseEquip: true,
			effect: {
				target(card, player, target, current) {
					if (get.type(card) == "equip" && !get.cardtag(card, "gifts")) {
						return [1, 3];
					}
				},
			},
		},
	},
	kamome_huanmeng: {
		trigger: { player: "phaseZhunbeiBegin" },
		frequent: true,
		async content(event, trigger, player) {
			await player.chooseToGuanxing(1 + player.countCards("e")).set("prompt", "幻梦：点击或拖动将牌移动到牌堆顶或牌堆底");
		},
		ai: { threaten: 1.2 },
	},
	kamome_jieban: {
		trigger: {
			player: "damageEnd",
			source: "damageSource",
		},
		zhuanhuanji: true,
		marktext: "☯",
		mark: true,
		intro: {
			content(storage, player) {
				return "转换技。每回合限一次，当你受到或造成伤害后，" + (!storage ? "你可将两张牌交给一名其他角色，然后其交给你一张牌。" : "你可将一张牌交给一名其他角色，然后其交给你两张牌。");
			},
		},
		filter(event, player) {
			let num = player.storage.kamome_jieban ? 1 : 2;
			return player.countCards("he") >= num && !player.hasSkill("kamome_jieban_phase");
		},
		async cost(event, trigger, player) {
			event.num = player.storage.kamome_jieban ? 1 : 2;
			event.result = await player
				.chooseCardTarget({
					position: "he",
					filterCard: true,
					filterTarget: lib.filter.notMe,
					selectCard: event.num,
					prompt: get.prompt(event.skill),
					prompt2: event.num == 2 ? "将两张牌交给一名其他角色，然后其交给你一张牌。" : "将一张牌交给一名其他角色，然后其交给你两张牌。",
					ai1(card) {
						if (card.name == "du") {
							return 20;
						}
						let val = get.value(card);
						player = _status.event.player;
						if (get.position(card) == "e") {
							if (val <= 0) {
								return 10;
							}
							return 10 / val;
						}
						return 6 - val;
					},
					ai2(target) {
						player = _status.event.player;
						let att = get.attitude(player, target);
						if (ui.selected.cards[0].name == "du") {
							return -2 * att;
						}
						if (att > 0) {
							return 1.5 * att;
						}
						let num = get.select(_status.event.selectCard)[1];
						if (att < 0 && num == 1) {
							return -0.7 * att;
						}
						return att;
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const { targets, cards } = event;
			const target = targets[0];
			player.addTempSkill("kamome_jieban_phase");
			await player.give(cards, target);
			player.changeZhuanhuanji("kamome_jieban");

			const num = player.storage.kamome_jieban ? 1 : 2;
			const needNum = 3 - num;
			const hs = target.getCards("he");
			if (!hs.length) {
				return;
			}

			let result;
			if (hs.length <= needNum) {
				result = { bool: true, cards: hs };
			} else {
				result = await target
					.chooseCard("he", true, "交给" + get.translation(player) + get.cnNumber(needNum) + "张牌", needNum)
					.set("ai", card => {
						const player = _status.event.player;
						const target = _status.event.getParent().player;
						if (get.attitude(player, target) > 0) {
							if (!target.hasShan("all") && card.name == "shan") {
								return 10;
							}
							if (get.type(card) == "equip" && !get.cardtag(card, "gifts") && target.hasUseTarget(card)) {
								return 10 - get.value(card);
							}
							return 6 - get.value(card);
						}
						return -get.value(card);
					})
					.forResult();
			}

			if (result.bool) {
				await target.give(result.cards, player);
			}
		},
	},
	kamome_jieban_phase: { charlotte: true },
};

export const translate = {
	key_kamome: "久岛鸥",
	kamome_yangfan: "扬帆",
	kamome_yangfan_info: "锁定技，游戏开始时，你将一张【旅行箱】置入你的装备区。当你失去装备区内的一张牌后，你摸两张牌。",
	kamome_huanmeng: "幻梦",
	kamome_huanmeng_info: "准备阶段开始时，你可以观看牌堆顶的X+1张牌并可以按任意顺序置于牌堆顶或牌堆底（X为你装备区内的牌数）。",
	kamome_jieban: "结伴",
	kamome_jieban_info: "转换技，每回合限一次，当你受到或造成伤害后，阴：你可将两张牌交给一名其他角色，然后其交给你一张牌。阳：你可将一张牌交给一名其他角色，然后其交给你两张牌。",
	kamome_suitcase: "旅行箱",
	kamome_suitcase_info: "锁定技，你跳过你的判定阶段和弃牌阶段；当你即将翻面时，取消之。",
};

export const rank = "ap";

export const rarity = "legend";
