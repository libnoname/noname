import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	liubiao: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["rezishou", "zongshi"],
	},
};

export const skill = {
	zongshi: {
		audio: 2,
		mod: {
			maxHandcard(player, num) {
				return num + game.countGroup();
			},
		},
	},
	zishou: {
		audio: 2,
		audioname: ["re_liubiao"],
		trigger: { player: "phaseDrawBegin2" },
		check(event, player) {
			return player.countCards("h") <= (player.hasSkill("zongshi") ? player.maxHp : player.hp - 2) || player.skipList.includes("phaseUse");
		},
		filter(event, player) {
			return !event.numFixed;
		},
		async content(event, trigger, player) {
			trigger.num += game.countGroup();
			player.addTempSkill("zishou2");
		},
		ai: {
			threaten: 1.5,
		},
	},
};

export const translate = {
	liubiao: "刘表",
	zishou: "自守",
	zongshi: "宗室",
	zishou_info: "摸牌阶段，你可以额外摸X张牌（X为场上势力数）。然后你于本回合的出牌阶段内使用的牌不能指定其他角色为目标。",
	zongshi_info: "锁定技，你的手牌上限+X（X为场上现存势力数）。",
	"#zishou1": "江河霸主，何惧之有？",
	"#zongshi1": "汉室百年，坚如磐石。",
	"#zongshi2": "宗室子弟，尽收民心。",
	"#liubiao:die": "优柔寡断，要不得啊……",
};

export const characterTitle = {
	liubiao: "跨蹈汉南",
};

export const characterIntro = {
	liubiao: "刘表，字景升，山阳郡高平（今山东微山）人。东汉末年名士，汉室宗亲，荆州牧，汉末群雄之一。",
};

export const rank = "bm";

export const rarity = "rare";
