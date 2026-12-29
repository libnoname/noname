import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xurong: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["xinfu_xionghuo", "xinfu_shajue"],
	},
};

export const translate = {
	xurong: "徐荣",
	"#xurong:die": "此生无悔，心中无愧……",
	"#xinfu_xionghuo1": "此镬加之于你，定有所伤！",
	"#xinfu_xionghuo2": "凶镬沿袭，怎会轻易无伤？",
	"#xinfu_shajue1": "杀伐决绝，不留后患。",
	"#xinfu_shajue2": "吾即出，必绝之！",
};

export const characterTitle = {
	xurong: "玄菟战魔",
};

export const characterIntro = {
	xurong: "徐荣（？－192年），玄菟人（一说为辽东襄平人，《公孙度传》中说公孙度本辽东襄平人，迁居玄菟，为同郡徐荣所举，任辽东太守。同郡当是同“玄菟”郡），东汉末年将领。本为中郎将，曾向董卓推举同郡出身的公孙度出任辽东太守。于汴水之战中击败曹操的独立追击军，以及在梁东之战中击败孙坚的部队。在董卓死后，受司徒王允的命令与李傕、郭汜交战，因部将胡珍投降，寡不敌众，于新丰之战被击败，战死在乱军之中。",
};

export const rank = "bp";

export const rarity = "rare";
