import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	huangyueying: {
		sex: "female",
		group: "shu",
		hp: 3,
		skills: ["jizhi", "qicai"],
	},
};

export const skill = {
	jizhi: {
		audio: 2,
		audioname: ["jianyong"],
		audioname2: {
			new_simayi: "rejizhi_new_simayi",
		},
		trigger: { player: "useCard" },
		frequent: true,
		preHidden: true,
		filter(event) {
			return get.type(event.card) === "trick";
		},
		async content(event, trigger, player) {
			await player.draw({ nodelay: true });
		},
		ai: {
			threaten: 1.4,
			noautowuxie: true,
		},
	},
	qicai: {
		mod: {
			targetInRange(card, player, target, now) {
				if (["trick", "delay"].includes(get.type(card))) {
					return true;
				}
			},
		},
	},
};

export const translate = {
	huangyueying: "黄月英",
	jizhi: "集智",
	qicai: "奇才",
	jizhi_info: "当你使用普通锦囊牌时，你可以摸一张牌。",
	qicai_info: "锁定技，你使用锦囊牌无距离限制。",
	"#jizhi1": "哼哼~",
	"#jizhi2": "哼~",
	"#huangyueying:die": "亮……",
};

export const characterTitle = {
	huangyueying: "归隐的杰女",
};

export const characterIntro = {
	huangyueying: "荆州沔南白水人，沔阳名士黄承彦之女，诸葛亮之妻，诸葛瞻之母。容貌甚丑，而有奇才：上通天文，下察地理，韬略近于诸书无所不晓，诸葛亮在南阳闻其贤而迎娶。",
};

export const rank = "c";

export const rarity = "junk";
