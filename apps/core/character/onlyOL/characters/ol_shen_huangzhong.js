import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_shen_huangzhong: {
		sex: "male",
		group: "shen",
		hp: 4,
		skills: ["shenyu", "huaren"],
		groupInGuozhan: "shu",
	},
};

export const skill = {
	//神黄忠
	shenyu: {
		audio: 2,
		trigger: {
			player: "phaseUseBegin",
		},
		filter(event, player) {
			const vcard = get.autoViewAs({ name: "sha", isCard: true });
			return game.hasPlayer(target => player.canUse(vcard, target, false, false));
		},
		direct: true,
		async content(event, trigger, player) {
			const vcard = get.autoViewAs({ name: "sha", isCard: true });
			const next = player
				.chooseUseTarget({
					card: vcard,
					nodistance: true,
					addCount: false,
					prompt: get.prompt2(event.name, player),
				})
				.set("logSkill", event.name)
				.set("oncard", () => {
					const evt = get.event();
					evt?.getParent?.()?.set("useCardEvent", evt);
				});
			const result = await next.forResult();
			const evt = next.useCardEvent;
			if (result?.bool && evt.targets?.length == 1) {
				const {
					targets: [target],
				} = evt;
				if (!target.isIn()) {
					return;
				}
				let card = _status[event.name];
				if (!card) {
					card = game.createCard2("chixueren", "heart", 13);
					_status[event.name] = card;
				}
				if (!card._selfDestroyed && card.destoryed !== true && target.canEquip(card, true)) {
					await target.equip(card);
				}
			}
		},
		group: "shenyu_jieshu",
		subSkill: {
			jieshu: {
				audio: "shenyu",
				trigger: {
					global: "phaseJieshuBegin",
				},
				filter(event, player) {
					const card = _status.shenyu;
					if (!card || card._selfDestroyed || card.destoryed || get.position(card) !== "e" || get.owner(card) == player || !get.owner(card)?.isIn()) {
						return false;
					}
					return (player.hasHistory("sourceDamage") || player.getHistory("useCard", evt => get.is.damageCard(evt.card)).length >= 2) && player.canEquip(card, true);
				},
				async cost(event, trigger, player) {
					const card = _status.shenyu;
					const choices = [];
					const { skill } = event;
					const target = get.owner(card);
					if (!target?.isIn()) {
						return;
					}
					const [left, right, left2, right2] = get.info("saodi").getTargets(player, target);
					if (target == left2) {
						choices.push("↖顺时针");
					}
					if (target == right2) {
						choices.push("逆时针↗");
					}
					choices.push("cancel2");
					const str = get.translation(target);
					const { control } = await player
						.chooseControl({
							controls: choices,
							prompt: get.prompt(skill, target),
							prompt2: `将${get.translation(card)}移动至你的装备区（替换原装备），获得${str}和${str}与你之间角色各随机一张牌`,
							ai() {
								const evt = get.event();
								const { player, target } = evt;
								let left3 = false,
									right3 = false;
								let eff_left = 0,
									eff_right = 0;
								const [left, right, left2, right2] = get.info("saodi").getTargets(player, target);
								if (target == left2) {
									for (const i of left) {
										if (i.countGainableCards(player, "he")) {
											left3 = true;
											eff_left += get.effect(i, { name: "shunshou_copy2" }, player, player);
										}
									}
								}
								if (target == right2) {
									for (const i of right) {
										if (i.countGainableCards(player, "he")) {
											right3 = true;
											eff_right += get.effect(i, { name: "shunshou_copy2" }, player, player);
										}
									}
								}
								let bool = true;
								if (left3 && right3) {
									if (!bool) {
										return Math.max(eff_left, eff_right);
									}
									if (eff_left > Math.max(0, eff_right)) {
										return "↖顺时针";
									}
									if (eff_right > Math.max(0, eff_left)) {
										return "逆时针↗";
									}
									return "cancel2";
								} else if (left3) {
									if (bool) {
										return eff_left > 0 ? "↖顺时针" : "cancel2";
									}
									return eff_left;
								} else if (right3) {
									if (bool) {
										return eff_right > 0 ? "逆时针↗" : "cancel2";
									}
									return eff_right;
								} else {
									return bool ? "cancel2" : 0;
								}
							},
						})
						.set("target", target)
						.forResult();
					if (control === "cancel2") {
						return;
					}
					const targets = [target];
					game.log(player, "选择了", "#g" + control);
					if (control == "逆时针↗") {
						let current = target.getPrevious();
						while (current != player && current) {
							if (current.countGainableCards(player, "he")) {
								targets.push(current);
							}
							current = current.getPrevious();
						}
					} else {
						let current = target.getNext();
						while (current != player && current) {
							if (current.countGainableCards(player, "he")) {
								targets.push(current);
							}
							current = current.getNext();
						}
					}
					event.result = {
						bool: true,
						targets: targets,
						cards: [card],
					};
				},
				async content(event, trigger, player) {
					const {
						cards: [card],
						targets,
					} = event;
					await player.equip(card);
					await game.doAsyncInOrder(
						targets,
						async target => {
							return player.randomGain({ target, position: "he" });
						},
						() => 0
					);
				},
			},
		},
	},
	huaren: {
		audio: 2,
		limited: true,
		animationColor: "metal",
		skillAnimation: true,
		trigger: {
			player: "phaseZhunbeiBegin",
		},
		filter(event, player) {
			const check = card => get.subtype(card) == "equip1";
			return game.hasPlayer(target => (target == player ? target.hasCards("he", check) : target.hasCards("e", check)));
		},
		async cost(event, trigger, player) {
			const check = card => get.subtype(card) == "equip1";
			const cards = game.filterPlayer().reduce((cards, target) => {
				return [...cards, ...(target == player ? target.getCards("he", check) : target.getCards("e", check))];
			}, []);
			const result = await player
				.chooseButton({
					createDialog: [
						get.prompt2(event.skill),
						cards,
						[
							dialog => {
								const buttons = dialog.buttons;
								buttons.forEach(button => {
									game.createButtonCardsetion(get.translation(get.owner(button.link)), button);
								});
							},
							"handle",
						],
					],
					ai(button) {
						if (get.name(button.link) == "chixueren") {
							return 0;
						}
						return Math.random() - 0.5;
					},
				})
				.forResult();
			if (result?.bool && result.links?.length) {
				event.result = {
					bool: true,
					cards: result.links,
					targets: [get.owner(result.links[0])],
				};
			}
		},
		keepSkill: true,
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const {
				cards: [card],
				targets: [target],
			} = event;
			const skills = get.skillsFromEquips([card]);
			const num = target.getEquipRange([card]);
			card.destroyed = true;
			await target.lose({ cards: [card], position: ui.special }).set("notrigger", true);
			player.markAuto(event.name + "_mark", skills);
			player.addAdditionalSkill(event.name, skills, true);
			await player.draw({ num });
		},
		subSkill: {
			mark: {
				charlotte: true,
				intro: {
					content(storage, player, skill) {
						return `已视为拥有技能：${get.translation(storage)}`;
					},
				},
			},
		},
	},
	chixueren_skill: {
		equipSkill: true,
		forced: true,
		trigger: {
			source: "damageBegin1",
			player: "equipAfter",
		},
		filter(event, player) {
			if (event.name == "equip") {
				return get.skillsFromEquips([event.card]).includes("chixueren_skill") && player.hasHistory("lose", evt => evt.getlx == false && evt.type == "equip" && evt.getParent() == event && evt.es?.length > 0);
			} else {
				const target = event.player;
				return event.card?.name == "sha" && event.checkChixueren && game.getGlobalHistory("everything", evt => evt.name == "damage" && evt.source == player && evt.card?.name == "sha" && evt.checkChixueren).indexOf(event) == 0;
			}
		},
		async content(event, trigger, player) {
			if (trigger.name == "equip") {
				const { card } = trigger;
				const { cards } = card;
				if (card?.storage?.chixueren) {
					return;
				}
				const loseCards = player.getHistory("lose", evt => evt.getlx == false && evt.type == "equip" && evt.getParent() == trigger && evt.es?.length > 0)?.[0]?.es;
				if (loseCards.some(card => get.subtype(card) == "equip1")) {
					const skills = get.skillsFromEquips(loseCards.filter(card => get.subtype(card) == "equip1"));
					const addSkill = card => {
						game.broadcastAll(
							(card, skills) => {
								card.storage ??= {};
								card.storage.chixueren = skills;
								if (!Array.isArray(card.skills)) {
									card.skills = [...get.info(card).skills, ...skills];
								} else {
									card.skills.addArray(skills);
								}
							},
							card,
							skills
						);
					};
					if (!skills?.length) {
						game.log(card, "吃了个寂寞");
					} else {
						game.log(card, "吞噬了技能", `#g${skills.map(i => `〖${get.translation(i)}〗`).join("、")}`);
					}
					addSkill(card);
					if (get.is.ordinaryCard(card)) {
						addSkill(cards[0]);
					}
					if (player.getVCards("e").includes(card)) {
						player.addEquipTrigger(card);
					}
				}
			} else {
				trigger.num++;
			}
		},
	},
};

