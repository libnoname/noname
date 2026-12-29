import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_sb_dengai: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["dcsbzhouxi", "dcsbshijin"],
	},
};

export const skill = {
	//谋邓艾
	dcsbzhouxi: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterCard(card, player, event) {
			return game.players.every(current => current === player || !player.canUse(card, current, true, true));
		},
		filter(event, player) {
			return player.countCards("h", card => get.info("dcsbzhouxi")?.filterCard(card, player, event));
		},
		selectCard: -1,
		manualConfirm: true,
		position: "h",
		async content(event, trigger, player) {
			let num = Math.min(3, event.cards.length);
			const select = [];
			const bool1 =
				game.countPlayer(current => {
					return player.canUse("shunshou", current, true) && get.effect(current, { name: "shunshou" }, player, player) > 0;
				}) < num;
			const bool2 = game.hasPlayer(current => {
				return player.canUse("shunshou", current, false) && get.distance(player, current) === 2 && get.effect(current, { name: "shunshou" }, player, player) > 0;
			});
			while (num > 0) {
				num--;
				const choiceList = [`计算与其他角色距离-${select.length + 1}`, `视为对至多${select.length + 1}名角色使用【顺手牵羊】`, `视为对至多${select.length + 1}名角色使用【杀】`];
				const controls = ["选项一", "选项二", "选项三"];
				for (const chosen of select) {
					const index = controls.indexOf(chosen);
					choiceList[index] = `<span style="opacity:0.5;">${choiceList[index]}</span>`;
				}
				const result = await player
					.chooseControl(controls.removeArray(select))
					.set("prompt", `骤袭：请选择一项（还可选择${num}项）`)
					.set("choiceList", choiceList)
					.set("ai", () => {
						return get.event().res;
					})
					.set(
						"res",
						(() => {
							if (controls.includes("选项一") && (num > 1 || (num > 0 && bool1 && bool2))) {
								return "选项一";
							}
							return controls[controls.length - 1];
						})()
					)
					.forResult();
				const control = result.control;
				select.push(control);
				game.log(player, "选择了", `#g${choiceList[["选项一", "选项二", "选项三"].indexOf(control)]}`);
			}
			let count = 0;
			while (select.length) {
				const result = select.shift();
				switch (result) {
					case "选项一": {
						count++;
						player.addTempSkill("dcsbzhouxi_range");
						player.addMark("dcsbzhouxi_range", count, false);
						break;
					}
					case "选项二": {
						count++;
						const card = new lib.element.VCard({ name: "shunshou", isCard: true });
						if (player.hasUseTarget(card)) {
							await player.chooseUseTarget(card, [1, count], true);
						}
						break;
					}
					case "选项三": {
						count++;
						const card = new lib.element.VCard({ name: "sha", isCard: true });
						if (player.hasUseTarget(card)) {
							await player.chooseUseTarget(card, [1, count], true, false);
						}
						break;
					}
				}
			}
			if (count >= 3) {
				if (player.getStat("skill")[event.name]) {
					delete player.getStat("skill")[event.name];
					game.log(player, "重置了", "#g【骤袭】");
				}
			}
		},
		subSkill: {
			range: {
				charlotte: true,
				onremove: true,
				intro: {
					markcount(storage) {
						return storage ? `-${storage}` : null;
					},
					content: "计算与其他角色距离-#",
				},
				mod: {
					globalFrom(from, to, num) {
						return num - from.countMark("dcsbzhouxi_range");
					},
				},
			},
		},
		ai: {
			order: 6,
			result: {
				player(player) {
					if (
						game.hasPlayer(current => {
							if (get.distance(player, current) > 2 || get.effect(current, { name: "shunshou" }, player, player) <= 0) {
								return false;
							}
							return player.canUse("shunshou", current, false) || player.canUse("sha", current, false);
						})
					) {
						if (player.hasSkill("dcsbshijin") && !player.getStorage("dcsbshijin", false)) {
							const num = player.countCards("h", card => get.info("dcsbzhouxi")?.filterCard(card, player, get.event()));
							if (num < 3 && player.getHistory("sourceDamage").length) {
								return 0;
							}
						}
						return 1;
					}
					return 0;
				},
			},
		},
	},
	dcsbshijin: {
		audio: 2,
		enable: "phaseUse",
		manualConfirm: true,
		limited: true,
		skillAnimation: true,
		animationColor: "thunder",
		onChooseToUse(event) {
			if (!game.online && !event.shijin_record) {
				event.set("shijin_record", event.player.getHistory("sourceDamage"));
			}
		},
		filter(event, player) {
			return event.shijin_record?.length;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.draw(2);
			/*let cards = [];
			while (true) {
				const card = get.cardPile(card => cards.every(cardx => get.type2(cardx) != get.type2(card)));
				if (card) {
					cards.push(card);
				} else {
					break;
				}
			}
			if (cards.length) {
				await player.gain(cards, "gain2");
			}*/
			player.addTempSkill("dcsbshijin_defend", { player: "phaseBeginStart" });
			player
				.when({
					player: "phaseBegin",
				})
				.step(async (event, trigger, player) => {
					const cards = player.getDiscardableCards(player, "h").filter(card => {
						return get.name(card) === "sha" || get.type2(card) === "trick";
					});
					if (cards.length) {
						await player.discard(cards);
						await player.loseHp(cards.length);
					} else {
						player.restoreSkill("dcsbshijin");
						game.log(player, "重置了", "#g【恃矜】");
					}
				});
		},
		ai: {
			order: 5,
			result: {
				player: 1,
			},
		},
		subSkill: {
			defend: {
				audio: "dcsbshijin",
				charlotte: true,
				mark: true,
				intro: {
					content: "受到伤害时，防止之并摸一张牌",
				},
				trigger: {
					player: "damageBegin3",
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					trigger.cancel();
					await player.draw();
				},
				ai: {
					filterDamage: true,
					skillTagFilter(player, tag, arg) {
						if (arg.player.hasSkillTag("jueqing", false, player)) {
							return false;
						}
					},
				},
			},
		},
	},
	//mega张琪瑛X
	x_dc_falu: {
		audio: "xinfu_falu",
		trigger: {
			player: ["loseAfter", "enterGame"],
			target: "useCardToTarget",
			global: ["loseAsyncAfter", "phaseBefore"],
		},
		forced: true,
		locked: false,
		filter(event, player, name) {
			let suits = [];
			if (name === "useCardToTarget") {
				const suit = get.suit(event.card, event.player);
				suits.add(suit);
			} else if (event.name.indexOf("lose") !== 0) {
				if (event.name !== "phase" || game.phaseNumber === 0) {
					suits.addArray(lib.suit);
				}
			} else if (event.type === "discard" && event.getlx !== false) {
				suits.addArray(event.getl(player)?.cards2?.map(card => get.suit(card)));
			}
			suits = suits.filter(suit => lib.suit.includes(suit));
			return suits?.length && !player.getStorage("x_dc_falu").containsAll(...suits);
		},
		intro: {
			content(storage, player) {
				if (!storage) {
					return "未记录";
				}
				return `已记录花色：${storage.map(i => get.translation(i)).join("")}`;
			},
		},
		onremove(player, skill) {
			player.removeTip(skill);
			delete player.storage[skill];
		},
		async content(event, trigger, player) {
			let suits = [];
			if (event.triggername === "useCardToTarget") {
				const suit = get.suit(trigger.card, trigger.player);
				suits.add(suit);
			} else if (trigger.name.indexOf("lose") !== 0) {
				if (trigger.name !== "phase" || game.phaseNumber === 0) {
					suits.addArray(lib.suit);
				}
			} else if (trigger.type === "discard" && trigger.getlx !== false) {
				suits.addArray(trigger.getl(player)?.cards2?.map(card => get.suit(card)));
			}
			suits = suits.filter(suit => lib.suit.includes(suit) && !player.getStorage(event.name).includes(suit));
			player.markAuto(event.name, suits);
			player.storage[event.name].sort((a, b) => lib.suit.indexOf(b) - lib.suit.indexOf(a));
			game.log(player, "记录了", suits.map(i => get.translation(i)).join(""));
			const tip = player
				.getStorage(event.name)
				.map(i => get.translation(i))
				.join("");
			player.addTip(event.name, `法箓${tip}`);
		},
		ai: { combo: "x_dc_zhenyi" },
	},
	x_dc_zhenyi: {
		audio: "xinfu_zhenyi",
		trigger: { global: "useCard" },
		filter(event, player) {
			if (event.player !== _status.currentPhase || !player.getStorage("x_dc_falu").length) {
				return false;
			}
			return event.player.getHistory("useCard", evt => get.type(evt.card) !== "equip").indexOf(event) === 0;
		},
		filterx: {
			heartA: event => {
				const info = get.info(event.card);
				if (!event.targets?.length || info.multitarget || info.allowMultiple === false) {
					return false;
				}
				return game.hasPlayer(current => {
					return lib.filter.targetEnabled2(event.card, event.player, current) && !event.targets.includes(current);
				});
			},
			heartB: event => {
				const info = get.info(event.card);
				if (!event.targets?.length || info.multitarget || info.allowMultiple === false) {
					return false;
				}
				return event.targets.length;
			},
			clubA: event => {
				if (!event.targets?.length) {
					return false;
				}
				const type = get.type(event.card);
				if (type !== "basic" && type !== "trick") {
					return false;
				}
				return true;
			},
		},
		effectx: {
			heartA: (event, player) => {
				const targets = game
					.filterPlayer(current => {
						return lib.filter.targetEnabled2(event.card, player, current) && !event.targets.includes(current);
					})
					.map(current => get.effect(current, event.card, event.player, player));
				return targets.maxBy();
			},
			heartB: (event, player) => {
				const targets = event.targets.map(current => -get.effect(current, event.card, event.player, player));
				return targets.maxBy();
			},
			diamondA: (event, player) => {
				if (!get.tag(event.card, "damage") || !event.targets?.length) {
					return 0;
				}
				return event.targets.reduce((sum, current) => {
					return sum + get.damageEffect(current, event.player, player, get.natureList(event.card, event.player));
				}, 0);
			},
			diamondB: (event, player) => {
				if (!get.tag(event.card, "damage") || !event.targets?.length) {
					return 0;
				}
				return event.targets.reduce((sum, current) => {
					return sum - get.damageEffect(current, event.player, player, get.natureList(event.card, event.player));
				}, 0);
			},
			spadeA: (event, player) => {
				return 0.2 * get.attitude(player, event.player) * event.player.countCards("h");
			},
			spadeB: (event, player) => {
				return -0.2 * get.attitude(player, event.player) * event.player.countCards("h");
			},
			clubA: (event, player) => {
				return event.targets.reduce((sum, current) => {
					return sum + get.effect(current, event.card, event.player, player);
				}, 0);
			},
			clubB: (event, player) => {
				if (!event.targets?.length) {
					return get.attitude(player, event.player) >= -1 ? 0 : -2;
				}
				return event.targets.reduce((sum, current) => {
					return sum - get.effect(current, event.card, event.player, player);
				}, 0);
			},
		},
		async cost(event, trigger, player) {
			const suit = get.suit(trigger.card);
			const result = await player
				.chooseButton([
					get.prompt(event.skill, trigger.player),
					[
						[
							["heartA", "♥：此牌目标+1"],
							["heartB", "♥：此牌目标-1"],
						],
						"tdnodes",
					],
					[
						[
							["diamondA", "♦：此牌伤害+1"],
							["diamondB", "♦：此牌伤害-1"],
						],
						"tdnodes",
					],
					[
						[
							["spadeA", `♠：其使用${get.translation(suit)}牌时摸一张牌`],
							["spadeB", `♠：其不能使用${get.translation(suit)}牌`],
						],
						"tdnodes",
					],
					[
						[
							["clubA", "♣：此牌额外结算一次"],
							["clubB", "♣：此牌无效"],
						],
						"tdnodes",
					],
				])
				.set("filterButton", button => {
					const player = get.player();
					const list = player.getStorage("x_dc_falu");
					const trigger = get.event().getTrigger();
					const filterx = get.info("x_dc_zhenyi").filterx;
					if (!list.includes(button.link.slice(0, -1))) {
						return false;
					}
					return !filterx[button.link] || filterx[button.link](trigger);
				})
				.set("ai", button => {
					const player = get.player();
					const check = get.info("x_dc_zhenyi")?.effectx;
					const trigger = get.event().getTrigger();
					return check[button.link](trigger, player);
				})
				.forResult();
			if (result.bool && result.links) {
				const link = result.links[0];
				event.result = {
					bool: true,
					targets: [trigger.player],
					cost_data: [link.slice(0, -1), link.slice(-1)],
				};
			}
		},
		async content(event, trigger, player) {
			const [suit, type] = event.cost_data;
			player.unmarkAuto("x_dc_falu", suit);
			game.log(player, "移去了记录", get.translation(suit));
			const tip = player
				.getStorage("x_dc_falu")
				.map(i => get.translation(i))
				.join("");
			tip.length > 0 ? player.addTip("x_dc_falu", `法箓${tip}`) : player.removeTip("x_dc_falu");
			switch (suit) {
				case "heart": {
					const result = await player
						.chooseTarget(
							`真仪：为${get.translation(trigger.card)}${type === "A" ? "增加" : "减少"}一个目标`,
							(card, player, target) => {
								const trigger = get.event().getTrigger();
								const { resultType: type } = get.event();
								if (type === "A") {
									return lib.filter.targetEnabled2(trigger.card, player, target) && !trigger.targets.includes(target);
								}
								return trigger.targets.includes(target);
							},
							true
						)
						.set("resultType", type)
						.set("ai", target => {
							const trigger = get.event().getTrigger();
							const { resultType: type, player } = get.event();
							const eff = get.effect(target, trigger.card, trigger.player, player);
							return type === "A" ? eff : -eff;
						})
						.forResult();
					if (result.bool && result.targets) {
						player.line(result.targets, "green");
						game.log(player, "令", result.targets, type === "A" ? "成为了" : "移出了", trigger.card, "的目标");
						trigger.targets[type === "A" ? "addArray" : "removeArray"](result.targets);
					}
					break;
				}
				case "diamond": {
					const map = trigger.customArgs;
					if (map) {
						for (const target of game.players) {
							const id = target.playerid;
							if (!map[id]) {
								map[id] = {};
							}
							if (typeof map[id].extraDamage !== "number") {
								map[id].extraDamage = 0;
							}
							map[id].extraDamage += type === "A" ? 1 : -1;
						}
					}
					game.log(player, "令", trigger.card, "造成的伤害", type === "A" ? "+1" : "-1");
					break;
				}
				case "spade": {
					trigger.player.addTempSkill(`x_dc_zhenyi_${type}`);
					const suit = get.suit(trigger.card);
					trigger.player.markAuto(`x_dc_zhenyi_${type}`, suit);
					game.log(player, "令", trigger.player, type === "A" ? "使用" : "无法使用", suit, type === "A" ? "牌时摸一张牌" : "牌");
					break;
				}
				case "club": {
					if (type === "A") {
						trigger.effectCount++;
					} else {
						trigger.targets.length = 0;
						trigger.all_excluded = true;
					}
					game.log(player, "令", trigger.card, type === "A" ? "额外结算一次" : "无效");
					break;
				}
			}
		},
		ai: { combo: "x_dc_falu" },
		subSkill: {
			A: {
				intro: {
					markcount(storage, player) {
						return storage ? storage.map(i => get.translation(i)).join("") : null;
					},
					content(storage, player) {
						if (storage) {
							return `使用${storage.map(i => get.translation(i)).join("")}牌时摸一张牌`;
						}
						return "未记录";
					},
				},
				charlotte: true,
				onremove: true,
				trigger: { player: "useCard" },
				filter(event, player) {
					return player.getStorage("x_dc_zhenyi_A").includes(get.suit(event.card));
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					await player.draw();
				},
			},
			B: {
				intro: {
					markcount(storage, player) {
						return storage ? storage.map(i => get.translation(i)).join("") : null;
					},
					content(storage, player) {
						if (storage) {
							return `无法使用${storage.map(i => get.translation(i)).join("")}牌`;
						}
						return "未记录";
					},
				},
				charlotte: true,
				onremove: true,
				mod: {
					cardEnabled(card, player) {
						if (player.getStorage("x_dc_zhenyi_B").includes(get.suit(card))) {
							return false;
						}
					},
					cardSavable(card, player) {
						if (player.getStorage("x_dc_zhenyi_B").includes(get.suit(card))) {
							return false;
						}
					},
				},
			},
		},
	},
	x_dc_dianhua: {
		audio: "xinfu_dianhua",
		trigger: { player: ["phaseZhunbeiBegin", "phaseJieshuBegin"] },
		frequent: true,
		async content(event, trigger, player) {
			const cards = get.cards(4, true);
			await game.cardsGotoOrdering(cards);
			const result = await player
				.chooseToMove(true)
				.set("list", [["牌堆顶", cards], ["获得"]])
				.set("prompt", "点化：获得一张已记录花色的牌，将其余牌以任意顺序放回牌堆顶")
				.set("filterx", (card, player) => player.getStorage("x_dc_falu").includes(get.suit(card)))
				.set("filterOk", moved => {
					const { filterx: filter, player } = get.event();
					return moved[1].length === 1 || moved[0].every(card => !filter(card, player));
				})
				.set("filterMove", (from, to, moved) => {
					const { filterx: filter, player } = get.event();
					if (moved[0].includes(from.link)) {
						if (typeof to === "number") {
							return to === 0 || (!moved[1].length && filter(from.link, player));
						}
						return moved[0].includes(to.link) || filter(from.link, player);
					}
					if (typeof to === "number") {
						return to === 0;
					}
					return filter(to.link, player);
				})
				.set("processAI", list => {
					const { filterx: filter, player } = get.event();
					const cards = list[0][1].slice(0).filter(card => filter(card, player));
					if (cards?.length) {
						const card = cards.maxBy(card => get.value(card, player));
						return [list[0][1].remove(card), [card]];
					}
					return [list[0][1], []];
				})
				.forResult();
			if (result.bool && result.moved) {
				const top = result.moved[0].reverse();
				const gains = result.moved[1];
				if (top?.length) {
					await game.cardsGotoPile(top, "insert");
				}
				if (gains?.length) {
					await player.gain(gains, "gain2");
				}
			}
		},
	},
};

