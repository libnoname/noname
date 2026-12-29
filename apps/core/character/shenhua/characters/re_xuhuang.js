import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_xuhuang: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["duanliang", "jiezi"],
	},
};

export const skill = {
	jiezi: {
		trigger: { global: ["phaseDrawSkipped", "phaseDrawCancelled"] },
		audio: 2,
		forced: true,
		filter(event, player) {
			return event.player != player;
		},
		async content(event, trigger, player) {
			await player.draw();
		},
	},
	gzduanliang: {
		audio: "duanliang1",
		audioname: ["re_xuhuang"],
		group: ["duanliang1", "duanliang2"],
		ai: {
			threaten: 1.2,
		},
	},
	duanliang: {
		audio: "duanliang1",
		audioname: ["re_xuhuang"],
		group: ["duanliang1", "duanliang3"],
		ai: {
			threaten: 1.2,
		},
	},
	duanliang1: {
		audio: 2,
		audioname: ["re_xuhuang"],
		enable: "chooseToUse",
		sourceSkill: "duanliang",
		filterCard(card) {
			if (get.type(card) != "basic" && get.type(card) != "equip") {
				return false;
			}
			return get.color(card) == "black";
		},
		filter(event, player) {
			return player.countCards("hes", { type: ["basic", "equip"], color: "black" });
		},
		position: "hes",
		viewAs: { name: "bingliang" },
		prompt: "将一黑色的基本牌或装备牌当兵粮寸断使用",
		check(card) {
			return 6 - get.value(card);
		},
		ai: {
			order: 9,
		},
	},
	duanliang2: {
		mod: {
			targetInRange(card, player, target) {
				if (card.name == "bingliang") {
					if (get.distance(player, target) <= 2) {
						return true;
					}
				}
			},
		},
	},
	duanliang3: {
		mod: {
			targetInRange(card, player, target) {
				if (card.name == "bingliang") {
					if (target.countCards("h") >= player.countCards("h")) {
						return true;
					}
				}
			},
		},
	},
};

export const translate = {
	re_xuhuang: "徐晃",
	duanliang: "断粮",
	duanliang1: "断粮",
	jiezi: "截辎",
	jiezi_info: "锁定技，其他角色跳过摸牌阶段后，你摸一张牌。",
	duanliang_info: "你可以将一张黑色基本牌或装备牌当做【兵粮寸断】使用；若一名角色的手牌数大于或等于你的手牌数，则你对其使用【兵粮寸断】没有距离限制。",
	gzduanliang: "断粮",
	gzduanliang_info: "你可以将一张黑色基本牌或黑色装备牌当【兵粮寸断】使用；你可以对距离为2的角色使用【兵粮寸断】。",
	"#duanliang1_re_xuhuang1": "粮不三载，敌军已犯行军大忌。",
	"#duanliang1_re_xuhuang2": "断敌粮秣，此战可胜。",
	"#jiezi1": "因粮于敌，故军食可足也。",
	"#jiezi2": "食敌一钟，当吾二十钟。",
	"#re_xuhuang:die": "敌军防备周全，是吾轻敌……",
};

export const characterTitle = {
	re_xuhuang: "周亚夫之风",
};

export const rank = "bm";

export const rarity = "rare";