export const translate = {
	ol_shen_huangzhong: "OL神黄忠",
	ol_shen_huangzhong_prefix: "OL神",
	shenyu: "神御",
	shenyu_info: `出牌阶段开始时，你可视为使用一张无距离限制的【杀】，然后将${get.poptip("chixueren")}置入唯一目标角色的装备区（替换原装备）。每个结束阶段，若你本回合造成过伤害或使用过至少两张伤害牌，且${get.poptip("chixueren")}在其他角色装备区，你可将其移动至你的装备区（替换原装备），获得其和其与你之间角色各随机一张牌。`,
	huaren: "化刃",
	huaren_info: "限定技，准备阶段，你可将场上或你的一张武器牌永久移出游戏，摸等同于其攻击范围数里的牌，视为拥有其技能。",
	chixueren_skill: "赤血刃",
	chixueren_skill_info: "锁定技，每回合首次你的【杀】对攻击范围内最远角色造成伤害时，此伤害+1。此牌首次替换其他武器牌后，获得该武器牌的技能。",
	"#shenyu1": "神兵应召，万里归鞘。",
	"#shenyu2": "赠你神兵，你可受得住？",
	"#huaren1": "从今往后，我便是刀，刀便是我。",
	"#huaren2": "无刀一一亦无处不是刀！",
	"#ol_shen_huangzhong:die": "萤惑归天，吾亦往矣……",
};

export const characterTitle = {
	ol_shen_huangzhong: "血刃斩穹",
};

export const rank = "am";

export const rarity = "epic";
