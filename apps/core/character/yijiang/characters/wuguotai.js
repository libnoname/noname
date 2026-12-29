import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	wuguotai: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["ganlu", "buyi"],
		names: "丁|null",
	},
};

export const skill = {
	ganlu: {
		enable: "phaseUse",
		usable: 1,
		audio: 2,
		selectTarget: 2,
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
			return Math.abs(ui.selected.targets[0].countCards("e") - target.countCards("e")) <= player.maxHp - player.hp;
		},
		multitarget: true,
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
							if (delta <= num) {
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
			effect: {
				target(card, player, target) {
					if (target.hp == target.maxHp && get.tag(card, "damage")) {
						return 0.2;
					}
				},
			},
		},
	},
	buyi: {
		trigger: { global: "dying" },
		//priority:6,
		audio: 2,
		audioname: ["re_wuguotai"],
		filter(event, player) {
			return event.player.hp <= 0 && event.player.countCards("h") > 0;
		},
		async cost(event, trigger, player) {
			let check;
			if (trigger.player.isUnderControl(true, player)) {
				check = player.hasCard(function (card) {
					return get.type(card) != "basic";
				});
			} else {
				check = get.attitude(player, trigger.player) > 0;
			}

			event.result = await player
				.choosePlayerCard({
					prompt: get.prompt("buyi", trigger.player),
					target: trigger.player,
					filterButton(button) {
						if (_status.event.player == _status.event.target) {
							return lib.filter.cardDiscardable(button.link, _status.event.player);
						}
						return true;
					},
					position: "h",
					ai(button) {
						if (!_status.event.check) {
							return 0;
						}
						if (_status.event.target.isUnderControl(true, _status.event.player)) {
							if (get.type(button.link) != "basic") {
								return 10 - get.value(button.link);
							}
							return 0;
						}
						return Math.random();
					},
				})
				.set("check", check)
				.forResult();

			event.result.cards = event.result.links;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const card = event.cards[0];
			await player.showCards([card], get.translation(player) + "展示的手牌");
			if (get.type(card) !== "basic") {
				await trigger.player.discard(card);
				await trigger.player.recover();
			}
		},
		ai: {
			threaten: 1.4,
		},
	},
};

export const translate = {
	wuguotai: "吴国太",
	ganlu: "甘露",
	buyi: "补益",
	ganlu_info: "出牌阶段限一次，你可以选择两名装备区内装备数之差不大于X的角色，令其交换装备区内的牌（X为你已损失的体力值）。",
	buyi_info: "当有角色进入濒死状态时，你可以展示该角色的一张手牌：若此牌不为基本牌，则该角色弃置此牌并回复1点体力。",
	"#ganlu1": "男婚女嫁，须当交换文定之物。",
	"#ganlu2": "此真乃吾之佳婿也。",
	"#buyi1": "吾乃吴国之母，何人敢放肆？",
	"#buyi2": "有老身在，汝等尽可放心。",
	"#wuguotai:die": "卿等，务必用心辅佐仲谋……",
};

export const characterTitle = {
	wuguotai: "武烈皇后",
};

export const characterIntro = {
	wuguotai: "吴国太，小说《三国演义》中的人物，不见于正史记载。在小说中，吴国太被描述为孙坚的次妻，孙坚正妻武烈皇后（小说中写作吴太夫人）的妹妹，孙朗、孙仁（孙尚香）的母亲。",
};

export const rank = "c";

export const rarity = "junk";
