import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yy_yuanshao: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["yysudi", "yyqishe", "yylinzhen"],
		isZhugong: true,
	},
};

export const skill = {
	//袁绍
	yysudi: {
		trigger: { global: ["useCardAfter", "respondAfter"] },
		filter(event, player) {
			if (!Array.isArray(event.respondTo) || event.respondTo[0] !== player) {
				return false;
			}
			return event.player.inRange(player);
		},
		forced: true,
		logTarget: "player",
		async content(event, trigger, player) {
			await player.draw();
		},
	},
	yyqishe: {
		trigger: {
			global: "phaseBefore",
			player: ["enterGame", "phaseJieshuBegin"],
		},
		filter(event, player) {
			return event.name !== "phase" || game.phaseNumber === 0;
		},
		frequent: true,
		async cost(event, trigger, player) {
			if (trigger.name !== "phaseJieshu") {
				event.result = { bool: true };
			} else {
				event.result = await player.chooseBool("是否发动【齐射】，从弃牌堆中获得一张【万箭齐发】？").set("frequentSkill", event.skill).forResult();
			}
		},
		async content(event, trigger, player) {
			const card = trigger.name === "phaseJieshu" ? get.discardPile("wanjian") : game.createCard2("wanjian", "heart", 1);
			if (card) {
				player.gain(card, "gain2");
			}
		},
	},
	yylinzhen: {
		locked: true,
		zhuSkill: true,
		global: "yylinzhen_global",
		subSkill: {
			global: {
				zhuSkill: true,
				mod: {
					inRange(from, to) {
						if (from === to || from.group !== "qun") {
							return;
						}
						if (to.hasZhuSkill("yylinzhen", from)) {
							return true;
						}
					},
				},
			},
		},
	},
};

export const translate = {
	yy_yuanshao: "燕幽袁绍",
	yy_yuanshao_prefix: "燕幽",
	yysudi: "肃敌",
	yysudi_info: "锁定技，攻击范围包含你的角色响应你使用的牌后，你摸一张牌。",
	yyqishe: "齐射",
	yyqishe_info: "①游戏开始时，你从游戏外获得一张【万箭齐发】。②结束阶段，你可以获得弃牌堆中的一张【万箭齐发】。",
	yylinzhen: "临阵",
	yylinzhen_info: "主公技，锁定技。你视为在其他群势力角色的攻击范围内。",
};

export const characterTitle = {
	yy_yuanshao: "一往无前",
};

export const rank = "bp";

export const rarity = "epic";
