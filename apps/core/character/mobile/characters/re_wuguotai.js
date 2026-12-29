import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_wuguotai: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["reganlu", "buyi"],
		names: "丁|null",
	},
};

export const skill = {
	reganlu: {
		enable: "phaseUse",
		usable: 1,
		audio: 2,
		selectTarget: 2,
		delay: 0,
		filterTarget(card, player, target) {
			if (target.isMin()) {
				return false;
			}
			if (ui.selected.targets.length == 0) {
				return true;
			}
			if (ui.selected.targets[0].countCards("e") == 0 && target.countCards("e") == 0) {
				return false;
			}
			return target == player || ui.selected.targets[0] == player || Math.abs(ui.selected.targets[0].countCards("e") - target.countCards("e")) <= player.maxHp - player.hp;
		},
		multitarget: true,
		multiline: true,
		async content(event, trigger, player) {
			const { targets } = event;
			targets[0].swapEquip(targets[1]);
		},
		ai: {
			order: 10,
			threaten(player, target) {
				return 0.8 * Math.max(1 + target.maxHp - target.hp);
			},
			result: {
				target(player, target) {
					var list1 = [];
					var list2 = [];
					var num = player.maxHp - player.hp;
					var players = game.filterPlayer();
					for (var i = 0; i < players.length; i++) {
						if (get.attitude(player, players[i]) > 0) {
							list1.push(players[i]);
						} else if (get.attitude(player, players[i]) < 0) {
							list2.push(players[i]);
						}
					}
					list1.sort(function (a, b) {
						return a.countCards("e") - b.countCards("e");
					});
					list2.sort(function (a, b) {
						return b.countCards("e") - a.countCards("e");
					});
					var delta;
					for (var i = 0; i < list1.length; i++) {
						for (var j = 0; j < list2.length; j++) {
							delta = list2[j].countCards("e") - list1[i].countCards("e");
							if (delta <= 0) {
								continue;
							}
							if (delta <= num || list1[i] == player || list2[j] == player) {
								if (target == list1[i] || target == list2[j]) {
									return get.attitude(player, target);
								}
								return 0;
							}
						}
					}
					return 0;
				},
			},
		},
	},
};

export const translate = {
	re_wuguotai: "手杀界吴国太",
	re_wuguotai_prefix: "手杀界",
	reganlu: "甘露",
	reganlu_info: "出牌阶段限一次，你可以选择装备区牌数之差的绝对值不大于X的两名角色或包含你在内的两名角色，然后交换这两名角色装备区内的牌（X为你已损失的体力值）。",
	"#reganlu1": "玄德实乃佳婿呀。",
	"#reganlu2": "好一个郎才女貌，真是天作之合啊。",
	"#re_wuguotai:die": "诸位卿家，还请尽力辅佐仲谋啊……",
	"#buyi_re_wuguotai1": "有我在，定保贤婿无余！",
	"#buyi_re_wuguotai2": "东吴，岂容汝等儿戏！",
};

export const characterTitle = {
	re_wuguotai: "慈怀瑾瑜",
};

export const rank = "bm";

export const rarity = "rare";
