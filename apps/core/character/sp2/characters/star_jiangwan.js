import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	star_jiangwan: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["starzhenting", "starchiguo"],
	},
};

export const skill = {
	//星蒋琬
	starzhenting: {
		audio: 2,
		trigger: { global: "phaseEnd" },
		filter(event, player) {
			return (
				game.countPlayer2(current => {
					return current.hasHistory("damage");
				}, true) > 1
			);
		},
		async cost(event, trigger, player) {
			const damage = game.filterPlayer(current => current.hasHistory("damage"));
			const sourceDamage = game.filterPlayer(current => current.hasHistory("sourceDamage"));
			const target = game.players.maxBy(current => {
				let eff = get.effect(current, { name: "draw" }, player, player),
					eff1 = 0,
					eff2 = 0;
				if (damage.includes(current)) {
					eff1 = eff + get.recoverEffect(current, player, player);
				}
				if (sourceDamage.includes(current)) {
					eff2 = 3 * eff;
				}
				return Math.max(eff1, eff2);
			});
			const result = await player
				.chooseButtonTarget({
					createDialog: [
						get.prompt(event.skill),
						[
							[
								["damage", "令一名受到过伤害的角色回复1点体力并摸一张牌"],
								["sourceDamage", "令一名造成过伤害的角色获得本回合进入弃牌堆的两张牌"],
							],
							"textbutton",
						],
					],
					filterButton(button) {
						return get.event()[button.link]?.length;
					},
					filterTarget(card, player, target) {
						const type = ui.selected.buttons?.[0]?.link;
						if (!type) {
							return false;
						}
						return get.event()[type]?.includes(target);
					},
					ai1(button) {
						const { targetx } = get.event();
						if (!targetx) {
							return 0;
						}
						if (get.event()[button.link]?.includes(targetx)) {
							return 1;
						}
						return 0;
					},
					ai2(target) {
						const { targetx } = get.event();
						if (target == targetx) {
							return 1;
						}
						return 0;
					},
				})
				.set("complexTarget", true)
				.set("damage", damage)
				.set("sourceDamage", sourceDamage)
				.set("targetx", target)
				.forResult();
			event.result = {
				bool: result?.bool,
				targets: result?.targets,
				cost_data: result?.links?.[0],
			};
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
				cost_data: type,
			} = event;
			if (type == "damage") {
				await target.recover();
				await target.draw();
			} else {
				const cards = get.discarded().filterInD("d");
				if (!cards.length) {
					return;
				}
				const result = await player
					.chooseButton([`镇庭：选择令${get.translation(target)}获得的牌`, cards], true, Math.min(cards.length, 2))
					.set("ai", button => {
						const { player, target } = get.event();
						return get.sgnAttitude(player, target) * get.value(button.link, target);
					})
					.set("target", target)
					.forResult();
				if (result?.bool && result?.links?.length) {
					await target.gain(result.links, "gain2");
				}
			}
		},
	},
	starchiguo: {
		audio: 2,
		trigger: {
			player: "phaseUseBegin",
		},
		async content(event, trigger, player) {
			const cards = get.bottomCards(3, true);
			await player.chooseControl("ok").set("dialog", ["持国：牌堆底三张牌", cards]);
			player.addTempSkill("starchiguo_effect", "phaseChange");
		},
		subSkill: {
			effect: {
				audio: "starchiguo",
				trigger: {
					player: "useCard1",
				},
				charlotte: true,
				async cost(event) {
					event.result = {
						bool: true,
					};
				},
				async content(event, trigger, player) {
					const card = get.bottomCards()[0];
					await game.cardsGotoOrdering([card]);
					await player.showCards(card, `${get.translation(player)}发动了【持国】`, true);
					if (get.suit(card) == get.suit(trigger.card)) {
						const info = get.info(trigger.card);
						if (!["trick", "basic"].includes(info.type) || info.multitarget) {
							return;
						}
						if (trigger.targets?.length) {
							const targets = game.filterPlayer(current => {
								if (trigger.targets?.includes(current)) {
									return trigger.targets.length > 1;
								}
								return lib.filter.targetEnabled2(trigger.card, player, current);
							});
							if (targets.length) {
								const result =
									targets.length > 1
										? await player
												.chooseTarget(
													`为${get.translation(trigger.card)}增加或减少一个目标`,
													(card, player, target) => {
														return get.event().targetx.includes(target);
													},
													true
												)
												.set("ai", target => {
													const player = get.player(),
														trigger = get.event().getTrigger(),
														eff = get.effect(target, trigger.card, trigger.player, player);
													if (trigger.targets?.includes(target)) {
														return -eff;
													}
													return eff;
												})
												.set("targetx", targets)
												.forResult()
										: {
												bool: true,
												targets: targets,
											};
								if (result.bool) {
									player.line(result.targets);
									if (trigger.targets.containsSome(...result.targets)) {
										trigger.targets.removeArray(result.targets);
									} else {
										trigger.targets.addArray(result.targets);
									}
								}
							}
						}
						await game.cardsDiscard(card);
					} else {
						if (trigger.targets?.length) {
							const result =
								trigger.targets.length > 1
									? await player
											.chooseTarget(
												`持国：将${get.translation(card)}交给一名目标角色`,
												(card, player, target) => {
													const trigger = get.event().getTrigger();
													return trigger.targets?.includes(target);
												},
												true
											)
											.set("ai", target => {
												const { player, cardx } = get.event();
												return target.getUseValue(cardx) * get.attitude(player, target);
											})
											.set("cardx", card)
											.forResult()
									: {
											bool: true,
											targets: trigger.targets,
										};
							if (result.bool) {
								const target = result.targets[0];
								player.line(target);
								await target.gain(card, "gain2");
							}
						}
					}
				},
			},
		},
	},
};

export const translate = {
	star_jiangwan: "星蒋琬",
	star_jiangwan_prefix: "星",
	starzhenting: "镇庭",
	starzhenting_info: "一名角色的回合结束时，若本回合至少两名角色受到过伤害，你可以选择一项：1.令本回合受到过伤害的一名角色回复1点体力并摸一张牌；2.令本回合造成过伤害的一名角色获得本回合进入弃牌堆的两张牌。",
	starchiguo: "持国",
	starchiguo_info: "出牌阶段开始时，你可以观看牌堆底三张牌，本阶段你使用一张牌时，亮出牌堆底一张牌，若两张牌花色相同，你为你使用的牌增加或减少一个目标（目标数至少为1），然后将此牌置入弃牌堆；否则你将亮出牌交给一名目标角色。",
	"#starzhenting1": "臣者，国之股肱，君所倚仗也。",
	"#starzhenting2": "忠臣事君，当鞠躬尽瘁，死而后已。",
	"#starchiguo1": "国之兴亡，匹夫有责，况吾等尚食君禄。",
	"#starchiguo2": "益州疲弊，非忠志之士不可持之。",
	"#star_jiangwan:die": "琬无功于国，愧负丞相重托。",
};

export const characterTitle = {
	star_jiangwan: "讬忠赞业",
};

export const rank = "bp";

export const rarity = "rare";
