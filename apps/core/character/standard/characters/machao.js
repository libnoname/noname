import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	machao: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["mashu", "tieji"],
	},
};

export const skill = {
	mashu: {
		mod: {
			globalFrom(from, to, distance) {
				return distance - 1;
			},
		},
	},
	feiying: {
		mod: {
			globalTo(from, to, distance) {
				return distance + 1;
			},
		},
	},
	tieji: {
		audio: 2,
		trigger: { player: "useCardToPlayered" },
		check(event, player) {
			return get.attitude(player, event.target) <= 0;
		},
		filter(event, player) {
			return event.card.name === "sha";
		},
		logTarget: "target",
		preHidden: true,
		async content(event, trigger, player) {
			const { bool } = await player
				.judge({
					judge(card) {
						if (get.zhu(get.player(), "shouyue")) {
							if (get.suit(card) !== "spade") {
								return 2;
							}
						} else {
							if (get.color(card) === "red") {
								return 2;
							}
						}
						return -0.5;
					},
					judge2(result) {
						return result.bool;
					},
				})
				.forResult();
			if (bool) {
				trigger.getParent()?.directHit.add(trigger.target);
			}
		},
		ai: {
			directHit_ai: true,
			skillTagFilter(player, tag, arg) {
				if (get.attitude(player, arg.target) > 0 || arg.card.name !== "sha" || !ui.cardPile.firstChild || get.color(ui.cardPile.firstChild, player) !== "red") {
					return false;
				}
			},
		},
	},
};

export const translate = {
	machao: "马超",
	mashu: "马术",
	feiying: "飞影",
	tieji: "铁骑",
	mashu_info: "锁定技，你计算与其他角色的距离时-1。",
	feiying_info: "锁定技，其他角色计算与你的距离时+1。",
	tieji_info: "当你使用【杀】指定目标后，你可以进行判定。若结果为红色，则此【杀】不可被闪避。",
	"#tieji1": "全军突击！",
	"#tieji2": "（马蹄声，马叫声）",
	"#machao:die": "（马蹄声远去……）",
	"#xiaoxi_machao1": "快马突袭！",
	"#xiaoxi_machao2": "突入敌阵！",
};

export const characterTitle = {
	machao: "一骑当千",
};

export const characterIntro = {
	machao: "字孟起，扶风茂陵人。面如冠玉，目如流星，虎体猿臂，彪腹狼腰，声雄力猛。因衣着讲究，举止非凡，故人称“锦马超”。麾铁骑，捻金枪。",
};

export const rank = "d";

export const rarity = "junk";
