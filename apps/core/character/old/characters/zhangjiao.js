import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhangjiao: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["leiji", "guidao", "huangtian"],
		isZhugong: true,
	},
};

export const translate = {
	"#zhangjiao:die": "黄天，也死了……",
	"#leiji1": "雷公助我！",
	"#leiji2": "以我之真气，合天地之造化！",
	"#guidao1": "哼哼哼哼~",
	"#guidao2": "天下大势，为我所控。",
	"#huangtian2_zhangjiao1": "岁在甲子，天下大吉！",
	"#huangtian2_zhangjiao2": "苍天已死，黄天当立！",
};
