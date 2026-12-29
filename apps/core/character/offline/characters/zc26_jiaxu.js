import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zc26_jiaxu: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["zc26_wansha", "zc26_weimu", "luanwu"],
	},
};

export const skill = {
	//26珍藏贾诩
	zc26_wansha: {
		trigger: { player: "phaseBegin" },
		forced: true,
		async content(event, trigger, player) {
			const targets = game.filterPlayer(curr => curr !== player);
			targets.forEach(target => target.addTempSkill("zc26_wansha_effect"));
		},
		group: "zc26_wansha_draw",
		subSkill: {
			draw: {
				audio: "zc26_wansha",
				trigger: { global: "useCard" },
				filter(event, player) {
					return event.modSkill?.cardname === "zc26_wansha_effect";
				},
				logTarget: "player",
				forced: true,
				async content(event, trigger, player) {
					await player.draw(2);
				},
			},
			effect: {
				mark: true,
				marktext: "完杀",
				intro: {
					name: "完杀",
					content: "本回合红色基本牌均视为杀",
				},
				charlotte: true,
				mod: {
					cardname(card, player, name) {
						if (get.color(card) === "red" && lib.card[card.name].type === "basic") {
							return "sha";
						}
					},
				},
			},
		},
	},
	zc26_weimu: {
		trigger: {
			target: "useCardToTarget",
			player: "addJudgeBefore",
		},
		forced: true,
		priority: 15,
		preHidden: true,
		check(event, player) {
			return event.name === "addJudge" || (event.card.name !== "chiling" && get.effect(event.target, event.card, event.player, player) < 0);
		},
		filter(event, player) {
			if (event.name === "addJudge") {
				return get.color(event.card) === "black";
			}
			return get.type(event.card, null, false) === "trick" && get.color(event.card) === "black";
		},
		async content(event, trigger, player) {
			if (trigger.name === "addJudge") {
				trigger.cancel(undefined, undefined, undefined);
				const owner = get.owner(trigger.card);
				if (owner?.getCards("hej").includes(trigger.card)) {
					await owner.lose(trigger.card, ui.discardPile);
				} else {
					await game.cardsDiscard(trigger.card);
				}
				game.log(trigger.card, "进入了弃牌堆");
			} else {
				trigger.getParent()?.targets.remove(player);
			}
		},
		group: ["zc26_weimu_effect"],
		subSkill: {
			effect: {
				enable: "chooseToUse",
				viewAs: {
					name: "jiedao",
				},
				filterCard(card) {
					return get.color(card) === "black" && get.type(card) !== "trick" && get.type(card) !== "delay";
				},
				position: "hes",
				check(card) {
					return 4.5 - get.value(card);
				},
			},
		},
		ai: {
			effect: {
				target(card, player, target, current) {
					if (get.type(card, "trick") === "trick" && get.color(card) === "black") {
						return "zeroplayertarget";
					}
				},
			},
		},
	},
};

export const translate = {
	zc26_jiaxu_prefix: "26|界",
	zc26_jiaxu: "26界贾诩",
	zc26_wansha: "完杀",
	zc26_wansha_info: "锁定技，你的回合内：除濒死角色外，所有其他角色的红色基本牌均视为【杀】，且使用时你摸两张牌。",
	zc26_weimu: "帷幕",
	zc26_weimu_info: "黑色锦囊牌对你无效：你可以将黑色非锦囊牌当【借刀杀人】使用。",
};

export const characterTitle = {
	zc26_jiaxu: "毒士无双",
};

export const rank = "a";

export const rarity = "epic";
