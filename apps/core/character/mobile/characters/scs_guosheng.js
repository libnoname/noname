import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	scs_guosheng: {
		sex: "male",
		group: "qun",
		hp: 0,
		skills: ["scsniqu"],
		isUnseen: true,
		trashBin: ["sex:male_castrated"],
	},
};

export const skill = {
	//郭胜
	scsniqu: {
		audio: 1,
		enable: "phaseUse",
		usable: 1,
		filterTarget: true,
		selectTarget: 1,
		async content(event, trigger, player) {
			const target = event.target;
			await target.damage("fire");
		},
		ai: {
			expose: 0.2,
			order: 5,
			result: {
				target(player, target) {
					return get.damageEffect(target, player, target, "fire") / 10;
				},
			},
		},
	},
};

export const translate = {
	scs_guosheng: "郭胜",
	scsniqu: "逆取",
	scsniqu_info: "出牌阶段限一次。你可以对一名角色造成1点火焰伤害。",
	"#scsniqu1": "离心离德，为吾等所不容！",
};

export const characterTitle = {
	scs_guosheng: "毋同岁凤",
};

export const rank = "bm";

export const rarity = "rare";
