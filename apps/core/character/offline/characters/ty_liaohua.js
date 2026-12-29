import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ty_liaohua: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["tydangxian", "tyfuli"],
	},
};

export const skill = {
	//廖化
	tydangxian: {
		trigger: { player: "phaseBegin" },
		forced: true,
		audio: "dangxian",
		async content(event, trigger, player) {
			const cards = Array.from(ui.discardPile.childNodes).filter(card => card.name === "sha");
			if (cards.length) {
				const result = await player.chooseButton(["获得一张杀", cards], true).forResult();
				if (result?.bool && result?.links?.length) {
					await player.gain(result.links, "gain2");
				}
			}
			game.updateRoundNumber();
			trigger.phaseList.splice(trigger.num, 0, `phaseUse|${event.name}`);
		},
	},
	tyfuli: {
		audio: "xinfuli",
		skillAnimation: true,
		animationColor: "soil",
		limited: true,
		enable: "chooseToUse",
		filter(event, player) {
			if (event.type !== "dying") {
				return false;
			}
			if (player !== event.dying) {
				return false;
			}
			return true;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.recoverTo(2);
			await player.drawTo(2);
		},
		ai: {
			order: 3,
			save: true,
			skillTagFilter(player, arg, target) {
				return player === target;
			},
			result: { player: 10 },
			threaten(player, target) {
				if (!target.storage.tyfuli) {
					return 0.9;
				}
			},
		},
	},
};

export const translate = {
	ty_liaohua: "桃廖化",
	ty_liaohua_prefix: "桃",
	tydangxian: "当先",
	tydangxian_info: "锁定技，回合开始时，你执行一个额外的出牌阶段并从弃牌堆中选择一张【杀】获得。",
	tyfuli: "伏枥",
	tyfuli_info: "限定技，当你处于濒死状态时，你可以回复体力至2点并将手牌摸至两张。",
};

export const characterTitle = {
	ty_liaohua: "果敢刚直",
};

export const rank = "bp";

export const rarity = "rare";
