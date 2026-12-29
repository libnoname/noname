import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	old_chenqun: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["dingpin", "oldfaen"],
		dieAudios: ["chenqun"],
		clans: ["颍川陈氏"],
	},
};

export const skill = {
	oldfaen: {
		audio: "faen",
		trigger: { global: ["turnOverAfter", "linkAfter"] },
		filter(event, player) {
			if (event.name == "link") {
				return event.player.isLinked();
			}
			return true;
		},
		check(event, player) {
			return get.attitude(player, event.player) > 0;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			await trigger.player.draw();
		},
		ai: {
			expose: 0.2,
		},
		global: "faen_global",
	},
};

export const translate = {
	old_chenqun: "旧陈群",
	old_chenqun_prefix: "旧",
	oldfaen: "法恩",
	oldfaen_info: "当一名角色翻面或横置后，你可以令其摸一张牌。",
};

export const characterTitle = {
	old_chenqun: "动仗名义",
};

export const rank = "d";
