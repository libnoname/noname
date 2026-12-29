import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xin_yuanshao: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["reluanji", "xueyi"],
		isZhugong: true,
	},
};

export const translate = {
	xin_yuanshao: "手杀界袁绍",
	xin_yuanshao_prefix: "手杀界",
	"#xin_yuanshao:die": "袁门不幸啊！",
	"#reluanji1": "万箭穿心，灭其士气！",
	"#reluanji2": "卿当与本公同心戮力，共安社稷！",
	"#xueyi1": "名门侍周，朝野敬仰。",
	"#xueyi2": "吾乃名门望族，岂能与汝等为伍？",
};

export const characterTitle = {
	xin_yuanshao: "高贵的名门",
};

export const rank = "c";

export const rarity = "rare";
