import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ps_shen_jiaxu: {
		sex: "male",
		group: "shen",
		hp: 3,
		skills: ["psxiebing", "pszhongshi", "pszhaoluan"],
	},
};

export const skill = {
	psxiebing: {
		trigger: {
			global: "roundStart",
			player: ["damageEnd", "damageBegin4"],
		},
		filter(event, player, name) {
			if (name === "damageBegin4") {
				return !player.hasSkill("psxiebing_used") && event.source && !event.source.hasCards("e");
			}
			return game.hasPlayer(current => current !== player && current.hasEnabledSlot());
		},
		async cost(event, trigger, player) {
			if (event.triggername === "damageBegin4") {
				event.result = {
					bool: true,
				};
			} else {
				const list = [
					["all", "废除一名其他角色的所有装备栏"],
					["equip1", "武器栏"],
					["equip2", "防具栏"],
				];
				if (get.is.mountCombined()) {
					list.push(["equip3_4", "坐骑栏"]);
				} else {
					list.push(["equip3", "防御马"], ["equip4", "进攻马"]);
				}
				list.push(["equip5", "宝物栏"]);
				const result = await player
					.chooseButtonTarget({
						createDialog: ["卸兵：废除一名其他角色的所有装备栏或废除所有其他角色的同一种装备栏直到本轮结束", [list, "tdnodes"]],
						filterButton(button) {
							if (button.link === "all") {
								return true;
							}
							return game.hasPlayer(current => current !== get.player() && current.hasEnabledSlot(button.link));
						},
						complexSelect: true,
						filterTarget(card, player, target) {
							if (!ui.selected.buttons?.length || target === get.player()) {
								return false;
							}
							const link = ui.selected.buttons[0].link;
							return target.hasEnabledSlot(link === "all" ? void 0 : link);
						},
						selectTarget() {
							if (!ui.selected.buttons?.length) {
								return 0;
							}
							const link = ui.selected.buttons[0].link;
							return link === "all" ? 1 : -1;
						},
						ai1(button) {
							if (!game.hasPlayer(current => get.attitude(get.player(), current) < 0)) {
								return 0;
							}
							return 1 + Math.random();
						},
						ai2(target) {
							return -get.attitude(get.player(), target);
						},
					})
					.forResult();
				if (result?.bool && result.targets?.length && result.links?.length) {
					event.result = {
						bool: true,
						cost_data: result.links,
						targets: result.targets.sortBySeat(),
					};
				}
			}
		},
		async content(event, trigger, player) {
			if (event.triggername === "damageBegin4") {
				player.addTempSkill(event.name + "_used");
				trigger.cancel();
			} else {
				const {
					targets,
					cost_data: [link],
				} = event;
				const type = link === "all" ? ["equip1", "equip2", "equip3", "equip4", "equip5"] : link === "equip3_4" ? ["equip3", "equip4"] : [link];
				const disabledCounts = {};
				await game.doAsyncInOrder(targets, async target => {
					const before = { ...(target.disabledSlots || {}) };
					const ev = target.disableEquip({ all: true, slots: type });
					await ev;
					const count = {};
					for (const slot in target.disabledSlots || {}) {
						const diff = target.disabledSlots[slot] - (before[slot] || 0);
						if (diff > 0) {
							count[slot] = diff;
						}
					}
					disabledCounts[target.playerid] = count;
				});
				for (const target of targets) {
					target.when({ global: "roundEnd" }).step(async (event, trigger, player) => {
						const count = disabledCounts[player.playerid] || {};
						const restore = [];
						for (const slot in count) {
							for (let i = 0; i < count[slot]; i++) {
								restore.push(slot);
							}
						}
						if (restore.length) {
							await player.enableEquip(restore);
						}
					});
				}
			}
		},
		subSkill: {
			used: { charlotte: true },
		},
	},
	pszhongshi: {
		enable: "phaseUse",
		limited: true,
		skillAnimation: true,
		animationColor: "wood",
		filterTarget: lib.filter.notMe,
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const { target } = event;
			const targets = [player].concat(game.filterPlayer(current => current !== player && current.getHp(true) < target.getHp(true))).sortBySeat();
			player.addTempSkill(event.name + "_effect", "phaseAnyAfter");
			for (const current of targets) {
				if (!target?.isIn()) {
					return;
				}
				if (!current.isIn()) {
					continue;
				}
				const result = await current
					.chooseBool({
						prompt: `众矢：对${get.translation(target)}造成1点伤害或点“取消”失去1点体力`,
						ai() {
							const { player, target } = get.event();
							return get.attitude(player, target) > 0 ? 0 : 1;
						},
					})
					.set("target", target)
					.forResult();
				if (result?.bool) {
					await target.damage({ source: current, num: 1 });
				} else {
					await current.loseHp();
				}
			}
		},
		ai: {
			order: 1,
			result: {
				player: 1,
				target: -1,
			},
		},
		subSkill: {
			effect: {
				charlotte: true,
				mark: true,
				intro: { content: `本阶段结束时若于此阶段内死亡的角色数大于1，则${get.poptip("pszhongshi")}视为未发动` },
				forced: true,
				trigger: { global: "phaseAnyEnd" },
				filter(event, player) {
					return (
						game.getGlobalHistory("everything", evt => {
							return evt.name === "die" && evt.getParent(event.name) === event;
						}).length > 1
					);
				},
				async content(event, trigger, player) {
					player.restoreSkill("pszhongshi");
					game.log(player, "重置了技能", "#g【众矢】");
				},
			},
		},
	},
	pszhaoluan: {
		group: ["pszhaoluan_die", "pszhaoluan_show", "pszhaoluan_clear"],
		canShowDead(target) {
			return !target.identityShown && !!target.storage.pszhaoluan_pending;
		},
		showIdentity(target) {
			const pending = target.storage.pszhaoluan_pending;
			delete target.storage.pszhaoluan_pending;
			if (!target.identityShown) {
				game.addVideo("showIdentity", target, target.identity);
				game.broadcastAll(current => {
					current.showIdentity();
					if (current.isDead()) {
						current.$dieAfter();
					}
				}, target);
				const shownName = get.translation(target.special_identity || `${target.identity}2`);
				game.log(target, "展示了", `#g${shownName}`, "的身份牌");
			}
			if (pending && !pending.noDieAfter2) {
				target.dieAfter2(pending.source);
			}
		},
		onremove(player) {
			if (get.mode() !== "identity" || _status.over || game.hasPlayer(current => current !== player && current.isIn() && current.hasSkill("pszhaoluan"))) {
				return;
			}
			for (const current of game.dead.slice()) {
				if (current.storage.pszhaoluan_pending) {
					lib.skill.pszhaoluan.showIdentity(current);
				}
			}
		},
		subSkill: {
			die: {
				mode: ["identity"],
				trigger: { global: "dieBegin" },
				forced: true,
				lastDo: true,
				filter(event, player) {
					return get.mode() === "identity" && player !== event.player && player.isIn() && !event.reserveOut && !event.noDieAfter && !event.player.storage.pszhaoluan_pending;
				},
				async content(event, trigger, player) {
					// 〖无节〗只免除击杀奖惩，仍须延迟亮身份。
					trigger.player.storage.pszhaoluan_pending = { source: trigger.source, noDieAfter2: trigger.noDieAfter2 };
					trigger.noDieAfter2 = true;
				},
			},
			show: {
				mode: ["identity"],
				trigger: { global: "phaseAfter" },
				prompt: "是否发动【兆乱】？",
				filter(event, player) {
					if (get.mode() !== "identity" || !player.isIn() || !player.hasSkill("pszhaoluan")) {
						return false;
					}
					return !_status.over && (!player.identityShown || game.dead.some(lib.skill.pszhaoluan.canShowDead));
				},
				async content(event, trigger, player) {
					const list = game.dead.filter(lib.skill.pszhaoluan.canShowDead);
					if (!player.identityShown) {
						list.unshift(player);
					}
					if (!list.length) {
						return;
					}
					const result = await player.chooseButton(["兆乱：选择要亮出的身份牌", [list.map(current => [current, get.translation(current)]), "textbutton"]], true).forResult();
					if (!result.bool || !result.links.length) {
						return;
					}
					const identityPlayer = result.links[0];
					const targetResult = await player.chooseTarget({ prompt: "选择一名角色", forced: true, filterTarget: (card, player2, target) => target.isIn() }).forResult();
					if (!targetResult.bool || !targetResult.targets.length) {
						return;
					}
					const target = targetResult.targets[0];
					const identity = identityPlayer.identity;
					lib.skill.pszhaoluan.showIdentity(identityPlayer);
					if (identity === "zhong") {
						const cards = target.getCards("hej");
						if (cards.length) {
							await target.discard(cards);
						}
					} else if (identity === "fan") {
						await target.draw(3);
					}
				},
			},
			clear: {
				mode: ["identity"],
				trigger: { player: "dieAfter" },
				forced: true,
				forceDie: true,
				popup: false,
				filter() {
					return get.mode() === "identity" && !_status.over && game.dead.some(current => current.storage.pszhaoluan_pending);
				},
				async content(event, trigger, player) {
					lib.skill.pszhaoluan.onremove(player);
				},
			},
		},
	},
};

export const translate = {
	ps_shen_jiaxu: "★神贾诩",
	ps_shen_jiaxu_prefix: "★|神",
	psxiebing: "卸兵",
	psxiebing_info: "每轮开始时或当你受到伤害后，你可选择一项，直到本轮结束：1.废除一名其他角色的所有装备栏；2.废除所有其他角色的同一种装备栏。每回合限一次，当你受到伤害时，若伤害来源的装备区内没有装备牌，你防止此伤害。",
	pszhongshi: "众矢",
	pszhongshi_info: "限定技，出牌阶段，你可选择一名其他角色，然后你和所有体力值小于其的其他角色依次选择一项：1.失去1点体力；2.对其造成1点伤害。此阶段结束时，若于此阶段内死亡的角色数大于1，此技能视为未发动过。",
	pszhaoluan: "兆乱",
	pszhaoluan_info: "当你在场时，角色死亡后不亮出身份牌不执行身份奖惩。每个回合结束时，你可亮出你或一名死亡角色未亮出的身份牌并选择一名角色，然后若此身份牌为：忠臣：其弃置所有牌；反贼：其摸三张牌。",
};

export const characterTitle = {
	ps_shen_jiaxu: "逆乱天下",
};

export const rank = "ap";

export const rarity = "epic";
