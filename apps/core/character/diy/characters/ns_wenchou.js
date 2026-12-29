import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ns_wenchou: {
		sex: "male",
		group: "qun",
		hp: 2,
		skills: ["nsguanyong", "dualside"],
		isUnseen: true,
	},
};

export const skill = {
	nsguanyong: {
		enable: "chooseToRespond",
		filterCard: true,
		viewAs: { name: "sha" },
		viewAsFilter(player) {
			if (!player.countCards("hs")) {
				return false;
			}
		},
		position: "hs",
		prompt: "将一张手牌当杀打出",
		check(card) {
			return 7 - get.value(card);
		},
		ai: {
			respondSha: true,
			skillTagFilter(player, tag, arg) {
				if (arg !== "respond") {
					return false;
				}
				if (!player.countCards("hs")) {
					return false;
				}
			},
		},
	},
};

export const translate = {
	ns_wenchou: "文丑",
	nsguanyong: "冠勇",
	nsguanyong_info: "你可以将一张手牌当【杀】打出。",
};

export const characterTitle = {
	ns_wenchou: "#r丶橙续缘",
};

export const rank = "bm";

export const rarity = "rare";
