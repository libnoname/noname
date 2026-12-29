import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zombie_jiaxu: {
		sex: "male",
		group: "shen",
		hp: 3,
		skills: ["zombiesangluan", "zombieshibao", "zombiechuce", "zombielongmu"],
		groupInGuozhan: "qun",
	},
};

export const skill = {
	//神贾诩
	zombiesangluan: {
		trigger: { player: "useCardAfter" },
		filter(event, player) {
			return get.is.damageCard(event.card) && game.hasPlayer(current => current !== player);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (card, player, target) => Boolean(ui.selected.targets.length) || target !== player, 2)
				.set("ai", target => {
					const player = get.player();
					const source = ui.selected.targets[0];
					if (!source) {
						return Math.max(
							...game
								.filterPlayer(current => current !== player)
								.map(current => {
									const list = [get.effect(target, { name: "losehp" }, player, player) + get.recoverEffect(player, player, player)];
									const cards = target.getCards("h", card => get.name(card) === "sha" && target.canUse(card, current));
									if (cards.length) {
										cards.sort((a, b) => get.effect(current, b, target, target) - get.effect(current, a, target, target));
										list.push(get.effect(current, cards[0], target, player));
									}
									return Math.max(...list);
								})
						);
					}
					const list = [get.effect(source, { name: "losehp" }, player, player) + get.recoverEffect(player, player, player)];
					const cards = source.getCards("h", card => get.name(card) === "sha" && source.canUse(card, target));
					if (cards.length) {
						cards.sort((a, b) => get.effect(target, b, source, source) - get.effect(target, a, source, source));
						list.push(get.effect(target, cards[0], source, player));
					}
					return Math.max(...list);
				})
				.set("complexTarget", true)
				.forResult();
		},
		line: false,
		async content(event, trigger, player) {
			player.line2(event.targets);
			await game.delayx();
			const [source, target] = event.targets;
			const result = await source
				.chooseToUse(
					function (card, player, event) {
						if (get.name(card) !== "sha") {
							return false;
						}
						return lib.filter.filterCard.apply(this, arguments);
					},
					`${get.translation(event.name)}：对${get.translation(target)}使用一张【杀】，或失去1点体力且${get.translation(player)}回复1点体力`
				)
				.set("filterTarget", function (card, player, target) {
					const source = get.event().sourcex;
					if (target !== source && !ui.selected.targets.includes(source)) {
						return false;
					}
					return lib.filter.filterTarget.apply(this, arguments);
				})
				.set("sourcex", target)
				.set("targetRequired", true)
				.set("complexSelect", true)
				.set("complexTarget", true)
				.forResult();
			if (!result?.bool) {
				await source.loseHp();
				await player.recover();
			}
		},
	},
	zombieshibao: {
		enable: "phaseUse",
		filter(event, player) {
			return game.hasPlayer(target => get.info("zombieshibao").filterTarget(null, player, target));
		},
		filterTarget(card, player, target) {
			return get.is.playerNames(target, "zombie_zombie") && target.getHp() > 0;
		},
		async content(event, trigger, player) {
			const target = event.target;
			if (target.getHp() > 0) {
				const targets = game.filterPlayer(current => [current.getPrevious(), current.getNext()].includes(target));
				await target.loseHp(target.getHp());
				if (targets.length > 0) {
					player.line(targets);
					for (const i of targets) {
						await i.damage();
					}
				}
			}
		},
		ai: {
			order: 7,
			result: {
				player(player, target) {
					return (
						game.countPlayer(current => {
							if (![current.getPrevious(), current.getNext()].includes(target)) {
								return 0;
							}
							return get.damageEffect(current, player, player);
						}) +
						get.effect(target, { name: "losehp" }, player, player) * target.getHp()
					);
				},
			},
		},
	},
	zombiechuce: {
		enable: "chooseToUse",
		filter(event, player) {
			return get
				.inpileVCardList(info => ["basic", "trick", "delay"].includes(info[0]))
				.some(info =>
					player.hasCard(cardx => {
						if (get.type2(cardx) !== "trick") {
							return false;
						}
						const card = get.autoViewAs({ name: info[2], nature: info[3], storage: { zombiechuce: true }, cards: [cardx] }, [cardx]);
						return event.filterCard(card, player, event);
					}, "hes")
				);
		},
		chooseButton: {
			dialog(event, player) {
				const list = get.inpileVCardList(info => ["basic", "trick", "delay"].includes(info[0]));
				return ui.create.dialog("出策", [list, "vcard"]);
			},
			filter(button, player) {
				const event = get.event().getParent();
				return player.hasCard(cardx => {
					if (get.type2(cardx) !== "trick") {
						return false;
					}
					const card = get.autoViewAs({ name: button.link[2], nature: button.link[3], storage: { zombiechuce: true }, cards: [cardx] }, [cardx]);
					return event.filterCard(card, player, event);
				}, "hes");
			},
			check(button) {
				if (get.event().getParent().type !== "phase") {
					return 1;
				}
				return get.player().getUseValue({ name: button.link[2], nature: button.link[3] }, false);
			},
			prompt(links, player) {
				return `将一张锦囊牌当作${get.translation(links[0][3]) || ""}【${get.translation(links[0][2])}】使用`;
			},
			backup(links, player) {
				return {
					filterCard(card, player) {
						return get.type2(card) === "trick";
					},
					popname: true,
					check(card) {
						return 6 - get.value(card);
					},
					position: "hes",
					async precontent(event, trigger, player) {
						event.getParent().addCount = false;
					},
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
						storage: {
							zombiechuce: true,
						},
					},
				};
			},
		},
		hiddenCard(player, name) {
			if (!lib.inpile.includes(name) || !["basic", "trick", "delay"].includes(get.type(name))) {
				return false;
			}
			return player.hasCard(card => {
				if (_status.connectMode && get.position(card) === "h") {
					return true;
				}
				return get.type2(card) === "trick";
			}, "hes");
		},
		locked: false,
		mod: {
			cardUsable(card, player) {
				if (card?.storage?.zombiechuce) {
					return Infinity;
				}
			},
			targetInRange(card, player) {
				if (card?.storage?.zombiechuce) {
					return true;
				}
			},
		},
		ai: {
			fireAttack: true,
			respondSha: true,
			skillTagFilter(player, tag, arg) {
				if (arg === "respond") {
					return false;
				}
				if (!player.countCards("hes")) {
					return false;
				}
			},
			order(item, player) {
				if (player && _status.event.type === "phase" && player.hasValueTarget({ name: "sha" }, true, true)) {
					let max = 0;
					let names = get.inpileVCardList(info => {
						const name = info[2];
						if (name !== "sha" && name !== "jiu") {
							return false;
						}
						return get.type(name) === "basic";
					});
					names = names.map(namex => ({ name: namex[2], nature: namex[3] }));
					names.forEach(card => {
						if (player.getUseValue(card) > 0) {
							let temp = get.order(card);
							if (card.name === "jiu") {
								const cards = player.getCards("hs", cardx => get.value(cardx) < 8);
								cards.sort((a, b) => get.value(a) - get.value(b));
								if (!cards.some(cardx => get.name(cardx) === "sha" && !cards.slice(0, 2).includes(cardx))) {
									temp = 0;
								}
							}
							if (temp > max) {
								max = temp;
							}
						}
					});
					if (max > 0) {
						max += 15;
					}
					return max;
				}
				return 0.5;
			},
			result: {
				player(player) {
					if (_status.event.dying) {
						return get.attitude(player, _status.event.dying);
					}
					return 1;
				},
			},
		},
		group: "zombiechuce_kanpo",
		subSkill: {
			backup: {},
			kanpo: {
				trigger: { global: "useCard" },
				filter(event, player) {
					return get.type2(event.card) === "trick" && event.player !== player;
				},
				usable: 1,
				check: (event, player) => get.info("sbkanpo").subSkill.kanpo.check(event, player),
				prompt2: event => `摸三张牌，令${get.translation(event.card)}无效，然后你可以视为使用此牌`,
				logTarget: "player",
				async content(event, trigger, player) {
					await player.draw(3);
					trigger.targets.length = 0;
					trigger.all_excluded = true;
					game.log(trigger.card, "被无效了");
					const card = new lib.element.VCard({ name: trigger.card.name, nature: trigger.card.nature, isCard: true });
					if (get.type(card) !== "delay" && player.hasUseTarget(card)) {
						await player.chooseUseTarget(card, null, false);
					}
				},
			},
		},
	},
	zombielongmu: {
		trigger: { global: ["die", "recoverBefore"] },
		filter(event, player) {
			const target = event.player;
			if (event.name === "recover") {
				return _status.currentPhase === player && target !== player;
			}
			if (get.is.playerNames(target, "zombie_zombie")) {
				return false;
			}
			if (event.reserveOut || player.maxHp <= 0) {
				return false;
			}
			return player.hasAllHistory("useSkill", evt => {
				if (evt.type !== "player") {
					return false;
				}
				if (!Array.isArray(evt.targets) || !evt.targets.includes(target)) {
					return false;
				}
				const skill = evt.skill;
				let info = get.info(skill);
				if (!info || info.charlotte) {
					return false;
				}
				if (skill === get.sourceSkillFor(skill)) {
					return true;
				}
				info = get.info(get.sourceSkillFor(skill));
				return info && !info.charlotte;
			});
		},
		forceDie: true,
		forced: true,
		logTarget: "player",
		async content(event, trigger, player) {
			const target = trigger.player;
			trigger.cancel();
			if (trigger.name === "die") {
				const names = get.nameList(target).filter(i => i !== "zombie_zombie");
				const result =
					names.length > 1
						? await player
								.chooseControl(names)
								.set("ai", () => {
									const { controls } = get.event();
									return controls.slice().sort((a, b) => get.rank(b, true) - get.rank(a, true))[0];
								})
								.set("prompt", "请选择替换的武将牌")
								.forResult()
						: { control: names[0] };
				if (result.control) {
					game.broadcastAll(player => player.revive(2), target);
					let doubleDraw = false;
					const num = (get.character("zombie_zombie").maxHp || get.character("zombie_zombie").hp) - (get.character(result.control).maxHp || get.character(result.control).hp);
					if (num !== 0) {
						if (typeof target.singleHp === "boolean") {
							if (num % 2 !== 0) {
								if (target.singleHp) {
									target.maxHp += (num + 1) / 2;
									target.singleHp = false;
								} else {
									target.maxHp += (num - 1) / 2;
									target.singleHp = true;
									doubleDraw = true;
								}
							} else {
								target.maxHp += num / 2;
							}
						} else {
							target.maxHp += num;
						}
						target.update();
					}
					event.skills = get.character(result.control).skills || [];
					await target.reinitCharacter(result.control, "zombie_zombie");
					if (doubleDraw) {
						await target.doubleDraw();
					}
				}
			}
		},
		group: "zombielongmu_weimu",
		global: "zombielongmu_global",
		subSkill: {
			weimu: {
				trigger: { target: "useCardToTarget", player: "addJudgeBefore" },
				filter(event, player) {
					return event.name === "addJudge" || get.type2(event.card) === "trick";
				},
				forced: true,
				priority: 15,
				async content(event, trigger, player) {
					if (trigger.name === "addJudge") {
						trigger.cancel();
						game.log(trigger.card, "进入了弃牌堆");
						const owner = get.owner(trigger.card);
						if (owner?.getCards("hejxs").includes(trigger.card)) {
							owner.lose(trigger.card, ui.discardPile);
						} else {
							game.cardsDiscard(trigger.card);
						}
					} else {
						trigger.getParent().targets.remove(player);
						game.log(trigger.card, "对", player, "无效");
					}
				},
				ai: {
					effect: {
						target(card, player, target) {
							if (get.type2(card) === "trick") {
								return "zeroplayertarget";
							}
						},
					},
				},
			},
			global: {
				ai: {
					effect: {
						target(card, player, target2) {
							const target = _status.currentPhase;
							if (target?.hasSkill("zombielongmu") && target !== player && get.tag(card, "recover")) {
								return "zeroplayertarget";
							}
						},
					},
				},
			},
		},
	},
};

