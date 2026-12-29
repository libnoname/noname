import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	huojun: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["qiongshou", "fenrui"],
	},
};

export const skill = {
	//霍峻
	qiongshou: {
		audio: 2,
		trigger: {
			player: "enterGame",
			global: "phaseBefore",
		},
		forced: true,
		filter(event, player) {
			if (event.name == "phase" && game.phaseNumber != 0) {
				return false;
			}
			return player.hasEnabledSlot();
		},
		async content(event, trigger, player) {
			const list = [];
			for (let i = 1; i < 6; i++) {
				for (let j = 0; j < player.countEnabledSlot(i); j++) {
					list.push(i);
				}
			}
			player.disableEquip({ slots: list.map(slot => `equip${slot}`) });
			player.draw(4);
		},
		mod: {
			maxHandcard(player, num) {
				return num + 4;
			},
		},
		ai: {
			halfneg: true,
			threaten: 3.2,
		},
	},
	fenrui: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		direct: true,
		onremove: true,
		filter(event, player) {
			var es = player.countCards("e");
			return (
				(player.hasDisabledSlot() && player.countCards("he") > 0) ||
				(!player.storage.fenrui &&
					game.hasPlayer(function (current) {
						return current != player && current.countCards("e") < es;
					}))
			);
		},
		async content(event, trigger, player) {
			if (player.hasDisabledSlot() && player.countCards("he") > 0) {
				const str = "弃置一张牌，恢复一个装备栏并使用一张对应装备牌";
				const next = player.chooseToDiscard("he", get.prompt("fenrui"), str).set("ai", function (card) {
					return 7 - get.value(card);
				});
				next.logSkill = "fenrui";
				const result = await next.forResult();
				if (result.bool) {
					const result2 = await player
						.chooseToEnable()
						.set("ai", function () {
							var player = _status.event.player;
							var list = [2, 5, 1, 3, 4];
							for (var i of list) {
								if (player.hasDisabledSlot(i)) {
									return "equip" + i;
								}
							}
						})
						.forResult();
					const func = function (card) {
						return get.subtype(card, false) == result2.control && player.canUse(card, player) && !get.cardtag(card, "gifts");
					};
					const card = get.discardPile(func) || get.cardPile2(func);
					let nextUse;
					if (card) {
						nextUse = player.chooseUseTarget(card, true, "nopopup");
					}
					if (player.storage.fenrui) {
						event.finish();
						return;
					}
					if (nextUse) {
						await nextUse;
					}
				} else {
					const es = player.countCards("e");
					if (
						player.storage.fenrui ||
						!game.hasPlayer(function (current) {
							return current != player && current.countCards("e") < es;
						})
					) {
						event.finish();
						return;
					}
				}
			}
			const es = player.countCards("e");
			if (
				es > 0 &&
				game.hasPlayer(function (current) {
					return current != player && current.countCards("e") < es;
				})
			) {
				const result3 = await player
					.chooseTarget("是否对一名装备数小于你的角色造成伤害？", "你可以选择一名装备区内牌数小于你的角色，并对其造成X点伤害（X为你与其装备区牌数之差），但此效果每局游戏内仅限一次。", function (card, player, target) {
						return player != target && player.countCards("e") > target.countCards("e");
					})
					.set("ai", function (target) {
						var player = _status.event.player;
						var num = player.countCards("e") - target.countCards("e");
						if (get.attitude(player, target) >= 0) {
							return 0;
						}
						if (num >= Math.min(2, player.hp, target.hp)) {
							return get.damageEffect(target, player, player);
						}
						return 0;
					})
					.forResult();
				if (result3.bool) {
					const target = result3.targets[0];
					player.logSkill("fenrui_animate", target);
					player.storage.fenrui = true;
					player.unmarkSkill("fenrui");
					await game.delayx();
					await target.damage(player.countCards("e") - target.countCards("e"));
				}
			} else {
				event.finish();
				return;
			}
		},
		group: "fenrui_animate",
		mark: true,
		intro: { content: "王炸尚未使用" },
		subSkill: {
			animate: {
				skillAnimation: true,
				animationColor: "fire",
			},
		},
	},
};

export const translate = {
	huojun: "OL霍峻",
	huojun_prefix: "OL",
	qiongshou: "穷守",
	qiongshou_info: "锁定技。①游戏开始时，你废除所有装备栏并摸四张牌。②你的手牌上限+4。",
	fenrui: "奋锐",
	fenrui_info: "结束阶段，你可以弃置一张牌并恢复一个装备栏。系统检索一张对应的装备牌，你使用之。然后你可以选择一名装备区内牌数小于你的其他角色，对其造成X点伤害（X为你与其装备区内的牌数之差，且每局限一次）。",
	"#qiongshou1": "戍守孤城，其势不侵。",
	"#qiongshou2": "吾头可得，而城不可得。",
	"#fenrui1": "待其疲敝，则可一击破之。",
	"#fenrui2": "覆军斩将，便在旦夕之间。",
	"#huojun:die": "主公，峻有负所托！",
};

export const characterTitle = {
	huojun: "坚磐石锐",
};

export const rank = "b";

export const rarity = "rare";
