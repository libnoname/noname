import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	liuzan: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["fenyin"],
	},
};

export const skill = {
	fenyin: {
		locked: false,
		mod: {
			aiOrder(player, card, num) {
				if (typeof card == "object" && player == _status.currentPhase) {
					var evt = player.getLastUsed();
					if (evt && evt.card && get.color(evt.card) != "none" && get.color(card) != "none" && get.color(evt.card) != get.color(card)) {
						return num + 10;
					}
				}
			},
		},
		audio: 2,
		trigger: { player: "useCard" },
		frequent: true,
		//usable:3,
		filter(event, player) {
			if (_status.currentPhase != player) {
				return false;
			}
			var color2 = get.color(event.card);
			player.addTip("fenyin", "奋音 " + get.translation(color2), true);
			var evt = player.getLastUsed(1);
			if (!evt) {
				return false;
			}
			var color1 = get.color(evt.card);
			return color1 && color2 && color1 != "none" && color2 != "none" && color1 != color2;
		},
		async content(event, trigger, player) {
			player.draw("nodelay");
		},
		ai: {
			threaten: 3,
		},
	},
};

export const translate = {
	liuzan: "手杀留赞",
	liuzan_prefix: "手杀",
	fenyin: "奋音",
	fenyin_info: "你的回合内，当你使用牌时，若此牌与你于此回合内使用的上一张牌的颜色不同，则你可以摸一张牌。",
	"#fenyin1": "披发亢歌，至死不休！",
	"#fenyin2": "力不竭，战不止！",
	"#liuzan:die": "今病困若此，固命也……",
};

export const characterTitle = {
	liuzan: "啸天亢声",
};

export const rank = "bm";

export const rarity = "junk";
