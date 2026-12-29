import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_guanping: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["longyin", "oljieyong"],
	},
};

export const skill = {
	//界关平
	oljieyong: {
		audio: 2,
		enable: ["chooseToUse", "chooseToRespond"],
		viewAsFilter(player) {
			return player.countCards("h", { color: "red" }) == 1;
		},
		viewAs: {
			name: "sha",
		},
		filterCard(card, player) {
			return get.color(card) == "red";
		},
		selectCard: -1,
	},
};

export const translate = {
	ol_guanping: "OL界关平",
	ol_guanping_prefix: "OL界",
	oljieyong: "竭勇",
	oljieyong_info: "你可将手牌中最后一张红色牌当【杀】使用或打出。",
	"#oljieyong1": "杀！杀！杀！",
	"#oljieyong2": "退！退！退！",
	"#ol_guanping:die": "父亲……",
	"#longyin_ol_guanping1": "鼠辈怎敢？",
	"#longyin_ol_guanping2": "吴狗何在！",
};

export const characterTitle = {
	ol_guanping: "威灵显化",
};

export const rank = "bm";

export const rarity = "rare";
