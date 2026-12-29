import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	wn_chengyi: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["wn_dutan"],
	},
};

export const skill = {
	wn_dutan: {
		enable: "phaseUse",
		viewAs: {
			name: "juedou",
			isCard: true,
		},
		usable: 1,
		filterCard: () => false,
		selectCard: -1,
		selectTarget: [1, Infinity],
	},
};

export const translate = {
	wn_chengyi: "成宜",
	wn_dutan: "独探",
	wn_dutan_info: "出牌阶段限一次，你可以视为使用一张指定任意名角色的【决斗】。",
};

export const characterTitle = {
	wn_chengyi: "气高志远",
};

export const rank = "b";

export const rarity = "rare";
