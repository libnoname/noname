import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_zhangliao: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["mubing", "ziqu", "diaoling"],
	},
};

export const translate = {
	"#sp_zhangliao:die": "孤军难鸣，进退维谷……",
	"#mubing1": "兵者，不唯在精，亦在广。",
	"#mubing2": "男儿当从军，功名马上取。",
	"#ziqu1": "兵马已动，尔等速将粮草缴来。",
	"#ziqu2": "留财不留命，留命不留财。",
	"#diaoling1": "兵甲已足，当汇集三军。",
	"#diaoling2": "临军告急，当遣将急援。",
};

export const rank = "bm";

export const rarity = "junk";
