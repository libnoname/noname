import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	old_huaxiong: {
		sex: "male",
		group: "qun",
		hp: 6,
		skills: ["shiyong"],
	},
};

export const skill = {
	shiyong: {
		audio: 2,
		trigger: { player: "damageEnd" },
		forced: true,
		check() {
			return false;
		},
		filter(event, player) {
			return event.card && event.card.name == "sha" && (get.color(event.card) == "red" || event.getParent(2).jiu == true);
		},
		async content(event, trigger, player) {
			await player.loseMaxHp();
		},
		ai: {
			neg: true,
		},
	},
	xindanshou: {
		audio: 2,
		trigger: {
			global: "phaseJieshuBegin",
			target: "useCardToTargeted",
		},
		filter(event, player) {
			return ((event.name == "phaseJieshu" && event.player != player && player.countCards("he") >= event.player.countCards("h")) || (event.targets?.includes(player) && ["basic", "trick"].includes(get.type2(event.card)))) && !player.hasHistory("gain", evt => evt.getParent().name == "draw" && evt.getParent(2).name == "xindanshou");
		},
		async cost(event, trigger, player) {
			const skillName = event.name.slice(0, -5);
			if (trigger.name == "phaseJieshu") {
				let next;
				const { player: target } = trigger;
				const num = target.countCards("h");
				if (num > 0) {
					next = player.chooseToDiscard(get.prompt(skillName, target), num, `弃置${get.cnNumber(num)}张牌并对${get.translation(target)}造成1点伤害`, "he").set("ai", card => {
						const player = get.player();
						if (get.damageEffect(_status.event.getTrigger().player, player, player) > 0) {
							return 6 - get.value(card);
						}
						return -1;
					});
				} else {
					next = player.chooseBool(get.prompt(skillName, target), `对${get.translation(target)}造成1点伤害`).set("choice", get.damageEffect(target, player, player) > 0);
				}
				event.result = await next.forResult();
				event.result.targets = [target];
			} else {
				let num = 0;
				game.countPlayer2(current => {
					num += current.getHistory("useCard").filter(evt => ["basic", "trick"].includes(get.type2(evt.card)) && evt.targets?.includes(player)).length;
				});
				const { bool } = await player
					.chooseBool(`${get.prompt(skillName)}（可摸${get.cnNumber(num)}张牌）`, get.translation(`${skillName}_info`))
					.set("ai", () => {
						return _status.event.choice;
					})
					.set(
						"choice",
						(function () {
							if (player.isPhaseUsing()) {
								if (
									player.countCards("h", function (card) {
										return ["basic", "trick"].includes(get.type(card, "trick")) && player.canUse(card, player, null, true) && get.effect(player, card, player) > 0 && player.getUseValue(card, null, true) > 0;
									})
								) {
									return false;
								}
								return true;
							}
							if (num > 2) {
								return true;
							}
							var card = trigger.card;
							if (get.tag(card, "damage") && player.hp <= trigger.getParent().baseDamage && (!get.tag(card, "respondShan") || !player.hasShan("all")) && (!get.tag(card, "respondSha") || !player.hasSha())) {
								return true;
							}
							var source = _status.currentPhase;
							if (source?.isIn()) {
								var todis = source.countCards("h") - source.needsToDiscard();
								if (
									todis <=
										Math.max(
											Math.min(
												2 + (source.hp <= 1 ? 1 : 0),
												player.countCards("he", function (card) {
													return get.value(card, player) < Math.max(5.5, 8 - todis);
												})
											),
											player.countCards("he", function (card) {
												return get.value(card, player) <= 0;
											})
										) &&
									get.damageEffect(source, player, player) > 0
								) {
									return false;
								}
								if (!source.isPhaseUsing() || get.attitude(player, source) > 0) {
									return true;
								}
								if (card.name == "sha" && !source.getCardUsable("sha")) {
									return true;
								}
							}
							return Math.random() < num / 3;
						})()
					)
					.forResult();
				event.result = {
					bool: bool,
					cost_data: num,
				};
			}
		},
		async content(event, trigger, player) {
			if (trigger.name == "phaseJieshu") {
				await trigger.player.damage("nocard");
			} else {
				player.addTempSkill(event.name + "_used");
				await player.draw(event.cost_data);
			}
		},
		subSkill: { used: { charlotte: true } },
		ai: {
			threaten: 0.6,
			effect: {
				target_use(card, player, target, current) {
					if (typeof card != "object" || target.hasSkill("xindanshou_used") || !["basic", "trick"].includes(get.type(card, "trick"))) {
						return;
					}
					var num = 0;
					game.countPlayer2(function (current) {
						var history = current.getHistory("useCard");
						for (var j = 0; j < history.length; j++) {
							if (["basic", "trick"].includes(get.type(history[j].card, "trick")) && history[j].targets && history[j].targets.includes(player)) {
								num++;
							}
						}
					});
					if (player == target && current > 0) {
						return [1.1, num];
					}
					return [0.9, num];
				},
			},
		},
	},
	xinbenxi: {
		group: ["xinbenxi_summer", "xinbenxi_damage"],
		audio: 2,
		trigger: {
			player: "useCard2",
		},
		forced: true,
		mod: {
			globalFrom(from, to, distance) {
				if (_status.currentPhase == from) {
					return distance - from.storage.xinbenxi;
				}
			},
			wuxieRespondable(card, player, target, current) {
				if (player != current && player.storage.xinbenxi_directHit.includes(card)) {
					return false;
				}
			},
		},
		init(player) {
			player.storage.xinbenxi_directHit = [];
			player.storage.xinbenxi_damage = [];
			player.storage.xinbenxi_unequip = [];
			player.storage.xinbenxi = 0;
		},
		filter(trigger, player) {
			return (
				_status.currentPhase == player &&
				trigger.targets &&
				trigger.targets.length == 1 &&
				(get.name(trigger.card) == "sha" || get.type(trigger.card) == "trick") &&
				!game.hasPlayer(function (current) {
					return get.distance(player, current) > 1;
				})
			);
		},
		filterx(event, player) {
			var info = get.info(event.card);
			if (info.allowMultiple == false) {
				return false;
			}
			if (event.targets && !info.multitarget) {
				if (
					game.hasPlayer(function (current) {
						return lib.filter.targetEnabled2(event.card, player, current) && !event.targets.includes(current);
					})
				) {
					return true;
				}
			}
			return false;
		},
		async content(event, trigger, player) {
			const list = ["为XXX多选择一个目标", "　令XXX无视防具牌　", "　令XXX不可被抵消　", "当XXX造成伤害时摸牌"];
			const card = get.translation(trigger.card);
			for (const [i, item] of list.entries()) {
				// @ts-ignore
				list[i] = [i, item.replace(/XXX/g, card)];
			}
			const next = player.chooseButton({
				createDialog: ["奔袭：请选择至多两项", [list.slice(0, 2), "tdnodes"], [list.slice(2, 4), "tdnodes"]],
			});
			next.set("selectButton", [1, 2]);
			next.set("filterButton", button => {
				if (button.link == 0) {
					return _status.event.bool1;
				}
				return true;
			});
			next.set("bool1", lib.skill.xinbenxi.filterx(trigger, player));
			next.set("ai", button => {
				const player = _status.event.player;
				const event = _status.event.getTrigger();
				switch (button.link) {
					case 0: {
						if (
							game.hasPlayer(current => {
								return lib.filter.targetEnabled2(event.card, player, current) && !event.targets.includes(current) && get.effect(current, event.card, player, player) > 0;
							})
						) {
							return 1.6 + Math.random();
						}
						return 0;
					}
					case 1: {
						if (
							event.targets.filter(current => {
								const eff1 = get.effect(current, event.card, player, player);
								player._xinbenxi_ai = true;
								const eff2 = get.effect(current, event.card, player, player);
								delete player._xinbenxi_ai;
								return eff1 > eff2;
							}).length
						) {
							return 1.9 + Math.random();
						}
						return Math.random();
					}
					case 2: {
						let num = 1.3;
						if (
							event.card.name == "sha" &&
							event.targets.filter(current => {
								if (current.mayHaveShan(player, "use") && get.attitude(player, current) <= 0) {
									if (current.hasSkillTag("useShan", null, "use")) {
										num = 1.9;
									}
									return true;
								}
								return false;
							}).length
						) {
							return num + Math.random();
						}
						return 0.5 + Math.random();
					}
					case 3: {
						return (get.tag(event.card, "damage") || 0) + Math.random();
					}
				}
			});
			const result = await next.forResult();
			if (!result?.bool || !result.links?.length) {
				return;
			}
			const map = [
				async (trigger, player, event) => {
					const result = await player
						.chooseTarget("请选择" + get.translation(trigger.card) + "的额外目标", true, (card, player, target) => {
							player = _status.event.player;
							if (_status.event.targets.includes(target)) {
								return false;
							}
							return lib.filter.targetEnabled2(_status.event.card, player, target);
						})
						.set("targets", trigger.targets)
						.set("card", trigger.card)
						.set("ai", target => {
							const trigger = _status.event.getTrigger();
							const player = _status.event.player;
							return get.effect(target, trigger.card, player, player);
						})
						.forResult();

					if (result.targets) {
						player.line(result.targets);
						trigger.targets.addArray(result.targets);
					}
				},
				(trigger, player, event) => {
					player.storage.xinbenxi_unequip.add(trigger.card);
				},
				(trigger, player, event) => {
					player.storage.xinbenxi_directHit.add(trigger.card);
					trigger.nowuxie = true;
					trigger.customArgs.default.directHit2 = true;
				},
				(trigger, player, event) => {
					player.storage.xinbenxi_damage.add(trigger.card);
				},
			];
			for (const link of result.links) {
				game.log(player, "选择了", "#g【奔袭】", "的", "#y选项" + get.cnNumber(link + 1, true));
				await map[link](trigger, player, event);
			}
		},
		ai: {
			unequip: true,
			unequip_ai: true,
			directHit_ai: true,
			skillTagFilter(player, tag, arg) {
				if (tag == "unequip") {
					if (arg && player.storage.xinbenxi_unequip.includes(arg.card)) {
						return true;
					}
					return false;
				}
				if (
					_status.currentPhase != player ||
					game.hasPlayer(function (current) {
						return get.distance(player, current) > 1;
					})
				) {
					return false;
				}
				if (tag == "directHit_ai") {
					return arg.card.name == "sha";
				}
				if (!arg || !arg.card || (arg.card.name != "sha" && arg.card.name != "chuqibuyi")) {
					return false;
				}
				var card = arg.target.getEquip(2);
				if (card && card.name.indexOf("bagua") != -1) {
					return true;
				}
				if (player._xinbenxi_ai) {
					return false;
				}
			},
		},
		subSkill: {
			damage: {
				sub: true,
				trigger: { global: "damageBegin1" },
				audio: "xinbenxi",
				forced: true,
				filter(event, player) {
					return event.card && player.storage.xinbenxi_damage.includes(event.card);
				},
				async content(event, trigger, player) {
					await player.draw();
				},
			},
			summer: {
				sub: true,
				trigger: { player: ["phaseAfter", "useCardAfter", "useCard"] },
				silent: true,
				filter(event, player) {
					return player == _status.currentPhase;
				},
				async content(event, trigger, player) {
					if (trigger.name == "phase") {
						player.storage.xinbenxi = 0;
						return;
					} else if (event.triggername == "useCard") {
						player.logSkill("xinbenxi");
						player.storage.xinbenxi++;
						player.syncStorage("xinbenxi");
						return;
					} else {
						player.storage.xinbenxi_unequip.remove(event.card);
						player.storage.xinbenxi_directHit.remove(event.card);
						player.storage.xinbenxi_damage.remove(event.card);
					}
				},
			},
		},
	},
	xinyaoming: {
		audio: 2,
		trigger: {
			player: "damageEnd",
			source: "damageSource",
		},
		filter(event, player) {
			const storage = player.getStorage("xinyaoming_used");

			const items = ["摸牌", "弃牌", "制衡"].filter(control => !storage.includes(control));
			if (items.length === 0) {
				return false;
			}

			return game.hasPlayer(target => {
				return items.some(control => {
					switch (control) {
						case "摸牌":
							return target !== player;
						case "弃牌":
							return target !== player && target.countCards("h") > 0;
						case "制衡":
							return true;
						default:
							return false;
					}
				});
			});
		},
		async cost(event, trigger, player) {
			if (player === game.me) {
				availableControlsPrompt(player);
			} else {
				player.send(availableControlsPrompt, player);
			}

			event.result = await player
				.chooseTarget({
					prompt: get.prompt2("xinyaoming"),
					filterTarget(card, player, target) {
						const storage = player.getStorage("xinyaoming_used");
						if (!storage.includes("制衡")) {
							return true;
						}

						if (target === player) {
							return false;
						}
						return !storage.includes("摸牌") || target.countCards("h") > 0;
					},
					ai(target) {
						const player = get.player();
						const storage = player.getStorage("xinyaoming_used");
						if (get.attitude(player, target) > 0 && !storage.includes("摸牌") && target !== player) {
							return get.effect(target, { name: "draw" }, player, player);
						}
						if (get.attitude(player, target) < 0 && !storage.includes("弃牌") && target !== player && target.countCards("h") > 0) {
							return get.effect(target, { name: "guohe_copy2" }, player, player);
						}
						if (get.attitude(player, target) > 0 && !storage.includes("制衡")) {
							return get.effect(target, { name: "kaihua" }, player, player);
						}
						return 0;
					},
				})
				.forResult();

			return;

			function availableControlsPrompt(player) {
				const storage = player.getStorage("xinyaoming_used");
				const controls = ["摸牌", "弃牌", "制衡"].filter(control => !storage.includes(control));

				for (const target of game.filterPlayer()) {
					const prompt = controls
						.filter(control => {
							switch (control) {
								case "摸牌":
									return target !== player;
								case "弃牌":
									return target !== player && target.countCards("h") > 0;
								case "制衡":
									return true;
								default:
									return false;
							}
						})
						.join("<br/>");
					target.prompt(prompt);
				}
			}
		},
		logTarget: "targets",
		async content(event, trigger, player) {
			const target = event.targets[0];

			const storage = player.getStorage("xinyaoming_used");
			const controls = ["摸牌", "弃牌", "制衡"]
				.filter(control => !storage.includes(control))
				.filter(control => {
					switch (control) {
						case "摸牌":
							return target !== player;
						case "弃牌":
							return target !== player && target.countCards("h") > 0;
						case "制衡":
							return true;
						default:
							return false;
					}
				});

			/** @type {Partial<Result>} */
			let result;
			if (controls.length > 1) {
				const targetName = get.translation(target);
				const controlMap = {
					摸牌: `令${targetName}摸一张牌`,
					弃牌: `弃置${targetName}一张手牌`,
					制衡: `令${targetName}弃置至多两张牌，然后其摸等量的牌`,
				};

				const choiceList = ["摸牌", "弃牌", "制衡"].map(control => (controls.includes(control) ? controlMap[control] : `<span style="opacity:0.5">${controlMap[control]}</span>`));
				result = await player
					.chooseControl({
						controls,
						choiceList,
						ai() {
							const { player, target, controls } = get.event();
							const map = {
								摸牌: get.effect(target, { name: "draw" }, player, player),
								弃牌: get.effect(target, { name: "guohe_copy2" }, player, player),
								制衡: get.effect(target, { name: "kaihua" }, player, player),
							};
							return controls.toSorted((a, b) => map[b] - map[a])[0];
						},
					})
					.set("target", target)
					.forResult();
			} else {
				result = { control: controls[0] };
			}

			player.addTempSkill("xinyaoming_used");
			player.markAuto("xinyaoming_used", [result.control]);
			switch (result.control) {
				case "摸牌":
					await target.draw();
					break;
				case "弃牌":
					await player.discardPlayerCard({
						target,
						position: "h",
						forced: true,
					});
					break;
				case "制衡":
					result = await target
						.chooseToDiscard({
							prompt: "邀名：弃置至多两张牌，然后摸等量的牌",
							selectCard: [1, 2],
							position: "he",
							forced: true,
							ai(card) {
								return lib.skill.zhiheng.check(card);
							},
						})
						.forResult();

					if (result.bool && result.cards?.length) {
						await target.draw(result.cards.length);
					}
					break;
			}
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
			},
		},
	},
	xinfuli: {
		audio: 2,
		skillAnimation: true,
		animationColor: "soil",
		limited: true,
		enable: "chooseToUse",
		filter(event, player) {
			if (event.type != "dying") {
				return false;
			}
			if (player != event.dying) {
				return false;
			}
			return true;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const num = game.countGroup();
			await player.recoverTo(num);
			await player.drawTo(num);
			if (num > 2) {
				await player.turnOver();
			}
		},
		ai: {
			save: true,
			skillTagFilter(player, arg, target) {
				return player == target;
			},
			result: { player: 10 },
			threaten(player, target) {
				if (!target.storage.xinfuli) {
					return 0.9;
				}
			},
		},
	},
	xindangxian: {
		derivation: "xinfuli",
		trigger: { player: "phaseBegin" },
		forced: true,
		audio: "dangxian",
		audioname: ["xin_liaohua", "re_liaohua"],
		audioname2: {
			dc_guansuo: "dangxian_guansuo",
			guansuo: "dangxian_guansuo",
		},
		async content(event, trigger, player) {
			trigger.phaseList.splice(trigger.num, 0, `phaseUse|${event.name}`);
		},
		group: "xindangxian_rewrite",
		subSkill: {
			rewrite: {
				trigger: { player: "phaseUseBegin" },
				forced: true,
				popup: false,
				filter(kagari) {
					return kagari._extraPhaseReason == "xindangxian";
				},
				async content(event, trigger, player) {
					const result = player.storage.xinfuli
						? await player
								.chooseBool("是否失去1点体力并获得一张【杀】？")
								.set("choice", player.hp > 2 && !player.hasSha())
								.forResult()
						: { bool: true };
					if (!result?.bool) {
						return;
					}
					await player.loseHp();
					const card = get.discardPile(card => card.name == "sha");
					if (card) {
						await player.gain(card, "gain2");
					}
					game.updateRoundNumber();
				},
			},
		},
		ai: {
			combo: "xinfuli",
			halfneg: true,
		},
	},
	xinjunxing: {
		inherit: "junxing",
		audio: "junxing",
		async content(event, trigger, player) {
			const { cards, target } = event;
			const types = new Set(cards.map(card => get.type(card, "trick", player)));
			const result = await target
				.chooseToDiscard({
					filterCard(card) {
						const { types } = get.event();
						return !types.has(get.type(card, "trick"));
					},
					ai(card) {
						const player = get.player();
						if (player.isTurnedOver()) {
							return -1;
						}
						return 8 - get.value(card);
					},
				})
				.set("types", types)
				.set("dialog", [`弃置一张与${get.translation(player)}弃置的牌类别均不同的牌，或将武将牌翻面`, "hidden", cards])
				.forResult();
			if (result.bool) {
				return;
			}

			await target.turnOver();
			const num = 4 - target.countCards("h");
			if (num) {
				await target.draw(num);
			}
		},
	},
	xinzhige: {
		enable: "phaseUse",
		usable: 1,
		audio: "zhige",
		position: "he",
		selectTarget: 2,
		multitarget: true,
		targetprompt: ["出杀人", "出杀目标"],
		filterTarget(card, player, target) {
			if (ui.selected.targets.length == 0) {
				return target != player && target.inRange(player);
			} else {
				return ui.selected.targets[0].inRange(target);
			}
		},
		async content(event, trigger, player) {
			const { targets } = event;

			const result = await targets[0]
				.chooseCard({
					prompt: `"交给${get.translation(player)}一张【杀】或武器牌，否则视为对${get.translation(targets[1])}使用一张【杀】"`,
					filterCard(card) {
						return get.name(card) === "sha" || get.subtype(card) === "equip1";
					},
					position: "he",
					ai(card) {
						const player = _status.event.player;
						const target = _status.event.getParent("xinzhige").targets[1];
						return get.effect(target, { name: "sha" }, player, player) >= 0 ? -1 : 9 - get.value(card);
					},
				})
				.forResult();
			if (result.bool && result.cards?.length) {
				await targets[0].give(result.cards, player, true);
			} else {
				if (targets[0].canUse("sha", targets[1])) {
					await targets[0].useCard({
						card: get.autoViewAs({ name: "sha", isCard: true }),
						targets: [targets[1]],
					});
				}
			}
		},
		ai: {
			result: {
				target(player, target) {
					if (ui.selected.targets.length) {
						var from = ui.selected.targets[0];
						return get.effect(target, { name: "sha" }, from, target);
					}
					var effs = [0, 0];
					game.countPlayer(function (current) {
						if (current != target && target.canUse("sha", current)) {
							var eff = get.effect(current, { name: "sha" }, target, target);
							if (eff > effs[0]) {
								effs[0] = eff;
							}
							if (eff < effs[1]) {
								effs[1] = eff;
							}
						}
					});
					return effs[get.attitude(player, target) > 0 ? 0 : 1];
				},
			},
			order: 8.5,
			expose: 0.2,
		},
	},
	xinzongzuo: {
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		forced: true,
		audio: "zongzuo",
		filter(event, player) {
			return event.name != "phase" || game.phaseNumber == 0;
		},
		async content(event, trigger, player) {
			const num = game.countGroup();
			await player.gainMaxHp({ num });
			await player.recover({ num });
		},
		group: "xinzongzuo_lose",
		subSkill: {
			lose: {
				trigger: { global: "dieAfter" },
				forced: true,
				audio: "zongzuo",
				filter(event, player) {
					if (!lib.group.includes(event.player.group)) {
						return false;
					}
					if (
						game.hasPlayer(function (current) {
							return current.group == event.player.group;
						})
					) {
						return false;
					}
					return true;
				},
				async content(event, trigger, player) {
					await player.loseMaxHp();
					await player.draw(2);
				},
			},
		},
	},
	xintaoluan: {
		hiddenCard(player, name) {
			return !player.getStorage("xintaoluan").includes(name) && player.countCards("hes") > 0 && lib.inpile.includes(name);
		},
		audio: "taoluan",
		enable: "chooseToUse",
		filter(event, player) {
			return (
				player.hasCard(card =>
					lib.inpile.some(name => {
						if (player.getStorage("xintaoluan").includes(name)) {
							return false;
						}
						if (get.type(name) != "basic" && get.type(name) != "trick") {
							return false;
						}
						if (event.filterCard({ name: name, isCard: true, cards: [card] }, player, event)) {
							return true;
						}
						if (name == "sha") {
							for (var nature of lib.inpile_nature) {
								if (event.filterCard({ name: name, nature: nature, isCard: true, cards: [card] }, player, event)) {
									return true;
								}
							}
						}
						return false;
					}, "hes")
				) && !_status.dying.length
			);
		},
		chooseButton: {
			dialog(event, player) {
				var list = [];
				for (var name of lib.inpile) {
					if (get.type(name) == "basic" || get.type(name) == "trick") {
						if (player.getStorage("xintaoluan").includes(name)) {
							continue;
						}
						list.push([get.translation(get.type(name)), "", name]);
						if (name == "sha") {
							for (var j of lib.inpile_nature) {
								list.push(["基本", "", "sha", j]);
							}
						}
					}
				}
				return ui.create.dialog("滔乱", [list, "vcard"]);
			},
			filter(button, player) {
				return _status.event.getParent().filterCard({ name: button.link[2] }, player, _status.event.getParent());
			},
			check(button) {
				var player = _status.event.player;
				var card = { name: button.link[2], nature: button.link[3] };
				if (player.countCards("hes", cardx => cardx.name == card.name)) {
					return 0;
				}
				return _status.event.getParent().type == "phase" ? player.getUseValue(card) : 1;
			},
			backup(links, player) {
				return {
					filterCard: true,
					audio: "taoluan",
					popname: true,
					check(card) {
						return 7 - get.value(card);
					},
					position: "hes",
					viewAs: { name: links[0][2], nature: links[0][3] },
					onuse(result, player) {
						const evt = _status.event.getParent("phase");
						if (evt?.name === "phase" && !evt.xintaoluan) {
							evt.xintaoluan = true;
							const next = game.createEvent("xintaoluan_clear");
							_status.event.next.remove(next);
							evt.after.push(next);
							next.player = player;
							next.setContent(async (event, trigger, player) => {
								delete player.storage.xintaoluan;
								delete player.storage.xintaoluan2;
							});
						}
						player.markAuto("xintaoluan", [result.card.name]);
					},
				};
			},
			prompt(links, player) {
				return "将一张牌当做" + (get.translation(links[0][3]) || "") + get.translation(links[0][2]) + "使用";
			},
		},
		ai: {
			order: 4,
			save: true,
			respondSha: true,
			respondShan: true,
			skillTagFilter(player, tag, arg) {
				if (!player.countCards("hes") || player.isTempBanned("xintaoluan")) {
					return false;
				}
				if (tag == "respondSha" || tag == "respondShan") {
					if (arg == "respond") {
						return false;
					}
					return !player.getStorage("taoluan").includes(tag == "respondSha" ? "sha" : "shan");
				}
				return !player.getStorage("taoluan").includes("tao") || (!player.getStorage("taoluan").includes("jiu") && arg == player);
			},
			result: {
				player(player) {
					var num = player.countMark("xintaoluan2");
					var players = game.filterPlayer();
					for (var i = 0; i < players.length; i++) {
						if (players[i] != player && players[i].countCards("he") > (num + 1) * 2 && get.attitude(player, players[i]) > 0) {
							return 1;
						}
					}
					return 0;
				},
			},
			threaten: 1.9,
		},
		group: "xintaoluan2",
	},
	xintaoluan2: {
		trigger: { player: ["useCardAfter", "respondAfter"] },
		forced: true,
		popup: false,
		charlotte: true,
		sourceSkill: "xintaoluan",
		filter(event, player) {
			if (!game.hasPlayer(current => current != player)) {
				return false;
			}
			return event.skill == "xintaoluan_backup";
		},
		async content(event, trigger, player) {
			player.addMark("xintaoluan2", 1, false);
			const num = player.countMark("xintaoluan2");
			let result = await player
				.chooseTarget({
					prompt: `滔乱<br><br><div class="text center">令一名其他角色选择一项：1.交给你${get.cnNumber(num)}张与你以此法使用的牌类别不同的牌；2.你失去${get.cnNumber(num)}点体力`,
					filterTarget(card, player, target) {
						return target !== player;
					},
					forced: true,
					ai(target) {
						const player = get.player();
						if (get.attitude(player, target) > 0) {
							if (get.attitude(target, player) > 0) {
								return target.countCards("h");
							}
							return target.countCards("h") / 2;
						}
						return 0;
					},
				})
				.forResult();
			if (!result.bool || !result.targets?.length) {
				return;
			}

			const target = result.targets[0];
			player.line(target, "green");
			const type = get.type(trigger.card, "trick");
			result = await target
				.chooseCard({
					prompt: `滔乱<br><br><div class="text center">交给${get.translation(player)}${get.cnNumber(num)}张不为${get.translation(type)}牌的牌，或令其失去${get.cnNumber(num)}点体力且滔乱无效直到回合结束`,
					filterCard(card) {
						return get.type(card, "trick") !== get.event().cardType;
					},
					selectCard: num,
					position: "he",
					ai(card) {
						if (get.event().att) {
							return 11 - get.value(card);
						}
						return 0;
					},
				})
				.set("cardType", type)
				.set("att", get.attitude(target, player) > 0)
				.forResult();
			if (result.bool && result.cards?.length) {
				await target.give(result.cards, player, true);
			} else {
				player.tempBanSkill("xintaoluan");
				await player.loseHp(num);
			}
		},
	},
	xintaoluan_backup: {},
	xincaishi: {
		audio: "caishi",
		trigger: { player: "phaseDrawBegin2" },
		async cost(event, trigger, player) {
			const choices = [];
			const choiceList = ["少摸一张牌，本回合发动〖忠鉴〗时可以多展示自己的一张牌", "手牌上限-1且本回合发动〖忠鉴〗时可以多展示对方的一张牌", "多摸两张牌，然后本回合内不能发动〖忠鉴〗"];
			if (!trigger.numFixed && trigger.num > 0) {
				choices.push("选项一");
			} else {
				choiceList[0] = '<span style="opacity:0.5">' + choiceList[0] + "</span>";
			}
			choices.push("选项二");
			if (!trigger.numFixed) {
				choices.push("选项三");
			} else {
				choiceList[2] = '<span style="opacity:0.5">' + choiceList[2] + "</span>";
			}
			const result = await player
				.chooseControl(choices, "cancel2")
				.set("choiceList", choiceList)
				.set("prompt", get.prompt(event.skill))
				.set("ai", () => {
					return 2;
				})
				.forResult();
			event.result = {
				bool: result?.control !== "cancel2",
				cost_data: result?.index,
			};
		},
		async content(event, trigger, player) {
			const index = event.cost_data;
			trigger.num += index > 1 ? 2 : index - 1;
			player.addTempSkill(`${event.name}_${index}`);
		},
		subSkill: {
			0: {
				charlotte: true,
				mark: true,
				intro: { content: "本回合发动〖忠鉴〗时可以多展示自己的一张牌" },
			},
			1: {
				charlotte: true,
				mark: true,
				intro: { content: "本回合发动〖忠鉴〗时可以多展示目标角色的一张牌" },
				mod: {
					maxHandcard(player, num) {
						return num - 1;
					},
				},
			},
			2: {
				charlotte: true,
				mark: true,
				intro: { content: "本回合不能发动〖忠鉴〗" },
			},
		},
	},
	xinzhongjian: {
		audio: "zhongjian",
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return !player.hasSkill("xincaishi_2") && player.countCards("h") > 0;
		},
		filterTarget(event, player, target) {
			return target != player && target.countCards("h") > 0;
		},
		filterCard: true,
		selectCard() {
			return get.player().hasSkill("xincaishi_0") ? [1, 2] : [1, 1];
		},
		check() {
			return 1;
		},
		discard: false,
		lose: false,
		async content(event, trigger, player) {
			const { cards, target } = event;
			const suits = cards.map(card => get.suit(card)).toUniqued();
			const numbers = cards.map(card => get.number(card)).toUniqued();
			await player.showCards(cards);
			if (!target.countCards("h")) {
				return;
			}
			const result = await player.choosePlayerCard(target, "h", [1, player.hasSkill("xincaishi_1") ? 4 : 3], `请选择${get.translation(target)}要展示的牌`, true).forResult();
			if (!result?.cards?.length) {
				return;
			}
			const cards2 = result.cards.slice(0);
			await target.showCards(cards2);
			while (cards2.length) {
				const card = cards2.shift();
				let bool = false;
				if (suits.includes(get.suit(card))) {
					bool = true;
					await player.draw();
				}
				if (numbers.includes(get.number(card))) {
					bool = true;
					await target.damage("nocard");
				}
				if (!bool && player.countDiscardableCards(player, "h")) {
					await player.chooseToDiscard("h", true);
				}
			}
		},
		ai: {
			result: {
				target(player, target) {
					return -target.countCards("h");
				},
			},
		},
	},
	new_qingxian: {
		group: ["qingxian_draw"],
		enable: "phaseUse",
		audio: "qingxian",
		usable: 1,
		position: "he",
		filterTarget(card, player, target) {
			return target != player;
		},
		complexCard: true,
		complexSelect: true,
		selectTarget() {
			return ui.selected.cards.length;
		},
		filterCard: true,
		selectCard() {
			var player = _status.event.player;
			return [1, player.hp];
		},
		check(cardx) {
			var player = _status.event.player;
			var number = game.countPlayer(function (target) {
				if (player == target) {
					return false;
				}
				var pe = player.countCards("e", function (card) {
					return card != cardx && ui.selected.cards.includes(card) == false;
				});
				var te = target.countCards("e");
				if (pe > te && target.isDamaged() && get.attitude(player, target) > 2) {
					return true;
				} else if (pe == te && get.attitude(player, target) > 2) {
					return true;
				} else if (pe < te && get.attitude(player, target) < 0) {
					return true;
				}
				return false;
			});
			if (ui.selected.cards.length < number) {
				return 7 - get.value(cardx);
			} else {
				return 0;
			}
		},
		targetprompt(target) {
			var pe = _status.event.player.countCards("e", function (card) {
				return ui.selected.cards.includes(card) == false;
			});
			var te = target.countCards("e");
			if (pe > te) {
				return "回复体力";
			} else if (pe == te) {
				return "摸一张牌";
			} else if (pe < te) {
				return "失去体力";
			}
		},
		line: "thunder",
		async content(event, trigger, player) {
			const { target } = event;
			const pe = player.countCards("e");
			const te = target.countCards("e");
			if (pe > te) {
				await target.recover();
			} else if (pe == te) {
				await target.draw();
			} else if (pe < te) {
				await target.loseHp();
			}
		},
		ai: {
			order: 10,
			result: {
				target(player, target) {
					var pe = player.countCards("e", function (card) {
						return ui.selected.cards.includes(card) == false;
					});
					var te = target.countCards("e");
					if (pe > te && target.isDamaged()) {
						return 2;
					} else if (pe == te) {
						return 1;
					} else if (pe < te) {
						return -2.5;
					} else {
						return 0;
					}
				},
			},
		},
	},
	new_juexiang: {
		audio: "juexiang",
		trigger: {
			player: "die",
		},
		forced: true,
		forceDie: true,
		skillAnimation: true,
		animationColor: "water",
		derivation: ["new_canyun"],
		async content(event, trigger, player) {
			const source = trigger.source;
			if (source && source.isIn()) {
				await source.discard(source.getCards("e"));
				await source.loseHp();
			}
			const { targets } = await player
				.chooseTarget("【绝响】：是否令一名其他角色获得技能〖残韵〗？", lib.filter.notMe)
				.set("ai", target => {
					let att = get.attitude(get.player(), target);
					if (target.countCards("ej", { suit: "club" })) {
						att = att * 2;
					}
					return 10 + att;
				})
				.set("forceDie", true)
				.forResult();
			if (!targets || !targets.length) {
				return;
			}
			const target = targets[0];
			player.line(target, "thunder");
			await target.addSkills("new_canyun");
			const result = await target
				.chooseTarget("是否弃置场上的一张牌，获得技能〖绝响〗？", (card, player, target) => {
					return target.getDiscardableCards(player, "ej").some(i => get.suit(i) == "club");
				})
				.set("ai", target => {
					const player = get.player();
					return get.effect(target, { name: "guohe_copy2" }, player, player);
				})
				.forResult();
			if (result.bool) {
				await target.discardPlayerCard(result.targets[0], "ej", true).set("filterButton", button => {
					return get.suit(button.link) == "club";
				});
				await target.addSkills("new_juexiang");
			}
		},
	},
	new_canyun: {
		group: ["qingxian_draw"],
		complexCard: true,
		complexSelect: true,
		marktext: "韵",
		init(player, skill) {
			if (!player.storage[skill]) {
				player.storage[skill] = [];
			}
		},
		intro: {
			content(storage) {
				var str = "";
				var str2 = "<li>出牌阶段限一次，你可以弃置至多X张牌并选择等量的其他角色（不能选择已经成为过〖残韵〗目标的角色）。这些角色中，装备区内牌数少于你的回复1点体力，等于你的摸一张牌，多于你的失去1点体力。若你以此法指定的角色数等于X，则你摸一张牌。（X为你的体力值）";
				if (storage.length > 0) {
					for (var i = 0; i < storage.length; i++) {
						str += "、";
						str += get.translation(storage[i]);
					}
					str = str.slice(1);
					str2 += "<br><li>已对" + str + "发动过〖残韵〗";
				}
				return str2;
			},
		},
		mark: true,
		enable: "phaseUse",
		usable: 1,
		check(cardx) {
			var player = _status.event.player;
			var number = game.countPlayer(function (target) {
				if (player == target) {
					return false;
				}
				var pe = player.countCards("e", function (card) {
					return card != cardx && ui.selected.cards.includes(card) == false;
				});
				var te = target.countCards("e");
				if (pe > te && target.isDamaged() && get.attitude(player, target) > 2) {
					return true;
				} else if (pe < te && get.attitude(player, target) < 0) {
					return true;
				}
				return false;
			});
			if (ui.selected.cards.length < number) {
				return 6 - get.value(cardx);
			} else {
				return 0;
			}
		},
		filter(event, player) {
			if (!player.storage.new_canyun) {
				player.storage.new_canyun = [];
			}
			return game.hasPlayer(function (current) {
				return current != player && !player.storage.new_canyun.includes(current);
			});
		},
		filterTarget(card, player, target) {
			return target != player && !player.storage.new_canyun.includes(target);
		},
		selectTarget() {
			return ui.selected.cards.length;
		},
		filterCard: true,
		selectCard() {
			var player = _status.event.player;
			return [1, player.hp];
		},
		targetprompt(target) {
			var pe = _status.event.player.countCards("e", function (card) {
				return ui.selected.cards.includes(card) == false;
			});
			var te = target.countCards("e");
			if (pe > te) {
				return "回复体力";
			} else if (pe == te) {
				return "摸一张牌";
			} else if (pe < te) {
				return "失去体力";
			}
		},
		line: "thunder",
		position: "he",
		async content(event, trigger, player) {
			const { target } = event;
			player.storage.new_canyun.push(target);
			const pe = player.countCards("e");
			const te = target.countCards("e");
			if (pe > te) {
				await target.recover();
			} else if (pe == te) {
				await target.draw();
			} else if (pe < te) {
				await target.loseHp();
			}
		},
		ai: {
			order: 10,
			result: {
				target(player, target) {
					var pe = player.countCards("e");
					var te = target.countCards("e");
					if (pe > te && target.isDamaged()) {
						return 2;
					} else if (pe == te) {
						return 1;
					} else if (pe < te) {
						return -2.5;
					} else {
						return 0;
					}
				},
			},
		},
	},
	qingxian_draw: {
		trigger: {
			player: ["new_qingxianAfter", "new_canyunAfter"],
		},
		forced: true,
		popup: false,
		silent: false,
		filter(event, player) {
			return event.target == event.targets[event.targets.length - 1] && event.targets.length == player.hp;
		},
		async content(event, trigger, player) {
			await player.draw();
		},
	},
	zhenjun: {
		audio: ["jieyue", 2],
		trigger: {
			player: "phaseZhunbeiBegin",
		},
		filter(event, player) {
			return game.hasPlayer(function (current) {
				return current.countCards("h") > current.hp;
			});
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2("zhenjun"),
					filterTarget(card, player, target) {
						return target.countCards("h") > target.hp;
					},
					ai(target) {
						const player = get.player();
						return -get.attitude(player, target) * (target.countCards("e") + 1);
					},
				})
				.forResult();
		},
		line: "thunder",
		logTarget: "targets",
		async content(event, trigger, player) {
			const target = event.targets[0];
			const num = target.countCards("h") - target.hp;

			let result = await player
				.discardPlayerCard({
					target,
					selectButton: num,
					forced: true,
					allowChooseAll: true,
				})
				.forResult();

			if (!result.bool || !result.cards?.length) {
				return;
			}

			let num2 = 0;
			const num3 = result.cards.length;
			for (const card of result.cards) {
				if (get.type(card, null, card.original === "h" ? target : false) !== "equip") {
					num2++;
				}
			}

			if (num2 <= 0) {
				return;
			}
			const prompt = `弃置${get.cnNumber(num2)}张牌，或令${get.translation(target)}摸${get.cnNumber(num3)}张牌`;
			result = await player
				.chooseToDiscard({
					prompt,
					selectCard: num2,
					position: "he",
					allowChooseAll: true,
					ai(card) {
						return 5 - get.value(card);
					},
				})
				.forResult();
			if (!result.bool) {
				await target.draw(num3);
			}
		},
	},
};

