import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_caoren: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["weikui", "lizhan"],
	},
};

export const skill = {
	weikui: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return target != player && target.countCards("h");
		},
		async content(event, trigger, player) {
			const { target } = event;
			await player.loseHp();
			if (target.countCards("h", "shan")) {
				const viewNext = player.viewHandcards(target);
				let useCardNext;
				if (player.canUse({ name: "sha", isCard: true }, target, false)) {
					useCardNext = player.useCard({ name: "sha", isCard: true }, target, false);
				}
				player.storage.weikui2 = target;
				player.addTempSkill("weikui2");
				await viewNext;
				if (useCardNext) {
					await useCardNext;
				}
			} else {
				await player.discardPlayerCard(target, "visible", true, "h").set("ai", function (button) {
					return get.value(button.link, _status.event.target);
				});
			}
		},
		ai: {
			order: 8,
			result: {
				target(player, target) {
					if (player.hp <= 2) {
						return 0;
					}
					if (player.hp == 3) {
						return target.hp <= 2 ? -1 : 0;
					}
					return -1;
				},
			},
		},
	},
	weikui2: {
		onremove: true,
		mod: {
			globalFrom(from, to) {
				if (to == from.storage.weikui2) {
					return -Infinity;
				}
			},
		},
		mark: "character",
		intro: {
			content: "与$的距离视为1直到回合结束",
		},
	},
	lizhan: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		direct: true,
		filter(event, player) {
			for (var i = 0; i < game.players.length; i++) {
				if (game.players[i].isDamaged()) {
					return true;
				}
			}
			return false;
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget(get.prompt("lizhan"), "令任意名已受伤的角色各摸一张牌", [1, Infinity], function (card, player, target) {
					return target.isDamaged();
				})
				.set("ai", function (target) {
					return get.attitude(player, target);
				})
				.forResult();
			if (result.bool) {
				player.logSkill("lizhan", result.targets);
				await game.asyncDraw(result.targets);
			}
		},
		ai: {
			expose: 0.3,
			threaten: 1.3,
		},
	},
	xinfenyue: {
		enable: "phaseUse",
		usable(skill, player) {
			return game.players.length - player.getFriends(true).length;
		},
		audio: "fenyue",
		filter(event, player) {
			if (!player.countCards("h")) {
				return false;
			}
			return game.hasPlayer(target => lib.skill.fenyue.filterTarget(null, player, target));
		},
		filterTarget(event, player, target) {
			return player.canCompare(target);
		},
		async content(event, trigger, player) {
			const { target } = event;
			const result = await player.chooseToCompare(target).forResult();
			if (!result.bool) {
				event.finish();
			}
			event.num = result.num1;
			if (event.finished) {
				return;
			}
			if (event.num <= 5 && target.countGainableCards(player, "he") > 0) {
				await player.gainPlayerCard(target, "he", true);
			}
			if (event.num <= 9) {
				const card = get.cardPile2(function (x) {
					return x.name == "sha";
				});
				if (card) {
					await player.gain(card, "gain2");
				}
			}
			if (event.num <= 13) {
				const card = { name: "sha", nature: "thunder" };
				if (player.canUse(card, target, false)) {
					await player.useCard(card, target, false);
				}
			}
		},
		ai: {
			order: 4,
			result: {
				target(player, target) {
					var sort = function (a, b) {
						return b.number - a.number;
					};
					var ps = player.getCards("h").sort(sort);
					var ts = target.getCards("h").sort(sort);
					if (ps[0].number > ts[0].number) {
						var effect = get.effect(target, { name: "sha", nature: "thunder" }, player, player);
						if (ps[0].number < 6 && target.countCards("he") > 1) {
							effect -= 2;
						}
						if (ps[0].number < 10) {
							effect -= 1;
						}
						return effect;
					}
					return ps.length >= ts.length ? -0.5 : 0;
				},
			},
		},
	},
};

export const translate = {
	sp_caoren: "SP曹仁",
	sp_caoren_prefix: "SP",
	xinfenyue: "奋钺",
	xinfenyue_info: "出牌阶段限X次（X为与你不同阵营的存活角色数），你可以与一名其他角色拼点，若你赢，根据你拼点牌的点数依次执行以下效果：不大于5，你获得其一张牌；不大于9，你获得牌堆里的一张【杀】; 不大于K，视为你对其使用一张雷【杀】。",
	weikui: "伪溃",
	weikui2: "伪溃",
	weikui_info: "出牌阶段限一次，你可以失去1点体力并选择一名有手牌的其他角色，你观看其手牌：若其手牌中有【闪】，则视为你对其使用【杀】，且本回合你计算与其的距离视为1；若其手牌中没有【闪】，你弃置其中一张牌。",
	lizhan: "励战",
	lizhan_info: "结束阶段，你可以令任意名已受伤的角色摸一张牌。",
	"#weikui1": "休整片刻，且随我杀出一条血路。",
	"#weikui2": "骑兵列队，准备突围。",
	"#lizhan1": "行伍严整，百战不殆。",
	"#lizhan2": "敌军围困万千重，我自岿然不动。",
	"#sp_caoren:die": "城在人在，城破人亡……",
};

export const characterTitle = {
	sp_caoren: "险不辞难",
};

export const rank = "bm";

export const rarity = "rare";