export const translate = {
	x_dc_falu: "法箓",
	x_dc_falu_info: "①游戏开始时，你记录四个花色。②你成为牌的目标或你的牌因弃置而进入弃牌堆时，若此牌有花色且你未记录，记录之。",
	x_dc_zhenyi: "真仪",
	x_dc_zhenyi_info: `一名角色于其回合内使用首张非装备牌时，你可以移去一个${get.poptip("x_dc_falu")}记录的花色并选择一项：♥，此牌目标+1/-1；♦：此牌造成伤害+1/-1；♠：本回合其使用此花色的牌时摸一张牌或其不能使用此花色的牌；♣：此牌额外结算一次或无效。`,
	x_dc_dianhua: "点化",
	x_dc_dianhua_info: `准备阶段或结束阶段，你可以观看牌堆顶四张牌，然后获得其中一张花色已被${get.poptip("x_dc_falu")}记录的牌，将其余牌以任意顺序放回牌堆顶。`,
	dc_sb_dengai: "新杀谋邓艾",
	dc_sb_dengai_prefix: "新杀谋",
	dcsbzhouxi: "骤袭",
	dcsbzhouxi_info: "出牌阶段限一次，你弃置所有当前无法指定其他角色为目标的手牌，并根据弃牌数依次选择等量项：1.本回合计算与其他角色距离-X；2.视为对至多X名角色使用【顺手牵羊】；3.视为对至多X名角色使用【杀】。若你执行了所有选项，此技能视为未发动过（X为此项被选择的次序）。",
	dcsbshijin: "恃矜",
	dcsbshijin_info: "限定技，出牌阶段，若你本回合造成过伤害，你可以摸两张牌，且直到你的下个回合开始前，你受到伤害时防止之并摸一张牌。你的下个回合开始时，弃置所有【杀】和锦囊牌并失去等量体力，若你未因此失去体力，此技能视为未发动过。",
	"#dcsbzhouxi1": "不战胜，毋宁死！",
	"#dcsbzhouxi2": "疾风卷赤帜，山雨摧危楼！",
	"#dcsbshijin1": "哈哈哈哈，灭国擒主之功，古来几人？",
	"#dcsbshijin2": "天下鼎立久矣，今吾折其一足！",
	"#dc_sb_dengai:die": "此处，名三造亭。",
};

export const characterTitle = {
	dc_sb_dengai: "奇锋厄川",
};

export const rank = "bp";

export const rarity = "epic";