export const translate = {
	old_huaxiong: "将华雄",
	old_huaxiong_prefix: "将",
	new_qingxian: "清弦",
	new_qingxian_info: "出牌阶段限一次，你可以弃置至多X张牌并选择等量的其他角色。这些角色中，装备区内牌数少于你的回复1点体力，等于你的摸一张牌，多于你的失去1点体力。若你以此法指定的角色数等于X，则你摸一张牌。（X为你的体力值）",
	new_juexiang: "绝响",
	new_juexiang_info: `锁定技，当你死亡后，杀死你的角色弃置装备区内的所有牌并失去1点体力。然后，你可以令一名其他角色获得技能${get.poptip("new_canyun")}。若场上有梅花牌，则其可以弃置其中的一张，然后其获得技能${get.poptip("new_juexiang")}。`,
	new_canyun: "残韵",
	new_canyun_info: `出牌阶段限一次，你可以弃置至多X张牌并选择等量的其他角色（不能选择已经成为过${get.poptip("new_canyun")}目标的角色）。这些角色中，装备区内牌数少于你的回复1点体力，等于你的摸一张牌，多于你的失去1点体力。若你以此法指定的角色数等于X，则你摸一张牌。（X为你的体力值）`,
	qingxian_draw: "清弦",
	qingxian_draw_info: "",
	zhenjun: "镇军",
	zhenjun_info: "准备阶段，你可以弃置一名手牌数多于体力值的角色的X张牌（X为其手牌数和体力值之差），然后选择一项：1.你弃置等同于其中非装备牌数量的牌；2.其摸等量的牌。",
	xinzhongjian: "忠鉴",
	xinzhongjian_info: "出牌阶段限一次，你可以展示自己的一张手牌，然后展示一名其他角色的至多三张手牌。其展示的牌中：每有一张花色相同，你摸一张牌；点数相同，你对其造成1点伤害；均不同，你弃置一张手牌。",
	xincaishi: "才识",
	xincaishi_info: `摸牌阶段，你可以选择一项：1.少摸一张牌，然后本回合发动${get.poptip("xinzhongjian")}时可以多展示自己的一张牌；2.本回合手牌上限-1，然后本回合发动${get.poptip("xinzhongjian")}时可以多展示对方的一张牌；3.多摸两张牌，本回合不能发动${get.poptip("xinzhongjian")}。`,
	xintaoluan: "滔乱",
	xintaoluan_backup: "滔乱",
	xintaoluan_info: `若场上没有濒死的角色，则你可以将一张牌当做任意一张基本牌或普通锦囊牌使用（此牌不得是本回合内你以此法使用过的牌），然后你令一名其他角色选择一项：1.交给你X张与你以此法使用的牌类别不同的牌；2.你失去X点体力且此技能无效直到回合结束（X为你本回合内发动过此技能的次数且至多为3）。`,
	xinzhige: "止戈",
	xinzhige_info: "出牌阶段限一次，你可以令一名攻击范围内含有你的其他角色交给你一张【杀】或武器牌，否则其视为对你指定的另一名其攻击范围内的角色使用了一张【杀】。",
	xinzongzuo: "宗祚",
	xinzongzuo_info: "锁定技，游戏的第一个回合开始前，你加X点体力上限并回复X点体力（X为全场势力数）；当一名角色死亡后，若没有与其势力相同的角色，你减1点体力上限并摸两张牌。",
	xinbenxi: "奔袭",
	xinbenxi_info: "锁定技，当你于回合内使用牌时，你本回合计算与其他角色的距离-1。你的回合内，若你至场上所有其他角色的距离均不大于1，则当你使用【杀】或普通锦囊牌选择唯一目标后，你选择至多两项：1.为此牌多指定一个目标；2.令此牌无视防具；3.令此牌不可被抵消；4.此牌造成伤害时摸一张牌。",
	xindangxian: "当先",
	xindangxian_info: `锁定技，回合开始时，你执行一个额外的出牌阶段。此阶段开始时，你失去1点体力并从弃牌堆中获得一张【杀】（若你已发动过${get.poptip("xinfuli")}，则可以不发动此效果）。`,
	xinyaoming: "邀名",
	xinyaoming_info: "每回合每个选项限一次，当你造成或受到伤害后，你可以选择一项：1. 弃置一名其他角色的一张手牌；2. 令一名其他角色摸一张牌；3.令一名角色弃置至多两张牌，然后摸等量的牌。",
	xinjunxing: "峻刑",
	xinjunxing_info: "出牌阶段限一次，你可以弃置至少一张手牌并选择一名其他角色，该角色需弃置一张与你弃置的牌类别均不同的手牌，否则其先将其武将牌翻面，然后将手牌摸至四张。",
	xindanshou: "胆守",
	xinfuli: "伏枥",
	xinfuli_info: "限定技，当你处于濒死状态时，可以将体力回复至X点并将手牌摸至X张（X为场上势力数）。若X大于2，你翻面。",
	xindanshou_info: "①每回合限一次，当你成为基本牌或锦囊牌的目标后，你可以摸X张牌（X为你本回合内成为过基本牌或锦囊牌的目标的次数）。②一名其他角色的结束阶段，若你本回合内没有发动过〖胆守①〗，则你可以弃置X张牌并对其造成1点伤害（X为其手牌数，无牌则不弃）。",
	shiyong: "恃勇",
	shiyong_info: "锁定技，当你受到一次红色【杀】或【酒】【杀】造成的伤害后，须减1点体力上限。",
	"#shiyong1": "好大一股杀气啊！",
	"#shiyong2": "好大一股酒气啊！",
	"#old_huaxiong:die": "皮厚，不挡刀啊……",
};

export const characterTitle = {
	old_huaxiong: "魔将",
};

export const rank = "d";

export const rarity = "junk";
