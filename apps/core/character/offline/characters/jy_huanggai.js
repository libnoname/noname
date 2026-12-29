import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jy_huanggai: {
		sex: "male",
		group: "wu",
		hp: 4,
		maxHp: 5,
		skills: ["jyliezhou", "jyzhaxiang"],
	},
};

export const skill = {
	// 黄盖
	jyliezhou: {
		trigger: { source: ["damageBegin1", "damageSource"] },
		filter(event, player, name) {
			return name === "damageBegin1" || (event.checkJyliezhou && event.num > 0);
		},
		forced: true,
		async content(event, trigger, player) {
			if (event.triggername === "damageBegin1") {
				game.setNature(trigger, "fire");
			} else {
				await player.draw(trigger.num);
			}
		},
	},
	jyzhaxiang: {
		enable: "phaseUse",
		usable: 1,
		async content(event, trigger, player) {
			await player.loseMaxHp();
			player.addTempSkill(`${event.name}_effect`);
		},
		ai: {
			order: 8,
			result: {
				player(player) {
					if (!player.hasCard(card => get.tag(card, "damage") && get.type(card) !== "delay" && player.hasValueTarget(card), "hs") || player.hasSkill("jyzhaxiang_effect") || player.maxHp <= 3) {
						return 0;
					}
					return player.isHealthy() ? 0 : 1;
				},
			},
			halfneg: true,
		},
		subSkill: {
			effect: {
				charlotte: true,
				trigger: { player: "useCard" },
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					trigger.directHit.addArray(game.filterPlayer());
				},
				ai: {
					threaten: 1.5,
					directHit_ai: true,
				},
			},
		},
	},
};

export const translate = {
	jy_huanggai: "荆扬黄盖",
	jy_huanggai_prefix: "荆扬",
	jyliezhou: "烈舟",
	jyliezhou_info: "锁定技，你造成的伤害均视为火焰伤害；当你对一名角色造成伤害后，若其受到此伤害时已横置，你摸X张牌（X为伤害值）。",
	jyzhaxiang: "诈降",
	jyzhaxiang_info: "出牌阶段限一次，你可以减少1点体力上限，然后你本回合使用牌不能被响应。",
};

export const characterTitle = {
	jy_huanggai: "以身证道",
};

export const rank = "c";

export const rarity = "rare";
