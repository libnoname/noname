import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_liubiao: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["zishou", "rezongshi"],
	},
};

export const translate = {
	re_liubiao: "手杀界刘表",
	re_liubiao_prefix: "手杀界",
	"#re_liubiao:die": "垂垂老矣，已忘壮年雄心……",
	"#zishou_re_liubiao1": "忍时待机，以期坐收渔利！",
	"#zishou_re_liubiao2": "按兵不动，徐图荆襄霸业！",
	"#rezongshi1": "这天下，尽是大汉疆土！",
	"#rezongshi2": "汉室之威，犹然彰存！",
};

export const characterTitle = {
	re_liubiao: "跨蹈汉南",
};

export const rank = "bp";

export const rarity = "epic";
