import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_caozhi: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["reluoying", "rejiushi", "chengzhang"],
	},
};

export const translate = {
	re_caozhi: "手杀界曹植",
	re_caozhi_prefix: "手杀界",
	"#re_caozhi:die": "先民谁不死，知命复何忧？",
	"#reluoying1": "转蓬离本根，飘摇随长风。",
	"#reluoying2": "高树多悲风，海水扬其波。",
	"#rejiushi1": "乐饮过三爵，缓带倾庶羞。",
	"#rejiushi2": "归来宴平乐，美酒斗十千。",
	"#chengzhang1": "弦急悲声发，聆我慷慨言。",
	"#chengzhang2": "盛时不再来，百年忽我遒。",
};

export const characterTitle = {
	re_caozhi: "八斗之才",
};

export const rank = "b";

export const rarity = "rare";
