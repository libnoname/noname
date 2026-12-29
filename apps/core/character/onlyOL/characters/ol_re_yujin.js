import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_re_yujin: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["ol_zhenjun", "ol_yizhong"],
	},
};

export const skill = {
	//界于禁
	ol_zhenjun: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return game.hasPlayer(current => current.countDiscardableCards(player, "he"));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill))
				.set("filterTarget", (_, player, target) => target.countDiscardableCards(player, "he"))
				.set("ai", target => -get.attitude(get.player(), target) * (target.countCards("e") + 1))
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const result = await player.discardPlayerCard(true, target, "he", Math.max(target.countCards("h") - target.hp, 1), "allowChooseAll").forResult();
			if (result?.bool && result.cards?.length) {
				const num = result.cards.filter(card => get.type(card) != "equip").length;
				if (num == 0) {
					return;
				}
				let resultx;
				if (num > player.countDiscardableCards(player, "he")) {
					resultx = { bool: false, cards: [] };
				} else {
					let prompt = `弃置${get.cnNumber(num)}张牌，或令${get.translation(target)}于你结束阶段摸${get.cnNumber(num)}张牌`;
					resultx = await player
						.chooseToDiscard(prompt, num, "he", "allowChooseAll")
						.set("ai", card => {
							const event = get.event();
							const phase = event.getTrigger().getParent("phase");
							if (phase?.name == "phase" && phase.phaseList?.length) {
								const phaseJieshu = phase.phaseList.find((v, i) => i > phase.num && v.startsWith("phaseJieshu"));
								if (!phaseJieshu) {
									return 0;
								}
							}
							return 6 - get.value(card);
						})
						.forResult();
				}
				if (!resultx?.bool) {
					target
						.when({ global: "phaseJieshuBegin" })
						.filter(evt => {
							return evt.player == player;
						})
						.step(async function (event, trigger, player) {
							await player.draw(num);
						});
				}
			}
		},
	},
	ol_yizhong: {
		audio: 2,
		trigger: {
			player: "useCard",
			target: "useCardToBefore",
		},
		forced: true,
		filter(event, player) {
			if (event.card.name != "sha" || get.color(event.card) != "black") {
				return false;
			}
			if (event.player == player) {
				const num = player.countCards("h");
				return event.targets.some(target => target.countCards("h") <= num);
			}
			return event.player.getHp() >= player.getHp();
		},
		logTarget(event, player) {
			if (event.player == player) {
				const num = player.countCards("h");
				return event.targets.filter(target => target.countCards("h") <= num).sortBySeat(_status.currentPhase);
			}
			return null;
		},
		async content(event, trigger, player) {
			if (trigger.player == player) {
				trigger.directHit.addArray(event.targets);
				game.log(event.targets, "不可响应", trigger.card);
			} else {
				trigger.cancel();
			}
		},
		ai: {
			directHit_ai: true,
			skillTagFilter(player, tag, arg) {
				return arg?.card?.name == "sha" && get.color(arg?.card, player) == "black" && arg?.target?.countCards("h") < player.countCards("h");
			},
			effect: {
				target(card, player, target) {
					if (card.name != "sha" && get.color(card) != "black") {
						return;
					}
					if (player.getHp() > target.getHp()) {
						return "zeroplayertarget";
					}
				},
			},
		},
	},
};

export const translate = {
	ol_re_yujin: "OL界于禁",
	ol_re_yujin_prefix: "OL|界",
	ol_zhenjun: "镇军",
	ol_zhenjun_info: "准备阶段，你可弃置一名角色X张牌（X为其手牌数减体力值且至少为1），然后你选择一项：1.你弃置与其中非装备牌数等量的牌：2.结束阶段，其摸与其中非装备牌数等量的牌。",
	ol_yizhong: "毅重",
	ol_yizhong_info: "锁定技，体力值大于等于你的角色对你使用的黑色【杀】无效，手牌数小于等于你的角色无法响应你使用的黑色【杀】。",
	"#ol_zhenjun1": "奉令无犯，当敌制决，靡有遗失！",
	"#ol_zhenjun2": "军令在此，围而后降者皆不赦。",
	"#ol_yizhong1": "在乱能整，讨暴克坚，此毅重也。",
	"#ol_yizhong2": "质忠性一，守执节义，自当无坚不陷。",
	"#ol_re_yujin:die": "这漫天大雨，终究是忘不掉吗？",
};

export const characterTitle = {
	ol_re_yujin: "治法御人",
};

export const rank = "b";
