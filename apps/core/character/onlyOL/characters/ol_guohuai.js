import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_guohuai: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["oljingce"],
	},
};

export const skill = {
	//OL界郭淮
	oljingce: {
		audio: 2,
		inherit: "rejingce",
		trigger: { global: "phaseUseEnd" },
		group: "oljingce_add",
		subSkill: {
			add: {
				trigger: { player: "loseEnd" },
				silent: true,
				firstDo: true,
				filter(event, player) {
					if (_status.currentPhase !== player) {
						return false;
					}
					if (event.getParent().name != "useCard") {
						return false;
					}
					const list = player.getStorage("oljingce_effect");
					return event.cards.some(card => !list.includes(get.suit(card, player)));
				},
				async content(event, trigger, player) {
					const effect = "oljingce_effect";
					player.addTempSkill(effect);
					player.markAuto(
						effect,
						trigger.cards.map(card => get.suit(card, player))
					);
					player.storage[effect].sort((a, b) => lib.suit.indexOf(b) - lib.suit.indexOf(a));
					player.addTip(effect, get.translation(effect) + player.getStorage(effect).reduce((str, suit) => str + get.translation(suit), ""));
				},
			},
			effect: {
				charlotte: true,
				onremove(player, skill) {
					delete player.storage[skill];
					player.removeTip(skill);
				},
				intro: { content: "当前已使用花色：$" },
				mod: {
					maxHandcard(player, num) {
						return num + player.getStorage("oljingce_effect").length;
					},
				},
			},
		},
	},
};

export const translate = {
	ol_guohuai: "OL界郭淮",
	ol_guohuai_prefix: "OL界",
	oljingce: "精策",
	oljingce_info: "当你于回合内首次使用某种花色的手牌时，你的手牌上限+1。一名角色的出牌阶段结束时，你可以摸X张牌（X为你本阶段内使用过的牌的类型数）。",
	"#oljingce1": "此地薄弱，当加强防御。",
	"#oljingce2": "诸葛小计，吾早已预料。",
	"#ol_guohuai:die": "无五子，亦无淮也……",
};

export const characterTitle = {
	ol_guohuai: "垂问秦雍",
};

export const rank = "b";

export const rarity = "rare";
