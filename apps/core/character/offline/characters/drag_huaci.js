import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	drag_huaci: {
		sex: "male",
		group: "qun",
		hp: 3,
		maxHp: 6,
		skills: ["dragshiyao", "dragzuoyu", "dragduyi", "dragjuliao"],
	},
};

export const skill = {
	//华雌
	dragshiyao: {
		global: "dragshiyao_global",
		subSkill: {
			global: {
				enable: "phaseUse",
				usable: 1,
				filterTarget(card, player, target) {
					return target.hasSkill("dragshiyao");
				},
				filter(event, player) {
					const num = game.countPlayer(current => current.hasSkill("dragshiyao"));
					return num > 0;
				},
				selectTarget() {
					const num = game.countPlayer(current => current.hasSkill("dragshiyao"));
					if (num > 1) {
						return 1;
					}
					return -1;
				},
				async content(event, trigger, player) {
					const target = event.target;
					await player.draw();
					const card = game.createCard("du", lib.suit.randomGet(), Math.ceil(Math.random() * 13));
					if (card) {
						await target.gain(card, "gain2");
					}
					const result = await player
						.judge(card => {
							if (get.color(card) === "red") {
								return 2;
							}
							return 1;
						})
						.forResult();
					if (result.color === "red" && player.hasUseTarget({ name: "tao" })) {
						const next = player.chooseToUse();
						next.set("openskilldialog", "试药：是否将一张红色牌当做【桃】使用？");
						next.set("norestore", true);
						next.set("addCount", false);
						next.set("_backupevent", "dragshiyao_backup");
						next.set("custom", {
							add: {},
							replace: { window() {} },
						});
						next.backup("dragshiyao_backup");
					} else if (result.color === "black") {
						await target.loseMaxHp();
						const cardx = game.createCard("du", lib.suit.randomGet(), Math.ceil(Math.random() * 13));
						if (cardx) {
							await player.gain(cardx, "gain2");
						}
					}
				},
				ai: {
					order: 1,
					result: {
						player: 1,
					},
				},
			},
			backup: {
				filterCard(card) {
					return get.itemtype(card) === "card" && get.color(card) === "red";
				},
				viewAs: {
					name: "tao",
				},
				position: "hes",
				selectCard: 1,
				check: card => 7 - get.value(card),
				popname: true,
			},
		},
	},
	dragzuoyu: {
		trigger: {
			global: ["loseHpAfter", "recoverAfter"],
		},
		usable: 1,
		filter(event, player) {
			if (event.player === _status.currentPhase || event.player === player) {
				return false;
			}
			if (event.name === "recover") {
				return true;
			}
			if (!player.countCards("hes", "du") && !_status.connectMode) {
				return false;
			}
			if (!event.player.isIn()) {
				return false;
			}
			return ["sha", "guaguliaodu", "yidugongdu"].some(name => {
				if (player.getStorage("dragduyi_used").includes(name)) {
					return false;
				}
				return player.canUse(get.autoViewAs({ name: name }, "unsure"), event.player, false);
			});
		},
		derivation: "dragduyi",
		direct: true,
		async content(event, trigger, player) {
			if (trigger.name === "recover") {
				const result = await player.chooseBool(get.prompt("dragzuoyu"), "增加1点体力上限").forResult();
				if (result.bool) {
					player.logSkill(event.name);
					await player.gainMaxHp();
					return;
				}
			} else {
				const list = [];
				const target = trigger.player;
				for (const name of ["sha", "guaguliaodu", "yidugongdu"]) {
					if (player.getStorage("dragduyi_used").includes(name)) {
						continue;
					}
					if (player.canUse(get.autoViewAs({ name: name }, "unsure"), target, false)) {
						list.push([get.type(name), "", name]);
					}
				}
				if (list.length) {
					const result = await player
						.chooseButton([get.prompt("dragzuoyu", target), [list, "vcard"]])
						.set("ai", button => {
							const player = _status.event.player;
							return player.getUseValue({
								name: button.link[2],
							});
						})
						.forResult();
					if (result.bool) {
						const card = { name: result.links[0][2] };
						game.broadcastAll(card => {
							lib.skill.dragduyi_backup.viewAs = card;
						}, card);
						const next = player.chooseToUse();
						next.set("openskilldialog", `毒医：是否将一张【毒】当做【${get.translation(card)}】对${get.translation(target)}使用`);
						next.set("norestore", true);
						next.set("addCount", false);
						next.set("_backupevent", "dragduyi_backup");
						next.set("custom", {
							add: {},
							replace: { window() {} },
						});
						next.set("onlyTarget", target);
						next.backup("dragduyi_backup");
						const result2 = await next.forResult();
						if (result2.bool) {
							return;
						}
					}
				}
			}
			player.storage.counttrigger.dragzuoyu--;
		},
	},
	dragduyi: {
		enable: "chooseToUse",
		filter(event, player) {
			if (!player.countCards("hes", "du") && !_status.connectMode) {
				return false;
			}
			return ["sha", "guaguliaodu", "yidugongdu"].some(name => {
				if (player.getStorage("dragduyi_used").includes(name)) {
					return false;
				}
				return event.filterCard(get.autoViewAs({ name: name }, "unsure"), player, event);
			});
		},
		chooseButton: {
			dialog(event, player) {
				const list = [];
				for (const name of ["sha", "guaguliaodu", "yidugongdu"]) {
					if (player.getStorage("dragduyi_used").includes(name)) {
						continue;
					}
					if (event.filterCard(get.autoViewAs({ name: name }, "unsure"), player, event)) {
						list.push([get.type(name), "", name]);
					}
				}
				return ui.create.dialog("毒医", [list, "vcard"]);
			},
			check(button) {
				const player = _status.event.player;
				return player.getUseValue({
					name: button.link[2],
				});
			},
			backup(links, player) {
				const backup = get.copy(lib.skill["dragduyi_backup"]);
				backup.viewAs = { name: links[0][2] };
				return backup;
			},
			prompt(links, player) {
				return `将一张【毒】当做【${get.translation(links[0][2])}】使用`;
			},
		},
		hiddenCard(player, name) {
			if (!["sha", "guaguliaodu", "yidugongdu"].includes(name)) {
				return false;
			}
			if (player.getStorage("dragduyi_used").includes(name)) {
				return false;
			}
			return player.countCards("hes", "du");
		},
		ai: {
			respondSha: true,
			skillTagFilter(player) {
				if (player.getStorage("dragduyi_used").includes("sha")) {
					return false;
				}
				if (!player.countCards("hes", "du")) {
					return false;
				}
			},
			order: 1,
			result: { player: 1 },
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
			},
			backup: {
				filterCard: card => get.itemtype(card) === "card" && get.name(card) === "du",
				popname: true,
				check(card) {
					return 8 - get.value(card);
				},
				filterTarget(card, player, target) {
					const targetx = get.event().onlyTarget;
					if (targetx && targetx !== target) {
						return false;
					}
					return lib.filter.filterTarget.apply(this, arguments);
				},
				position: "hes",
				async precontent(event, trigger, player) {
					const evt = event.getParent("chooseToUse", null, true);
					if (evt?.onlyTarget) {
						player.logSkill("dragzuoyu", [evt.onlyTarget]);
					}
				},
				onuse(event, player) {
					player.addTempSkill("dragduyi_used");
					player.markAuto("dragduyi_used", event.card.name);
				},
			},
		},
	},
	dragjuliao: {
		trigger: {
			player: "loseHpBegin",
			global: "useCardToTargeted",
		},
		forced: true,
		filter(event, player) {
			if (event.name === "loseHp") {
				return event.type === "du";
			}
			if (event.player !== player || event.target === player) {
				return false;
			}
			return get.is.convertedCard(event.card);
		},
		logTarget(event, player) {
			return event[event.name === "loseHp" ? "player" : "target"];
		},
		async content(event, trigger, player) {
			if (trigger.name === "loseHp") {
				trigger.cancel();
			} else {
				const target = trigger.target;
				const bool = target.maxHp > 1 && get.effect(target, trigger.card, player, target) <= -7;
				const result = await target
					.chooseBool(`拒疗：是否减少1点体力上限，令【${get.translation(trigger.card)}】对你无效？`)
					.set("choice", bool)
					.forResult();
				if (result.bool) {
					await target.loseMaxHp();
					trigger.getParent().excluded.add(target);
				}
			}
		},
		ai: {
			nodu: true,
		},
	},
};

export const translate = {
	drag_huaci: "龙华雌",
	drag_huaci_prefix: "龙",
	dragshiyao: "试药",
	dragshiyao_info: "每名角色的出牌阶段限一次，其可以摸一张牌并令你获得一张【毒】，然后进行判定。若结果为：黑色，你减少1点体力上限并令其获得一张【毒】；红色，其可以将一张红色牌当【桃】使用。",
	dragzuoyu: "佐愈",
	dragzuoyu_info: `每回合限一次，其他角色于其回合外回复/失去体力时，你可以增加1点体力上限/对其发动一次${get.poptip("dragduyi")}。`,
	dragduyi: "毒医",
	dragduyi_info: "每回合每种牌名限一次，你可以将一张【毒】当作【杀】/【刮骨疗毒】/【以毒攻毒】使用。",
	dragjuliao: "拒疗",
	dragjuliao_info: "锁定技，【毒】对你无效。当其他角色成为你使用的转化牌目标后，其选择是否减少1点体力上限令此牌对其无效。",
};

export const characterTitle = {
	drag_huaci: "献躯验方",
};

export const rank = "bm";

export const rarity = "rare";
