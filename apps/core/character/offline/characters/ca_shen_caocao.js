import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ca_shen_caocao: {
		sex: "male",
		group: "shen",
		hp: 4,
		skills: ["cazhaoshao", "caxiaoxiong"],
		groupInGuozhan: "wei",
	},
};

export const skill = {
	//汉末神曹
	cazhaoshao: {
		trigger: {
			player: "damageEnd",
			source: "damageSource",
		},
		getIndex(event) {
			return event.num;
		},
		frequent: true,
		async content(event, trigger, player) {
			await player.draw();
			const targets = [];
			let target;
			for (const current of [trigger.source, trigger.player]) {
				if (current?.isIn()) {
					targets.add(current);
				}
			}
			if (!targets.length) {
				return;
			}
			if (targets.length > 1) {
				const result = await player
					.chooseTarget("选择执行【诏绍】的目标", true, (card, player, target) => {
						const trigger = get.event().getTrigger();
						return target === trigger.player || target === trigger.source;
					})
					.set("ai", target => {
						const player = get.player();
						return get.attitude(player, target) * (Math.random() - 0.5);
					})
					.forResult();
				if (!result.bool) {
					return;
				}
				target = result.targets[0];
			} else {
				target = targets[0];
			}
			player.line(target, "green");
			const choices = ["获得弃牌堆或场上一张装备牌并使用", "翻面并摸一张牌", "减少1点体力上限"];
			const { control } = await player
				.chooseControl()
				.set("choiceList", choices)
				.set("prompt", `令${get.translation(target)}执行一项`)
				.set("target", target)
				.set("ai", () => {
					const { player, target } = get.event();
					let eff = 1;
					for (const current of game.players) {
						if (current === target) {
							continue;
						}
						eff += get.effect(current, { name: "losehp" }, current, player);
					}
					if (target.hasSkill("caxiaoxiong") && eff > 0) {
						return "选项二";
					}
					if (get.attitude(player, target) > 0) {
						return target.isTurnedOver() ? "选项二" : "选项一";
					}
					if (!target.isTurnedOver() && Math.random() < 0.2) {
						return "选项二";
					}
					return "选项三";
				})
				.forResult();
			switch (control) {
				case "选项一": {
					let bool = false;
					let equip;
					if (game.hasPlayer(current => current.countGainableCards(target, "e"))) {
						const result2 = await target
							.chooseTarget("获得场上的一张装备牌，或点取消从弃牌堆获得一张装备牌", (card, player, target) => target.countGainableCards(player, "e"))
							.set("ai", target => {
								const player = get.player();
								if (get.attitude(player, target) < 0) {
									if (target.countCards("e", card => get.value(card, player) >= 6)) {
										return 12;
									}
									return 0;
								}
								return 0;
							})
							.forResult();
						if (result2.bool) {
							bool = result2.targets[0];
						}
					}
					if (bool) {
						const result3 = await target.gainPlayerCard(bool, "e", true).forResult();
						equip = result3.links[0];
					} else {
						equip = get.discardPile(card => get.type(card) === "equip" && get.subtypes(card)?.length);
						if (equip) {
							await target.gain(equip, "gain2");
						} else {
							break;
						}
						game.updateRoundNumber();
					}
					target.addSkill("cazhaoshao_equip");
					if (target.getStorage("cazhaoshao_equip").length) {
						const list = target.getStorage("cazhaoshao_equip");
						const equips = target.getCards("e", card => list[1].includes(card));
						if (equips.length) {
							await target.loseToDiscardpile(equips);
							//await lib.skill.cazhaoshao.closeEquip(target, target, list[0]);
							//target.setStorage("cazhaoshao_equip", []);
						}
					}
					const subtypes = get.subtypes(equip);
					await target.expandEquip(subtypes);
					await target.equip(equip);
					target.setStorage("cazhaoshao_equip", [subtypes, [equip]]);
					break;
				}
				case "选项二": {
					await target.turnOver();
					await target.draw();
					break;
				}
				case "选项三": {
					await target.loseMaxHp();
					break;
				}
			}
		},
		closeEquip() {
			const next = game.createEvent("closenEquip");
			next.slots = [];
			for (const argument of arguments) {
				if (get.itemtype(argument) === "player") {
					if (!next.player) {
						next.player = argument;
					} else {
						next.source = argument;
					}
				} else if (Array.isArray(argument)) {
					for (const arg of argument) {
						if (typeof arg === "string") {
							if (arg.startsWith("equip") && parseInt(arg.slice(5)) > 0) {
								next.slots.push(arg);
							}
						} else if (typeof arg === "number") {
							next.slots.push(`equip${arg}`);
						}
					}
				} else if (typeof argument === "string") {
					if (argument.startsWith("equip") && parseInt(argument.slice(5)) > 0) {
						next.slots.push(argument);
					}
				} else if (typeof argument === "number") {
					next.slots.push(`equip${argument}`);
				}
			}
			if (!next.player) {
				next.player = get.player();
			}
			if (!next.source) {
				next.source = get.player();
			}
			if (!next.slots.length) {
				_status.event.next.remove(next);
				next.resolve();
			}
			next.setContent(lib.skill.cazhaoshao.closenEquip);
			return next;
		},
		async closenEquip(event, trigger, player) {
			const slotsx = [];
			if (get.is.mountCombined()) {
				event.slots.forEach(type => {
					if (type === "equip3" || type === "equip4") {
						slotsx.add("equip3_4");
					} else {
						slotsx.add(type);
					}
				});
			} else {
				slotsx.addArray(event.slots);
			}
			slotsx.sort();
			for (const slot of slotsx) {
				let expand = get.numOf(event.slots, slot);
				let slot_key = slot;
				if (slot === "equip3_4") {
					expand = Math.max(get.numOf(event.slots, "equip3"), get.numOf(event.slots, "equip4"));
					slot_key = "equip3";
				}
				game.log(player, `失去了${get.cnNumber(expand)}个额外的`, `#g${get.translation(slot)}栏`);
				if (!player.expandedSlots) {
					player.expandedSlots = {};
				}
				if (!player.expandedSlots[slot_key]) {
					player.expandedSlots[slot_key] = 0;
				}
				player.expandedSlots[slot_key] -= expand;
			}
			player.$syncExpand();
		},
		subSkill: {
			equip: {
				charlotte: true,
				trigger: {
					player: "loseAfter",
					global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
				},
				filter(event, player) {
					if (!player.getStorage("cazhaoshao_equip").length) {
						return false;
					}
					const evt = event.getl(player);
					const list = player.getStorage("cazhaoshao_equip");
					if (evt?.player === player && evt.es) {
						return evt.es.some(card => list[1].includes(card));
					}
				},
				direct: true,
				forced: true,
				async content(event, trigger, player) {
					await lib.skill.cazhaoshao.closeEquip(player, player.getStorage("cazhaoshao_equip")[0]);
					player.setStorage("cazhaoshao_equip", []);
				},
				mod: {
					canBeReplaced(card, player) {
						const list = player.getStorage("cazhaoshao_equip");
						if (!list.length) {
							return;
						}
						const cards = player.getVCards("e", card => (card?.cards || []).some(cardx => list[1].includes(cardx)));
						if (cards && cards.includes(card)) {
							return false;
						}
					},
				},
				sub: true,
			},
		},
	},
	caxiaoxiong: {
		trigger: {
			player: "turnOverBegin",
		},
		forced: true,
		async content(event, trigger, player) {
			trigger.cancel();
			const targets = game.players.sortBySeat().slice();
			for (const target of targets) {
				if (target === player) {
					continue;
				}
				await target.loseHp();
			}
		},
	},
};

export const translate = {
	ca_shen_caocao: "长安神曹操",
	ca_shen_caocao_prefix: "长安神",
	cazhaoshao: "诏绍",
	cazhaoshao_info: "当你造成或受到1点伤害后，你可以摸一张牌，然后令受伤角色或伤害来源：1.获得弃牌堆或场上的一张装备牌并使用之（此装备占用独立装备栏）；2.翻面并摸一张牌；3.减少1点体力上限。",
	caxiaoxiong: "嚣凶",
	caxiaoxiong_info: "锁定技，当你翻面时，取消之，然后令所有其他角色失去1点体力。",
};

export const characterTitle = {
	//看来这里有些缺漏的武将是因为旧武将ID被隐藏或没人完整删掉导致的，为了以防万一，两个ID都写了
	ca_shen_caocao: "四方归心",
};

export const rank = "a";

export const rarity = "legend";
