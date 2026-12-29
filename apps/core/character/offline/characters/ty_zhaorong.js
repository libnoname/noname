import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ty_zhaorong: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["tyyuantao"],
	},
};

export const skill = {
	//赵融
	tyyuantao: {
		trigger: {
			global: "useCard",
		},
		usable: 1,
		filter(event, player) {
			if (!event.targets.length) {
				return false;
			}
			return get.type(event.card) === "basic";
		},
		check(event, player) {
			return get.effect(event.targets[0], event.card, event.player, player) > 0 && player.hp > 2;
		},
		async content(event, trigger, player) {
			trigger.effectCount++;
			player.when({ global: "phaseEnd" }).step(async () => {
				await player.loseHp();
			});
		},
	},
};

export const translate = {
	ty_zhaorong: "赵融",
	tyyuantao: "援讨",
	tyyuantao_info: "每回合限一次，一名角色使用基本牌时，你可以令此牌额外结算一次，然后你于当前回合结束时失去1点体力。",
};

export const characterTitle = {
	ty_zhaorong: "从龙别督",
};

export const rank = "b";

export const rarity = "rare";
