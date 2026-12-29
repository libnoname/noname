import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	hm_yanzheng: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["hm_didao", "hm_xianxiang"],
	},
};

export const skill = {
	//严政
	hm_didao: {
		trigger: {
			player: "phaseUseBegin",
		},
		filter(event, player) {
			return player.isDamaged() && player.countCards("h");
		},
		limited: true,
		skillAnimation: true,
		animationColor: "metal",
		direct: true,
		clearTime: true,
		async content(event, trigger, player) {
			await player
				.chooseToUse()
				.set("openskilldialog", get.prompt2(event.name))
				.set("norestore", true)
				.set("_backupevent", `${event.name}_backup`)
				.set("custom", {
					add: {},
					replace: { window() {} },
				})
				.backup(`${event.name}_backup`)
				.set("addCount", false)
				.set("oncard", () => {
					get.event().baseDamage = get.event().cards.length;
				});
		},
		subSkill: {
			backup: {
				filterCard(card) {
					return get.itemtype(card) === "card";
				},
				filterTarget(card, player, target) {
					return lib.filter.targetEnabled.apply(this, arguments);
				},
				selectCard: -1,
				position: "h",
				viewAs: {
					name: "sha",
				},
				prompt: "将所有手牌当一张【杀】使用",
				check(card) {
					return 7 - get.value(card);
				},
				async precontent(event, trigger, player) {
					player.trySkillAnimate("hm_didao", "hm_didao", player.checkShow("hm_didao"));
					player.awakenSkill("hm_didao");
				},
			},
		},
	},
	hm_xianxiang: {
		trigger: {
			source: "die",
		},
		forced: true,
		filter(event, player) {
			if (!event.player.countCards("hej")) {
				return false;
			}
			return game.countPlayer(target => target !== player) >= 1;
		},
		async content(event, trigger, player) {
			const next = player.chooseTarget(`令另一名其他角色获得${get.translation(trigger.player.name)}区域内的所有牌`, lib.filter.notMe, true);
			const result = await next.forResult();
			if (result.bool) {
				const togain = trigger.player.getCards("hej");
				await result.targets[0].gain(togain, trigger.player, "giveAuto");
			}
		},
	},
};

export const translate = {
	hm_yanzheng: "严政",
	hm_didao: "地道",
	hm_didao_info: "限定技，出牌阶段开始时，若你已受伤，你可以将所有手牌当一张无距离限制的伤害为X的【杀】使用(X为此【杀】的实体牌数）。",
	hm_xianxiang: "献降",
	hm_xianxiang_info: "锁定技，当你杀死一名角色时，你令另一名其他角色获得死亡角色区域内的所有牌。",
};

export const characterTitle = {
	hm_yanzheng: "献首投降",
};

export const characterIntro = {
	hm_yanzheng: "严政是罗贯中所著历史小说《三国演义》中虚构的黄巾军将领角色。在第二回“张翼德怒鞭督邮 何国舅谋诛宦竖”中，其作为黄巾军首领张宝的部下，因刺杀张宝并献首级投降而遭史料记载。该人物被塑造为衬托名将华雄武力的功能性角色，属于文学创作中的“经验包”设定。后严政刺杀张宝，献首投降",
};

export const rank = "c";

export const rarity = "junk";
