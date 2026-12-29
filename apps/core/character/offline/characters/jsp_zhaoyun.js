import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsp_zhaoyun: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["chixin", "reyicong", "suiren"],
	},
};

export const skill = {
	chixin: {
		group: ["chixin1", "chixin2"],
		mod: {
			cardUsableTarget(card, player, target) {
				if (card.name === "sha" && !target.hasSkill("chixin3") && player.inRange(target)) {
					return true;
				}
			},
		},
		trigger: { player: "useCardToPlayered" },
		silent: true,
		firstDo: true,
		locked: false,
		async content(event, trigger, player) {
			trigger.target.addTempSkill("chixin3");
		},
	},
	chixin1: {
		enable: ["chooseToRespond", "chooseToUse"],
		filterCard: { suit: "diamond" },
		position: "hes",
		viewAs: { name: "sha" },
		prompt: "将一张♦牌当杀使用或打出",
		sourceSkill: "chixin",
		check(card) {
			return 5 - get.value(card);
		},
		ai: {
			respondSha: true,
		},
	},
	chixin2: {
		enable: ["chooseToUse", "chooseToRespond"],
		filterCard: { suit: "diamond" },
		viewAs: { name: "shan" },
		position: "hes",
		prompt: "将一张♦牌当闪使用或打出",
		sourceSkill: "chixin",
		check(card) {
			return 5 - get.value(card);
		},
		ai: {
			respondShan: true,
			effect: {
				target(card, player, target, current) {
					if (get.tag(card, "respondShan") && current < 0) {
						return 0.8;
					}
				},
			},
		},
	},
	chixin3: { charlotte: true },
	suiren: {
		trigger: { player: "phaseZhunbeiBegin" },
		skillAnimation: true,
		animationColor: "gray",
		filter(event, player) {
			return !player.storage.suiren;
		},
		direct: true,
		limited: true,
		async content(event, trigger, player) {
			const check = player.hp === 1 || (player.hp === 2 && player.countCards("h") <= 1);
			const result = await player
				.chooseTarget({
					prompt: get.prompt2("suiren"),
					ai: target => (check ? get.attitude(player, target) : 0),
				})
				.forResult();
			if (!result.bool) {
				return;
			}
			player.storage.suiren = true;
			player.awakenSkill(event.name);
			player.logSkill("suiren", result.targets);
			await player.removeSkills("reyicong");
			await player.gainMaxHp();
			await player.recover();
			await result.targets[0].draw(3);
		},
	},
};

export const translate = {
	jsp_zhaoyun: "J.SP赵云",
	jsp_zhaoyun_prefix: "J.SP",
	chixin: "赤心",
	chixin1: "赤心",
	chixin2: "赤心",
	chixin_info: "你可以将♦牌当作【杀】或【闪】使用或打出。出牌阶段，你对在你攻击范围内且本回合内未成为过你使用的【杀】的目标的角色使用的【杀】没有次数限制。",
	suiren: "随仁",
	suiren_info: `限定技，准备阶段开始时，你可以失去技能${get.poptip("reyicong")}，然后加1点体力上限并回复1点体力，然后令一名角色摸三张牌。`,
};

export const characterTitle = {
	jsp_zhaoyun: "常山的游龙",
};

export const rank = "bp";

export const rarity = "rare";
