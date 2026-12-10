import { lib, game, ui, get, ai, _status } from "noname";
import html from "dedent";

/** @type { importCharacterConfig["skill"] } */
const skills = {
	//魔庞统
	psptranjin: {
		audio: 2,
		trigger: { player: "phaseBegin" },
		filter(event, player) {
			return game.hasPlayer(current => !current.isLinked());
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt(event.skill),
					prompt2: "你可以横置任意名角色",
					filterTarget: (card, player, target) => !target.isLinked(),
					selectTarget: [1, Infinity],
					ai: target => -get.attitude(get.player(), target),
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const targets = event.targets;
			if (targets.length) {
				for (const target of targets.sortBySeat()) await target.link(true);
			}
			if (!game.hasPlayer(current => !current.isLinked())) return;
			const choice = await player
				.chooseControl({
					controls: ["摸牌", "造成伤害"],
					choiceList: [`摸${get.cnNumber(game.countPlayer(current => !current.isLinked()))}张牌`, `对一名未横置角色造成${get.cnNumber(player.hp)}点火焰伤害`],
					prompt: "燃烬：请选择一项",
					ai() {
						const list = game.filterPlayer(current => !current.isLinked());
						const value = list.reduce((max, current) => Math.max(max, get.damageEffect(current, player, player, "fire")), 0);
						return value > list.length ? "造成伤害" : "摸牌";
					},
				})
				.forResult();
			if (choice.control !== "造成伤害") {
				const num = game.countPlayer(current => !current.isLinked());
				if (num > 0) await player.draw(num);
				return;
			}
			const list = game.filterPlayer(current => !current.isLinked());
			if (!list.length) return;
			let target = list[0];
			if (list.length > 1) {
				const result = await player
					.chooseTarget({
						prompt: "燃烬",
						prompt2: "对一名未横置角色造成火焰伤害",
						filterTarget: (card, player2, target2) => !target2.isLinked(),
						forced: true,
						ai: target2 => get.damageEffect(target2, player, player, "fire"),
					})
					.forResult();
				if (!result.bool || !result.targets?.length) return;
				target = result.targets[0];
			}
			await target.damage({ num: player.hp, nature: "fire" });
		},
		ai: { threaten: 1.2, expose: 0.2 },
	},
	psfengxi: {
		audio: 2,
		forced: true,
		round: 1,
		trigger: { player: "dying" },
		async content(event, trigger, player) {
			const num = game.countPlayer(current => current.isLinked());
			game.log(player, "将体力值和手牌数调整至", num);
			if (num > player.hp) await player.recover(num - player.hp);
			else if (num < player.hp) {
				await player.loseHp(player.hp - num);
			}
			const nh = player.countCards("h");
			if (nh < num) await player.drawTo(num);
			else if (nh > num) await player.chooseToDiscard({ position: "h", selectCard: nh - num, forced: true });
		},
		ai: { threaten: 0.1 },
	},
	psyinfen: {
		audio: 2,
		limited: true,
		skillAnimation: true,
		animationColor: "fire",
		trigger: { global: "damageBegin4" },
		filter(event, player) {
			return event.hasNature() && event.num > 0 && !event.psyinfen && game.hasPlayer(current => current !== event.player && !current.isLinked() && current.isIn()) && event.source;
		},
		check(event, player) {
			return game.filterPlayer(current => current !== event.player && !current.isLinked()).reduce((sum, target) => sum + get.damageEffect(target, event.source, player, event.nature), 0) > 0;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			player
				.when({ global: "damageAfter" })
				.filter(evt => evt == trigger && evt.source && evt.num > 0)
				.then(async (event, trigger, player) => {
					const { num, nature, source, card, cards } = trigger;
					const targets = game.filterPlayer(current => current !== trigger.player && !current.isLinked() && current.isIn()).sortBySeat(trigger.player);
					for (const target of targets) {
						if (!target.isIn() || target.isLinked()) continue;
						const next = target.damage({ num, nature, source, card, cards });
						next.notLink = () => false;
						await next;
					}
				});
		},
		ai: { threaten: 1.6, expose: 0.2 },
		subSkill: {
			chain: {
				charlotte: true,
				forced: true,
				priority: 1,
				trigger: { global: "damageAfter" },
				filter: event => event.psyinfen && event.num > 0 && event.source,
				async content(event, trigger, player) {
					const { num, nature, source, card, cards } = trigger;
					const targets = game.filterPlayer(current => current !== trigger.player && !current.isLinked() && current.isIn()).sortBySeat(trigger.player);
					for (const target of targets) {
						if (!target.isIn() || target.isLinked()) continue;
						const next = target.damage({ num, nature, source, card, cards });
						next.notLink = () => false;
						await next;
					}
					trigger.psyinfen = false;
					player.removeSkill(event.name);
				},
			},
		},
	},
	//神姜维
	psfenzhi: {
		audio: 2,
		forced: true,
		trigger: {
			source: "damageBegin1",
			global: "damageEnd",
		},
		filter(event, player, name) {
			if (name == "damageBegin1") {
				return !event.hasNature("fire");
			}
			return event.hasNature("fire");
		},
		async content(event, trigger, player) {
			if (event.triggername == "damageBegin1") {
				game.setNature(trigger, "fire");
			} else {
				const zhu = game.findPlayer(current => current.getSeatNum() == 1);
				const result =
					zhu?.isIn() && zhu.isDamaged()
						? await player
								.chooseBool({
									prompt: `焚志：令${get.translation(zhu)}回复1点体力或点击“取消”摸一张牌`,
									ai() {
										const { player, zhu } = get.event();
										if (get.attitude(player, zhu) > 0) {
											return 1;
										}
										return 0;
									},
								})
								.set("zhu", zhu)
								.forResult()
						: { bool: false };
				if (result?.bool) {
					await zhu.recover();
				} else {
					await player.draw();
				}
			}
		},
	},
	psjiucheng: {
		audio: 2,
		enable: "chooseToUse",
		locked: false,
		mod: {
			cardUsable(card) {
				if (card?.storage?.psjiucheng) {
					return Infinity;
				}
			},
			targetInRange(card) {
				if (card?.storage?.psjiucheng) {
					return true;
				}
			},
		},
		filter(event, player) {
			if (player.hasSkill("psjiucheng_blocker")) return false;
			return get.inpileVCardList(info => {
				if (!["basic", "trick"].includes(info[0])) {
					return false;
				}
				return event.filterCard(
					get.autoViewAs(
						{
							name: info[2],
							nature: info[3],
							storage: { psjiucheng: true },
						},
						"unsure"
					),
					player,
					event
				);
			}).length;
		},
		chooseButton: {
			dialog(event, player) {
				const list = get.inpileVCardList(info => {
					if (!["basic", "trick"].includes(info[0])) {
						return false;
					}
					return event.filterCard(
						get.autoViewAs(
							{
								name: info[2],
								nature: info[3],
								storage: { psjiucheng: true },
							},
							"unsure"
						),
						player,
						event
					);
				});
				return ui.create.dialog("九乘", [list, "vcard"]);
			},
			filter(button, player) {
				return _status.event.getParent().filterCard(
					{
						name: button.link[2],
						nature: button.link[3],
						storage: { psjiucheng: true },
					},
					player,
					_status.event.getParent()
				);
			},
			check(button) {
				if (_status.event.getParent().type != "phase") {
					return 1;
				}
				const player = get.player();
				if (["wugu", "zhulu_card", "yiyi", "lulitongxin", "lianjunshengyan", "diaohulishan"].includes(button.link[2])) {
					return 0;
				}
				return player.getUseValue({
					name: button.link[2],
					nature: button.link[3],
				});
			},
			backup(links, player) {
				return {
					filterCard: () => false,
					selectCard: -1,
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
						storage: { psjiucheng: true },
					},
					log: false,
					async precontent(event, trigger, player) {
						event.getParent().addCount = false;
						await player.draw(3);
						player.addSkill("psjiucheng_blocker");
						player
							.when({
								player: ["useCardAfter"],
							})
							.filter(evt => evt.getParent() == event.getParent())
							.step(async (event, trigger, player) => {
								player.addMark("psjiucheng_blocker", 9, false);
							})
							.assign({
								lastDo: true,
							});
						player.logSkill("psjiucheng");
					},
				};
			},
			prompt(links, player) {
				return "视为使用一张" + (get.translation(links[0][3]) || "") + get.translation(links[0][2]);
			},
		},
		hiddenCard(player, name) {
			if (!lib.inpile.includes(name)) {
				return false;
			}
			const type = get.type(name);
			return ["basic", "trick"].includes(type) && !player.hasSkill("psjiucheng_blocker");
		},
		ai: {
			fireAttack: true,
			skillTagFilter(player) {
				if (player.hasSkill("psjiucheng_blocker")) {
					return false;
				}
			},
			order: 13,
			result: {
				player(player) {
					if (_status.event.dying) {
						return get.attitude(player, _status.event.dying);
					}
					return 1;
				},
			},
		},
		subSkill: {
			backup: {},
			blocker: {
				charlotte: true,
				onremove: true,
				silent: true,
				trigger: { player: "useCardAfter" },
				firstDo: true,
				intro: { content: (storage, player) => `当前进度：${9 - storage}/9` },
				filter(event, player) {
					return player.hasMark("psjiucheng_blocker");
				},
				async content(event, trigger, player) {
					player.removeMark(event.name, 1, false);
					if (!player.hasMark(event.name)) {
						player.removeSkill(event.name);
					}
				},
			},
		},
	},
	psranjin: {
		audio: 2,
		limited: true,
		skillAnimation: true,
		animationColor: "fire",
		trigger: { player: "phaseEnd" },
		check(event, player) {
			if (!game.hasPlayer(current => get.attitude(player, current) < 0)) {
				return false;
			}
			return player.countCards("hs", card => card.name == "sha") > 2 || player.hp <= 2;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			player
				.when({ player: "phaseBefore" })
				.filter(evt => evt.skill == event.name)
				.step(async (event, trigger, player) => {
					player.addTempSkill("psranjin_effect", "phaseAfter");
				});
			player.insertPhase();
		},
		subSkill: {
			effect: {
				charlotte: true,
				mark: true,
				forced: true,
				intro: { content: `本回合使用牌无次数限制，若此回合结束时你杀死过其他角色，你重新发动一次${get.poptip("psranjin")}，否则你死亡` },
				trigger: { player: "phaseEnd" },
				async content(event, trigger, player) {
					if (player.getStat("kill") > 0) {
						await player.useSkill({ skill: "psranjin", targets: [player] });
					} else {
						await player.die();
					}
				},
				mod: {
					cardUsable: () => Infinity,
				},
			},
		},
	},
	//魔姜维
	psmoyan: {
		audio: 2,
		forced: true,
		trigger: {
			global: ["loseHpAfter", "damageBefore"],
		},
		filter(event, player) {
			return (event.num > 0 && [event.source, event.player].includes(player)) || event.name == "loseHp";
		},
		async content(event, trigger, player) {
			if (trigger.name == "loseHp") {
				await player.draw();
			} else {
				trigger.cancel();
				const target = trigger.source == player ? trigger.player : player;
				await target.loseHp(trigger.num);
			}
		},
		ai: {
			jueqing: true,
		},
	},
	psjiusheng: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			if (player.hasSkill("psjiusheng_blocker")) return false;
			return game.hasPlayer(current => get.info("psjiusheng").filterTarget(null, player, current));
		},
		filterTarget(card, player, target) {
			const cardx = get.autoViewAs({ name: "sha", isCard: true }, "unsure");
			return target != player && target.canUse(cardx, player, false, false);
		},
		selectTarget: [1, Infinity],
		multiline: true,
		multitarget: true,
		async content(event, trigger, player) {
			const targets = event.targets.sortBySeat(),
				cardx = get.autoViewAs({ name: "sha", isCard: true }, "unsure");
			await player.draw({ num: targets.length });
			await game.doAsyncInOrder(targets, async target => {
				if (target.canUse(cardx, player, false, false) && target.isIn()) {
					await target.useCard({ card: cardx, targets: [player] });
				}
			});
			if (targets.some(target => target.isIn() && target.hasCards("he"))) {
				const result = await player
					.chooseTarget({
						prompt: "九牲：弃置任意名角色各一张牌",
						filterTarget(card, player, target) {
							return get.event().targets.includes(target) && target.hasCards("he");
						},
						selectTarget: [1, Infinity],
						forced: true,
						ai(target) {
							const player = get.player();
							return get.effect(target, { name: "guohe_copy", position: "he" }, player, player);
						},
					})
					.set("targets", targets)
					.forResult();
				if (result?.bool && result.targets?.length) {
					const targetx = result.targets.sortBySeat();
					await game.doAsyncInOrder(targetx, async target => {
						await player.discardPlayerCard({ forced: true, position: "he", target });
					});
				}
			}
			player.addSkill(event.name + "_blocker");
			player.addMark(event.name + "_blocker", 9, false);
		},
		subSkill: {
			blocker: {
				charlotte: true,
				onremove: true,
				silent: true,
				trigger: { global: "loseHpAfter" },
				firstDo: true,
				intro: { content: (storage, player) => `当前进度：${9 - storage}/9` },
				async content(event, trigger, player) {
					player.removeMark(event.name, 1, false);
					if (!player.hasMark(event.name)) {
						player.removeSkill(event.name);
					}
				},
			},
		},
		ai: {
			order: 8,
			result: {
				player(player) {
					if (player.hp <= 1) {
						return -1;
					}
					return 1;
				},
				target: -1,
			},
		},
	},
	pshunjin: {
		audio: 2,
		limited: true,
		skillAnimation: true,
		animationColor: "thunder",
		trigger: { player: "phaseEnd" },
		filter(event, player) {
			return player.maxHp > 1;
		},
		async cost(event, trigger, player) {
			let num = player.maxHp - 1;
			if (!game.hasPlayer(current => get.attitude(player, current) < 0)) {
				num = 0;
			}
			const result = await player
				.chooseNumbers("魂蛊", [
					{
						prompt: "你可以失去任意点体力上限并进行等量个额外回合，这些额外回合结束后，你死亡",
						min: 1,
						max: player.maxHp - 1,
					},
				])
				.set("processAI", () => {
					const num = get.event().num;
					if (num == 0) {
						return false;
					}
					//直接打一波  梭哈
					return [num];
				})
				.set("num", num)
				.forResult();
			if (result?.bool && result.numbers?.length) {
				event.result = {
					bool: true,
					cost_data: result.numbers[0],
				};
			}
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const num = event.cost_data;
			await player.loseMaxHp(num);
			player.addSkill(event.name + "_effect");
			player.addMark(event.name + "_effect", num, false);
			for (let i = 0; i < num; i++) {
				player.insertPhase();
			}
		},
		subSkill: {
			effect: {
				charlotte: true,
				forced: true,
				trigger: { player: "phaseBefore" },
				intro: { content: "#个额外回合后，你就会死亡且额外回合中你使用牌无次数限制" },
				filter(event, player) {
					return event.skill == "pshunjin";
				},
				async content(event, trigger, player) {
					player.removeMark(event.name, 1, false);
					player.addTempSkill("pshunjin_effect2", "phaseAfter");
					if (!player.hasMark(event.name)) {
						player
							.when({ player: "phaseAfter" })
							.filter(evt => evt.skill == "pshunjin")
							.step(async (event, trigger, player) => {
								await player.die();
							});
					}
				},
			},
			effect2: {
				charlotte: true,
				mod: {
					cardUsable: () => Infinity,
				},
			},
		},
	},
	//神魏延
	psjimou: {
		audio: 2,
		limited: true,
		skillAnimation: true,
		animationColor: "thunder",
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return player.maxHp > 1 && game.players.length > 1;
		},
		async cost(event, trigger, player) {
			let result;
			result = await player
				.chooseNumbers(get.prompt(event.skill), [
					{
						prompt: "失去任意点体力上限，令除你与你选择的角色外的其他角色进入“修整”状态",
						min: 1,
						max: player.maxHp - 1,
					},
				])
				.set("processAI", () => {
					const player = get.player();
					if (game.players.length <= 2 || !game.hasPlayer(current => get.attitude(player, current) < 0)) {
						return false;
					}
					return [player.getDamagedHp()];
				})
				.forResult();
			if (result?.bool && result.numbers?.length) {
				const num = result.numbers[0];
				result = await player
					.chooseTarget({
						prompt: "选择一名其他角色令除你与其外的角色进入“修整”状态",
						filterTarget: lib.filter.notMe,
						forced: true,
						ai(target) {
							return -get.attitude(get.player(), target);
						},
					})
					.forResult();
				if (result?.bool && result.targets?.length) {
					event.result = {
						bool: true,
						targets: result.targets,
						cost_data: num,
					};
				}
			}
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
				cost_data: num,
			} = event;
			player.awakenSkill(event.name);
			await player.loseMaxHp(num);
			const targetx = game.filterPlayer(current => ![player, target].includes(current) && !current.isRest());
			if (targetx.length) {
				await game.doAsyncInOrder(targetx, async target2 => {
					target2.popup("开始坐牢");
					await target2.rest({ type: "phase", count: -1 });
				});
				player.addSkill(`${event.name}_restend`);
				player.markAuto(`${event.name}_restend`, [target, player]);
				player.markAuto(`${event.name}_restend3`, targetx);
				player.addMark(`${event.name}_restend2`, num, false);
			}
		},
		subSkill: {
			restend: {
				charlotte: true,
				forced: true,
				silent: true,
				popup: false,
				onremove(player, skill) {
					delete player.storage[skill];
					delete player.storage[`${skill}3`];
					player.clearMark(`${skill}2`, false);
				},
				forceDie: true,
				trigger: {
					global: ["phaseAfter", "dieEnd"],
				},
				filter(event, player) {
					return event.name === "die" || player.getStorage("psjimou_restend").includes(event.player);
				},
				async content(event, trigger, player) {
					if (trigger.name === "phase") {
						player.removeMark(`${event.name}2`, 1, false);
					}
					if (trigger.name === "die" || !player.hasMark(`${event.name}2`)) {
						await game.doAsyncInOrder(player.getStorage(`${event.name}3`).sortBySeat(), async target => {
							target.popup("坐牢结束啦！");
							await target.restEnd({ hp: target.getHp() });
						});
						player.removeSkill(event.name);
					}
				},
			},
		},
	},
	psyuxue: {
		audio: 2,
		enable: "chooseToUse",
		usable: 1,
		locked: false,
		mod: {
			targetInRange(card) {
				if (card?.storage?.psyuxue) {
					return true;
				}
			},
		},
		filter(event, player) {
			if (!player.hasCards("he", card => !get.is.damageCard(card))) {
				return false;
			}
			return get.inpileVCardList(info => {
				if (info[2] !== "sha") {
					return false;
				}
				return event.filterCard(
					get.autoViewAs(
						{
							name: info[2],
							nature: info[3],
							storage: { psyuxue: true },
						},
						"unsure"
					),
					player,
					event
				);
			}).length;
		},
		chooseButton: {
			dialog(event, player) {
				const list = get.inpileVCardList(info => {
					if (info[2] !== "sha") {
						return false;
					}
					return event.filterCard(
						get.autoViewAs(
							{
								name: info[2],
								nature: info[3],
								storage: { psyuxue: true },
							},
							"unsure"
						),
						player,
						event
					);
				});
				return ui.create.dialog("浴血", [list, "vcard"]);
			},
			check(button) {
				if (_status.event.getParent().type !== "phase") {
					return 1;
				}
				const player = get.player();
				return player.getUseValue({
					name: button.link[2],
					nature: button.link[3],
				});
			},
			backup(links, player) {
				return {
					filterCard(card) {
						return !get.is.damageCard(card);
					},
					selectCard: [1, Infinity],
					position: "he",
					audio: "psyuxue",
					popname: true,
					link: links[0],
					complexCard: true,
					filterTarget(card, player, target) {
						const link = get.info("psyuxue_backup").link;
						const cardx = get.autoViewAs(
							{
								name: link[2],
								nature: link[3],
								storage: { psyuxue: true },
							},
							"unsure"
						);
						return player.canUse(cardx, target);
					},
					selectTarget() {
						return ui.selected.cards?.length;
					},
					ai1(card) {
						const link = get.info("psyuxue_backup").link;
						const cardx = get.autoViewAs(
							{
								name: link[2],
								nature: link[3],
								storage: { psyuxue: true },
							},
							"unsure"
						);
						const player = get.player();
						const num = game.countPlayer(current => get.effect(current, cardx, player, player) > 0);
						if (!ui.selected.cards?.length || ui.selected.cards.length < num) {
							return 10 - get.value(card);
						}
						return 0;
					},
					ai2(target) {
						const link = get.info("psyuxue_backup").link;
						const cardx = get.autoViewAs(
							{
								name: link[2],
								nature: link[3],
								storage: { psyuxue: true },
							},
							"unsure"
						);
						const player = get.player();
						return get.effect(target, cardx, player, player);
					},
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
						storage: { psyuxue: true },
					},
					log: false,
					multiline: true,
					multitarget: true,
					async precontent(event, trigger, player) {
						const { targets } = event.result;
						player.logSkill("psyuxue", targets);
					},
				};
			},
			prompt(links, player) {
				return `将任意张非伤害牌当做可指定等量目标的${get.translation(links[0][3]) || ""}${get.translation(links[0][2])}使用`;
			},
			hiddenCard(player, name) {
				return name === "sha" && player.hasCards("he", card => !get.is.damageCard(card));
			},
		},
		ai: {
			fireAttack: true,
			respondSha: true,
			skillTagFilter(player) {
				if (!player.hasCards("he", card => !get.is.damageCard(card))) {
					return false;
				}
			},
			order(item, player) {
				player ??= get.player();
				return get.order({ name: "sha" }, player) + 0.1;
			},
			result: {
				player: 1,
			},
		},
		group: "psyuxue_jiqu",
		subSkill: {
			backup: {},
			jiqu: {
				audio: "psyuxue",
				trigger: { source: "damageSource" },
				filter(event, player) {
					return event.card?.storage?.psyuxue && event.player?.isIn();
				},
				logTarget: "player",
				check(event, player) {
					return -get.attitude(player, event.player);
				},
				prompt2: "汲取其1点体力上限",
				async content(event, trigger, player) {
					const target = event.targets[0];
					await player.gainMaxHp();
					await target.loseMaxHp();
				},
			},
		},
	},
	pskuifa: {
		audio: 2,
		trigger: { player: "useCard" },
		onremove: true,
		kuifa(card) {
			const info = lib.card[card.name];
			if (!info || info.notarget) {
				return false;
			}
			if (info.selectTarget !== undefined) {
				if (Array.isArray(info.selectTarget)) {
					if (info.selectTarget[0] < 0) {
						return !info.toself;
					}
					return info.selectTarget[0] !== 1 || info.selectTarget[1] !== 1;
				}
				if (info.selectTarget < 0) {
					return !info.toself;
				}
				return info.selectTarget !== 1;
			}
			return false;
		},
		filter(event, player) {
			const targets = event.targets;
			if (!targets?.length) {
				return false;
			}
			const num = game.countPlayer(current => !targets.includes(current));
			const bool1 = targets.length < game.players.length;
			const bool2 = targets.length >= player.getHp() && num > 0;
			if (!bool1 && !bool2) {
				return false;
			}
			return get.is.damageCard(event.card) && (event.targets.length > 1 || get.info("pskuifa").kuifa(event.card));
		},
		async cost(event, trigger, player) {
			const targets = trigger.targets;
			const num = game.countPlayer(current => !targets.includes(current));
			const beishui = player.countMark(event.skill);
			const list = [];
			const choiceList = ["令本回合使用【杀】的次数+1", `摸${num}张牌`, `背水：失去${beishui}点体力`];
			if (targets.length < game.players.length) {
				list.push("选项一");
			} else {
				choiceList[0] = `<span style="opacity:0.5">${choiceList[0]}</span>`;
			}
			if (targets.length >= player.getHp() && num > 0) {
				list.push("选项二");
			} else {
				choiceList[1] = `<span style="opacity:0.5">${choiceList[1]}</span>`;
			}
			if (!list.length) {
				return;
			}
			list.push("背水！");
			list.push("cancel2");
			const result = await player
				.chooseControl({
					controls: list,
					prompt: "馈伐：你可执行一项",
					choiceList,
					ai() {
						const { player, controls, num } = get.event();
						if (num >= player.getHp() && controls.length > 3) {
							controls.remove("背水！");
						}
						if (!player.hasCards("sha")) {
							controls.remove("选项一");
						}
						return controls.slice().remove("cancel2").randomGet();
					},
				})
				.set("num", beishui)
				.forResult();
			if (typeof result?.control === "string" && result.control !== "cancel2") {
				event.result = {
					bool: true,
					cost_data: result.control,
				};
			}
		},
		async content(event, trigger, player) {
			const { cost_data: link } = event;
			const targets = trigger.targets;
			const num = game.countPlayer(current => !targets.includes(current));
			const beishui = player.countMark(event.name);
			if (link === "背水！") {
				player.popup("背水！");
				if (beishui > 0) {
					await player.loseHp(beishui);
				}
				player.addMark(event.name, 1, false);
			}
			if (["背水！", "选项一"].includes(link)) {
				player.addTempSkill(`${event.name}_sha`);
				player.addMark(`${event.name}_sha`, 1, false);
			}
			if (["背水！", "选项二"].includes(link) && num > 0) {
				await player.draw({ num });
			}
			if (targets.length < game.players.length && targets.length >= player.getHp()) {
				player.popup("乘势！");
				trigger.directHit.addArray(game.players);
				game.log(trigger.card, "不可被响应");
			}
		},
		subSkill: {
			sha: {
				charlotte: true,
				onremove: true,
				mod: {
					cardUsable(card, player, num) {
						if (card.name === "sha") {
							return num + player.countMark("pskuifa_sha");
						}
					},
				},
				mark: true,
				intro: { content: "本回合使用【杀】的次数+#" },
			},
		},
	},
	//魔魏延
	psnimou: {
		audio: 2,
		limited: true,
		skillAnimation: true,
		animationColor: "fire",
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return player.maxHp > 1 && game.players.length > 1;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt(event.skill),
					prompt2: "失去任意体力上限并选择等量名其他角色令其进入“修整”状态",
					filterTarget: lib.filter.notMe,
					selectTarget: [1, get.player().maxHp - 1],
					complexTarget: true,
					ai(target) {
						const { player } = get.event();
						if (ui.selected.targets?.length < player.getDamagedHp()) {
							return get.attitude(player, target);
						}
						return 0;
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const { targets } = event;
			await player.loseMaxHp(targets.length);
			await game.doAsyncInOrder(targets, async target => {
				target.popup("开始坐牢");
				await target.rest({ type: "phase", count: -1 });
			});
			const targetx = game.filterPlayer(current => !targets.includes(current));
			player.addSkill(`${event.name}_restend`);
			player.markAuto(`${event.name}_restend`, targets);
			player.markAuto(`${event.name}_restend2`, targetx);
		},
		subSkill: {
			restend: {
				forced: true,
				silent: true,
				popup: false,
				charlotte: true,
				onremove(player, skill) {
					delete player.getStorage(skill);
					delete player.getStorage(`${skill}2`);
				},
				forceDie: true,
				trigger: {
					global: ["dieEnd", "phaseAfter"],
				},
				async content(event, trigger, player) {
					if (trigger.name === "phase") {
						player.unmarkAuto(`${event.name}2`, trigger.player);
					}
					if (trigger.name === "die" || !player.getStorage(`${event.name}2`).length) {
						await game.doAsyncInOrder(player.getStorage(event.name).sortBySeat(), async target => {
							target.popup("坐牢结束啦！");
							await target.restEnd({ hp: target.getHp() });
						});
						player.removeSkill(event.name);
					}
				},
			},
		},
	},
	pskexue: {
		audio: 2,
		enable: "chooseToUse",
		usable: 1,
		filter(event, player) {
			if (!player.hasCards("he", card => !get.is.damageCard(card))) {
				return false;
			}
			return get.inpileVCardList(info => {
				if (info[2] !== "sha") {
					return false;
				}
				return event.filterCard(
					get.autoViewAs(
						{
							name: info[2],
							nature: info[3],
						},
						"unsure"
					),
					player,
					event
				);
			}).length;
		},
		chooseButton: {
			dialog(event, player) {
				const list = get.inpileVCardList(info => {
					if (info[2] !== "sha") {
						return false;
					}
					return event.filterCard(
						get.autoViewAs(
							{
								name: info[2],
								nature: info[3],
							},
							"unsure"
						),
						player,
						event
					);
				});
				return ui.create.dialog("渴血", [list, "vcard"]);
			},
			check(button) {
				if (_status.event.getParent().type !== "phase") {
					return 1;
				}
				const player = get.player();
				return player.getUseValue({
					name: button.link[2],
					nature: button.link[3],
				});
			},
			backup(links, player) {
				return {
					filterCard(card) {
						return !get.is.damageCard(card);
					},
					selectCard: [1, Infinity],
					position: "he",
					audio: "pskexue",
					popname: true,
					link: links[0],
					check(card) {
						return 8 - get.value(card);
					},
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
					},
					log: false,
					async precontent(event, trigger, player) {
						const num = event.result.cards.length;
						player.logSkill("pskexue");
						event.result._apply_args = {
							shanReq: num,
							oncard: () => {
								const evt2 = get.event();
								for (const target of game.filterPlayer(null, null, true)) {
									const id = target.playerid;
									const map = evt2.customArgs;
									if (!map[id]) {
										map[id] = {};
									}
									map[id].shanRequired = evt2.shanReq;
								}
							},
						};
					},
				};
			},
			prompt(links, player) {
				return `将任意张非伤害牌当做须等量【闪】抵消的${get.translation(links[0][3]) || ""}${get.translation(links[0][2])}使用`;
			},
			hiddenCard(player, name) {
				return name === "sha" && player.hasCards("he", card => !get.is.damageCard(card));
			},
		},
		ai: {
			fireAttack: true,
			respondSha: true,
			skillTagFilter(player) {
				if (!player.hasCards("he", card => !get.is.damageCard(card))) {
					return false;
				}
			},
			order(item, player) {
				player ??= get.player();
				return get.order({ name: "sha" }, player) + 0.1;
			},
			result: {
				player: 1,
			},
		},
		group: "pskexue_jiqu",
		subSkill: {
			backup: {},
			jiqu: {
				audio: "pskexue",
				trigger: { source: "damageSource" },
				filter(event, player) {
					const target = event.player;
					if (!target?.isIn() || event.getParent(2).skill !== "pskexue_backup") {
						return false;
					}
					const evtx = event.getParent(2);
					const card = event.card;
					const name = card?.name;
					if (!card || card.name !== "sha") {
						return false;
					}
					return !target.hasHistory("useCard", evt2 => evt2.card.name === "shan" && evt2.respondTo && evt2.getParent(3) === evtx);
				},
				logTarget: "player",
				check(event, player) {
					return -get.attitude(player, event.player);
				},
				prompt2: "汲取其1点体力上限",
				async content(event, trigger, player) {
					const target = event.targets[0];
					await player.gainMaxHp();
					await target.loseMaxHp();
				},
			},
		},
	},
	psjiefa: {
		audio: 2,
		trigger: { player: "useCardToPlayer" },
		onremove: true,
		filter(event, player) {
			const targets = event.targets;
			if (!targets?.length || targets.length !== 1) {
				return false;
			}
			const target = event.target;
			const bool1 = target.hp > game.players.length && game.hasPlayer(current => current !== target && lib.filter.targetEnabled2(event.card, player, current));
			const bool2 = player.maxHp < target.maxHp;
			if (!bool1 && !bool2) {
				return false;
			}
			return get.is.damageCard(event.card);
		},
		async cost(event, trigger, player) {
			const target = trigger.target;
			const beishui = player.countMark(event.skill);
			const list = [];
			const choiceList = [`令${get.translation(trigger.card)}可额外指定一个目标`, `令此牌额外结算一次`, `背水：失去${beishui}点体力`];
			if (target.hp > game.players.length && game.hasPlayer(current => current !== target && lib.filter.targetEnabled2(trigger.card, player, current))) {
				list.push("选项一");
			} else {
				choiceList[0] = `<span style="opacity:0.5">${choiceList[0]}</span>`;
			}
			if (player.maxHp < target.maxHp) {
				list.push("选项二");
			} else {
				choiceList[1] = `<span style="opacity:0.5">${choiceList[1]}</span>`;
			}
			if (!list.length) {
				return;
			}
			list.push("背水！");
			list.push("cancel2");
			const result = await player
				.chooseControl({
					controls: list,
					prompt: "竭伐：你可执行一项",
					choiceList,
					ai() {
						const { player, controls, num } = get.event();
						if (num < 2 && controls.length > 3 && player.hp > num) {
							return "背水！";
						}
						return controls.slice().removeArray(["cancel2", "背水！"]).randomGet();
					},
				})
				.set("num", beishui)
				.forResult();
			if (typeof result?.control === "string" && result.control !== "cancel2") {
				event.result = {
					bool: true,
					cost_data: result.control,
				};
			}
		},
		async content(event, trigger, player) {
			const { cost_data: link } = event;
			const target = trigger.target;
			const beishui = player.countMark(event.name);
			if (link === "背水！") {
				player.popup("背水！");
				if (beishui > 0) {
					await player.loseHp(beishui);
				}
				player.addMark(event.name, 1, false);
			}
			if (["背水！", "选项一"].includes(link)) {
				const result = await player
					.chooseTarget({
						prompt: `竭伐：为${get.translation(trigger.card)}额外指定一个目标`,
						filterTarget(card, player, target) {
							return target !== get.event().targetx && lib.filter.targetEnabled2(get.event().cardx, player, target);
						},
						ai(target) {
							return get.effect(target, get.event().cardx, get.player(), get.player());
						},
					})
					.set("targetx", target)
					.set("cardx", trigger.card)
					.forResult();
				if (result?.bool) {
					const targetx = result.targets[0];
					player.line(targetx);
					trigger.targets.push(targetx);
				}
			}
			if (["背水！", "选项二"].includes(link)) {
				trigger.getParent().effectCount++;
			}
			if (player.maxHp < target.maxHp && target.hp > game.players.length) {
				player.popup("乘势！");
				const list = [];
				if (player.isDamaged()) {
					list.push("recover_hp");
				}
				if (player.countCards("h") < player.maxHp) {
					list.push("draw_card");
				}
				if (!list.length) {
					return;
				}
				const result =
					list.length > 1
						? await player
								.chooseControl({
									controls: list,
									prompt: "竭伐：回复体力至上限或将手牌摸至体力上限",
									ai() {
										if (get.player().getHp() < 2) {
											return "recover_hp";
										}
										return get.event().controls.slice().randomGet();
									},
								})
								.forResult()
						: { control: list[0] };
				if (typeof result?.control === "string") {
					if (result.control === "recover_hp") {
						await player.recoverTo(player.maxHp);
					} else {
						await player.drawTo(player.maxHp);
					}
				}
			}
		},
	},
};

export default skills;
