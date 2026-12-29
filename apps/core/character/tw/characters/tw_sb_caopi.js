import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_sb_caopi: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["twsbxingshang", "twsbfangzhu", "twsbsongwei"],
		isZhugong: true,
		dieAudios: ["sb_caopi"],
	},
};

export const skill = {
	//外服谋曹丕
	twsbxingshang: {
		audio: "sbxingshang",
		trigger: {
			global: "die",
			player: "phaseUseEnd",
		},
		filter(event, player) {
			if (event.name == "die") {
				return event.player.countCards("hej") > 0;
			}
			return game.hasPlayer(current => {
				return current.countCards("hej") > current.getHp();
			});
		},
		async cost(event, trigger, player) {
			if (trigger.name != "die") {
				event.result = await player
					.chooseTarget(`###${get.prompt(event.skill)}###将一名角色区域里的牌数弃置至与其体力值相同`, (card, player, target) => {
						return target.countCards("hej") > target.getHp();
					})
					.set("ai", target => {
						const num = target.countCards("hej") - target.getHp(),
							player = get.player();
						return num * get.effect(target, { name: "guohe" }, player, player);
					})
					.forResult();
				return;
			}
			const cards = trigger.player.getCards("hej").slice(0),
				give_map = new Map();
			if (_status.connectMode) {
				game.broadcastAll(function () {
					_status.noclearcountdown = true;
				});
			}
			do {
				const prompt1 = give_map.size > 0 ? "行殇：继续分配剩余牌" : "行殇：是否分配本次弃置的牌？",
					prompt2 = give_map.size > 0 ? `行殇：将${get.translation(cards)}分配给一名角色` : `行殇：是否令一名角色获得${get.translation(cards)}？`;
				const result =
					cards.length > 1
						? await player
								.chooseButtonTarget({
									createDialog: [prompt1, cards],
									selectButton: [1, Infinity],
									cardsx: cards,
									forced: give_map.size > 0,
									source: trigger.player,
									filterTarget(card, player, target) {
										return target != get.event().source;
									},
									ai1(button) {
										return get.value(button.link);
									},
									canHidden: true,
									ai2(target) {
										const player = get.player();
										const card = ui.selected.buttons[0].link;
										if (card) {
											return get.value(card, target) * get.attitude(player, target);
										}
										return 1;
									},
								})
								.set("allowChooseAll", true)
								.forResult()
						: await player
								.chooseTarget(prompt2, (card, player, target) => {
									return target != get.event().source;
								})
								.set("forced", give_map.size > 0)
								.set("ai", target => {
									const att = get.attitude(_status.event.player, target);
									if (_status.event.enemy) {
										return -att;
									} else if (att > 0) {
										return att / (1 + target.countCards("h"));
									} else {
										return att / 100;
									}
								})
								.set("source", trigger.player)
								.set("enemy", get.value(cards[0], player, "raw") < 0)
								.forResult();
				if (result?.bool) {
					if (!result.links?.length) {
						result.links = cards.slice(0);
					}
					cards.removeArray(result.links);
					const target = result.targets[0],
						list = give_map.has(target) ? give_map.get(target) : [];
					give_map.set(target, [...list, ...result.links]);
				} else {
					break;
				}
			} while (cards.length > 0);
			if (_status.connectMode) {
				game.broadcastAll(function () {
					delete _status.noclearcountdown;
					game.stopCountChoose();
				});
			}
			const targets = Array.from(give_map.keys()),
				lose_list = [];
			for (let i of targets) {
				lose_list.add([i, give_map.get(i)]);
			}
			event.result = {
				bool: targets.length > 0,
				targets: targets?.sortBySeat(),
				cost_data: lose_list,
			};
		},
		async content(event, trigger, player) {
			if (trigger.name != "die") {
				const target = event.targets[0];
				const discards = target.getDiscardableCards(player, "hej"),
					num = target.countCards("hej") - target.getHp();
				const result =
					discards.length > num
						? await player.discardPlayerCard(target, num, "hej", true).forResult()
						: {
								bool: true,
								links: discards,
							};
				if (result?.bool && result.links?.length && target.getHp() > 0) {
					const cards = [],
						num = target.getHp();
					while (cards.length < num) {
						const canUse = result.links.filter(card => {
							return get.position(card) == "d" && !cards.includes(card) && player.hasUseTarget(card);
						});
						if (!canUse?.length) {
							break;
						}
						const result2 = await player
							.chooseButton(["行殇：是否使用其中一张牌？", canUse])
							.set("ai", button => {
								const player = get.player();
								return player.getUseValue(button.link);
							})
							.forResult();
						if (result2?.bool) {
							cards.addArray(result2.links);
							const card = result2.links[0];
							if (player.hasUseTarget(card)) {
								await player.chooseUseTarget(card, true, false);
							}
						} else {
							break;
						}
					}
				}
				return;
			}
			await game
				.loseAsync({
					gain_list: event.cost_data,
					giver: trigger.player,
					animate: "gain2",
				})
				.setContent("gaincardMultiple");
		},
	},
	twsbfangzhu: {
		audio: "sbfangzhu",
		trigger: {
			player: "damageEnd",
		},
		filter(event, player) {
			return (
				event.source?.isIn() &&
				event.source
					.getRoundHistory("sourceDamage", evt => {
						return evt.player == player;
					})
					.indexOf(event) == 0
			);
		},
		async cost(event, trigger, player) {
			const result = await player
				.chooseButton([
					get.prompt(event.skill, trigger.source),
					[
						[
							["fengyin", `令其非锁定技失效并获得${get.poptip("twyuanbu")}直到其下个回合结束`],
							["gongsun", "令其不能使用或打出当前手牌直到其下个回合结束"],
						],
						"textbutton",
					],
				])
				.set("att", get.attitude(player, trigger.source))
				.set("ai", button => {
					if (get.event().att > 0) {
						return 0;
					}
					return Math.random();
				})
				.forResult();
			if (result?.bool && result.links?.length) {
				event.result = {
					bool: true,
					cost_data: result.links[0],
				};
			}
		},
		logTarget: "source",
		async content(event, trigger, player) {
			const {
					targets: [target],
					cost_data,
					name,
				} = event,
				skill = `${name}_${cost_data}`,
				phase = trigger.getParent("phase");
			target.addSkill(skill);
			if (cost_data == "fengyin") {
				target.addAdditionalSkills(skill, "twyuanbu");
				target.markAuto(skill, [phase]);
			} else {
				target.markAuto(skill, [[phase, target.getCards("h")]]);
				target.addGaintag(target.getCards("h"), "twsbfangzhu");
			}
		},
		ai: {
			maixie_defend: true,
			effect: {
				target(card, player, target) {
					if (player.hasSkillTag("jueqing", false, target)) {
						return [1, -1];
					}
					return 0.8;
				},
			},
		},
		group: "twsbfangzhu_liufang",
		subSkill: {
			liufang: {
				audio: "twsbfangzhu",
				trigger: {
					global: "phaseBegin",
				},
				filter(event, player) {
					if (player.hasSkill("twsbfangzhu_used")) {
						return false;
					}
					return game.countPlayer(() => true) >= 3;
				},
				async cost(event, trigger, player) {
					event.result = await player
						.chooseTarget(get.prompt(event.skill), "每轮限一次，你可令一名角色与其下家交换座次（不能包含当前回合角色）", (card, player, target) => {
							if (!_status.currentPhase) {
								return true;
							}
							const cannot = _status.currentPhase;
							return target != cannot && target != cannot.getPrevious();
						})
						.set("ai", target => {
							const player = get.player(),
								targetx = target.getNext();
							let eff = -get.attitude(player, target);
							if (targetx?.isIn()) {
								eff += get.attitude(player, targetx);
							}
							return eff;
						})
						.forResult();
				},
				async content(event, trigger, player) {
					const target = event.targets[0],
						targetx = target.getNext();
					player.addTempSkill("twsbfangzhu_used", { global: "roundStart" });
					game.broadcastAll(
						function (target1, target2) {
							game.swapSeat(target1, target2);
						},
						target,
						targetx
					);
				},
			},
			used: {
				charlotte: true,
			},
			fengyin: {
				init: function (player, skill) {
					player.addSkillBlocker(skill);
					player.addTip(skill, "放逐 远步");
				},
				onremove: function (player, skill) {
					player.removeSkillBlocker(skill);
					player.removeTip(skill);
					player.setStorage(skill, []);
				},
				trigger: {
					player: "phaseEnd",
				},
				async cost(event, trigger, player) {
					const list = player.getStorage(event.skill);
					if (list.length && list.some(phase => phase == trigger)) {
						player.setStorage(
							event.skill,
							list.filter(phase => phase == trigger)
						);
					} else {
						player.removeSkill(event.skill);
					}
				},
				charlotte: true,
				skillBlocker: function (skill, player) {
					return !lib.skill[skill].persevereSkill && !lib.skill[skill].charlotte && !get.is.locked(skill, player);
				},
				mark: true,
				intro: {
					markcount: () => null,
					content: function (storage, player, skill) {
						var list = player.getSkills(null, false, false).filter(function (i) {
							return lib.skill.fengyin.skillBlocker(i, player);
						});
						if (list.length) {
							return "失效技能：" + get.translation(list);
						}
						return "无失效技能";
					},
				},
			},
			gongsun: {
				init: function (player, skill) {
					player.addTip(skill, "放逐 限牌");
				},
				onremove: function (player, skill) {
					player.removeTip(skill);
					player.setStorage(skill, []);
					player.removeGaintag("twsbfangzhu");
				},
				trigger: {
					player: "phaseEnd",
				},
				async cost(event, trigger, player) {
					const list = player.getStorage(event.skill);
					if (list.length && list.some(list => list[0] == trigger)) {
						player.setStorage(
							event.skill,
							list.filter(list => list[0] == trigger)
						);
						player.removeGaintag("twsbfangzhu");
						const cards = [];
						for (let i of list) {
							if (i[0] !== trigger) {
								continue;
							}
							cards.addArray(i[1]);
						}
						player.addGaintag(cards, "twsbfangzhu");
					} else {
						player.removeSkill(event.skill);
					}
				},
				charlotte: true,
				mod: {
					cardEnabled(card, player) {
						const cards = [card];
						if (Array.isArray(card.cards)) {
							cards.addArray(card.cards);
						}
						const blocks = [],
							list = player.getStorage("twsbfangzhu_gongsun");
						for (let i of list) {
							if (Array.isArray(i) && Array.isArray(i[1])) {
								blocks.addArray(i[1]);
							}
						}
						if (cards.containsSome(...blocks)) {
							return false;
						}
					},
					cardSavable(card, player) {
						const cards = [card];
						if (Array.isArray(card.cards)) {
							cards.addArray(card.cards);
						}
						const blocks = [],
							list = player.getStorage("twsbfangzhu_gongsun");
						for (let i of list) {
							if (Array.isArray(i) && Array.isArray(i[1])) {
								blocks.addArray(i[1]);
							}
						}
						if (cards.containsSome(...blocks)) {
							return false;
						}
					},
					cardRespondable(card, player) {
						const cards = [card];
						if (Array.isArray(card.cards)) {
							cards.addArray(card.cards);
						}
						const blocks = [],
							list = player.getStorage("twsbfangzhu_gongsun");
						for (let i of list) {
							if (Array.isArray(i) && Array.isArray(i[1])) {
								blocks.addArray(i[1]);
							}
						}
						if (cards.containsSome(...blocks)) {
							return false;
						}
					},
				},
			},
		},
		derivation: "twyuanbu",
	},
	twyuanbu: {
		audio: 2,
		mod: {
			maxHandcard(player, num) {
				return (
					num +
					Math.min(
						4,
						game.countPlayer(current => current != player)
					)
				);
			},
			globalFrom(from, to, num) {
				return (
					num +
					Math.min(
						4,
						game.countPlayer(current => current != from)
					)
				);
			},
			globalTo(from, to, num) {
				return (
					num +
					Math.min(
						4,
						game.countPlayer(current => current != to)
					)
				);
			},
		},
	},
	twsbsongwei: {
		audio: "sbsongwei",
		trigger: {
			global: "phaseBegin",
		},
		forced: true,
		zhuSkill: true,
		getPhases() {
			let evts = game.getAllGlobalHistory("everything", evt => evt.name == "phase");
			const evt = evts
				.slice(0)
				.reverse()
				.find(evt => evt._roundStart);
			if (evt) {
				evts = evts.slice(evts.indexOf(evt));
			}
			return evts.filter(evt => !evt._cancelled && !evt._finished);
		},
		filter(event, player) {
			if (event.player == player || event.player.group != "wei") {
				return false;
			}
			const evts = get.info("twsbsongwei").getPhases();
			return (
				game.countPlayer(current => {
					return evts.every(evt => evt.player != current);
				}) > 0
			);
		},
		async content(event, trigger, player) {
			const evts = get.info(event.name).getPhases();
			const num = Math.min(
				3,
				game.countPlayer(current => evts.every(evt => evt.player != current))
			);
			await player.draw(num);
		},
	},
	//不想你，出生牢丕
	//想你了，牢丕😭
	twxingshang: {
		getLimit: 9,
		getList: [
			{
				cost: 2,
				prompt: () => "令一名角色复原武将牌",
				filter: () => game.hasPlayer(target => target.isLinked() || target.isTurnedOver()),
				filterTarget: {
					filterTarget: (card, player, target) => target.isLinked() || target.isTurnedOver(),
				},
				async content(player, target) {
					if (target.isLinked()) {
						await target.link(false);
					}
					if (target.isTurnedOver()) {
						await target.turnOver(false);
					}
				},
				ai: {
					result: {
						target(player, target) {
							let res = 0;
							if (target.isLinked()) {
								res = 0.3;
							}
							if (target.isTurnedOver()) {
								res += 3.5 * get.threaten(target, player);
							}
							return res;
						},
					},
				},
			},
			{
				cost: 2,
				prompt: () => "令一名角色摸" + get.cnNumber(Math.min(5, Math.max(2, game.dead.length))) + "张牌",
				filter: () => true,
				filterTarget: {
					filterTarget: true,
				},
				async content(player, target) {
					await target.draw(Math.min(5, Math.max(2, game.dead.length)));
				},
				ai: {
					result: {
						player(player, target) {
							return get.effect(target, { name: "draw" }, player, player) * Math.min(5, Math.max(2, game.dead.length));
						},
					},
				},
			},
			{
				cost: 5,
				prompt: () => "令一名体力上限小于10的角色回复1点体力，增加1点体力上限，随机恢复一个废除的装备栏",
				filter: () => game.hasPlayer(target => target.maxHp < 10),
				filterTarget: {
					filterTarget: (card, player, target) => target.maxHp < 10,
				},
				async content(player, target) {
					await target.recover();
					await target.gainMaxHp();
					let list = Array.from({ length: 13 }).map((_, i) => "equip" + parseFloat(i + 1));
					list = list.filter(i => target.hasDisabledSlot(i));
					if (list.length) {
						await target.enableEquip(list.randomGet());
					}
				},
				ai: {
					result: {
						target(player, target) {
							let res = 0.2;
							if (target.isHealthy()) {
								res += 0.4;
							}
							if (
								Array.from({ length: 5 })
									.map((_, i) => "equip" + parseFloat(i + 1))
									.some(i => target.hasDisabledSlot(i))
							) {
								res += 0.3;
							}
							return res + get.recoverEffect(target, target, target) / 16;
						},
					},
				},
			},
			{
				cost: 5,
				prompt: () => "获得一名已阵亡角色的武将牌上的所有技能，然后失去〖行殇〗〖放逐〗〖颂威〗",
				filter: () => game.dead.some(target => target.getStockSkills(true, true).some(i => get.info(i) && !get.info(i).charlotte)),
				filterTarget: {
					filterTarget(card, player, target) {
						if (!target.isDead()) {
							return false;
						}
						return target.getStockSkills(true, true).some(i => get.info(i) && !get.info(i).charlotte);
					},
					deadTarget: true,
				},
				async content(player, target) {
					await player.changeSkills(
						target.getStockSkills(true, true).filter(skill => get.info(skill) && !get.info(skill).charlotte),
						["twxingshang", "twfangzhu", "twsongwei"]
					);
				},
				ai: {
					result: {
						player(player, target) {
							return ["name", "name1", "name2"].reduce((sum, name) => {
								if (!target[name] || !lib.character[target[name]] || (name == "name1" && target.name1 == target.name)) {
									return sum;
								}
								return sum + get.rank(target[name], true);
							}, 0);
						},
					},
				},
			},
		],
		marktext: "颂",
		intro: {
			name: "颂",
			content: "mark",
		},
		audio: "sbxingshang",
		enable: "phaseUse",
		filter(event, player) {
			return get.info("twxingshang").getList.some(effect => {
				return player.countMark("twxingshang") >= effect.cost && effect.filter(player);
			});
		},
		usable: 2,
		chooseButton: {
			dialog() {
				let dialog = ui.create.dialog("行殇：请选择一项", "hidden");
				const list = get.info("twxingshang").getList.slice();
				dialog.add([
					list.map(effect => {
						return [effect, "移去" + effect.cost + "个“颂”标记，" + effect.prompt()];
					}),
					"textbutton",
				]);
				return dialog;
			},
			filter(button, player) {
				const effect = button.link;
				return player.countMark("twxingshang") >= effect.cost && effect.filter(player);
			},
			check(button) {
				const player = get.event().player,
					effect = button.link;
				return Math.max(
					...game
						.filterPlayer(target => {
							const filterTarget = effect.filterTarget.filterTarget;
							if (!filterTarget) {
								return target == player;
							}
							if (typeof filterTarget == "function") {
								return filterTarget(null, player, target);
							}
							return true;
						})
						.map(target => {
							game.broadcastAll(effect => (lib.skill["twxingshang_aiSkill"].ai = effect.ai || {}), effect);
							return get.effect(target, "twxingshang_aiSkill", player, player);
						})
				);
			},
			backup(links, player) {
				const effect = links[0];
				return {
					effect: effect,
					audio: "sbxingshang",
					filterCard: () => false,
					selectCard: -1,
					...effect.filterTarget,
					async content(event, trigger, player) {
						const effect = lib.skill.twxingshang_backup.effect;
						player.removeMark("twxingshang", effect.cost);
						await effect.content(player, ...event.targets);
					},
					ai: effect.ai,
				};
			},
			prompt(links, player) {
				const effect = links[0],
					str = "###行殇###";
				return str + '<div class="text center">' + "移去" + effect.cost + "个“颂”标记，" + effect.prompt() + "</div>";
			},
		},
		ai: {
			order: 6.5,
			result: {
				player(player) {
					const list = get.info("twxingshang").getList.filter(effect => {
						return player.countMark("twxingshang") >= effect.cost && effect.filter(player);
					});
					return Math.max(
						...list.map(effect => {
							return Math.max(
								...game
									.filterPlayer(target => {
										const filterTarget = effect.filterTarget.filterTarget;
										if (!filterTarget) {
											return target == player;
										}
										if (typeof filterTarget == "function") {
											return filterTarget(null, player, target);
										}
										return true;
									})
									.map(target => {
										game.broadcastAll(effect => (lib.skill["twxingshang_aiSkill"].ai = effect.ai || {}), effect);
										return get.effect(target, "twxingshang_aiSkill", player, player);
									})
							);
						})
					);
				},
			},
		},
		group: "twxingshang_gain",
		subSkill: {
			aiSkill: {},
			backup: {},
			gain: {
				audio: "sbxingshang",
				trigger: { global: ["die", "damageEnd"] },
				filter(event, player) {
					if (player.countMark("twxingshang") >= get.info("twxingshang").getLimit) {
						return false;
					}
					return event.name == "die" || !player.getHistory("custom", evt => evt.twxingshang).length;
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					player.addMark("twxingshang", Math.min(2, get.info("twxingshang").getLimit - player.countMark("twxingshang")));
					if (trigger.name == "damage") {
						player.getHistory("custom").push({ twxingshang: true });
					}
				},
			},
		},
	},
	twfangzhu: {
		getList: [
			{
				cost: 1,
				prompt: () => "令一名其他角色于手牌中只能使用基本牌直到其回合结束",
				filter: player => get.mode() != "doudizhu" && game.hasPlayer(target => target != player && !target.getStorage("twfangzhu_ban").includes("basic")),
				filterTarget: {
					filterTarget: (card, player, target) => target != player && !target.getStorage("twfangzhu_ban").includes("basic"),
				},
				async content(player, target) {
					target.addTempSkill("twfangzhu_ban", { player: "phaseEnd" });
					target.markAuto("twfangzhu_ban", ["basic"]);
					lib.skill.twfangzhu_ban.init(target, "twfangzhu_ban");
				},
				ai: {
					result: {
						target(player, target) {
							return -(target.countCards("hs") + 2) / 3;
						},
					},
				},
			},
			{
				cost: 2,
				prompt: () => "令一名其他角色于手牌中只能使用锦囊牌直到其回合结束",
				filter: player => game.hasPlayer(target => target != player && !target.getStorage("twfangzhu_ban").includes("trick")),
				filterTarget: {
					filterTarget: (card, player, target) => target != player && !target.getStorage("twfangzhu_ban").includes("trick"),
				},
				async content(player, target) {
					target.addTempSkill("twfangzhu_ban", { player: "phaseEnd" });
					target.markAuto("twfangzhu_ban", ["trick"]);
					lib.skill.twfangzhu_ban.init(target, "twfangzhu_ban");
				},
				ai: {
					result: {
						target(player, target) {
							return -(target.countCards("hs") + 2) / 2;
						},
					},
				},
			},
			{
				cost: 3,
				prompt: () => "令一名其他角色于手牌中只能使用装备牌直到其回合结束",
				filter: player => get.mode() != "doudizhu" && game.hasPlayer(target => target != player && !target.getStorage("twfangzhu_ban").includes("equip")),
				filterTarget: {
					filterTarget: (card, player, target) => target != player && !target.getStorage("twfangzhu_ban").includes("equip"),
				},
				async content(player, target) {
					target.addTempSkill("twfangzhu_ban", { player: "phaseEnd" });
					target.markAuto("twfangzhu_ban", ["equip"]);
					lib.skill.twfangzhu_ban.init(target, "twfangzhu_ban");
				},
				ai: {
					result: {
						target(player, target) {
							return -target.countCards("hs") - 2;
						},
					},
				},
			},
			{
				cost: 2,
				prompt: () => "令一名其他角色的非Charlotte技能失效直到其回合结束",
				filter: player => get.mode() != "doudizhu" && game.hasPlayer(target => target != player),
				filterTarget: {
					filterTarget: lib.filter.notMe,
				},
				async content(player, target) {
					target.addTempSkill("twfangzhu_baiban", { player: "phaseEnd" });
				},
				ai: {
					result: {
						target(player, target) {
							return -target.getSkills(null, false).filter(i => get.info(i) && !get.info(i).charlotte).length * get.threaten(target, player);
						},
					},
				},
			},
			{
				cost: 2,
				prompt: () => "令一名其他角色不能响应另一名角色使用的牌直到其回合结束",
				filter(player) {
					return game.hasPlayer(target => {
						if (target !== player) {
							return game.hasPlayer(current => {
								if (current !== target) {
									return !current.getStorage("twfangzhu_kill").includes(target);
								}
								return false;
							});
						}
						return false;
					});
				},
				filterTarget: {
					filterTarget(card, player, target) {
						return ui.selected.targets.length > 0 || target !== player;
					},
					selectTarget: 2,
					targetprompt: ["被响应", "响应源"],
					multitarget: true,
				},
				async content(player, target, source) {
					source.addTempSkill("twfangzhu_kill", { player: "phaseEnd" });
					source.markAuto("twfangzhu_kill", [target]);
				},
			},
			{
				cost: 3,
				prompt: () => "令一名其他角色将武将牌翻面",
				filter: player => game.hasPlayer(target => target != player),
				filterTarget: {
					filterTarget: lib.filter.notMe,
				},
				async content(player, target) {
					await target.turnOver();
				},
				ai: {
					result: {
						target(player, target) {
							return target.isTurnedOver() ? 3.5 : -3.5;
						},
					},
				},
			},
		],
		audio: "sbfangzhu",
		enable: "phaseUse",
		filter(event, player) {
			return get.info("twfangzhu").getList.some(effect => {
				return player.countMark("twxingshang") >= effect.cost && effect.filter(player);
			});
		},
		usable: 1,
		chooseButton: {
			dialog() {
				let dialog = ui.create.dialog("放逐：请选择一项", "hidden");
				const list = get.info("twfangzhu").getList.slice();
				dialog.add([
					list.map(effect => {
						return [effect, "移去" + effect.cost + "个“颂”标记，" + effect.prompt()];
					}),
					"textbutton",
				]);
				return dialog;
			},
			filter(button, player) {
				const effect = button.link;
				return player.countMark("twxingshang") >= effect.cost && effect.filter(player);
			},
			check(button) {
				const player = get.event().player,
					effect = button.link;
				return Math.max(
					...game
						.filterPlayer(target => {
							const filterTarget = effect.filterTarget.filterTarget;
							if (!filterTarget) {
								return target == player;
							}
							if (typeof filterTarget == "function") {
								return filterTarget(null, player, target);
							}
							return true;
						})
						.map(target => {
							game.broadcastAll(effect => (lib.skill["twxingshang_aiSkill"].ai = effect.ai || {}), effect);
							return get.effect(target, "twxingshang_aiSkill", player, player);
						})
				);
			},
			backup(links, player) {
				const effect = links[0];
				return {
					effect: effect,
					audio: "sbfangzhu",
					audioname: ["mb_caomao"],
					filterCard: () => false,
					selectCard: -1,
					...effect.filterTarget,
					async content(event, trigger, player) {
						const effect = lib.skill.twfangzhu_backup.effect;
						player.removeMark("twxingshang", effect.cost);
						await effect.content(player, ...event.targets);
					},
					ai: effect.ai,
				};
			},
			prompt(links, player) {
				const effect = links[0],
					str = "###放逐###";
				return str + '<div class="text center">' + "移去" + effect.cost + "个“颂”标记，" + effect.prompt() + "</div>";
			},
		},
		ai: {
			combo: "twxingshang",
			order: 7,
			result: {
				player(player) {
					const list = get.info("twfangzhu").getList.filter(effect => {
						return player.countMark("twxingshang") >= effect.cost && effect.filter(player);
					});
					return Math.max(
						...list.map(effect => {
							return Math.max(
								...game
									.filterPlayer(target => {
										const filterTarget = effect.filterTarget.filterTarget;
										if (!filterTarget) {
											return target == player;
										}
										if (typeof filterTarget == "function") {
											return filterTarget(null, player, target);
										}
										return true;
									})
									.map(target => {
										game.broadcastAll(effect => (lib.skill["twxingshang_aiSkill"].ai = effect.ai || {}), effect);
										return get.effect(target, "twxingshang_aiSkill", player, player);
									})
							);
						})
					);
				},
			},
		},
		subSkill: {
			backup: {},
			baiban: {
				init(player, skill) {
					player.addSkillBlocker(skill);
					player.addTip(skill, "放逐 技能失效");
				},
				onremove(player, skill) {
					player.removeSkillBlocker(skill);
					player.removeTip(skill);
				},
				inherit: "baiban",
				marktext: "逐",
			},
			kill: {
				charlotte: true,
				onremove: true,
				marktext: "放",
				intro: { content: "$不能响应你使用的牌" },
				trigger: { player: "useCard1" },
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					trigger.directHit.addArray(player.getStorage(event.name));
				},
				ai: {
					directHit_ai: true,
					skillTagFilter(player, tag, arg) {
						return player.getStorage("twfangzhu_kill").includes(arg?.target);
					},
				},
			},
			ban: {
				charlotte: true,
				mark: true,
				marktext: "禁",
				intro: {
					markcount: () => 0,
					content(storage) {
						if (storage.length > 1) {
							return "不能使用手牌";
						}
						return "于手牌中只能使用" + get.translation(storage[0]) + "牌";
					},
				},
				init(player, skill) {
					let storage = player.getStorage(skill);
					if (storage.length) {
						player.addTip(skill, "放逐 限" + (storage.length === 1 ? get.translation(storage[0])[0] : "手牌"));
					}
				},
				onremove(player, skill) {
					player.removeTip(skill);
					delete player.storage[skill];
				},
				mod: {
					cardEnabled(card, player) {
						const storage = player.getStorage("twfangzhu_ban");
						const hs = player.getCards("h"),
							cards = [card];
						if (Array.isArray(card.cards)) {
							cards.addArray(card.cards);
						}
						if (cards.containsSome(...hs) && (storage.length > 1 || !storage.includes(get.type2(card)))) {
							return false;
						}
					},
					cardSavable(card, player) {
						const storage = player.getStorage("twfangzhu_ban");
						const hs = player.getCards("h"),
							cards = [card];
						if (Array.isArray(card.cards)) {
							cards.addArray(card.cards);
						}
						if (cards.containsSome(...hs) && (storage.length > 1 || !storage.includes(get.type2(card)))) {
							return false;
						}
					},
				},
			},
		},
	},
	twsongwei: {
		audio: "sbsongwei",
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			if (player.countMark("twxingshang") >= get.info("twxingshang").getLimit) {
				return false;
			}
			return game.hasPlayer(target => target.group == "wei" && target != player);
		},
		zhuSkill: true,
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			player.addMark("twxingshang", Math.min(get.info("twxingshang").getLimit - player.countMark("twxingshang"), 2 * game.countPlayer(target => target.group == "wei" && target != player)));
		},
		group: "twsongwei_delete",
		subSkill: {
			delete: {
				audio: "sbsongwei",
				enable: "phaseUse",
				filter(event, player) {
					if (player.storage.twsongwei_delete) {
						return false;
					}
					return game.hasPlayer(target => lib.skill.twsongwei.subSkill.delete.filterTarget(null, player, target));
				},
				filterTarget(card, player, target) {
					return target != player && target.group == "wei" && target.getStockSkills(false, true).length;
				},
				skillAnimation: true,
				animationColor: "thunder",
				async content(event, trigger, player) {
					player.storage.twsongwei_delete = true;
					player.awakenSkill(event.name);
					event.target.removeSkills(event.target.getStockSkills(false, true));
				},
				ai: {
					order: 13,
					result: {
						target(player, target) {
							return -target.getStockSkills(false, true).length;
						},
					},
				},
			},
		},
	},
};

