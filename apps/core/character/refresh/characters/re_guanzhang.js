import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_guanzhang: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["fuhun", "retongxin"],
		names: "关|兴-张|苞",
	},
};

export const skill = {
	//界关张……
	retongxin: {
		mod: {
			attackRange: (player, num) => num + 2,
		},
	},
};

export const translate = {
	re_guanzhang: "界关兴张苞",
	re_guanzhang_prefix: "界",
	retongxin: "同心",
	retongxin_info: "锁定技，你的攻击范围+2。",
	"#re_guanzhang:die": "马革裹尸，九泉之下无愧见父……",
};

export const characterTitle = {
	re_guanzhang: "将门虎子",
};

export const rank = "b";
