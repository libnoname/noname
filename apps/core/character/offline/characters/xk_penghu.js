import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xk_penghu: {
		sex: "male",
		group: "qun",
		hp: 5,
		skills: ["xkjuqian", "xkkanpo", "xkyizhong"],
	},
};

export const skill = {
	//彭虎
	xkjuqian: {
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		forced: true,
		filter(event, player) {
			return event.name !== "phase" || game.phaseNumber === 0;
		},
		async content(event, trigger, player) {
			await lib.skill.xk_qiyijun.qiyi(player);
			if (game.hasPlayer(target => target.getSeatNum() !== 1 && !target.hasSkill("xk_qiyijun") && target !== player)) {
				const result = await player
					.chooseTarget("聚黔：令至多两名其他角色选择是否成为起义军", [1, 2], true, (card, player, target) => target.getSeatNum() !== 1 && !target.hasSkill("xk_qiyijun") && target !== player)
					.set("ai", target => Math.random())
					.forResult();
				if (result.bool && result.targets) {
					for (const target of result.targets) {
						const result2 = await target.chooseBool(`是否响应${get.translation(player)}的号召，成为起义军？`).forResult();
						if (result2.bool) {
							await lib.skill.xk_qiyijun.qiyi(target);
						} else {
							player.line(target, "green");
							await target.damage(player);
						}
					}
				}
			}
		},
	},
	xkkanpo: {
		trigger: {
			source: "damageSource",
		},
		filter(event, player) {
			if (!game.hasPlayer(current => current.hasSkill("xk_qiyijun"))) {
				return false;
			}
			return !event.player.isIn() || event.player.hp <= player.hp;
		},
		forced: true,
		usable: 1,
		async content(event, trigger, player) {
			const num = game.countPlayer(current => current.hasSkill("xk_qiyijun"));
			await player.draw(num);
		},
	},
	xkyizhong: {
		trigger: {
			global: "becomeQiyi",
		},
		filter(event, player) {
			return event.player.hujia < 5;
		},
		logTarget: "player",
		forced: true,
		async content(event, trigger, player) {
			await trigger.player.changeHujia(1, null, true);
		},
	},
};

export const translate = {
	xk_penghu: "彭虎",
	xkjuqian: "聚黔",
	xkjuqian_info: "锁定技，①游戏开始时你获得“起义军”，然后你令至多两名不为1号位且没有“起义军”的其他角色依次选择一项：1.获得“起义军”；2.你对其造成1点伤害。",
	xkkanpo: "勘破",
	xkkanpo_info: "锁定技，每回合限一次，你对体力值不大于你的角色造成伤害后，你摸X张牌（X为场上“起义军”的数量）。",
	xkyizhong: "倚众",
	xkyizhong_info: "锁定技，一名角色获得“起义军”后，你令其获得1点护甲。",
};

export const characterTitle = {
	xk_penghu: "鄱阳风浪",
};

export const characterIntro = {
	xk_penghu: "彭虎，生卒年不详，东汉末年鄱阳起义军首领，后为孙权部将董袭所败。",
};

export const rank = "b";

export const rarity = "rare";
