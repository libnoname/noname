import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_niujin: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["recuorui", "reliewei"],
	},
};

export const skill = {
	//牛金
	recuorui: {
		audio: 2,
		enable: "phaseUse",
		limited: true,
		skillAnimation: true,
		animationColor: "thunder",
		filter(event, player) {
			return player.hp > 0 && game.hasPlayer(current => current !== player && current.hasGainableCards(player, "h"));
		},
		filterTarget(card, player, target) {
			return target !== player && target.hasGainableCards(player, "h");
		},
		selectTarget() {
			return [1, _status.event.player.hp];
		},
		async content(event, trigger, player) {
			if (event.num === 0) {
				player.awakenSkill(event.name);
			}
			await player.gainPlayerCard({
				target: event.target,
				forced: true,
				position: "h",
			});
		},
		ai: {
			order: 10,
			result: {
				player: 1,
				target(player, target) {
					if (target.hasSkillTag("noh")) {
						return 0;
					}
					return -1;
				},
			},
		},
	},
	reliewei: {
		audio: 2,
		trigger: { global: "dying" },
		filter(event, player) {
			return player === _status.currentPhase || player.getHistory("useSkill", evt => evt.skill === "reliewei").length < player.getHp();
		},
		frequent: true,
		async content(event, trigger, player) {
			await player.draw();
		},
	},
};

export const translate = {
	re_niujin: "新杀牛金",
	re_niujin_prefix: "新杀",
	recuorui: "摧锐",
	recuorui_info: "限定技，出牌阶段，你可以依次获得至多X名角色的各一张手牌（X为你的体力值）。",
	reliewei: "裂围",
	reliewei_info: "每回合限Y次，当有角色进入濒死状态时，你可以摸一张牌（Y为你的体力值，若当前回合角色为你，则Y为Infinity）。",
	"#recuorui1": "挫其锐气，折其旌旗。",
	"#recuorui2": "摧折锐气，未战先衰。",
	"#reliewei1": "都给我交出来！",
	"#reliewei2": "还有点用，暂且饶你一命！",
	"#re_niujin:die": "这酒有毒！",
};

export const characterTitle = {
	re_niujin: "新杀牛金",
};

export const rank = "bm";

export const rarity = "rare";
