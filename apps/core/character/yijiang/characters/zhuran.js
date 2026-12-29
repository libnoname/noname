import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhuran: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["danshou"],
	},
};

export const skill = {
	danshou: {
		enable: "phaseUse",
		filterCard: true,
		position: "he",
		audio: 2,
		filter(event, player) {
			var num = player.getStat().skill.danshou;
			if (num) {
				num++;
			} else {
				num = 1;
			}
			return player.countCards("he") >= num;
		},
		check(card) {
			if (ui.selected.cards.length >= 2) {
				return 4 - get.value(card);
			}
			return 6 - get.value(card);
		},
		selectCard(card) {
			var num = _status.event.player.getStat().skill.danshou;
			if (num) {
				return num + 1;
			}
			return 1;
		},
		filterTarget(card, player, target) {
			if (player == target) {
				return false;
			}
			var num = player.getStat().skill.danshou;
			if (num) {
				num++;
			} else {
				num = 1;
			}
			if (num <= 2 && !target.countCards("he")) {
				return false;
			}
			return player.inRange(target);
		},
		async content(event, trigger, player) {
			const { target } = event;
			const num = player.getStat().skill.danshou;
			switch (num) {
				case 1:
					await player.discardPlayerCard({
						target,
						forced: true,
					});
					return;
				case 2: {
					const result = await target
						.chooseCard({
							prompt: "选择一张牌交给" + get.translation(player),
							position: "he",
							forced: true,
						})
						.forResult();
					if (result.cards) {
						await target.give(result.cards, player);
					}
					return;
				}
				case 3:
					await target.damage({
						nocard: true,
					});
					return;
				default:
					await game.asyncDraw([player, target], 2);
			}
		},
		ai: {
			order: 8.6,
			result: {
				target(player, target) {
					var num = player.getStat().skill.danshou;
					if (num) {
						num++;
					} else {
						num = 1;
					}
					if (num > 3) {
						return 0;
					}
					if (num == 3) {
						return get.damageEffect(target, player, target);
					}
					return -1;
				},
			},
		},
	},
};

export const translate = {
	zhuran: "朱然",
	danshou: "胆守",
	danshou_info: "出牌阶段，你可以选择你攻击范围内的一名其他角色，然后弃置X张牌（X为此前你于此阶段你发动“胆守”的次数+1）。若X：为1，你弃置该角色的一张牌；为2，令该角色交给你一张牌；为3，你对该角色造成1点伤害；不小于4，你与该角色各摸两张牌。",
	"#danshou1": "以胆为守，扼敌咽喉！",
	"#danshou2": "到此为止了！",
	"#zhuran:die": "何人竟有如此之胆！？",
};

export const characterTitle = {
	zhuran: "不动之督",
};

export const characterIntro = {
	zhuran: "吴国著名将领，吕蒙白衣渡江取荆州，朱然协助潘璋捉住了关羽。黄武元年，刘备兵伐东吴，朱然与孙桓抵抗刘备大军。后又参加夷陵之战，追击刘备，被前来接应的赵云一枪刺死。",
};

export const rank = "bm";

export const rarity = "rare";
