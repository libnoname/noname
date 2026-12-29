import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yj_puyuan: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["biancai", "cuiren", "shenfeng"],
	},
};

export const skill = {
	biancai: {
		trigger: { global: "phaseBegin" },
		async content(event, trigger, player) {
			const result = await player.judge().forResult();
			if (get.position(result?.card, true) == "d") {
				await player.gain(result.card, "gain2");
			}
			if (result?.color == "red") {
				const card = get.cardPile(card => get.type(card) == "equip", "cardPile");
				await player.gain(card, "gain2");
			} else if (result?.color == "black") {
				const card = get.cardPile(card => get.type(card) == "equip", "discardPile");
				await player.gain(card, "gain2");
			} else {
				player.popup("杯具");
			}
		},
	},
	cuiren: {
		enable: "phaseUse",
		usable: 1,
		position: "he",
		filterCard(card, player) {
			return get.type(card) == "equip" && lib.filter.cardDiscardable(card, player, "cuiren");
		},
		filter(event, player) {
			return player.hasCards("he", card => get.type(card) == "equip");
		},
		check(card) {
			if (["equip1", "equip2", "equip3", "equip4"].every(subtype => get.subtypes(card).includes(subtype))) {
				return 0;
			}
			return 20 - get.value(card);
		},
		async content(event, trigger, player) {
			const types = get.subtypes(event.cards[0]);
			if (types.includes("equip1")) {
				player.addTempSkill("cuiren_effect1");
			}
			if (types.includes("equip2")) {
				player.addTempSkill("cuiren_effect2");
			}
			if (["equip3", "equip4"].some(subtype => types.includes(subtype))) {
				player.addTempSkill("cuiren_effect3");
			}
		},
		ai: {
			order: 10,
			result: { player: 1 },
		},
		subSkill: {
			effect1: {
				charlotte: true,
				mark: true,
				intro: { content: "本回合你使用牌无距离和次数限制" },
				mod: {
					targetInRange(card, player) {
						return true;
					},
					cardUsable(card, player) {
						return Infinity;
					},
				},
			},
			effect2: {
				charlotte: true,
				mark: true,
				intro: { content: "本回合你使用牌无法被响应" },
				targetprompt2: target => {
					const player = get.player(),
						card = get.card();
					if (get.type(card) == "trick" || (get.type(card) == "basic" && !["shan", "tao", "jiu", "du"].includes(card.name))) {
						return "不可响应";
					}
				},
				onChooseToUse(event) {
					event.targetprompt2.add(lib.skill.cuiren_effect2.targetprompt2);
				},
				onChooseTarget(event) {
					event.targetprompt2.add(lib.skill.cuiren_effect2.targetprompt2);
				},
				trigger: { player: "useCard" },
				forced: true,
				async content(event, trigger, player) {
					trigger.directHit.addArray(game.players);
				},
				ai: {
					directHit_ai: true,
				},
			},
			effect3: {
				intro: { content: "本回合你使用牌指定目标时，可以多指定任意个目标" },
				trigger: { player: "useCard2" },
				filter(event, player) {
					if (!["basic", "trick"].includes(get.type(event.card)) || !event.targets?.length) {
						return false;
					}
					return game.hasPlayer(current => {
						if (event.targets.includes(current)) {
							return false;
						}
						return lib.filter.targetEnabled2(event.card, player, current) && lib.filter.targetInRange(event.card, player, current);
					});
				},
				async cost(event, trigger, player) {
					const targets = game.filterPlayer(current => {
						if (trigger.targets.includes(current)) {
							return false;
						}
						return lib.filter.targetEnabled2(trigger.card, player, current) && lib.filter.targetInRange(trigger.card, player, current);
					});
					if (!targets?.length) {
						return;
					}
					event.result = await player
						.chooseTarget(`为${get.translation(trigger.card)}额外指定任意目标`)
						.set("ai", target => {
							const player = get.player(),
								trigger = get.event().getTrigger();
							return get.effect(target, trigger.card, player, player);
						})
						.set("targetx", targets)
						.set("filterTarget", (card, player, target) => {
							return get.event().targetx.includes(target);
						})
						.set("selectTarget", [1, Infinity])
						.forResult();
				},
				async content(event, trigger, player) {
					trigger.targets.addArray(event.targets);
				},
			},
		},
	},
	shenfeng: {
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			return get.name(event.card) == "sha" && player.hasCards("he", card => get.type(card) == "equip") && event.target.isIn();
		},
		async cost(event, trigger, player) {
			const { target } = trigger;
			event.result = await player
				.chooseToDiscard(get.prompt2(event.skill, target), "he", card => {
					return get.type(card) == "equip";
				})
				.set("ai", card => {
					const { player, goon } = get.event();
					if (!goon) {
						return 0;
					}
					if (get.name(card) == "muniu" && player.countCards("h") > 3) {
						return 0;
					}
					return 6 - get.value(card);
				})
				.set("chooseonly", true)
				.set("goon", get.attitude(player, target) <= 0)
				.forResult();
		},
		logTarget: "target",
		async content(event, trigger, player) {
			await player.discard(event.cards);
			const target = event.targets[0];
			const { card } = trigger;
			const result = await player
				.chooseButton([
					"神锋：请选择一项",
					[
						[
							["damage", `令${get.translation(card)}对${get.translation(target)}伤害+1`],
							["losehp", `令${get.translation(card)}对${get.translation(target)}造成的伤害视为失去体力`],
							["discard", `令${get.translation(target)}弃置两张牌`],
						],
						"textbutton",
					],
				])
				.set("forced", true)
				.set("filterButton", button => {
					const { target } = get.event();
					if (button.link == "discard") {
						return target.hasCards("he");
					}
					return true;
				})
				.set("target", target)
				.set("ai", button => {
					const { player, target } = get.event();
					if (button.link == "discard") {
						return target.hasCards("he") ? 2 : 0;
					}
					if (button.link == "damage") {
						return !target.hasCards("he") ? 2.5 : 0.5;
					}
					return 1;
				})
				.forResult();
			if (!result?.links?.length) {
				return;
			}
			if (result.links[0] == "damage") {
				const id = target.playerid;
				const map = trigger.customArgs;
				map[id] ??= {};
				map[id].extraDamage ??= 0;
				map[id].extraDamage++;
			} else if (result.links[0] == "losehp") {
				player.addTempSkill(event.name + "_effect");
				player.markAuto(event.name + "_effect", [[card, target]]);
			} else {
				await target.chooseToDiscard(2, "he", true);
			}
		},
		subSkill: {
			effect: {
				charlotte: true,
				onremove: true,
				trigger: { source: "damageBefore" },
				forced: true,
				popup: false,
				filter(event, player) {
					if (!event.card) {
						return false;
					}
					return player.getStorage("shenfeng_effect").some(([card, target]) => event.card == card && target == event.player);
				},
				async content(event, trigger, player) {
					let list = player.getStorage(event.name).filter(([card, target]) => trigger.card == card && target == trigger.player);
					player.unmarkAuto(event.name, list);
					if (!player.getStorage(event.name).length) {
						player.removeSkill(event.name);
					}
					trigger.cancel();
					await trigger.player.loseHp(trigger.num);
				},
			},
		},
	},
	pyhuanling: {
		trigger: { player: ["phaseUseBegin", "damageEnd"] },
		filter(event, player) {
			return player.countCards("hes") > 0;
		},
		check(event, player) {
			return true;
		},
		init(player, skill) {
			if (!_status.bingzhuSkill) {
				const bingzhuSkill = {};
				Object.keys(lib.card)
					.filter(name => get.type(name) == "equip" && get.bingzhu(name).length)
					.map(name => get.bingzhu(name))
					.flat()
					.forEach(name => (bingzhuSkill[name] = []));
				if (!_status.characterlist) {
					game.initCharacterList();
				}
				_status.characterlist.map(character => {
					const names = get
							.characterSurname(character)
							.map(info => info.join(""))
							.concat([get.rawName(character)]),
						skills = get.character(character, 3);
					names.forEach(name => {
						if (bingzhuSkill[name]) {
							bingzhuSkill[name].addArray(skills);
						}
					});
				});
				for (let name in bingzhuSkill) {
					bingzhuSkill[name] = bingzhuSkill[name].randomSort();
				}
				game.broadcastAll(bingzhuSkill => (_status.bingzhuSkill = bingzhuSkill), new Map(Object.entries(bingzhuSkill)));
			}
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCard(get.prompt2(event.skill), lib.filter.cardRecastable, "he")
				.set("ai", card => 10 - get.value(card))
				.forResult();
		},
		async content(event, trigger, player) {
			await player.recast(event.cards);
			const suitx = get.suit(event.cards[0]);
			const card = get.cardPile(card => get.suit(card) == suitx && get.type(card) == "equip", "field");
			if (!card) {
				player.chat("谁偷走了我的装备牌！");
				return;
			}
			await player.gain(card, "gain2");
			const result = await player
				.chooseTarget("选择一名角色获得技能")
				.set("ai", target => {
					const player = get.player();
					return get.attitude(player, target);
				})
				.set("forced", true)
				.forResult();
			const name = get.bingzhu(card).randomGet();
			if (!result?.targets?.length) {
				return;
			}
			const [target] = result.targets;
			const skills = get
				.bingzhu(card)
				.map(name => _status.bingzhuSkill.get(name))
				.flat()
				.filter(skill => !target.hasSkill(skill, null, false, false))
				.randomGets(3);
			if (!skills.length) {
				player.chat("没有技能喵");
			} else {
				const result = await player
					.chooseButton([`选择一个技能令${get.translation(target)}获得`, [skills, "skill"]])
					.set("ai", button => {
						return get.priority(button.link);
					})
					.set("forced", true)
					.forResult();
				if (result?.links?.length) {
					await target.addSkills(result.links[0]);
				}
			}
			if (target != player) {
				await player.draw(
					target.getSkills(null, false, false).filter(skill => {
						const info = get.info(skill);
						return info && !info.charlotte && get.skillInfoTranslation(skill, target).length;
					}).length
				);
			}
		},
	},
	pyshenduan: {
		trigger: {
			player: "useCardAfter",
		},
		init(player, skill) {
			player.storage.pyshenduan_effect = new Map([
				[
					"equip1",
					async player => {
						const card = get.autoViewAs({
							name: "sha",
							isCard: true,
						});
						await player.chooseUseTarget(card, false);
					},
				],
				[
					"equip2",
					async player => {
						await player.gainMaxHp();
						await player.recover();
					},
				],
				[
					"equip3",
					async player => {
						await player.draw();
						player.addMark("pyshenduan_max", 1, false);
					},
				],
				[
					"equip4",
					async player => {
						const targets = game.filterPlayer(curr => curr != player);
						await game.doAsyncInOrder(targets, async target => {
							await player.discardPlayerCard(target, true, "he");
						});
					},
				],
			]);
			player.addSkill("pyshenduan_max");
		},
		check(event, player) {
			if (get.subtypes(event.card)?.includes("equip4") && game.countPlayer(curr => curr != player && get.attitude(player, curr) > 0) - game.countPlayer(curr => get.attitude(player, curr) < 0) > 0) {
				return false;
			}
			return true;
		},
		filter(event, player) {
			if (get.type(event.card) != "equip" || get.subtype(event.card) == "equip5") {
				return false;
			}
			const subtypes = player.getStorage("pyshenduan_used");
			return !get.subtypes(event.card).every(type => subtypes.includes(type));
		},
		forced: true,
		async content(event, trigger, player) {
			const types = get.subtypes(trigger.card);
			const subtypes = (player.getStorage("pyshenduan_used") || []).addArray(types);
			player.markAuto("pyshenduan_used", subtypes);
			if (!player.hasSkill("pyshenduan_used", null, false, false)) {
				player.addTempSkill("pyshenduan_used");
			}
			for (let type of types) {
				await player.storage.pyshenduan_effect.get(type)(player);
			}
		},
		subSkill: {
			max: {
				charlotte: true,
				marktext: "神锻",
				mark: true,
				intro: {
					name: "神锻",
					mark(dialog, storage) {
						if (!storage) {
							dialog.addText("手牌上限+0");
						} else {
							dialog.addText(`手牌上限+${storage}`);
						}
					},
				},
				mod: {
					maxHandcard: function (player, num) {
						return num + player.countMark("pyshenduan_max");
					},
				},
			},
			used: {
				charlotte: true,
				marktext: "神锻",
				onremove: true,
				intro: {
					name: "神锻",
					mark(dialog, storage) {
						const text = storage.map(type => `${get.translation(type)}`).join("、");
						dialog.addText("神锻使用过的类型:" + "<br>");
						dialog.addText(text);
					},
				},
			},
		},
	},
};

