import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_qiaoxuan: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["jsrg_new_juezhi", "jsrgjizhao"],
	},
};

export const skill = {
	//桥玄
	jsrgjuezhi: {
		trigger: { source: "damageBegin1" },
		filter(event, player) {
			if (_status.currentPhase != player || player.hasSkill("jsrgjuezhi_used", null, null, false)) {
				return false;
			}
			return event.card && event.getParent().type == "card" && lib.skill.jsrgjuezhi.getNum(event.player, player) > 0;
		},
		forced: true,
		locked: false,
		getNum(target, player) {
			return target.countCards("e", card => {
				let subtype = get.subtypes(card);
				for (let i of subtype) {
					if (player.hasDisabledSlot(i)) {
						return true;
					}
				}
				return false;
			});
		},
		group: "jsrgjuezhi_disable",
		async content(event, trigger, player) {
			player.addTempSkill("jsrgjuezhi_used", ["phaseZhunbeiAfter", "phaseJudgeAfter", "phaseDrawAfter", "phaseUseAfter", "phaseDiscardAfter", "phaseJieshuAfter"]);
			trigger.num += lib.skill.jsrgjuezhi.getNum(trigger.player, player);
		},
		subSkill: {
			disable: {
				audio: "jsrgjuezhi",
				trigger: {
					player: "loseAfter",
					global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
				},
				direct: true,
				filter(event, player) {
					const evt = event.getl(player);
					return evt && evt.es && evt.es.length > 0;
				},
				async content(event, trigger, player) {
					const cards = trigger.getl(player).es;

					for (const card of cards) {
						const subtypes = get.subtypes(card).filter(slot => player.hasEnabledSlot(slot));
						if (subtypes.length <= 0) {
							continue;
						}

						const result = await player
							.chooseBool({
								prompt: get.prompt("jsrgjuezhi_disable"),
								prompt2: `废除你的${get.translation(subtypes)}栏`,
								ai() {
									return 1;
								},
							})
							.forResult();
						if (result.bool) {
							player.logSkill("jsrgjuezhi_disable");
							await player.disableEquip({
								slots: subtypes,
							});
						}
					}
				},
			},
			used: { charlotte: true },
		},
	},
	jsrg_new_juezhi: {
		audio: "jsrgjuezhi",
		trigger: { global: "damageBegin3" },
		filter(event, player) {
			if (_status.currentPhase != player) {
				return false;
			}
			return lib.skill.jsrgjuezhi.getNum(event.player, player) > 0;
		},
		logTarget: "player",
		group: "jsrg_new_juezhi_disable",
		async content(event, trigger, player) {
			trigger.num++;
		},
		subSkill: {
			disable: {
				audio: "jsrg_new_juezhi",
				trigger: {
					player: "loseAfter",
					global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
				},
				getIndex(event, player) {
					return event.getl(player)?.es ?? [];
				},
				filter(event, player, name, card) {
					return get.subtypes(card).some(slot => player.hasEnabledSlot(slot));
				},
				prompt2(event, player, name, card) {
					const slots = get.subtypes(card).filter(slot => player.hasEnabledSlot(slot));
					return `废除你的${get.translation(slots)}栏`;
				},
				async content(event, trigger, player) {
					const card = event.indexedData;
					const slots = get.subtypes(card).filter(slot => player.hasEnabledSlot(slot));
					await player.disableEquip(slots);
					await player.draw(2);
				},
			},
		},
	},
	jsrgjizhao: {
		trigger: { player: ["phaseZhunbeiBegin", "phaseJieshuBegin"] },
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill))
				.set("ai", target => {
					const player = get.player(),
						att = get.attitude(player, target);
					if (target.countCards("ej", card => get.effect(target, card, target, player) <= 0)) {
						return 4 + att;
					}
					if (target.countCards("ej") && !target.countCards("h")) {
						return 6 - att;
					}
					return target.countCards("h") * get.sgn(att);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			const result = await target
				.chooseToUse({
					filterCard(card, player, event) {
						if (get.itemtype(card) != "card" || (get.position(card) != "h" && get.position(card) != "s")) {
							return false;
						}
						return lib.filter.filterCard.apply(this, arguments);
					},
					prompt: "急召：使用一张手牌，否则" + get.translation(player) + "可以移动你区域里的一张牌",
					addCount: false,
					goon: !target.countCards("ej", card => get.effect(target, card, target, player)) && get.attitude(target, player) > 0,
					ai1(card) {
						if (_status.event.goon) {
							return get.order(card);
						}
						return 0;
					},
				})
				.forResult();
			if (result.bool) {
				return;
			}
			const result2 = await player
				.chooseTarget(`急召：是否移动${get.translation(target)}的一张牌？`, (cardx, player, target) => {
					const { from } = get.event();
					if (from == target) {
						return false;
					}
					if (from.countCards("h")) {
						return true;
					}
					if (from.countCards("e", card => target.canEquip(card))) {
						return true;
					}
					return from.countCards("j", card => target.canAddJudge(card));
				})
				.set("from", target)
				.set("ai", target => {
					const { player, from } = get.event(),
						att = get.attitude(player, target),
						att2 = get.attitude(player, from),
						getE = card => get.effect(target, card, player, player) - get.effect(from, card, player, player),
						getEffect = card => {
							const pos = get.position(card);
							switch (pos) {
								case "h": {
									return att2 > 0 ? 0 : get.sgn(att);
								}
								case "e": {
									return target.canEquip(card) ? getE(card) : 0;
								}
								case "j": {
									return target.canAddJudge(card) ? getE(card) : 0;
								}
							}
							return 0;
						};
					const card = from.getCards("hej").maxBy(getEffect);
					return card ? getEffect(card) : 0;
				})
				.set("targetprompt", "移动目标")
				.forResult();
			if (!result2.bool || !result2.targets?.length) {
				return;
			}
			const targetx = result2.targets[0];
			await game.delay();
			const result3 = await player
				.choosePlayerCard("hej", true, target, button => {
					const { player, from, to } = get.event(),
						card = button.link,
						eff1 = get.effect(from, card, from, player),
						eff2 = get.effect(to, card, to, player);
					if (get.position(card) != "h") {
						return eff2 - eff1;
					}
					return 2 + get.value(card) * get.sgnAttitude(player, to);
				})
				.set("from", target)
				.set("to", targetx)
				.set("filterButton", function (button) {
					const { player, from, to } = get.event(),
						card = button.link;
					if (get.position(card) == "h") {
						return true;
					} else if (get.position(card) == "j") {
						return to.canAddJudge(card);
					} else {
						return to.canEquip(card);
					}
				})
				.forResult();
			if (result3.bool && result3.links.length) {
				const link = result3.links[0];
				if (get.position(link) == "h") {
					await targetx.gain(link, target, "giveAuto");
				} else {
					target.$give(link, targetx, false);
					if (get.position(link) == "e") {
						await targetx.equip(link);
					} else if (link.viewAs) {
						await targetx.addJudge({ name: link.viewAs }, [link]);
					} else {
						await targetx.addJudge(link);
					}
				}
				game.log(target, "的", get.position(link) == "h" ? "一张手牌" : link, "被移动给了", targetx);
				await game.delay();
			}
		},
		ai: {
			effect: {
				target_use(card, player, target, current) {
					if (get.type(card) == "delay" && current < 0) {
						if (target.countCards("j")) {
							return;
						}
						return "zerotarget";
					}
				},
			},
		},
	},
};

export const translate = {
	jsrg_qiaoxuan: "起桥玄",
	jsrg_qiaoxuan_prefix: "起",
	jsrgjuezhi: "绝质",
	jsrgjuezhi_info: "①当你失去一张装备区里的装备牌后，你可以废除对应的装备栏。②你的回合每阶段限一次。当你使用牌对目标角色造成伤害时，你令此伤害+X（X为其装备区里的牌与你已废除的装备栏中相同副类别的数量）。",
	jsrg_new_juezhi: "绝质",
	jsrg_new_juezhi_info: "①当你失去一张装备区里的装备牌后，你可以废除对应的装备栏并摸两张牌。②一名角色于你的回合内受到伤害时，若其装备区中有与你已废除装备栏副类别相同的牌，你可以令此伤害+1。",
	jsrgjizhao: "急召",
	jsrgjizhao_info: "准备阶段或结束阶段，你可以令一名角色选择一项：1.使用一张手牌；2.令你可以移动其区域里的一张牌。",
};

export const characterTitle = {
	jsrg_qiaoxuan: "泛爱博容",
};

export const rank = "d";

export const rarity = "junk";
