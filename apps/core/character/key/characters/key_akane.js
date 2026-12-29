import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_akane: {
		sex: "female",
		group: "key",
		hp: 3,
		skills: ["akane_jugu", "akane_quanqing", "akane_yifu"],
		isZhugong: true,
		names: "千里|朱音",
	},
};

export const skill = {
	//千里朱音
	akane_jugu: {
		audio: 2,
		mod: {
			maxHandcard(player, num) {
				return num + player.maxHp;
			},
		},
		trigger: { global: "phaseBefore", player: "enterGame" },
		forced: true,
		filter(event, player) {
			return event.name != "phase" || game.phaseNumber == 0;
		},
		async content(event, trigger, player) {
			await player.draw(player.maxHp);
		},
	},
	akane_quanqing: {
		enable: "phaseUse",
		filterCard: true,
		filterTarget(card, player, target) {
			return target != player && player.inRange(target);
		},
		position: "he",
		check(card) {
			let val = get.value(card);
			let num = card.number;
			if (num > 10) {
				return 8 - val;
			}
			let player = _status.event.player;
			if (player.getUseValue(card, null, true) > player.getUseValue({ name: "guohe" })) {
				return 0;
			}
			if (num > 6) {
				return 6 - val;
			}
			return 3 - val;
		},
		async content(event, trigger, player) {
			const { target, cards } = event;
			const num = cards[0].number;
			const trans = get.translation(target);
			const list = ["令" + trans + "摸一张牌"];
			let addIndex = 0;
			if (num > 6) {
				if (target.countDiscardableCards(player, "hej") > 0) {
					list.push("弃置" + trans + "区域内的一张牌");
				} else {
					addIndex++;
				}
			}
			if (num > 10) {
				list.push("对" + trans + "造成1点伤害");
			}
			let result;
			if (list.length == 1) {
				result = { index: 0 };
			} else {
				result = await player
					.chooseControl()
					.set("choiceList", list)
					.set("index", list.length - 1)
					.set("ai", () => _status.event.index)
					.forResult();
			}
			let index = result.index;
			if (index > 0) {
				index += addIndex;
			}
			switch (index) {
				case 0:
					await target.draw();
					break;
				case 1:
					await player.discardPlayerCard(target, "hej", true);
					break;
				case 2:
					await target.damage("nocard");
					break;
			}
		},
		ai: {
			order: 4,
			result: {
				target(player, target) {
					let card = ui.selected.cards[0];
					if (card) {
						if (card.number > 10) {
							return get.damageEffect(target, player, target);
						}
						if (card.number > 6) {
							return lib.card.guohe.ai.result.target.apply(this, arguments);
						}
						return 1;
					}
				},
			},
		},
	},
	akane_yifu: {
		global: "akane_yifu2",
		zhuSkill: true,
	},
	akane_yifu2: {
		audio: 2,
		enable: "phaseUse",
		discard: false,
		line: true,
		log: false,
		delay: false,
		lose: false,
		prepare(cards, player, targets) {
			targets[0].logSkill("akane_yifu");
		},
		prompt() {
			let player = _status.event.player;
			let list = game.filterPlayer(target => {
				return target != player && target.hasZhuSkill("akane_yifu", player);
			});
			let str = "将一张手牌交给" + get.translation(list);
			if (list.length > 1) {
				str += "中的一人";
			}
			return str;
		},
		filter(event, player) {
			if (player.group != "key") {
				return false;
			}
			if (player.countCards("h") == 0) {
				return 0;
			}
			return game.hasPlayer(target => {
				return target != player && target.hasZhuSkill("akane_yifu", player) && !target.hasSkill("akane_yifu3");
			});
		},
		filterCard: true,
		filterTarget(card, player, target) {
			return target != player && target.hasZhuSkill("akane_yifu", player) && !target.hasSkill("akane_yifu3");
		},
		async content(event, trigger, player) {
			const { target, cards } = event;
			await player.give(cards, target);
			target.addTempSkill("akane_yifu3", "phaseUseEnd");
			await target.draw();
			if (target.countCards("h") < 1) {
				return;
			}
			const result = await target
				.chooseCard("h", true, "交给" + get.translation(player) + "一张牌")
				.set("ai", card => {
					return 14 - get.value(card);
				})
				.forResult();
			if (result.bool) {
				await target.give(result.cards, player);
			}
		},
		ai: {
			expose: 0.3,
			order: 10,
			result: {
				target: 5,
			},
		},
	},
	akane_yifu3: { charlotte: true },
};

export const translate = {
	key_akane: "千里朱音",
	akane_jugu: "巨贾",
	akane_jugu_info: "锁定技，1.你的手牌上限+X。2.游戏开始时，你摸X张牌（X为你的体力上限）。",
	akane_quanqing: "权倾",
	akane_quanqing_info: "出牌阶段，你可选择：1.弃置一张点数大于10的牌并对攻击范围内的一名其他角色造成1点伤害；2.弃置一张点数大于6的牌并弃置攻击范围内的一名其他角色区域内的一张牌。3.弃置一张牌并令攻击范围内的一名其他角色摸一张牌。",
	akane_yifu: "蚁附",
	akane_yifu2: "蚁附",
	akane_yifu_info: "主公技，其他键势力角色的出牌阶段限一次，其可交给你一张手牌。然后你摸一张牌，并将一张手牌交给该角色。",
};

export const rank = "bp";

export const rarity = "epic";
