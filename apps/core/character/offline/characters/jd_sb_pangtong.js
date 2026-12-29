import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jd_sb_pangtong: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["jdlianhuan", "oldniepan"],
		tempname: ["sb_pangtong"],
		dieAudios: ["sb_pangtong"],
	},
};

export const skill = {
	//九鼎-庞统
	jdlianhuan: {
		audio: "sblianhuan",
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			return event.card.name === "tiesuo" && !event.target.isLinked() && event.target.countCards("he");
		},
		direct: true,
		async content(event, trigger, player) {
			const target = trigger.target;
			player.discardPlayerCard(target, "he", get.prompt("jdlianhuan", target)).logSkill = ["jdlianhuan", target];
		},
		group: "jdlianhuan_lianhuan",
		subSkill: {
			lianhuan: {
				audio: "sblianhuan",
				inherit: "lianhuan",
				prompt: "将♣手牌当作【铁索连环】使用或重铸",
			},
		},
	},
};

export const translate = {
	jd_sb_pangtong: "九鼎庞统",
	jd_sb_pangtong_prefix: "九鼎",
	jdlianhuan: "连环",
	jdlianhuan_info: "①你可以将♣手牌当作【铁索连环】使用或重铸。②当你使用【铁索连环】指定一名未横置角色为目标后，你可以弃置其一张牌。",
};

export const characterTitle = {
	jd_sb_pangtong: "计澜锦绣",
};

export const rank = "b";

export const rarity = "rare";
