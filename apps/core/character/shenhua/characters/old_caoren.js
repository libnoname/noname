import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	old_caoren: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["jushou"],
		dieAudios: ["new_caoren"],
	},
};

export const skill = {
	jushou: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		check(event, player) {
			return event.player.hp + player.countCards("h") < 4;
		},
		async content(event, trigger, player) {
			await player.draw(3);
			await player.turnOver();
		},
	},
	moon_jushou: {
		audio: "xinjushou",
		trigger: { player: "phaseJieshuBegin" },
		check(event, player) {
			return event.player.hp + player.countCards("h") < 4;
		},
		async content(event, trigger, player) {
			await player.draw();
			await player.turnOver();
		},
	},
};

export const translate = {
	old_caoren: "曹仁",
	jushou: "据守",
	moon_jushou: "据守",
	jushou_info: "结束阶段，你可以摸三张牌并翻面。",
	moon_jushou_info: "结束阶段，你可以摸一张牌并翻面。",
	"#jushou1": "我先休息一会！",
	"#jushou2": "尽管来吧！",
	"#new_caoren:die": "实在是守不住了……",
};

export const characterTitle = {
	old_caoren: "大将军",
};

export const rank = "d";

export const rarity = "junk";
