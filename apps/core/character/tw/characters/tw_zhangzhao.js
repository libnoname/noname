import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_zhangzhao: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["twlijian", "twchungang"],
	},
};

export const skill = {
	//张昭
	twlijian: {
		getCards(event) {
			const cards = [];
			game.countPlayer2(current => {
				current.checkHistory("lose", evt => {
					if (evt.position === ui.discardPile && evt.getParent("phaseDiscard") === event) {
						cards.addArray(evt.cards);
					}
				});
			});
			game.checkGlobalHistory("cardMove", evt => {
				if (evt.name === "cardsDiscard" && evt.getParent("phaseDiscard") === event) {
					cards.addArray(evt.cards);
				}
			});
			return cards.filterInD("d");
		},
		audio: 2,
		sunbenSkill: true,
		trigger: { global: "phaseDiscardEnd" },
		filter(event, player) {
			if (event.player !== player && event.player.isIn()) {
				return lib.skill.twlijian.getCards(event).length;
			}
			return false;
		},
		prompt2: () => "选择任意张本阶段进入弃牌堆的牌令其获得，然后你获得剩余的牌，若其获得的牌数大于你，则你可以对其造成1点伤害",
		logTarget: "player",
		async content(event, trigger, player) {
			player.removeSkill("twlijian_sunben");
			player.awakenSkill(event.name);
			player.addSkill("twlijian_sunben");
			const cards = lib.skill.twlijian.getCards(trigger);
			const target = trigger.player;
			const result = await player
				.chooseToMove({
					prompt: `力谏：请分配${get.translation(target)}和你获得的牌`,
					forced: true,
					allowChooseAll: true,
					list: [[`${get.translation(target)}获得的牌`, cards], ["你获得的牌"]],
					processAI: list => {
						const player = _status.event.player;
						const target = _status.event.getTrigger().player;
						const att = get.attitude(player, target);
						const cards = _status.event.cards;
						const cardx = cards.filter(card => card.name === "du");
						const cardy = cards.removeArray(cardx);
						switch (get.sgn(att)) {
							case 1:
								return [cards, []];
							case 0:
								return [cardx, cardy];
							case -1: {
								let num = Math.ceil(cards.length / 2) + (cards.length % 2 === 0 ? 1 : 0);
								if (num > 1 && player.hasSkill("twchungang")) {
									num--;
								}
								if (get.damageEffect(target, player, player) <= 0 || num > 2 || cardx.length > cardy.length) {
									return [cardx, cardy];
								}
								let num2 = cardy.length - cardx.length;
								num2 = Math.ceil(num2 / 2) + (num2 % 2 === 0 ? 1 : 0);
								cardy.sort((a, b) => get.value(b) - get.value(a));
								cardx.addArray(cardy.slice(num, cardy.length));
								return [cardx, cardy.slice(0, num)];
							}
						}
					},
				})
				.set("cards", cards)
				.forResult();
			if (result?.bool) {
				await target.gain({
					cards: result.moved[0],
					animate: "gain2",
				});
				await player.gain({
					cards: result.moved[1],
					animate: "gain2",
				});
				if (result.moved[0].length > result.moved[1].length) {
					const result2 = await player
						.chooseBool({
							prompt: `是否对${get.translation(target)}造成1点伤害？`,
							choice: get.damageEffect(target, player, player) > 0,
						})
						.forResult();
					if (result2?.bool) {
						player.line(target);
						await target.damage();
					}
				}
			}
		},
		subSkill: {
			sunben: {
				charlotte: true,
				init(player, skill) {
					player.setStorage(`${skill}_limit`, game.players.length + game.dead.length);
					player.setStorage(skill, 0, true);
				},
				onremove(player, skill) {
					player.setStorage(`${skill}_limit`, null);
					player.setStorage(skill, null, true);
				},
				mark: true,
				intro: {
					markcount(num) {
						return (num || 0).toString();
					},
					content(storage, player) {
						const num1 = storage || 0;
						const num2 = player.countMark("twlijian_sunben_limit");
						return `弃牌堆进入牌进度：${num1}/${num2}`;
					},
				},
				trigger: {
					global: ["loseAfter", "cardsDiscardAfter", "loseAsyncAfter", "equipAfter"],
				},
				filter(event, player) {
					const cards = event.getd();
					if (!cards.length) {
						return false;
					}
					const list = cards.slice();
					game.checkGlobalHistory(
						"cardMove",
						evt => {
							if (evt === event || evt.getParent() === event || (evt.name !== "lose" && evt.name !== "cardsDiscard")) {
								return false;
							}
							if (evt.name === "lose" && evt.position !== ui.discardPile) {
								return false;
							}
							list.removeArray(evt.cards);
						},
						event
					);
					return list.length > 0;
				},
				forced: true,
				popup: false,
				firstDo: true,
				async content(event, trigger, player) {
					const cards = trigger.getd().slice();
					game.checkGlobalHistory(
						"cardMove",
						evt => {
							if (evt === trigger || evt.getParent() === trigger || (evt.name !== "lose" && evt.name !== "cardsDiscard")) {
								return false;
							}
							if (evt.name === "lose" && evt.position !== ui.discardPile) {
								return false;
							}
							cards.removeArray(evt.cards);
						},
						trigger
					);
					player.addMark("twlijian_sunben", cards.length, false);
					if (player.countMark("twlijian_sunben") >= player.countMark("twlijian_sunben_limit")) {
						player.removeSkill("twlijian_sunben");
						if (player.hasSkill("twlijian", null, null, false) && !player.hasSkill("twlijian")) {
							player.popup("力谏");
							player.restoreSkill("twlijian");
							game.log(player, "恢复了技能", "#g【力谏】");
						}
					}
				},
			},
		},
	},
	twchungang: {
		audio: 2,
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		enable: "phaseUse",
		filter(event, player, name) {
			if (!name) {
				return !player.hasSkill("twchungang_used");
			}
			return event.name != "phase" || game.phaseNumber == 0;
		},
		filterTarget: true,
		selectTarget: [1, 2],
		multiline: true,
		multitarget: true,
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), [1, 2])
				.set("ai", target => {
					const player = get.player();
					return get.effect(target, { name: "draw" }, player, player);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			if (!event.triggername) {
				player.addTempSkill("twchungang_used", { global: "phaseChange" });
			}
			const skill = `${event.name}_${player.playerid}`;
			game.addTempTag(skill, `纯刚·${get.translation(player.name)}`);
			const draw = async target => {
				target.addSkill("twchungang_effect");
				const next = target.draw("nodelay");
				next.gaintag.add(skill);
				await next;
			};
			await game.doAsyncInOrder(event.targets, draw);
		},
		ai: {
			order: 9,
			result: {
				target: 1,
			},
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
			},
			effect: {
				charlotte: true,
				trigger: {
					player: "useCard",
				},
				getIndex(event, player) {
					return event.cards ?? [];
				},
				filter(event, player, name, card) {
					if (!card?.cardid) {
						return false;
					}
					return player.hasHistory("lose", evt => {
						const evtx = evt.relatedEvent || evt.getParent();
						if (evtx != event) {
							return false;
						}
						const tags = evt.gaintag_map[card.cardid];
						return tags?.some(tag => {
							return tag.startsWith("twchungang_") && tag.slice(11) !== player.playerid;
						});
					});
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					await player.chooseToDiscard("he", true);
				},
			},
		},
	},
	old_twchungang: {
		audio: "twchungang",
		init: () => {
			game.addGlobalSkill("old_twchungang_global", null, null, false);
		},
		onremove: player => {
			if (
				!game.hasPlayer(i => {
					return i.hasSkill("old_twchungang");
				}, true)
			) {
				game.removeGlobalSkill("old_twchungang_global");
			}
		},
		trigger: { global: ["gainAfter", "loseAsyncAfter"] },
		filter(event, player) {
			var evt = event.getParent("phaseDraw");
			return game.hasPlayer(target => {
				if (target == player || (evt && evt.player == target)) {
					return false;
				}
				return event.getg(target).length > 1 && target.countCards("he");
			});
		},
		forced: true,
		logTarget(event, player) {
			var evt = event.getParent("phaseDraw");
			return game.filterPlayer(target => {
				if (target == player || (evt && evt.player == target)) {
					return false;
				}
				return event.getg(target).length > 1 && target.countCards("he");
			});
		},
		async content(event, trigger, player) {
			for (const target of lib.skill.old_twchungang.logTarget(trigger, player)) {
				target.chooseToDiscard({ position: "he", forced: true });
			}
		},
		subSkill: {
			global: {
				trigger: {
					player: "dieAfter",
				},
				filter(event, player) {
					return !game.hasPlayer(i => i.hasSkill("old_twchungang", null, null, false), true);
				},
				silent: true,
				forceDie: true,
				charlotte: true,
				async content(event, trigger, player) {
					game.removeGlobalSkill("old_twchungang_global");
				},
				ai: {
					effect: {
						target(card, player, target) {
							if ((get.tag(card, "gain") || 0) < 2 && (get.tag(card, "draw") || 0) < 2) {
								return;
							}
							let evt = _status.event.getParent("phaseDraw"),
								dis = game.countPlayer(i => {
									return target !== i && i.hasSkill("old_twchungang");
								});
							if (!dis || (evt && evt.player === target)) {
								return;
							}
							return [1, -dis];
						},
					},
				},
			},
		},
	},
	//海外主公技
	//张鲁
	twshijun: {
		global: "twshijun_global",
		audio: 2,
		zhuSkill: true,
		ai: { combo: "yishe" },
		subSkill: {
			global: {
				audio: "twshijun",
				usable: 1,
				enable: "phaseUse",
				forceaudio: true,
				filter(event, player) {
					return player.group === "qun" && game.hasPlayer(current => current !== player && current.hasZhuSkill("twshijun", player) && !current.getExpansions("yishe").length);
				},
				filterTarget(card, player, target) {
					return target !== player && target.hasZhuSkill("twshijun", player) && !target.getExpansions("yishe").length;
				},
				prompt: "摸一张牌然后将一张牌作为“米”置于主公的武将牌上",
				async content(event, trigger, player) {
					const { target } = event;
					await player.draw();
					if (!player.hasCards("he")) {
						return;
					}
					const result = await player
						.chooseCard({
							prompt: `将一张牌置于${get.translation(target)}的武将牌上`,
							position: "he",
							forced: true,
						})
						.forResult();
					if (!result.bool) {
						return;
					}
					await target.addToExpansion({
						cards: result.cards,
						source: player,
						animate: "give",
						gaintag: ["yishe"],
					});
				},
				ai: {
					order: 7,
					result: {
						target: 1,
					},
				},
			},
		},
	},
	//张绣
	twjuxiang: {
		global: "twjuxiang_global",
		zhuSkill: true,
		subSkill: {
			global: {
				audio: "twjuxiang",
				usable: 1,
				enable: "phaseUse",
				forceaudio: true,
				filter(event, player) {
					return (
						player.countCards("e") &&
						player.group == "qun" &&
						game.hasPlayer(function (target) {
							return target != player && target.hasZhuSkill("twjuxiang", player) && player.countCards("e", card => target.hasEmptySlot(get.subtype(card)) || target.hasDisabledSlot(get.subtype(card)));
						})
					);
				},
				filterTarget(card, player, target) {
					return target != player && target.hasZhuSkill("twjuxiang", player) && (target.hasEmptySlot(get.subtype(ui.selected.cards[0])) || target.hasDisabledSlot(get.subtype(ui.selected.cards[0])));
				},
				filterCard: { type: "equip" },
				position: "e",
				check(card) {
					return get.value(card);
				},
				prompt: "将装备区中的一张牌置入主公的装备区中或恢复主公的对应装备栏",
				discard: false,
				lose: false,
				async content(event, trigger, player) {
					const { target, cards } = event;
					if (target.hasEmptySlot(get.subtype(cards[0]))) {
						player.$give(cards[0], target, false);
						target.equip(cards[0]);
					} else {
						target.gain({ cards: [cards[0]], source: player, animate: "give" });
						target.enableEquip(get.subtype(cards[0]));
					}
				},
				ai: {
					order: 7,
					result: {
						target: 1,
					},
				},
			},
		},
	},
	//孙坚
	twpolu: {
		audio: "repolu",
		trigger: { global: ["dieAfter", "die"] },
		forceDie: true,
		zhuSkill: true,
		filter(event, player, name) {
			if (!player.hasZhuSkill("twpolu")) {
				return false;
			}
			if (event.player != player && player.isDead()) {
				return false;
			}
			if (name == "dieAfter" && event.source && event.source.group == "wu") {
				return true;
			}
			if (name == "die" && event.player.group == "wu") {
				return true;
			}
			return false;
		},
		async cost(event, trigger, player) {
			const num = player.getAllHistory("useSkill", evt => evt.skill == event.skill).length + 1;
			event.result = await player
				.chooseTarget([1, Infinity], get.prompt(event.skill), `令任意名角色摸${get.cnNumber(num)}张牌`)
				.set("forceDie", true)
				.set("ai", target => {
					const player = get.player();
					return get.attitude(player, target);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const num = player.getAllHistory("useSkill", evt => evt.skill == event.name).length;
			await game.asyncDraw(event.targets.sortBySeat(), num);
			await game.delay();
		},
	},
	//孟获
	twqiushou: {
		trigger: { global: "useCardAfter" },
		filter(event, player) {
			if (event.card.name !== "nanman") {
				return false;
			}
			let num = 0;
			let bool = false;
			for (const target of event.targets) {
				if (!target.isAlive()) {
					bool = true;
				}
				target.getHistory("damage", evt => {
					if (evt.getParent(2) === event) {
						num += evt.num;
					}
				});
			}
			return player.hasZhuSkill("twqiushou") && (bool || num > 3);
		},
		zhuSkill: true,
		forced: true,
		logTarget(event, player) {
			return game.filterPlayer(target => {
				return ["shu", "qun"].includes(target.group);
			});
		},
		async content(event, trigger, player) {
			await game.asyncDraw(lib.skill.twqiushou.logTarget(trigger.player));
			await game.delayx();
		},
	},
	//刘协
	twzhuiting: {
		zhuSkill: true,
		audio: 2,
		global: "twzhuiting_global",
		subSkill: {
			global: {
				hiddenWuxie(player, info) {
					if (player.group != "wei" && player.group != "qun") {
						return false;
					}
					const target = info.target,
						card = info.card;
					if (!target || target == player || !target.hasZhuSkill("twzhuiting")) {
						return false;
					}
					if (_status.connectMode && player.countCards("hs") > 0) {
						return true;
					}
					const color = get.color(card, false);
					if (color == "none") {
						return false;
					}
					return player.hasCard(card => get.color(card) == color, "hes");
				},
				audio: "twzhuiting",
				forceaudio: true,
				enable: "chooseToUse",
				filter(event, player) {
					if (event.type != "wuxie" || (player.group != "wei" && player.group != "qun")) {
						return false;
					}
					const info = event.info_map,
						target = info.target,
						card = info.card;
					if (!target || target == player || !target.hasZhuSkill("twzhuiting")) {
						return false;
					}
					const color = get.color(card, false);
					if (color == "none") {
						return false;
					}
					return player.hasCard(card => get.color(card) == color, "hes");
				},
				filterCard(card) {
					const info = _status.event.info_map;
					return info && get.color(card) == get.color(info.card, false);
				},
				viewAs: { name: "wuxie" },
				position: "hes",
				prompt() {
					const info = _status.event.info_map;
					return "将一张" + get.translation(get.color(info.card)) + "牌当作【无懈可击】对" + get.translation(info.target) + "使用";
				},
				check(card) {
					return 8 - get.value(card);
				},
			},
		},
	},
	//刘繇
	twniju: {
		audio: 2,
		zhuSkill: true,
		trigger: {
			global: "compare",
		},
		priority: 1,
		filter(event, player) {
			if (!player.hasZhuSkill("twniju")) {
				return false;
			}
			if (event.iwhile || (event.target && event.compareMeanwhile)) {
				return false;
			}
			const participant = [event.player];
			if (event.targets) {
				participant.addArray(event.targets);
			} else {
				participant.add(event.target);
			}
			return participant.includes(player);
		},
		async cost(event, trigger, player) {
			const num = game.countPlayer(current => current.group === "qun");
			const dialog = [
				get.prompt("twniju"),
				`<div class="text center">令一张拼点牌的点数+${num}或-${num}</div>`,
				[
					[
						["add", "增加"],
						["subtract", "减少"],
					],
					"tdnodes",
				],
			];
			const lose_list = trigger.lose_list.slice().sort((a, b) => lib.sort.seat(a[0], b[0]));
			dialog.push(
				`<div class="text center">${lose_list
					.map(list => {
						return get.translation(list[0]);
					})
					.join("　 / 　")}</div>`
			);
			const cards = lose_list.map(list => list[1]).flat();
			dialog.push(cards);
			const result = await player
				.chooseButton({
					createDialog: dialog,
					selectButton: 2,
					filterButton: button => {
						const type = typeof button.link;
						if (ui.selected.buttons.length && type === typeof ui.selected.buttons[0].link) {
							return false;
						}
						return true;
					},
				})
				.forResult();
			if (!result.bool) {
				event.result = result;
				return;
			}
			const { links } = result;
			if (typeof links[0] !== "string") {
				links.reverse();
			}
			const [fn, card] = links;
			const selectedPlayer = lose_list.find(item => {
				if (Array.isArray(item[1])) {
					return item[1].includes(card);
				}
				return item[1] === card;
			})[0];
			event.result = {
				bool: true,
				targets: [selectedPlayer],
				cost_data: { fn, card, num },
			};
		},
		async content(event, trigger, player) {
			const selectedPlayer = event.targets[0];
			const { fn, card, num } = event.cost_data;
			selectedPlayer.addTempSkill("twniju_change");
			if (!selectedPlayer.storage.twniju_change) {
				selectedPlayer.storage.twniju_change = [];
			}
			selectedPlayer.storage.twniju_change.push([fn, num, card]);
			player
				.when("chooseToCompareAfter")
				.filter(evt => evt === trigger)
				.step(async (event, trigger, player) => {
					const num1 = trigger.result.num1;
					const num2 = trigger.result.num2;
					let bool = false;
					if (typeof num1 === "number" && typeof num2 === "number") {
						if (num1 === num2) {
							bool = true;
						}
					} else {
						const num1List = num1.toUniqued();
						const totalList = num1List.concat(num2).toUniqued();
						if (totalList.length < num1List.length + num2.length) {
							bool = true;
						}
					}
					if (bool) {
						await player.draw(num);
					}
				});
		},
		subSkill: {
			change: {
				trigger: { global: "compare" },
				filter(event, player) {
					const storage = player.getStorage("twniju_change");
					if (!storage.length) {
						return false;
					}
					if ((player !== event.player || event.iwhile) && player !== event.target) {
						return false;
					}
					return event.lose_list.some(list => {
						const cards = Array.isArray(list[1]) ? list[1] : [list[1]];
						return list[0] === player && storage.some(s => cards.includes(s[2]));
					});
				},
				charlotte: true,
				forced: true,
				silent: true,
				async content(event, trigger, player) {
					const [fn, num] = player.getStorage("twniju_change").find(s => {
						return trigger.lose_list.some(list => {
							const cards = Array.isArray(list[1]) ? list[1] : [list[1]];
							return list[0] === player && cards.includes(s[2]);
						});
					});
					const numId = player === trigger.player ? "num1" : "num2";
					if (fn === "add") {
						trigger[numId] += num;
					} else {
						trigger[numId] -= num;
					}
					if (trigger[numId] > 13) {
						trigger[numId] = 13;
					} else if (trigger[numId] < 1) {
						trigger[numId] = 1;
					}
					game.log(player, "的拼点牌点数", fn === "add" ? "+" : "-", num);
				},
			},
		},
	},
	//刘虞
	twchongwang: {
		init(player) {
			player.storage.twchongwang = [];
			player.storage.twchongwangx = [];
		},
		mod: {
			playerEnabled(card, player, target) {
				if (!player.hasZhuSkill("twchongwang")) {
					return;
				}
				if (get.tag(card, "damage") > 0 && player.storage.twchongwangx.includes(target)) {
					return false;
				}
			},
			targetEnabled(card, player, target) {
				if (!target.hasZhuSkill("twchongwang")) {
					return;
				}
				if (get.tag(card, "damage") > 0 && target.storage.twchongwangx.includes(player)) {
					return false;
				}
			},
		},
		locked: false,
		onremove: true,
		global: "twchongwang_global",
		group: "twchongwang_clear",
		audio: 2,
		zhuSkill: true,
		subSkill: {
			clear: {
				charlotte: true,
				trigger: { player: "phaseAfter" },
				direct: true,
				async content(event, trigger, player) {
					player.storage.twchongwangx = [];
				},
			},
			global: {
				trigger: { player: "phaseUseBegin" },
				filter(event, player) {
					return (
						player.group === "qun" &&
						game.hasPlayer(current => {
							return current !== player && current.hasZhuSkill("twchongwang", player) && !current.storage.twchongwang.includes(player);
						})
					);
				},
				async cost(event, trigger, player) {
					event.result = await player
						.chooseCardTarget({
							prompt: "崇望：是否将一张牌交给主公并获得双重庇护？",
							selectCard: 1,
							filterCard: true,
							filterTarget(card, player, target) {
								return target !== player && target.hasZhuSkill("twchongwang", player) && !target.storage.twchongwang.includes(player);
							},
							position: "he",
							ai1(card) {
								if (card.name === "du") {
									return 10;
								} else if (ui.selected.cards.length && ui.selected.cards[0].name === "du") {
									return 0;
								}
								const player = _status.event.player;
								if (
									ui.selected.cards.length > 4 ||
									!game.hasPlayer(current => {
										return get.attitude(player, current) > 0 && !current.hasSkillTag("nogain");
									})
								) {
									return 0;
								}
								return 1 / Math.max(0.1, get.value(card));
							},
							ai2(target) {
								const player = _status.event.player;
								let att = get.attitude(player, target);
								if (ui.selected.cards[0].name === "du") {
									return -att;
								}
								if (target.hasSkillTag("nogain")) {
									att /= 6;
								}
								return att;
							},
						})
						.forResult();
				},
				async content(event, trigger, player) {
					const target = event.targets[0];
					await target.gain({
						cards: event.cards,
						source: player,
						animate: "giveAuto",
					});
					target.storage.twchongwang.push(player);
					target.storage.twchongwangx.push(player);
				},
			},
		},
	},
};

export const translate = {
	twshijun: "师君",
	twshijun_info: "主公技，其他群势力角色出牌阶段限一次，若你没有“米”，其可以摸一张牌，然后将一张牌置于你的武将牌上，称为“米”。",
	twjuxiang: "踞襄",
	twjuxiang_info: "主公技，其他群势力角色出牌阶段限一次，其可以选择其装备区的一张牌移动到你的装备区中，若你对应的装备栏已被废除，则改为交给你此装备牌，然后恢复你的对应装备栏。",
	twpolu: "破虏",
	twpolu_info: "主公技，当吴势力角色杀死一名角色或死亡后，你可以令任意名角色各摸X张牌（X为你此前发动过此技能的次数+1）。",
	twqiushou: "酋首",
	twqiushou_info: "主公技，锁定技，当一张【南蛮入侵】结算结束后，若此牌造成的伤害大于3点或有角色因此死亡，所有蜀势力和群势力角色各摸一张牌。",
	twzhuiting: "坠廷",
	twzhuiting_info: "主公技，当一张锦囊牌即将对你生效时，其他魏势力角色和群势力角色可将一张与此牌颜色相同的牌当作【无懈可击】使用。",
	twniju: "逆拒",
	twniju_info: "主公技，当你的拼点牌亮出后，你可以令本次拼点事件中的一张拼点牌的点数+X或-X。然后当本次拼点事件结束后，若有两张拼点牌的点数相等，你摸X张牌（X为场上群势力角色数）。",
	twchongwang: "崇望",
	twchongwang_info: "主公技，其他群势力角色的出牌阶段开始时，其可以交给你一张牌，然后你与其使用【杀】或伤害性锦囊牌指定目标时不能指定对方为目标直至你的下回合结束（每名角色限发动一次）。",
	tw_zhangzhao: "张昭",
	twlijian: "力谏",
	twlijian_info: `昂扬技。其他角色的弃牌阶段结束时，你可以令其获得任意本阶段进入弃牌堆的牌（可不选），然后你获得其余的牌，若其得到的牌数大于你，你可以对其造成1点伤害。<br>${get.poptip("rule_jiang")}：X张牌进入弃牌堆（X为本局游戏人数）。`,
	twchungang: "纯刚",
	twchungang_info: "游戏开始时或出牌阶段限一次，你可以令至多两名角色各摸一张牌，其他角色使用以此法获得的牌时，弃置一张牌。",
	old_twchungang: "纯刚",
	old_twchungang_info: "锁定技，一名其他角色于摸牌阶段外得到超过一张牌时，你令其弃置一张牌。",
	"#twlijian1": "陛下欲复昔日桓公之事乎？",
	"#twlijian2": "君者当御贤于后，安可校勇于猛兽！",
	"#twchungang1": "陛下若此，天下何以观之！",
	"#twchungang2": "偏听谄谀之言，此为万民所仰之君乎？",
	"#tw_zhangzhao:die": "哼哼！此皆老臣罪责，陛下岂会有过……",
};

export const characterTitle = {
	tw_zhangzhao: "功勋克举",
};
