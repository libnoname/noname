import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	hm_chengyuanzhi: {
		sex: "male",
		group: "qun",
		hp: 5,
		skills: ["hm_wuxiao", "hm_qianhu"],
	},
};

export const skill = {
	//程远志
	hm_wuxiao: {
		trigger: {
			global: ["loseAfter", "equipAfter", "loseAsyncAfter", "cardsDiscardAfter"],
		},
		filter(event, player, name) {
			if (!event.getd?.().some(card => get.color(card, false) === "red")) {
				return false;
			}
			return game.getGlobalHistory("everything", evt => evt.getd?.()?.some(card => get.color(card, false) === "red")).length === 1;
		},
		forced: true,
		async content(event, trigger, player) {
			player.addTempSkill(["hm_wuxiao_buff", "hm_wuxiao_debuff"]);
		},
		subSkill: {
			buff: {
				charlotte: true,
				forced: true,
				trigger: {
					source: "damageBegin1",
				},
				async content(event, trigger, player) {
					trigger.num++;
					player.removeSkill("hm_wuxiao_buff");
				},
			},
			debuff: {
				charlotte: true,
				forced: true,
				trigger: {
					player: "damageBegin3",
				},
				async content(event, trigger, player) {
					trigger.num++;
					player.removeSkill("hm_wuxiao_debuff");
				},
			},
		},
	},
	hm_qianhu: {
		enable: "phaseUse",
		filterCard: card => get.color(card) === "red",
		filter(event, player) {
			return player.countCards("he", { color: "red" }) > 1 && player.hasUseTarget("juedou");
		},
		selectCard: 2,
		position: "he",
		check(card) {
			return 6 - get.value(card);
		},
		async content(event, trigger, player) {
			await player.chooseUseTarget("juedou", true);
		},
		group: "hm_qianhu_draw",
		subSkill: {
			draw: {
				trigger: {
					source: "damageSource",
				},
				filter(event, player) {
					return event.getParent(5).skill === "hm_qianhu";
				},
				silent: true,
				charlotte: true,
				async content(event, trigger, player) {
					await player.draw();
				},
			},
		},
		ai: {
			order: 9,
			result: {
				player(player) {
					if (player.getUseValue({ name: "juedou" }) < 0) {
						return 0;
					}
					return 1;
				},
			},
		},
	},
};

export const translate = {
	hm_chengyuanzhi: "程远志",
	hm_wuxiao: "武嚣",
	hm_wuxiao_info: "锁定技，当每回合首次有红色牌进入弃牌堆时，你本回合下次造成和受到的伤害+1。",
	hm_qianhu: "前呼",
	hm_qianhu_info: "出牌阶段，你可以弃置两张红色牌并视为使用一张【决斗】，若你造成了伤害，你摸一张牌。",
};

export const characterTitle = {
	hm_chengyuanzhi: "逆流而动",
};

export const characterIntro = {
	hm_chengyuanzhi: "程远志是小说《三国演义》中的人物，黄巾军将领，不见于正史记载。于小说第一回登场，被关羽斩于马下。",
};

export const rank = "c";

export const rarity = "junk";
