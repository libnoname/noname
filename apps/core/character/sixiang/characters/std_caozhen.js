import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_caozhen: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["stdsidi"],
	},
};

export const skill = {
	//曹真
	stdsidi: {
		audio: "sidi",
		trigger: { global: "respond" },
		frequent: true,
		filter: event => event.card?.name == "sha",
		async content(event, trigger, player) {
			await player.draw();
		},
	},
};

export const translate = {
	std_caozhen: "标曹真",
	std_caozhen_prefix: "标",
	stdsidi: "司敌",
	stdsidi_info: "当有角色打出【杀】时，你可以摸一张牌。",
};

export const characterTitle = {
	std_caozhen: "虎年春节",
};

export const rank = "b";

export const rarity = "rare";
