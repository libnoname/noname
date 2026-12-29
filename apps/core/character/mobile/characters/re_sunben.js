import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_sunben: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["jiang", "rehunzi", "zhiba"],
		isZhugong: true,
	},
};

export const translate = {
	re_sunben: "界孙笨",
	re_sunben_prefix: "界",
	"#re_sunben:die": "大业未就，中世尔殒……",
	"#jiang_re_sunben1": "我会把胜利带回江东。",
	"#jiang_re_sunben2": "天下英雄，谁能与我一战？",
	"#rehunzi1": "小霸王之名响彻天下，何人不知？",
	"#rehunzi2": "江东已平，中原动荡，直取许昌。",
	"#zhiba_re_sunben1": "我的霸业才刚刚开始。",
	"#zhiba_re_sunben2": "汝是战是降，我皆奉陪。",
	"#reyingzi_re_sunben1": "有公瑾助我，可平天下。",
	"#reyingzi_re_sunben2": "所到之处，战无不胜。",
	"#yinghun_re_sunben1": "武烈之魂，助我扬名。",
	"#yinghun_re_sunben2": "江东之主，众望所归。",
};

export const characterTitle = {
	re_sunben: "江东的小霸王",
};

export const rank = "bp";

export const rarity = "epic";
