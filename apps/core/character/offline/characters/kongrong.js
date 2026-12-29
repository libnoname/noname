import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	kongrong: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["zymingshi", "lirang"],
	},
};

export const skill = {
	//战役篇孔融
	zymingshi: {
		audio: "mingshi",
		forced: true,
		trigger: { target: "useCardToBefore" },
		priority: 15,
		filter(event, player) {
			if (!player.hasEmptySlot(2)) {
				return false;
			}
			if (event.card.name !== "sha") {
				return false;
			}
			return game.hasNature(event.card);
		},
		async content(event, trigger, player) {
			trigger.cancel();
		},
		ai: {
			effect: {
				target(card, player, target) {
					if (card.name === "sha" && game.hasNature(card) && target.hasEmptySlot(2)) {
						return "zeroplayertarget";
					}
					if (get.subtype(card) === "equip2" && target.isEmpty(2)) {
						return [0.6, -0.8];
					}
				},
			},
		},
	},
};

export const translate = {
	zymingshi: "名士",
	zymingshi_info: "锁定技，若你有空置的防具栏，属性【杀】对你无效。",
	kongrong: "战役篇孔融",
	kongrong_prefix: "战役篇",
	"#kongrong:die": "覆巢之下，岂有完卵……",
};

export const characterTitle = {
	kongrong: "凛然重义",
};

export const rank = "c";

export const rarity = "junk";
