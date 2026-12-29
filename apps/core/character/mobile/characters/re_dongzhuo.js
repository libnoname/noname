import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_dongzhuo: {
		sex: "male",
		group: "qun",
		hp: 8,
		skills: ["rejiuchi", "roulin", "benghuai", "baonue"],
		isZhugong: true,
	},
};

export const skill = {
	rejiuchi: {
		group: ["jiuchi"],
		audioname: ["re_dongzhuo"],
		trigger: { source: "damage" },
		forced: true,
		popup: false,
		locked: false,
		audio: "jiuchi",
		filter(event, player) {
			return event.card && event.card.name == "sha" && event.getParent(2).jiu == true && !player.isTempBanned("benghuai");
		},
		async content(event, trigger, player) {
			player.logSkill("rejiuchi");
			player.tempBanSkill("benghuai");
		},
	},
};

export const translate = {
	re_dongzhuo: "手杀界董卓",
	re_dongzhuo_prefix: "手杀界",
	rejiuchi: "酒池",
	rejiuchi_info: `你可以将一张黑桃手牌当做【酒】使用。当你于回合内使用带有【酒】效果的【杀】造成伤害时，你令你的${get.poptip("benghuai")}失效直到回合结束。`,
	"#re_dongzhuo:die": "竖子，竟敢反我！",
};

export const characterTitle = {
	re_dongzhuo: "魔王",
};

export const rank = "bp";
