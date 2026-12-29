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
	"#fuhun_re_guanzhang1": "擎刀执矛，以效先父之法！",
	"#fuhun_re_guanzhang2": "苍天在上，儿必不堕父亲威名！",
	"#wusheng_re_guanzhang1": "青龙驰骋，恍若汉寿再世。",
	"#wusheng_re_guanzhang2": "偃月幽光，恰如武圣冲阵。",
	"#paoxiao_re_guanzhang1": "桓侯之子，当效父之勇烈！",
	"#paoxiao_re_guanzhang2": "蛇矛在手，谁敢与我一战！",
};

export const characterTitle = {
	re_guanzhang: "将门虎子",
};

export const rank = "b";

export const rarity = "rare";
