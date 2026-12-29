import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_wangyi: {
		sex: "female",
		group: "wei",
		hp: 4,
		skills: ["zhenlie", "miji"],
	},
};

export const translate = {
	re_wangyi: "界王异",
	re_wangyi_prefix: "界",
	"#re_wangyi:die": "秘计不成，此城难守……",
	"#zhenlie_re_wangyi1": "女子，亦可有坚贞气节！",
	"#zhenlie_re_wangyi2": "品德端正，心中不移。",
	"#miji_re_wangyi1": "秘计已成，定助夫君得胜。",
	"#miji_re_wangyi2": "秘计在此，将军必凯旋而归。",
};

export const characterTitle = {
	re_wangyi: "决意的巾帼",
};

export const rank = "b";

export const rarity = "rare";
