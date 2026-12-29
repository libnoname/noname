import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	huangzu: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["wangong"],
	},
};

export const skill = {
	//黄祖
	wangong: {
		audio: 2,
		trigger: { player: "useCard" },
		forced: true,
		filter(event, player) {
			return get.type(event.card, null, false) == "basic";
		},
		async content(event, trigger, player) {
			player.addSkill("wangong2");
		},
	},
	wangong2: {
		trigger: { player: "useCard1" },
		forced: true,
		popup: false,
		firstDo: true,
		charlotte: true,
		sourceSkill: "wangong",
		async content(event, trigger, player) {
			player.removeSkill("wangong2");
			if (trigger.card.name === "sha") {
				trigger.baseDamage++;
			}
		},
		mod: {
			cardUsable(card) {
				if (card.name == "sha") {
					return Infinity;
				}
			},
			targetInRange(card) {
				if (card.name == "sha") {
					return true;
				}
			},
		},
		mark: true,
		intro: {
			content: "使用【杀】无距离和次数限制且伤害+1",
		},
	},
};

export const translate = {
	huangzu: "OL黄祖",
	huangzu_prefix: "OL",
	wangong: "挽弓",
	wangong2: "挽弓",
	wangong_info: "锁定技，当你使用基本牌时，你获得如下效果：当你使用下一张牌时，若此牌为【杀】，则此牌无次数和距离限制且伤害+1。",
	"#wangong1": "强弓挽之，以射长箭！",
	"#wangong2": "挽弓如月，克定江夏！",
	"#huangzu:die": "命也……势也……",
};

export const characterTitle = {
	huangzu: "虎踞江夏",
};

export const rank = "b";

export const rarity = "rare";
