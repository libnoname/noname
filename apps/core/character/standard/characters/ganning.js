import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ganning: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["qixi"],
	},
};

export const skill = {
	qixi: {
		audio: 2,
		audioname: ["re_ganning"],
		audioname2: { re_heqi: "duanbing_heqi" },
		enable: "chooseToUse",
		filterCard(card) {
			return get.color(card) === "black";
		},
		position: "hes",
		viewAs: { name: "guohe" },
		viewAsFilter(player) {
			if (!player.hasCards("hes", { color: "black" })) {
				return false;
			}
		},
		prompt: "将一张黑色牌当过河拆桥使用",
		check(card) {
			return 4 - get.value(card);
		},
	},
};

export const translate = {
	ganning: "甘宁",
	qixi: "奇袭",
	qixi_info: "你可以将一张黑色牌当做【过河拆桥】使用。",
	"#qixi1": "接招吧！",
	"#qixi2": "你的牌太多啦！",
	"#ganning:die": "二十年后，又是一条好汉……",
};

export const characterTitle = {
	ganning: "锦帆游侠",
};

export const characterIntro = {
	ganning: "字兴霸，巴郡临江人，祖籍荆州南阳郡。为人勇猛刚强，忠心耿耿，勇往无前。曾带兵百人于二更奇袭曹营，大挫其锐气。",
};

export const rank = "d";

export const rarity = "junk";