export const translate = {
	yj_puyuan_prefix: "SP",
	yj_puyuan: "SP蒲元",
	biancai: "辨材",
	biancai_info: "每回合开始时，你可以进行判定并获得判定牌，若结果为红色/黑色，你从牌堆/弃牌堆中获得一张装备牌。",
	cuiren: "淬刃",
	cuiren_info: "出牌阶段限一次，你可以弃置一张装备牌，并根据弃置牌的类别获得以下效果直到回合结束；武器：你使用牌无距离和次数限制；防具：你使用牌无法被响应；坐骑：你使用牌指定目标时，可以多指定任意个目标。",
	shenfeng: "神锋",
	shenfeng_info: "当你使用【杀】指定一名角色为目标后，你可以弃置一张装备牌，然后选择一项：1.令此【杀】伤害+1；2.令此【杀】造成的伤害视为失去体力；3.令其弃置两张牌。",
	pyhuanling: "唤灵",
	pyhuanling_info: "出牌阶段开始时或当你受到伤害后，你可以重铸一张牌，然后获得场上、弃牌堆或牌堆一张花色相同的装备牌，并从随机出现该装备的三个兵主技能选择其中一个令一名角色获得。若该角色不为你，你摸X张牌（X为其技能数）。",
	pyshenduan: "神锻",
	pyshenduan_info: "锁定技，每个副类别每回合限一次，你使用一张装备牌后，根据副类别执行对应效果：武器：视为使用一张【杀】；防具：增加1点体力上限并回复1点体力；进攻马：弃置每名其他角色各一张牌；防御马：摸一张牌且本局手牌上限+1。",
};

export const rank = "a";
