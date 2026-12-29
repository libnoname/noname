import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	wn_jiaxu: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["wn_jianshu", "wn_zhenlve"],
	},
};

export const skill = {
	//贾诩
	wn_jianshu: {
		audio: "jianshu",
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.countCards("h");
		},
		filterTarget(card, player, target) {
			if (ui.selected.targets.length) {
				return ui.selected.targets[0] !== target && !ui.selected.targets[0].hasSkillTag("noCompareSource") && target.countCards("h") && !target.hasSkillTag("noCompareTarget");
			}
			return target !== player;
		},
		filterCard: true,
		position: "he",
		discard: false,
		lose: false,
		delay: false,
		check(card) {
			if (_status.event.player.hp === 1) {
				return 8 - get.value(card);
			}
			return 6 - get.value(card);
		},
		selectTarget: 2,
		multitarget: true,
		async content(event, trigger, player) {
			const [target1, target2] = event.targets;
			const cards = event.cards;
			await player.give(cards, target1, "give");
			if (target1.canCompare(target2)) {
				const result = await target1.chooseToCompare(target2).forResult();
				if (result.tie) {
					await target1.loseHp();
					await target2.loseHp();
				} else {
					const winner = result.bool ? target1 : target2;
					const loser = result.bool ? target2 : target1;
					await winner.chooseToDiscard("he", 2, true);
					await loser.loseHp();
				}
			}
		},
		ai: {
			expose: 0.4,
			order: 4,
			result: {
				target(player, target) {
					if (ui.selected.targets.length) {
						return -1;
					}
					return -0.5;
				},
			},
		},
	},
	wn_zhenlve: {
		audio: 2,
		trigger: {
			global: "useCard",
		},
		filter(event, player) {
			return event.card.name === "wuxie" && player.countCards("he");
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseToDiscard(get.prompt2(event.skill, trigger.player), "he")
				.set("ai", card => {
					const player = get.player();
					const trigger = get.event().getTrigger();
					if (get.attitude(player, trigger.player) >= 0) {
						return 0;
					}
					return 4 - get.value(card);
				})
				.set("chooseonly", true)
				.forResult();
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const { cards } = event;
			await player.discard(cards);
			trigger.targets.length = 0;
			trigger.all_excluded = true;
			const cardx = trigger.cards?.filterInD();
			if (cardx?.length) {
				await player.gain(cardx, "gain2");
			}
		},
	},
};

export const translate = {
	wn_jiaxu: "渭南贾诩",
	wn_jiaxu_prefix: "渭南",
	wn_jianshu: "间书",
	wn_jianshu_info: "出牌阶段限一次，你可以交给一名其他角色一张牌，令其与你指定的另一名角色拼点，赢的角色弃置两张牌，没赢的角色失去1点体力。",
	wn_zhenlve: "缜略",
	wn_zhenlve_info: "一名角色使用【无懈可击】时，你可以弃置一张牌，令此牌无效并获得之。",
};

export const characterTitle = {
	wn_jiaxu: "巧施间策",
};

export const rank = "bp";

export const rarity = "rare";
