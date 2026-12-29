import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ns_simazhao: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["nszhaoxin", "nsxiuxin", "nsshijun"],
		names: "司马|昭",
	},
};

export const skill = {
	nsshijun: {
		trigger: { source: "damageBegin" },
		forced: true,
		async content(event, trigger, player) {
			trigger.num++;
			trigger.nsshijun = true;
		},
		subSkill: {
			hp: {
				trigger: { source: "damageAfter" },
				silent: true,
				filter(event) {
					return event.nsshijun;
				},
				async content(event, trigger, player) {
					await player.loseHp();
				},
			},
		},
		group: "nsshijun_hp",
		ai: {
			halfneg: true,
		},
	},
	nszhaoxin: {
		mark: true,
		intro: {
			mark(dialog, content, player) {
				var hs = player.getCards("h");
				if (hs.length) {
					dialog.addSmall(hs);
				} else {
					dialog.addText("无手牌");
				}
			},
			content(content, player) {
				var hs = player.getCards("h");
				if (hs.length) {
					return get.translation(hs);
				} else {
					return "无手牌";
				}
			},
		},
		locked: true,
		ai: {
			neg: true,
		},
	},
	nsxiuxin: {
		mod: {
			targetEnabled(card, player, target) {
				var suit = get.suit(card);
				if (suit && !target.countCards("h", { suit: suit })) {
					return false;
				}
			},
		},
	},
};

export const translate = {
	ns_simazhao: "司马昭",
	nszhaoxin: "昭心",
	nszhaoxin_info: "锁定技，你始终展示手牌。",
	nsxiuxin: "修穆",
	nsxiuxin_info: "锁定技，若你没有某种花色的手牌，你不能成为这种花色的牌的目标。",
	nsshijun: "弑君",
	nsshijun_info: "锁定技，你造成伤害时，你令此伤害+1，并在结算后失去1点体力。",
};

export const characterTitle = {
	ns_simazhao: "#r一纸载春秋",
};

export const rank = "b";

export const rarity = "rare";