export const translate = {
	tw_sb_caopi: "TW谋曹丕",
	tw_sb_caopi_prefix: "TW谋",
	twxingshang: "行殇",
	twxingshang_info: "①当一名角色受到伤害后（每回合限一次）或死亡时，你获得2个“颂”标记（你至多拥有9个“颂”标记）。②出牌阶段限两次，你可以：" + ["移去2个“颂”标记，令一名角色复原武将牌", "移去2个“颂”标记，令一名角色摸X张牌（X为场上死亡角色数，且X至少为2，至多为5）", "移去5个“颂”标记，令一名体力上限小于10的角色回复1点体力，增加1点体力上限，随机恢复一个已废除的装备栏", `移去5个“颂”标记，获得一名阵亡角色武将牌上的所有技能，然后你失去${get.poptip("twxingshang")}${get.poptip("twfangzhu")}${get.poptip("twsongwei")}`].map((str, index) => `${index + 1}.${str}`).join("；") + "。",
	twfangzhu: "放逐",
	twfangzhu_info: "出牌阶段限一次，你可以：" + ["移去1个“颂”标记，令一名其他角色于手牌中只能使用基本牌直到其回合结束", "移去2个“颂”标记，令一名其他角色于手牌中只能使用锦囊牌直到其回合结束", "移去3个“颂”标记，令一名其他角色于手牌中只能使用装备牌直到其回合结束", "移去2个“颂”标记，令一名其他角色的非Charlotte技能失效直到其回合结束", "移去2个“颂”标记，令一名其他角色不能响应另一名角色使用的牌直到其回合结束", "移去3个“颂”标记，令一名其他角色将武将牌翻面"].map((str, index) => `${index + 1}.${str}`).join("；") + "。",
	twfangzhu_info_doudizhu: "出牌阶段限一次，你可以：" + ["移去2个“颂”标记，令一名其他角色于手牌中只能使用锦囊牌直到其回合结束", "移去2个“颂”标记，令一名其他角色不能响应另一名角色使用的牌直到其回合结束", "移去3个“颂”标记，令一名其他角色将武将牌翻面"].map((str, index) => `${index + 1}.${str}`).join("；") + "。",
	twsongwei: "颂威",
	twsongwei_info: "主公技。①出牌阶段开始时，你获得Y个“颂”标记（Y为场上其他魏势力角色数的两倍）。②每局游戏限一次，你可以令一名其他魏势力角色失去武将牌上的所有技能。",
	twsbxingshang: "行殇",
	twsbxingshang_info: "一名角色死亡时，你可以分配其区域里的牌。出牌阶段结束时，你可将一名角色区域里的牌数弃置至与其体力值相等，然后你可使用至多X张其以此法弃置的牌（X为其体力值）。",
	twsbfangzhu: "放逐",
	twsbfangzhu_info: `①你受到伤害后，若为伤害来源本轮首次对你造成伤害，你可选择一项：1.令其非锁定技失效并获得${get.poptip("twyuanbu")}直到其下个回合结束；2.令其不能使用或打出当前手牌直到其下个回合结束。②每轮限一次，一名角色的回合开始时，你可令一名角色与其下家交换座次（不能包含当前回合角色）。`,
	twyuanbu: "远步",
	twyuanbu_info: "锁定技，你的手牌上限、计算与其他角色的距离、其他角色计算与你的距离+X（X为其他存活角色数且至多为4）。",
	twsbsongwei: "颂威",
	twsbsongwei_info: "主公技，锁定技。其他魏势力角色回合开始时，你摸X张牌（X为本轮未执行过回合的角色且至多为3）。",
};

export const characterTitle = {
	tw_sb_caopi: "月夜情满",
};

export const rank = "am";

export const rarity = "junk";
