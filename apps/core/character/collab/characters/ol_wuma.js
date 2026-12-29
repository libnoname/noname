import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_wuma: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["olwuma"],
	},
};

export const skill = {
	olwuma: {
		audio: true,
		trigger: { target: "useCardToTargeted" },
		filter(event, player) {
			return event.player !== player && get.type2(event.card) === "trick";
		},
		forced: true,
		async content(event, trigger, player) {
			await player.draw();
		},
		group: ["olwuma_turn", "olwuma_skip"],
		subSkill: {
			turn: {
				audio: "olwuma",
				trigger: { player: "turnOverBefore" },
				filter(event, player) {
					return !player.isTurnedOver();
				},
				forced: true,
				async content(event, trigger, player) {
					trigger.cancel();
				},
			},
			skip: {
				audio: "olwuma",
				trigger: {
					player: ["phaseAnySkipped", "phaseAnyCancelled"],
				},
				forced: true,
				async content(event, trigger, player) {
					game.log(player, "恢复了", trigger.name);
					player[trigger.name]();
				},
			},
		},
	},
};

export const translate = {
	ol_wuma: "午马",
	olwuma: "午马",
	olwuma_info: "锁定技。①你不能被翻面。②你的阶段不会被跳过。③当你成为其他角色使用锦囊牌的目标后，你摸一张牌。",
	"#olwuma": "有我在，必成功！",
	"#ol_wuma:die": "马有失蹄啊……",
};

export const characterTitle = {
	ol_wuma: "十二生肖",
};

export const rank = "a";

export const rarity = "legend";
