import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_wangjun: {
		sex: "male",
		group: "jin",
		hp: 4,
		skills: ["jsrgchengliu", "jsrgjianlou"],
	},
};

export const skill = {
	//王濬
	jsrgchengliu: {
		audio: 2,
		trigger: {
			player: "phaseZhunbeiBegin",
		},
		filter(event, player) {
			return game.hasPlayer(current => current.countCards("e") < player.countCards("e"));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (card, player, target) => {
					return target.countCards("e") < player.countCards("e");
				})
				.set("ai", target => {
					return get.damageEffect(target, get.player(), get.player());
				})
				.forResult();
		},
		async content(event, trigger, player) {
			let target = event.targets[0],
				targets = [];
			while (target.isIn()) {
				const num = player.getHistory("useSkill", evt => evt.skill == event.name).length;
				await target.damage(num);
				targets.add(target);
				if (!player.countDiscardableCards(player, "e")) {
					return;
				}
				const result = await player
					.chooseToDiscard(`是否弃置装备区里的一张牌？`, "e")
					.set("ai", card => {
						if (get.event().goon) {
							return 10 - get.value(card);
						}
						return 0;
					})
					.set(
						"goon",
						(function () {
							return game.hasPlayer(current => {
								if (targets.includes(current)) {
									return false;
								}
								return current.countCards("e") + 1 < player.countCards("e") && get.damageEffect(current, player, player) > 0;
							});
						})()
					)
					.forResult();
				if (result.bool) {
					if (!game.hasPlayer(current => current.countCards("e") < player.countCards("e"))) {
						break;
					}
					const result2 = await player
						.chooseTarget(`###是否继续发动〖乘流〗？###对装备区牌数小于你的一名角色造成${num + 1}点伤害`, (card, player, target) => {
							if (get.event().targets.includes(target)) {
								return false;
							}
							return target.countCards("e") < player.countCards("e");
						})
						.set("targets", targets)
						.set("ai", target => {
							return get.damageEffect(target, get.player(), get.player());
						})
						.forResult();
					if (result2.bool) {
						await player.logSkill(event.name, result2.targets);
						target = result2.targets[0];
					} else {
						break;
					}
				} else {
					break;
				}
			}
		},
	},
	jsrgjianlou: {
		audio: 2,
		trigger: {
			global: ["loseAfter", "loseAsyncAfter", "cardsDiscardAfter", "equipAfter"],
		},
		filter(event, player) {
			if (!player.countCards("he")) {
				return false;
			}
			if (!event.getd || !event.getl) {
				return false;
			}
			let cards = event.getd();
			return cards.some(card => {
				if (get.position(card) != "d") {
					return false;
				}
				if (get.type(card) != "equip") {
					return false;
				}
				if (!player.canEquip(card, true)) {
					return false;
				}
				return game.hasPlayer(current => {
					let evt = event.getl(current);
					if (!(evt?.es?.includes(card) || evt?.js?.includes(card))) {
						return false;
					}
					if (card.willBeDestroyed("discardPile", current, event)) {
						return false;
					}
					return true;
				});
			});
		},
		usable: 1,
		async cost(event, trigger, player) {
			const cards = trigger.getd().filter(card => {
				if (get.type(card) != "equip") {
					return false;
				}
				if (!player.canEquip(card, true)) {
					return false;
				}
				return game.hasPlayer(current => {
					let evt = trigger.getl(current);
					if (evt?.es?.includes(card)) {
						return true;
					}
					if (evt?.js?.includes(card)) {
						return true;
					}
					return false;
				});
			});
			const result = await player
				.chooseButton([get.prompt2(event.skill), cards])
				.set("ai", button => {
					const player = get.player();
					return get.equipValue(button.link, player);
				})
				.forResult();
			event.result = {
				bool: result.bool,
				cards: result?.links,
			};
		},
		async content(event, trigger, player) {
			const card = event.cards[0];
			const result = await player
				.chooseToDiscard(`舰楼：弃置一张牌并获得${get.translation(card)}`, "he", true)
				.set("ai", card => {
					const cardx = get.event().cardx;
					if (get.position(card) == "e" && get.subtype(card) == get.subtype(cardx)) {
						return 15 - get.value(card);
					}
					return get.equipValue(card) - get.value(card);
				})
				.set("cardx", card)
				.forResult();
			await player.gain(card, "gain2");
			if (!player.countCards("e", cardx => get.subtype(cardx) == get.subtype(card)) && player.canEquip(card)) {
				await game.delayx();
				player.$give(card, player, false);
				await player.equip(card);
			}
		},
	},
};

export const translate = {
	jsrg_wangjun: "兴王濬",
	jsrg_wangjun_prefix: "兴",
	jsrgchengliu: "乘流",
	jsrgchengliu_info: "准备阶段，你可对一名装备区内牌数小于你的角色造成X点伤害（X为你本回合发动此技能的次数），然后你可以弃置装备区里的一张牌并对一名本回合未以此法选择过的角色重复此流程。",
	jsrgjianlou: "舰楼",
	jsrgjianlou_info: "每回合限一次，当场上一张装备牌进入弃牌堆时，你可以弃置一张牌并获得之，然后若此牌对应的装备栏中没有牌，你使用之。",
	"#jsrgchengliu1": "顺流鼓棹，径造三山。",
	"#jsrgchengliu2": "今威名已著，当直取敌都。",
	"#jsrgjianlou1": "作船七载，以备伐吴。",
	"#jsrgjianlou2": "奉诏修舟舰，待机伐孙吴。",
	"#jsrg_wangjun:die": "吾功大无匹，但为浑父子所抑而已。",
};

export const characterTitle = {
	jsrg_wangjun: "顺流长驱",
};

export const rank = "bp";

export const rarity = "epic";
