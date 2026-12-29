import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_beimihu: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["zongkui", "guju", "baijia", "bingzhao"],
		isZhugong: true,
		names: "null|null",
	},
};

export const translate = {
	tw_beimihu: "TW卑弥呼",
	tw_beimihu_prefix: "TW",
	"#tw_beimihu:die": "鬼道破灭，我有何寄托？",
	"#zongkui_tw_beimihu1": "不要抵抗，接受我的操纵吧。",
	"#zongkui_tw_beimihu2": "当我的傀儡，你将受益良多。",
	"#guju_tw_beimihu1": "你还没有见过真正的恐惧。",
	"#guju_tw_beimihu2": "这些，你就感到害怕了吗？",
	"#baijia_tw_beimihu1": "没有人能阻止我的觉醒。",
	"#baijia_tw_beimihu2": "哼哼哼……这才是我的真面目。",
	"#bmcanshi_tw_beimihu1": "此患不足为惧，可蚕食而尽。",
	"#bmcanshi_tw_beimihu2": "小则蚕食，大则溃坝。",
};

export const characterTitle = {
	tw_beimihu: "邪马台的女王",
};

export const rank = "am";

export const rarity = "legend";
