import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_huanghao: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["dcqinqing", "huisheng", "dccunwei"],
	},
};

export const skill = {
	//黄皓
	dcqinqing: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		direct: true,
		filter(event, player) {
			var zhu = game.filterPlayer(current => current.getSeatNum() == 1)[0];
			if (!zhu || !zhu.isIn()) {
				return false;
			}
			return game.hasPlayer(current => {
				return current != player && current.inRange(zhu);
			});
		},
		seatRelated: true,
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget(get.prompt2("dcqinqing"), function (card, player, target) {
					const zhu = game.filterPlayer(current => current.getSeatNum() == 1)[0];
					return target != player && target.inRange(zhu) && target.countDiscardableCards(player, "he") > 0;
				})
				.set("ai", function (target) {
					const zhu = game.filterPlayer(current => current.getSeatNum() == 1)[0];
					const he = target.countCards("he");
					if (get.attitude(_status.event.player, target) > 0) {
						if (target.countCards("h") > zhu.countCards("h") + 1) {
							return 0.1;
						}
					} else {
						if (he > zhu.countCards("h") + 1) {
							return 2;
						}
						if (he > 0) {
							return 1;
						}
					}
					return 0;
				})
				.forResult();
			if (!result.bool) {
				return;
			}
			const target = result.targets[0];
			event.target = target;
			player.logSkill("dcqinqing", target);
			if (target.countCards("he")) {
				await player.discardPlayerCard(target, "he", true);
			}
			const zhu = game.filterPlayer(current => current.getSeatNum() == 1)[0];
			if (zhu && zhu.isIn()) {
				if (target.countCards("h") > zhu.countCards("h")) {
					await player.draw();
				}
			}
		},
	},
	dccunwei: {
		audio: 2,
		trigger: { target: "useCardToTargeted" },
		forced: true,
		filter(event, player) {
			return get.type2(event.card) == "trick" && (event.targets.length == 1 || player.countCards("he") > 0);
		},
		async content(event, trigger, player) {
			if (trigger.targets.length == 1) {
				player.draw();
			} else if (player.countCards("he") > 0) {
				player.chooseToDiscard("he", true, "存畏：请弃置一张牌");
			}
		},
		ai: { halfneg: true },
	},
};

export const translate = {
	dc_huanghao: "新杀黄皓",
	dc_huanghao_prefix: "新杀",
	dcqinqing: "寝情",
	dcqinqing_info: "结束阶段，你可以弃置一名攻击范围内包含一号位的其他角色一张牌。然后若其手牌数大于一号位，你摸一张牌。",
	dccunwei: "存畏",
	dccunwei_info: "锁定技，当你成为锦囊牌的目标后，若你是唯一目标，你摸一张牌；否则你弃置一张牌。",
	"#dcqinqing1": "陛下今日不理朝政，退下吧！",
	"#dcqinqing2": "此事咱家自会传达陛下。",
	"#dccunwei1": "陛下专宠，诸侯畏惧。",
	"#dccunwei2": "君侧之人，众所畏惧。",
	"#dc_huanghao:die": "难道都是我一个人的错吗！",
	"#huisheng_dc_huanghao1": "不就是想要好处嘛？",
	"#huisheng_dc_huanghao2": "这些都拿去。",
};

export const characterTitle = {
	dc_huanghao: "便辟佞慧",
};

export const rank = "b";

export const rarity = "rare";
