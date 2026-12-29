import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_db_wenyang: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["stdquedi"],
	},
};

export const skill = {
	//文鸯
	stdquedi: {
		audio: "dbquedi",
		enable: "chooseToUse",
		filterCard: { name: "sha" },
		position: "hes",
		viewAs: { name: "juedou" },
		viewAsFilter(player) {
			if (!player.countCards("hes", { name: "sha" })) {
				return false;
			}
		},
		check(card) {
			return 6 - get.value(card);
		},
	},
};

export const translate = {
	std_db_wenyang: "标文鸯",
	std_db_wenyang_prefix: "标",
	stdquedi: "却敌",
	stdquedi_info: "你可以将【杀】当作【决斗】使用。",
};

export const characterTitle = {
	std_db_wenyang: "万将披靡",
};

export const rank = "bp";

export const rarity = "junk";
