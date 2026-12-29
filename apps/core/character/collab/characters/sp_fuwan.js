import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_fuwan: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["spfengyin", "spchizhong"],
	},
};

export const skill = {
	spfengyin: {
		audio: "moukui",
		trigger: { global: "phaseZhunbeiBegin" },
		direct: true,
		filter(event, player) {
			return (
				player != event.player &&
				event.player.hp >= player.hp &&
				player.countCards("h", function (card) {
					if (_status.connectMode) {
						return true;
					}
					return get.name(card, player) == "sha";
				}) > 0
			);
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseCard("h", get.prompt("spfengyin", trigger.player), "交给该角色一张【杀】并令其跳过出牌阶段和弃牌阶段", function (card, player) {
					return get.name(card, player) == "sha";
				})
				.set("ai", function (card) {
					if (_status.event.goon) {
						return 5 - get.value(card);
					}
					return 0;
				})
				.set(
					"goon",
					(function () {
						if (get.attitude(player, trigger.player) >= 0) {
							return false;
						}
						if (trigger.player.countCards("hs") < trigger.player.hp) {
							return false;
						}
						return true;
					})()
				)
				.forResult();
			if (result.bool) {
				var target = trigger.player;
				player.logSkill("spfengyin", target);
				player.give(result.cards, target, "give");
				target.skip("phaseUse");
				target.skip("phaseDiscard");
			}
		},
	},
	spchizhong: {
		mod: {
			maxHandcardBase(player, num) {
				return player.maxHp;
			},
		},
		trigger: { global: "dieAfter" },
		forced: true,
		async content(event, trigger, player) {
			await player.gainMaxHp();
		},
	},
};

export const translate = {
	sp_fuwan: "SP伏完",
	sp_fuwan_prefix: "SP",
	spfengyin: "奉印",
	spfengyin_info: "其他角色的回合开始时，若其体力值不少于你，你可以交给其一张【杀】，令其跳过出牌阶段和弃牌阶段。",
	spchizhong: "持重",
	spchizhong_info: "锁定技，你的手牌上限等于体力上限；其他角色死亡时，你加1点体力上限。",
};

export const characterTitle = {
	//铜雀台用的皮肤称号
	sp_fuwan: "如蹈汤火",
};

export const rank = "b";

export const rarity = "rare";
