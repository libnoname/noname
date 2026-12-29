import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ps_caocao: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["psjuebing", "psfengxie"],
	},
};

export const skill = {
	//风云际会曹操
	psjuebing: {
		enable: "chooseToUse",
		filter(event, player) {
			return player.hasCard(card => get.name(card) != "sha", "hs");
		},
		viewAs: { name: "sha", storage: { psjuebing: true } },
		filterCard(card, player) {
			return get.name(card) != "sha";
		},
		position: "hs",
		prompt: "将一张非【杀】手牌当做【杀】使用",
		check(card) {
			if (get.player().hasUseTarget(card)) {
				return 1;
			}
			return 6 - get.value(card);
		},
		async precontent(event, trigger, player) {
			player.addTempSkill("psjuebing_effect");
		},
		subSkill: {
			effect: {
				getList(event, target) {
					const list = event.cards.filterInD();
					const respondEvts = target.getHistory("useCard").filter(i => i.respondTo?.[1] === event.card);
					if (respondEvts.length) {
						list.addArray(respondEvts.flatMap(evt => evt.cards.filterInD("d")));
					}
					return list;
				},
				charlotte: true,
				trigger: {
					player: ["useCardAfter", "useCardToPlayered"],
					source: "damageSource",
				},
				filter(event, player, name) {
					if (!event.card?.storage?.psjuebing) {
						return false;
					}
					if (["damageSource", "useCardToPlayered"].includes(name)) {
						return true;
					}
					if (!event.targets?.length || event.targets.length != 1) {
						return false;
					}
					const [target] = event.targets;
					const list = get.info("psjuebing_effect").getList(event, target);
					return list.some(card => [player, target].some(current => current.hasUseTarget(card)));
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					if (event.triggername == "damageSource") {
						const evt = trigger.getParent(2);
						if (evt.addCount !== false) {
							evt.addCount = false;
							const stat = player.getStat().card,
								name = trigger.card.name;
							if (typeof stat[name] == "number") {
								stat[name]--;
							}
							game.log(trigger.card, "不计入次数限制");
						}
					} else if (event.triggername == "useCardAfter") {
						const [target] = trigger.targets;
						let list = get.info(event.name).getList(trigger, target);
						for (const current of [player, target].sortBySeat()) {
							if (!current.isIn() || !list.length) {
								continue;
							}
							const result = await current
								.chooseButton(["谲兵：你可以使用其中一张牌", list])
								.set("filterButton", button => {
									const player = get.player();
									return player.hasUseTarget(button.link);
								})
								.set("ai", button => {
									const player = get.player();
									return player.getUseValue(button.link);
								})
								.forResult();
							if (result?.links?.length) {
								list.removeArray(result.links);
								await current.chooseUseTarget(result.links[0], true, false);
							}
						}
					} else {
						const { target } = trigger;
						target.addTempSkill("psjuebing_block");
						target.markAuto("psjuebing_block", [trigger.card]);
					}
				},
			},
			block: {
				charlotte: true,
				onremove: true,
				mod: {
					cardEnabled(card, player) {
						if (!player.storage.psjuebing_block) {
							return;
						}
						const storage = player.getStorage("psjuebing_block");
						let evt = get.event();
						if (evt.name != "chooseToUse") {
							evt = evt.getParent("chooseToUse");
						}
						if (!evt?.respondTo || !storage.some(i => i.cardid == evt.respondTo[1].cardid)) {
							return;
						}
						if (
							get.number(card) !== "unsure" &&
							(!card.cards?.length ||
								card.cards?.length != 1 ||
								card.cards?.some(cardx => {
									if (get.itemtype(cardx) != "card") {
										return false;
									}
									return get.name(cardx) == "shan" || !["h", "s"].includes(get.position(cardx));
								}))
						) {
							return false;
						}
					},
				},
				trigger: {
					player: ["damageBefore", "damageCancelled", "damageZero"],
					target: ["shaMiss", "useCardToExcluded", "useCardToEnd"],
					global: ["useCardEnd"],
				},
				filter(event, player) {
					const evt = event.getParent("useCard", true, true);
					if (evt && evt.effectedCount < evt.effectCount) {
						return false;
					}
					if (!event.card || !player.storage.psjuebing_block) {
						return false;
					}
					return player.getStorage("psjuebing_block").includes(event.card);
				},
				forced: true,
				popup: false,
				firstDo: true,
				async content(event, trigger, player) {
					player.unmarkAuto(event.name, [trigger.card]);
					if (!player.getStorage(event.name).length) {
						player.removeSkill(event.name);
					}
				},
				group: "psjuebing_shan",
			},
			shan: {
				charlotte: true,
				enable: "chooseToUse",
				filter(event, player) {
					if (!player.hasCard(card => get.name(card) != "shan", "hs")) {
						return false;
					}
					return event.respondTo && player.getStorage("psjuebing_block").some(i => i.cardid == event.respondTo[1].cardid);
				},
				viewAs: { name: "shan" },
				filterCard(card, player) {
					return get.name(card) != "shan";
				},
				position: "hs",
				prompt: "将一张非【闪】手牌当做【闪】使用",
				check(card) {
					if (get.player().hasUseTarget(card)) {
						return 1;
					}
					return 6 - get.value(card);
				},
			},
		},
	},
	psfengxie: {
		enable: "phaseUse",
		filter(card, player) {
			return game.hasPlayer(current => player != current);
		},
		filterTarget: lib.filter.notMe,
		limited: true,
		skillAnimation: true,
		animationColor: "gray",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const { target } = event;
			for (const current of game.filterPlayer(current => target != current).sortBySeat()) {
				const cards = current.getCards("e");
				if (!current.isIn() || !cards.length) {
					continue;
				}
				player.line(current);
				const result =
					cards.length == 1
						? { bool: true, links: cards }
						: await player
								.choosePlayerCard(current, "e", true, `选择${get.translation(current)}装备区的一张牌，如果${get.translation(target)}可以装备，则其装备之，否则你获得之`)
								.set("ai", button => {
									const player = get.player();
									const { target } = get.event().getParent();
									const { link } = button;
									const att = get.attitude(player, target);
									let eff = get.effect(target, link, player, player);
									if (eff < 0) {
										if (att > 0) {
											return 0;
										} else {
											eff += 4;
										}
									}
									if (att > 0 && target.canEquip(link)) {
										eff += 4;
									}
									return eff;
								})
								.forResult();
				if (result?.bool && result?.links?.length) {
					const [card] = result.links;
					if (target.canEquip(card)) {
						const owner = get.owner(card);
						if (owner) {
							owner.$give(card, target, false);
						}
						await game.delay(0.5);
						await target.equip(card);
					} else {
						await player.gain(card, "gain2");
					}
				}
			}
			const targets = game.filterPlayer(current => current.identity == "mingzhong" && ["dongcha", "sheshen"].some(skill => current.hasSkill(skill)));
			if (targets.length) {
				for (const target of targets.sortBySeat()) {
					if (!target.isIn()) {
						continue;
					}
					const skills = ["dongcha", "sheshen"].filter(skill => target.hasSkill(skill));
					await target.removeSkills(skills);
					await player.addSkills(skills);
				}
			}
		},
		derivation: ["dongcha", "sheshen"],
		ai: {
			order(item, player) {
				const list = game.filterPlayer(current => current != player);
				const friends = list.filter(current => get.attitude(player, current) > 0);
				const enemies = list.filter(current => get.attitude(player, current) < 0);
				if (
					friends.some(current => {
						const num = enemies.filter(current2 => current2 != current && current2.hasCard(card => current.canEquip(card) || get.value(card, player) > 2, "e")).length;
						return num > 1;
					})
				) {
					return 10;
				}
				if (
					enemies.some(current => {
						const num = enemies.filter(current2 => current2 != current && current2.hasCard(card => !current.canEquip(card) || get.value(card, player) > 2, "e")).length;
						return num > 1;
					})
				) {
					return 10;
				}
				return 0;
			},
			result: {
				target(player, target) {
					const enemies = game.filterPlayer(current => current != player && get.attitude(player, current) < 0);
					const att = get.attitude(player, target);
					if (att > 0) {
						const num = enemies.filter(current => current != target && current.hasCard(card => target.canEquip(card) || get.value(card, player) > 2, "e")).length;
						return num;
					} else if (att < 0) {
						const num = enemies.filter(current => current != target && current.hasCard(card => !target.canEquip(card), "e")).length;
						return -num;
					} else {
						return 0;
					}
				},
			},
		},
	},
};

export const translate = {
	ps_caocao: "风云曹操",
	ps_caocao_prefix: "风云",
	psjuebing: "谲兵",
	psjuebing_info: "你可以将一张非【杀】手牌当【杀】使用。且你以此法使用的【杀】获得以下效果：1.目标角色仅能将一张非【闪】手牌当【闪】来响应此牌。2.此牌造成伤害后不计入次数限制。3.此牌结算后，你和唯一目标可以依次使用双方的一张被转换牌。",
	psfengxie: "奉挟",
	psfengxie_info: `限定技，出牌阶段，你可以选择一名其他角色A，你依次选择所有除其以外的角色的装备区内的一张装备牌，若此牌A可装备则其装备之，否则你获得之。然后所有场上身份为明忠的角色失去〖舍身〗和〖洞察〗，你获得之。`,
};

export const characterTitle = {
	ps_caocao: "奉天徙入望",
};

export const rank = "b";

export const rarity = "epic";
