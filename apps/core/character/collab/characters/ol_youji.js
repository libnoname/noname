import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_youji: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["olyouji"],
	},
};

export const skill = {
	olyouji: {
		audio: true,
		trigger: { player: "phaseDrawBegin2" },
		filter(event, player) {
			return game.roundNumber > 0 && !event.numFixed;
		},
		forced: true,
		async content(event, trigger, player) {
			trigger.num += Math.min(5, game.roundNumber);
		},
	},
};

export const translate = {
	ol_youji: "酉鸡",
	olyouji: "酉鸡",
	olyouji_info: "锁定技，摸牌阶段，你多摸X张牌（X为游戏轮数且至多为5）。",
	"#olyouji": "鸡豚之息，虽微渐厚。",
	"#ol_youji:die": "杀鸡取卵，不可取呀……",
};

export const characterTitle = {
	ol_youji: "十二生肖",
};

export const rank = "bp";

export const rarity = "legend";
