import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_huaxiong: {
		sex: "male",
		group: "qun",
		hp: 6,
		skills: ["reyaowu", "shizhan"],
	},
};

export const skill = {
	//OL华雄
	shizhan: {
		audio: 2,
		enable: "phaseUse",
		usable: 2,
		filterTarget(card, player, target) {
			return target != player && target.canUse("juedou", player);
		},
		async content(event, trigger, player) {
			await event.target.useCard({ name: "juedou", isCard: true }, player, "noai");
		},
		ai: {
			order: 2,
			result: {
				player(player, target) {
					return get.effect(player, { name: "juedou", isCard: true }, target, player);
				},
			},
		},
	},
	reyaowu: {
		trigger: { player: "damageBegin3" },
		audio: "new_reyaowu",
		forced: true,
		filter(event) {
			return event.card && (get.color(event.card) != "red" || (event.source && event.source.isIn()));
		},
		async content(event, trigger, player) {
			if (get.color(trigger.card) == "red") {
				await trigger.source.draw();
			} else {
				await trigger.player.draw();
			}
		},
		ai: {
			effect: {
				target: (card, player, target) => {
					if (typeof card !== "object" || !get.tag(card, "damage")) {
						return;
					}
					if (player.hasSkillTag("jueqing", false, target)) {
						return;
					}
					if (get.color(card) === "red") {
						return [1, 0, 1, 0.6];
					}
					return [1, 0.6];
				},
			},
		},
	},
	new_reyaowu: {
		trigger: {
			player: "damageBegin3",
		},
		//priority:1,
		audio: 2,
		audioname: ["sb_huaxiong", "ol_huaxiong"],
		filter(event) {
			return event.card && event.card.name == "sha" && (get.color(event.card) != "red" || (event.source && event.source.isIn()));
		},
		forced: true,
		async content(event, trigger, player) {
			if (get.color(trigger.card) != "red") {
				await player.draw();
			} else {
				await trigger.source.chooseDrawRecover(true);
			}
		},
		ai: {
			effect: {
				target: (card, player, target, current) => {
					if (card.name == "sha") {
						if (get.color(card) == "red") {
							let num = player.isDamaged() ? 1.6 : 0.7;
							if (get.attitude(player, target) > 0 && player.hp < 3) {
								return [1, 0, 1, num];
							}
							return [1, 0, 1, num / 2];
						}
						return [1, 0.6];
					}
				},
			},
		},
	},
};

export const translate = {
	re_huaxiong: "界华雄",
	re_huaxiong_prefix: "界",
	new_reyaowu: "耀武",
	new_reyaowu_info: "锁定技，当一名角色使用【杀】对你造成伤害时，若此【杀】为红色，该角色回复1点体力或摸一张牌。否则你摸一张牌。",
	reyaowu: "耀武",
	reyaowu_info: "锁定技，当你受到牌造成的伤害时，若此牌为红色，则伤害来源摸一张牌；否则你摸一张牌。",
	shizhan: "势斩",
	shizhan_info: "出牌阶段限两次，你可以选择一名其他角色。该角色视为对你使用一张【决斗】。",
	"#new_reyaowu1": "有吾在此，解太师烦忧。",
	"#new_reyaowu2": "这些杂兵，我有何惧！",
	"#shizhan1": "看你能坚持几个回合！",
	"#shizhan2": "兀那汉子，且报上名来！",
	"#re_huaxiong:die": "我掉以轻心了……",
};

export const characterTitle = {
	re_huaxiong: "暴走汜水",
};

export const rank = "b";

export const rarity = "rare";
