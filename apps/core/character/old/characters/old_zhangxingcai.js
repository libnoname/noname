import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	old_zhangxingcai: {
		sex: "female",
		group: "shu",
		hp: 3,
		skills: ["oldshenxian", "qiangwu"],
		dieAudios: ["zhangxingcai"],
	},
};

export const skill = {
	oldshenxian: {
		audio: "shenxian",
		inherit: "shenxian",
	},
};

export const translate = {
	old_zhangxingcai: "旧张星彩",
	old_zhangxingcai_prefix: "旧",
};

export const characterTitle = {
	old_zhangxingcai: "将门红妆",
};
