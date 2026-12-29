import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_xinpi: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["spyinju", "spchijie"],
	},
};

export const skill = {
	//SP辛毗
	spyinju: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget: lib.filter.notMe,
		async content(event, trigger, player) {
			const target = event.target;
			const result = await target
				.chooseToUse({
					prompt: `引裾：对${get.translation(player)}使用一张杀，或跳过下回合的出牌阶段和弃牌阶段`,
					filterCard(card, player, event) {
						if (get.name(card) !== "sha") {
							return false;
						}
						return lib.filter.filterCard(card, player, event);
					},
					filterTarget(card, player, target) {
						if (target !== _status.event.sourcex && !ui.selected.targets.includes(_status.event.sourcex)) {
							return false;
						}
						return lib.filter.targetEnabled(card, player, target);
					},
				})
				.set("targetRequired", true)
				.set("complexSelect", true)
				.set("complexTarget", true)
				.set("sourcex", player)
				.forResult();
			if (result.bool) {
				return;
			}
			target.addSkill("spyinju2");
		},
		ai: {
			order: 1,
			expose: 0.2,
			result: {
				target: -1.5,
				player(player, target) {
					if (!target.canUse("sha", player)) {
						return 0;
					}
					if (target.countCards("h") === 0) {
						return 0;
					}
					if (target.countCards("h") === 1) {
						return -0.1;
					}
					if (player.countCards("h", "shan") === 0) {
						return -1;
					}
					if (player.hp < 2) {
						return -2;
					}
					return -0.5;
				},
			},
			threaten: 1.1,
		},
	},
	spyinju2: {
		trigger: { player: "phaseZhunbeiBegin" },
		forced: true,
		charlotte: true,
		sourceSkill: "spyinju",
		async content(event, trigger, player) {
			player.skip("phaseUse");
			player.skip("phaseDiscard");
			player.removeSkill("spyinju2");
			game.log(player, "跳过了出牌阶段");
			game.log(player, "跳过了弃牌阶段");
		},
		mark: true,
		intro: { content: "衣襟被拽住了，下个准备阶段开始时跳过出牌阶段和弃牌阶段" },
	},
	spchijie: {
		audio: 2,
		trigger: { target: "useCardToTarget" },
		usable: 1,
		filter(event, player) {
			return event.player !== player && event.targets.length === 1;
		},
		check(event, player) {
			return get.effect(player, event.card, event.player, player) < 0;
		},
		async content(event, trigger, player) {
			const result = await player
				.judge({
					judge(card) {
						return get.number(card) > 6 ? 2 : 0;
					},
					judge2(result) {
						return result.bool;
					},
				})
				.forResult();
			if (!result.bool) {
				return;
			}
			trigger.targets.length = 0;
			trigger.getParent().triggeredTargets2.length = 0;
			trigger.cancel();
		},
	},
	//糜夫人
	spcunsi: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return !player.isTurnedOver();
		},
		filterTarget: lib.filter.notMe,
		async content(event, trigger, player) {
			const { target } = event;
			await player.turnOver();
			const card = get.cardPile(card => card.name === "sha");
			if (card) {
				await target.gain({
					cards: [card],
					animate: "gain2",
				});
			}
			target.addSkill("spcunsi2");
			target.addMark("spcunsi2", 1, false);
		},
		ai: {
			order: 1,
			result: {
				target(player, target) {
					const card = { name: "sha", isCard: true };
					if (
						!target.hasSkillTag("nogain") &&
						game.hasPlayer(
							current =>
								get.attitude(target, current) < 0 &&
								!current.hasShan() &&
								target.canUse(card, current) &&
								!current.hasSkillTag("filterDamage", null, {
									player: target,
									card: card,
									jiu: true,
								}) &&
								get.effect(current, card, target) > 0
						)
					) {
						return 4;
					}
					return 0;
				},
			},
		},
	},
	spcunsi2: {
		charlotte: true,
		trigger: { player: "useCard1" },
		firstDo: true,
		forced: true,
		popup: false,
		onremove: true,
		sourceSkill: "spcunsi",
		filter(event, player) {
			return event.card.name === "sha";
		},
		async content(event, trigger, player) {
			trigger.baseDamage += player.countMark("spcunsi2");
			player.removeSkill("spcunsi2");
		},
		marktext: "嗣",
		intro: {
			content: "下一张【杀】的伤害+#",
		},
	},
	spguixiu: {
		trigger: { player: "damageEnd" },
		forced: true,
		filter(event, player) {
			if (typeof event.spguixiu === "boolean" && !event.spguixiu) {
				return false;
			}
			return player.isTurnedOver();
		},
		async content(event, trigger, player) {
			await player.turnOver();
		},
		group: ["spguixiu_draw", "spguixiu_count"],
		subSkill: {
			count: {
				trigger: { player: "damageBegin2" },
				lastDo: true,
				silent: true,
				async content(event, trigger, player) {
					event.spguixiu = player.isTurnedOver();
				},
			},
			draw: {
				trigger: { player: "turnOverAfter" },
				forced: true,
				filter(event, player) {
					return !player.isTurnedOver();
				},
				async content(event, trigger, player) {
					await player.draw();
				},
			},
		},
	},
};

export const translate = {
	sp_xinpi_prefix: "手杀",
	spcunsi: "存嗣",
	spcunsi2: "存嗣",
	spcunsi_info: "出牌阶段限一次，你可将武将牌翻至背面并选择一名其他角色。其从牌堆或弃牌堆中获得一张【杀】，且下一张【杀】的伤害值基数+1。",
	spguixiu: "闺秀",
	spguixiu_info: "锁定技，当你受到伤害后，若你的武将牌背面朝上，则你将武将牌翻至正面。当你的武将牌从背面翻至正面时，你摸一张牌。",
	sp_xinpi: "手杀辛毗",
	spyinju: "引裾",
	spyinju2: "引裾",
	spyinju_info: "出牌阶段限一次，你可令一名其他角色选择一项：①对你使用一张【杀】（无距离限制）。②其下个回合的准备阶段开始时，跳过出牌阶段和弃牌阶段。",
	spchijie: "持节",
	spchijie_info: "每回合限一次。当你成为其他角色使用牌的唯一目标时，你可判定。若结果大于6，则你取消此牌的所有目标。",
	"#spyinju1": "伐吴者，兴师劳民，徒而无功，万望陛下三思！",
	"#spyinju2": "今当屯田罢兵，徐图吴蜀，安能急躁冒进乎？",
	"#spchijie1": "节度在此，诸将莫要轻进。",
	"#spchijie2": "吾奉天子明诏，整肃六军。",
	"#sp_xinpi:die": "生而立于朝堂，亡而留名青史，我，已无憾矣……",
};

export const characterTitle = {
	sp_xinpi: "一节肃六军",
};

export const rank = "bm";

export const rarity = "junk";
