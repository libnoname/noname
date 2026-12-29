import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_jianyong: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["olqiaoshui", "jyzongshi"],
		tempname: ["re_jianyong"],
		dieAudios: ["re_jianyong"],
	},
};

export const skill = {
	//界简雍
	olqiaoshui: {
		audio: "reqiaoshui",
		inherit: "reqiaoshui",
		filter(event, player) {
			return player.countCards("h") > 0;
		},
		async content(event, trigger, player) {
			const target = event.target;
			const result = await player.chooseToCompare(target).forResult();
			if (result.bool) {
				player.addTempSkill("olqiaoshui_target", { player: "phaseUseAfter" });
			} else {
				player.addTempSkill("qiaoshui2");
				player.addTempSkill("olqiaoshui_used");
				player.tempBanSkill("olqiaoshui");
			}
		},
		subSkill: {
			used: {
				charlotte: true,
				mark: true,
				marktext: '<span style="text-decoration: line-through;">说</span>',
				intro: { content: "被迫闭嘴" },
			},
			target: {
				audio: "olqiaoshui",
				inherit: "qiaoshui3",
				sourceSkill: "olqiaoshui",
			},
		},
	},
};

export const translate = {
	ol_jianyong: "OL界简雍",
	ol_jianyong_prefix: "OL界",
	olqiaoshui: "巧说",
	olqiaoshui_info: "出牌阶段，你可与一名其他角色拼点。若你赢，你本回合使用下一张基本牌或普通锦囊牌时，可以为此牌增加或减少一个目标；若你没赢，此技能于本回合失效且本回合你不能使用锦囊牌。",
};

export const characterTitle = {
	ol_jianyong: "悠游风议",
};

export const rank = "bp";

export const rarity = "epic";
