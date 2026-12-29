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
	"#jiuchi_re_dongzhuo1": "无酒不欢，来来来，再饮，再饮！",
	"#jiuchi_re_dongzhuo2": "黄金美酒夜光杯，舍我其谁啊，哈哈哈哈哈哈！",
	"#roulin_re_dongzhuo1": "美女，美酒，美食，嘿嘿，尽我享用！",
	"#roulin_re_dongzhuo2": "嗯啊，尽享天下美味，哼哼哼哼哈哈哈哈！",
	"#benghuai_re_dongzhuo1": "什么礼制纲常，我说的就是纲常！",
	"#benghuai_re_dongzhuo2": "谁有权力，谁掌生死！",
	"#baonue2_re_dongzhuo1": "不施严法，怎治乱民，休得啰嗦！",
	"#baonue2_re_dongzhuo2": "天子在我手里，我怕谁！",
};

export const characterTitle = {
	re_dongzhuo: "魔王",
};

export const rank = "bp";

export const rarity = "epic";
