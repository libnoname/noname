import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zj_liaohua: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["zj_dangxian", "zj_fuli"],
	},
};

export const skill = {
	zj_dangxian: {
		audio: "dangxian",
		trigger: {
			player: "phaseBegin",
		},
		forced: true,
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
		mod: {
			targetInRange(card, player) {
				const evt = get.event().getParent("phaseUse", true);
				if (evt?._extraPhaseReason) {
					return true;
				}
			},
		},
	},
	zj_fuli: {
		audio: "refuli",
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
			await player.draw(2);
			const next = player.insertPhase();
			next.phaseList = ["phaseUse"];
		},
		ai: {
			order: 3,
			save: true,
			skillTagFilter(player, arg, target) {
				return player === target;
			},
			result: { player: 10 },
			threaten(player, target) {
				if (!target.storage.zj_fuli) {
					return 0.9;
				}
			},
		},
	},
};

export const translate = {
	zj_liaohua: "智将廖化",
	zj_liaohua_prefix: "智将",
	zj_dangxian: "当先",
	zj_dangxian_info: "锁定技，回合开始时，你执行一个出牌阶段并从弃牌堆中选择一张【杀】获得；你于非额定的出牌阶段使用牌无距离限制。",
	zj_fuli: "伏枥",
	zj_fuli_info: "限定技，你处于濒死状态时，可以恢复体力至2点并摸两张牌，然后于当前回合结束后执行一个仅有出牌阶段的回合。",
};

export const characterTitle = {
	zj_liaohua: "果敢刚直",
};

export const rank = "bp";

export const rarity = "rare";
