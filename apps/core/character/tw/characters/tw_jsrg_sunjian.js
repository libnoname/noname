import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_jsrg_sunjian: {
		sex: "male",
		group: "qun",
		hp: 3,
		maxHp: 4,
		hujia: 1,
		skills: ["jsrgpingtao", "jsrgjuelie"],
		img: "image/character/jsrg_sunjian.jpg",
		dieAudios: ["jsrg_sunjian"],
	},
};

export const translate = {
	tw_jsrg_sunjian: "TW起孙坚",
	tw_jsrg_sunjian_prefix: "TW|起",
};

export const characterTitle = {
	//由于没有插画，所以我就随便找了个群甄姬的皮肤作为武将称号了
	tw_jsrg_sunjian: "拨定烈志",
};

export const rank = "ap";
