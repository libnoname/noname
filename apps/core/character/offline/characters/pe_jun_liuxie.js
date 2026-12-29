import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	pe_jun_liuxie: {
		sex: "male",
		group: "qun",
		hp: 3,
		isZhugong: true,
		skills: ["jun_tianze", "jun_zhaoshou", "twzhuiting"],
		dieAudios: ["liuxie"],
	},
};

export const skill = {
	//君刘协
	jun_tianze: {
		audio: "tianming",
		trigger: {
			target: "useCardToTargeted",
		},
		check(event, player) {
			const cards = player.getCards("h");
			if (cards.length <= 2) {
				for (const card of cards) {
					if (card.name === "shan" || card.name === "tao") {
						return false;
					}
				}
			}
			return true;
		},
		filter(event, player) {
			return event.card.name === "sha";
		},
		async cost(event, trigger, player) {
			const num = Math.min(2, player.countCards("he"));
			let bool = true;
			if (num <= 2 && player.getCards("he").some(card => ["shan", "tao"].includes(card.name))) {
				bool = false;
			}
			event.result =
				num > 0
					? await player
							.chooseToDiscard(get.prompt2(event.skill), num, "he")
							.set("boolx", bool)
							.set("ai", card => {
								if (get.event().boolx) {
									return 11 - get.value(card);
								}
								return 0;
							})
							.set("chooseonly", true)
							.forResult()
					: await player.chooseBool(get.prompt2(event.skill)).forResult();
		},
		async content(event, trigger, player) {
			if (event?.cards?.length) {
				await player.discard(event.cards);
			}
			const cards = get.cards(4, true);
			const result = await player
				.chooseButton(["天择：获得其中两张", cards], 2, true)
				.set("ai", button => get.buttonValue(button))
				.forResult();
			if (result.bool) {
				await player.gain(result.links, "draw");
			}
			const targets = game.filterPlayer(current => {
				if (current === player) {
					return false;
				}
				return current.isMaxHandcard() || current.isMaxHp();
			});
			if (!targets.length) {
				return;
			}
			const result2 =
				targets.length > 1
					? await player
							.chooseTarget("令一名手牌数或体力值最大的其他角色执行【天择】", true, (card, player, target) => {
								if (target === player) {
									return false;
								}
								return target.isMaxHandcard() || target.isMaxHp();
							})
							.set("ai", target => {
								const player = get.player();
								return get.attitude(player, target);
							})
							.forResult()
					: {
							bool: true,
							targets: targets,
						};
			if (result2.bool) {
				const target = result2.targets[0];
				player.line(target, "green");
				if (target.countCards("he")) {
					await target.chooseToDiscard(2, "he", true);
				}
				const cards2 = get.cards(4, true);
				const result3 = await target
					.chooseButton(["天择：获得其中两张", cards2], 2, true)
					.set("ai", button => get.buttonValue(button))
					.forResult();
				if (result3.bool) {
					await target.gain(result3.links, "draw");
				}
			}
		},
		ai: {
			effect: {
				target_use(card, player, target, current) {
					if (card.name === "sha") {
						return [1, 0.5];
					}
				},
			},
		},
	},
	jun_zhaoshou: {
		audio: "mizhao",
		enable: "phaseUse",
		filter(event, player) {
			return player.countCards("h") > 0;
		},
		filterCard: true,
		selectCard: -1,
		filterTarget(card, player, target) {
			return player !== target;
		},
		discard: false,
		lose: false,
		delay: false,
		ai: {
			order: 1,
			result: {
				player: 0,
				target(player, target) {
					if (target.hasSkillTag("nogain")) {
						return 0;
					}
					return 1;
				},
			},
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const cards = event.cards;
			await player.give(cards, target, false);
			if (!target.countCards("h")) {
				return;
			}
			if (!game.hasPlayer(current => target.canCompare(current) && current !== player)) {
				return;
			}
			const result = await player
				.chooseTarget(true, "选择拼点目标", (card, player, target) => get.event().targetx.canCompare(target) && target !== player)
				.set("ai", target => {
					const { player, targetx } = get.event();
					const eff = get.effect(target, { name: "sha" }, targetx, player);
					const att = get.attitude(player, target);
					if (att > 0) {
						return eff - 10;
					}
					return eff;
				})
				.set("targetx", target)
				.set("forceDie", true)
				.forResult();
			if (!result.bool || !result?.targets?.length) {
				return;
			}
			const targetx = result.targets[0];
			target.line(targetx, "green");
			const result2 = await target.chooseToCompare(targetx).forResult();
			if (!result2.tie) {
				const user = result2.bool ? target : targetx;
				const card = new lib.element.VCard({ name: "sha", isCard: true });
				if (user.hasUseTarget(card, false)) {
					await user.chooseUseTarget(card, "nodistance", false, true);
				}
			}
		},
	},
};

export const translate = {
	pe_jun_liuxie: "君刘协",
	pe_jun_liuxie_prefix: "君",
	jun_tianze: "天择",
	jun_tianze_info: "你成为【杀】的目标时，可以弃置两张牌并观看牌堆顶四张牌，然后获得其中两张牌。若如此做，你令一名手牌数或体力值最大的其他角色执行相同操作。",
	jun_zhaoshou: "诏授",
	jun_zhaoshou_info: "出牌阶段，你可以将所有手牌交给一名其他角色，并令其与另一名其他角色拼点，赢的角色视为使用一张无距离限制的【杀】。",
};

export const characterTitle = {
	pe_jun_liuxie: "汉献帝",
};

export const rank = "ap";

export const rarity = "epic";