export const translate = {
	zombie_jiaxu: "长安神贾诩",
	zombie_jiaxu_prefix: "长安神",
	zombiesangluan: "丧乱",
	zombiesangluan_info: "当你使用伤害牌结算完毕后，你可以选择一名其他角色A和另一名角色B，A选择一项：①对B使用一张【杀】；②失去1点体力，你回复1点体力。",
	zombieshibao: "尸爆",
	zombieshibao_info: "出牌阶段，你可以令一名拥有“丧尸”武将牌的角色失去所有体力，然后你对其上下家各造成1点伤害。",
	zombiechuce: "出策",
	zombiechuce_info: "①你可以将一张锦囊牌当作无距离次数限制的任意基本牌或锦囊牌使用。②每回合限一次，其他角色使用锦囊牌时，你可以摸三张牌，令此牌无效，然后你可以视为使用此牌。",
	zombielongmu: "笼墓",
	zombielongmu_info: "锁定技。①你的回合内，其他角色不能回复体力。②当你成为锦囊牌的目标时，取消之。③一名角色死亡后，若你本局游戏对其发动过技能且其武将牌不为“丧尸”，则你取消之，然后使用“丧尸”替换其武将牌。",
};

export const characterTitle = {
	zombie_jiaxu: "丧尸出笼",
};

export const rank = "a";

export const rarity = "legend";
