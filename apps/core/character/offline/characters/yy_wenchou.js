import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yy_wenchou: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["yyxuezhan", "yyyazhen"],
	},
};

export const skill = {
	//文丑
	yyxuezhan: {
		trigger: { player: "useCard" },
		filter(event) {
			return event.card.name == "juedou";
		},
		forced: true,
		async content(event, trigger, player) {
			trigger.nowuxie = true;
		},
		mod: {
			cardname(card, player) {
				if (get.type(card, "trick", false) == "trick") {
					return "juedou";
				}
			},
		},
	},
	yyyazhen: {
		enable: ["chooseToUse", "chooseToRespond"],
		filter(event, player) {
			return player.countCards("e");
		},
		filterCard: true,
		position: "e",
		viewAs: { name: "sha" },
		check(card) {
			const val = get.value(card);
			if (get.event().name == "chooseToRespond") {
				return 1 / Math.max(0.1, val);
			}
			return 5 - val;
		},
		ai: {
			respondSha: true,
			skillTagFilter(player) {
				if (!player.countCards("e")) {
					return false;
				}
			},
		},
	},
};

export const translate = {
	yy_wenchou: "燕幽文丑",
	yy_wenchou_prefix: "燕幽",
	yyxuezhan: "血战",
	yyxuezhan_info: "锁定技。①你的锦囊牌视为【决斗】。②你使用【决斗】不可被【无懈可击】响应。",
	yyyazhen: "压阵",
	yyyazhen_info: "你可以将装备区的牌当作【杀】使用或打出。",
};

export const characterTitle = {
	yy_wenchou: "狼咄虎攫",
};

export const rank = "b";

export const rarity = "rare";
