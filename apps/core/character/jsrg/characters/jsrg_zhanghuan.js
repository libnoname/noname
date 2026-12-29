import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_zhanghuan: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["jsrgzhushou", "jsrgyangge"],
	},
};

export const skill = {
	//张奂
	jsrgzhushou: {
		trigger: { global: "phaseEnd" },
		filter(event, player) {
			if (!player.getHistory("lose").length) {
				return false;
			}
			const card = lib.skill.jsrgzhushou.getMaxCard();
			if (!card) {
				return false;
			}
			return game.hasPlayer(current => {
				return current.hasHistory("lose", evt => {
					return evt.cards2 && evt.cards2.includes(card);
				});
			});
		},
		async cost(event, trigger, player) {
			const card = lib.skill.jsrgzhushou.getMaxCard();
			const targets = game.filterPlayer(current => {
				return current.hasHistory("lose", evt => {
					return evt.cards2 && evt.cards2.includes(card);
				});
			});
			const result = await player
				.chooseTarget(get.prompt(event.skill), `选择一名本回合内失去过${get.translation(card)}的角色，对其造成1点伤害。`, (card, player, target) => {
					return get.event().targets.includes(target);
				})
				.set("targets", targets)
				.set("ai", target => {
					const player = get.player();
					return get.damageEffect(target, player, player);
				})
				.forResult();
			if (result.bool) {
				event.result = {
					bool: true,
					targets: result.targets,
					cards: [card],
				};
			}
		},
		async content(event, trigger, player) {
			await player.showCards(event.cards, `${get.translation(player)}发动了【诛首】`);
			await event.targets[0].damage("nocard");
		},
		getMaxCard() {
			let cardsLost = [];
			game.getGlobalHistory("cardMove", evt => {
				if (evt.name === "cardsDiscard" || (evt.name === "lose" && evt.position === ui.discardPile)) {
					cardsLost.addArray(evt.cards);
				}
			});
			cardsLost = cardsLost.filterInD("d");
			let max = 0;
			return cardsLost.reduce(
				(maxCard, card) => {
					const num = get.number(card, false);
					if (num > max) {
						max = num;
						return card;
					} else if (num === max) {
						return void 0;
					}
					return maxCard;
				},
				void 0
			);
		},
	},
	jsrgyangge: {
		global: "jsrgyangge_mizhao",
		derivation: "mizhao",
		subSkill: {
			used: {
				mark: true,
				marktext: "戈",
				intro: {
					content: "本轮已被发动过〖密诏〗",
				},
				charlotte: true,
				onremove: ["jsrgyangge"],
			},
			mizhao: {
				//直接继承mizhao
				inherit: "mizhao",
				usable: void 0,
				filter(event, player) {
					return player.countCards("h") > 0 && player.isMinHp() && game.hasPlayer(current => lib.skill.jsrgyangge_mizhao.filterTarget(void 0, player, current));
				},
				filterTarget(card, player, target) {
					if (player === target) {
						return false;
					}
					return target.hasSkill("jsrgyangge") && !target.hasMark("jsrgyangge");
				},
				async contentBefore(event, trigger, player) {
					event.targets[0].addTempSkill("jsrgyangge_used", "roundStart");
					event.targets[0].addMark("jsrgyangge");
				},
				prompt() {
					const player = get.player();
					const targets = game.filterPlayer(current => lib.skill.jsrgyangge_mizhao.filterTarget(void 0, player, current));
					return `对${get.translation(targets)}${targets.length > 1 ? "中的一人" : ""}发动【密诏】`;
				},
			},
		},
	},
};

export const translate = {
	jsrg_zhanghuan: "衰张奂",
	jsrg_zhanghuan_prefix: "衰",
	jsrgzhushou: "诛首",
	jsrgzhushou_info: "一名角色的回合结束时，若你于本回合内失去过牌，则你可以选择弃牌堆中本回合置入的点数唯一最大的牌，并对本回合失去过此牌的一名角色造成1点伤害。",
	jsrgyangge: "扬戈",
	jsrgyangge_mizhao: "密诏",
	jsrgyangge_info: `每轮限一次。体力值最低的其他角色可以于其出牌阶段内对你发动${get.poptip("mizhao")}。`,
};

export const characterTitle = {
	jsrg_zhanghuan: "正身洁己",
};

export const rank = "b";

export const rarity = "junk";
