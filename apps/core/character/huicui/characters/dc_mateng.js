import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_mateng: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["mashu", "dcxiongyi"],
		dieAudios: ["mateng"],
	},
};

export const skill = {
	//马腾
	dcxiongyi: {
		skillAnimation: true,
		animationColor: "gray",
		unique: true,
		enable: "phaseUse",
		audio: "xiongyi",
		limited: true,
		filterTarget: lib.filter.notMe,
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await game.asyncDraw([event.target, player], 3);
			if (
				game
					.getAllGlobalHistory("everything", evt => {
						return evt.name == event.name && evt.player == player;
					})
					.indexOf(event) == 0 &&
				player.isMinHp(true)
			) {
				if (player.isDamaged()) {
					await player.recover();
				}
			}
			player.addAdditionalSkill(event.name, "dcxiongyi_restore");
		},
		ai: {
			order: 1,
			result: {
				target: 1,
			},
		},
		subSkill: {
			restore: {
				trigger: {
					player: "dyingAfter",
				},
				charlotte: true,
				direct: true,
				filter(event, player) {
					return player.isIn();
				},
				async content(event, trigger, player) {
					game.log(player, "重置了", "#g【雄异】");
					player.restoreSkill("dcxiongyi");
					player.addAdditionalSkill("dcxiongyi", []);
				},
			},
		},
	},
};

export const translate = {
	dc_mateng: "新杀马腾",
	dc_mateng_prefix: "新杀",
	dcxiongyi: "雄异",
	dcxiongyi_info: "限定技，出牌阶段，你可以与一名其他角色各摸三张牌，然后若你体力值为全场唯一最少，你回复1点体力。当你脱离濒死状态后，你复原此技能并删去回复体力的效果。",
};

export const characterTitle = {
	dc_mateng: "驰骋西陲",
};

export const rank = "b";

export const rarity = "rare";
