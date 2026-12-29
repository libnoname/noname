import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	pot_chenjiao: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["potqingyan", "potceduan"],
	},
};

export const skill = {
	//势陈矫
	potqingyan: {
		audio: 3,
		enable: "chooseToUse",
		onChooseToUse(event) {
			if (game.online) {
				return;
			}
			const num = Math.min(event.player.getRoundHistory("useSkill", evt => evt.skill == "potqingyan").length + 1, 5);
			event.set("qingyanCount", num);
		},
		filter(event, player) {
			if (player.countCards("h", card => card.hasGaintag("potqingyan"))) {
				return false;
			}
			if (player.countCards("h") < event.qingyanCount) {
				return false;
			}
			return ["shan", "wuxie"].some(name => {
				const card = new lib.element.VCard({ name, isCard: true });
				return event.filterCard(card, player, event);
			});
		},
		chooseButton: {
			dialog(event, player) {
				const list = ["shan", "wuxie"].filter(name => {
					const card = new lib.element.VCard({ name, isCard: true });
					return event.filterCard(card, player, event);
				});
				const dialog = ui.create.dialog("清严", [list, "vcard"], "hidden");
				dialog.direct = true;
				return dialog;
			},
			backup(links, player) {
				const num = get.event().qingyanCount;
				return {
					filterCard: true,
					ignoreMod: true,
					position: "h",
					selectCard: num,
					popname: true,
					viewAs: {
						name: links[0][2],
						isCard: true,
						suit: "none",
						number: null,
					},
					log: false,
					async precontent(event, trigger, player) {
						player.logSkill("potqingyan");
						const evt = event.result;
						await player.showCards(evt.cards, `${get.translation(player)}发动了【清严】`);
						player.addGaintag(evt.cards, "potqingyan");
						evt.card = new lib.element.VCard({ name: evt.card.name, isCard: true });
						evt.cards = [];
					},
				};
			},
			prompt(links, player) {
				const event = get.event();
				return `###清严###展示${get.cnNumber(event.qingyanCount)}张手牌，视为使用一张${get.translation(links[0][2])}`;
			},
		},
		hiddenCard(player, name) {
			if (!["shan", "wuxie"].includes(name)) {
				return false;
			}
			if (player.countCards("h", card => card.hasGaintag("potqingyan"))) {
				return false;
			}
			const num = player.getRoundHistory("useSkill", evt => evt.skill == "potqingyan").length + 1;
			return player.countCards("h") >= num;
		},
		ai: {
			order(item, player) {
				player ??= get.player();
				return get.order({ name: "shan" }, player) + 0.1;
			},
			result: {
				player: 1,
			},
		},
	},
	potceduan: {
		audio: 3,
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return target.inRange(player);
		},
		async content(event, trigger, player) {
			const { target } = event,
				targets = game.filterPlayer(current => target.inRange(current) && current.countCards("h"));
			const map = await game.chooseAnyOL(targets, get.info(event.name).showCard, []).forResult();
			const cards = [];
			for (const target of targets) {
				const result = map.get(target);
				if (result?.bool && result.cards?.length) {
					cards.addArray(result.cards);
				}
			}
			if (!cards?.length) {
				return;
			}
			await player.showCards(cards, `${get.translation(player)}发动了【策断】`).set("multipleShow", true);
			const colorMap = new Map();
			for (const card of cards) {
				const color = get.color(card);
				let num = 0;
				if (colorMap.has(color)) {
					num = colorMap.get(color);
				}
				num++;
				colorMap.set(color, num);
			}
			const colors = Array.from(colorMap.keys()),
				maxColor = colors.maxBy(color => colorMap.get(color));
			if (!maxColor) {
				return;
			}
			const num = colorMap.get(maxColor);
			const cards2 = player.getCards("h", card => {
				const color = get.color(card);
				return colorMap.has(color) && colorMap.get(color) == num;
			});
			if (cards2.length) {
				const card = get.autoViewAs({ name: "sha" }, cards2);
				if (player.canUse(card, target, false, true)) {
					const next = player.useCard(card, cards2, target, false);
					await next;
					if (player.hasHistory("sourceDamage", evt => evt.getParent(2) == next)) {
						await player.draw();
					}
				}
			}
		},
		showCard(player, eventId) {
			const next = player.chooseCard("策断：展示一张手牌", "h", true);
			next.set("id", eventId);
			next.set("_global_waiting", true);
			return next;
		},
		ai: {
			order(item, player) {
				player ??= get.player();
				return get.order({ name: "sha" }, player) + 0.1;
			},
			result: {
				target(player, target) {
					const card = get.autoViewAs({ name: "sha" }, "unsure");
					if (player.canUse(card, target, false, true)) {
						return get.effect(target, card, player, target);
					}
					return 0;
				},
				player(player) {
					if (player.countCards("h") >= 4) {
						return -3;
					}
					return -1;
				},
			},
		},
	},
	//旧的势邓艾（神笔三技能互绑的三血白）
	old_pottuntian: {
		audio: "pottuntian",
		beginMarkCount: 1,
		chargeSkill: 3,
		init(player, skill) {
			const num = lib.skill[skill].beginMarkCount;
			player.addCharge(num, false);
		},
		getNum(player) {
			const num = game
				.getGlobalHistory("everything", evt => {
					if (evt.player != player || evt.name != "removeMark") {
						return false;
					}
					return evt.markName == "charge";
				})
				.reduce((sum, evt) => sum + evt.num, 0);
			return num;
		},
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.countCharge();
		},
		filterTarget(event, player, target) {
			return target.countCards("he");
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			player.removeCharge();
			const { cards } = await target
				.chooseCard("he", true, "选择一张牌置于" + get.translation(player) + "的武将牌上作为「田」")
				.set("ai", card => {
					const player = get.player(),
						target = get.event().target,
						att = get.attitude(player, target);
					if (att <= 0) {
						return 6 - get.value(card);
					}
					return target.getUseValue(card);
				})
				.set("target", player)
				.forResult();
			if (cards?.length) {
				const next = player.addToExpansion(cards, target, "give");
				next.gaintag.add("old_pottuntian");
				await next;
			}
		},
		marktext: "田",
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
		onremove(player, skill) {
			const cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile(cards);
			}
		},
		group: ["old_pottuntian_biyue", "old_pottuntian_addCharge"],
		subSkill: {
			biyue: {
				audio: "pottuntian",
				trigger: { player: "phaseEnd" },
				filter(event, player) {
					const num = lib.skill.old_pottuntian.getNum(player);
					return num > 0;
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					const num = lib.skill.old_pottuntian.getNum(player);
					if (num > 0) {
						await player.draw(num);
					}
				},
			},
			addCharge: {
				audio: "pottuntian",
				trigger: {
					player: "loseAfter",
					global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
				},
				filter(event, player) {
					if (player == _status.currentPhase || !player.countCharge(true)) {
						return false;
					}
					//我真没招了
					if (event.name != "addToExpansion") {
						if (event.name == "lose" && event.getlx !== false) {
							for (var i in event.gaintag_map) {
								if (event.gaintag_map[i].includes("old_pottuntian")) {
									return true;
								}
							}
						}
						if (
							game.getGlobalHistory("cardMove", evt => {
								if (evt.name != "lose" || event != evt.getParent()) {
									return false;
								}
								for (var i in evt.gaintag_map) {
									if (evt.gaintag_map[i].includes("old_pottuntian") && evt.player == player) {
										return true;
									}
								}
								return false;
							}).length
						) {
							return true;
						}
					}
					if (event.name == "gain" && event.player == player) {
						return false;
					}
					const evt = event.getl(player);
					return evt && evt.cards2 && evt.cards2.length > 0;
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					player.addCharge(1);
				},
			},
		},
		ai: {
			order: 7,
			result: {
				player(player, target) {
					return get.effect(target, { name: "shunshou_copy2" }, player, player);
				},
			},
			//剩下这部分ai直接照抄手杀界屯田力
			effect: {
				target() {
					return lib.skill.tuntian.ai.effect.target.apply(this, arguments);
				},
			},
			threaten(player, target) {
				if (target.countCards("h") == 0) {
					return 2;
				}
				return 0.5;
			},
			nodiscard: true,
			nolose: true,
			notemp: true,
		},
	},
	old_potjixi: {
		audio: "potjixi",
		mod: {
			targetInRange(card) {
				if (card.storage?.old_potjixi) {
					return true;
				}
			},
		},
		enable: ["chooseToUse", "chooseToRespond"],
		hiddenCard(player, name) {
			if (player.hasSkill("old_pottuntian", null, null, false) && player.hasMark("old_potzaoxian") && player.getExpansions("old_pottuntian").some(card => card.name == name)) {
				return true;
			}
		},
		filter(event, player) {
			if (event.responded || event.old_potjixi || !player.hasSkill("old_pottuntian", null, null, false) || !player.hasMark("old_potzaoxian")) {
				return false;
			}
			return player.getExpansions("old_pottuntian").some(card => event.filterCard(get.autoViewAs({ name: card.name, nature: card.nature, storage: { old_potjixi: true } }, [card]), player, event));
		},
		chooseButton: {
			dialog(event, player) {
				return ui.create.dialog("急袭", player.getExpansions("old_pottuntian"), "hidden");
			},
			filter(button, player) {
				const evt = _status.event.getParent();
				return evt.filterCard(get.autoViewAs({ name: button.link.name, nature: button.link.nature, storage: { old_potjixi: true } }, [button.link]), player, evt);
			},
			check(button) {
				const card = button.link,
					player = get.player();
				return player.getUseValue({
					name: card.name,
					nature: card.nature,
					storage: { old_potjixi: true },
				});
			},
			backup(links, player) {
				return {
					audio: "potjixi",
					filterCard(card) {
						return card === lib.skill.old_potjixi_backup.card;
					},
					selectCard: -1,
					viewAs: {
						name: links[0].name,
						nature: links[0].nature,
						storage: { old_potjixi: true },
					},
					card: links[0],
					position: "x",
					async precontent(event, trigger, player) {
						player.removeMark("old_potzaoxian", 1);
						event.result.card = get.autoViewAs(event.result.cards?.[0]);
						event.getParent()?.set("addCount", false);
						game.log(event.result.cards?.[0], "不计入次数");
					},
				};
			},
			prompt(links, player) {
				return "急袭：请选择" + get.translation(links[0]) + "的目标";
			},
		},
		ai: {
			combo: ["old_pottuntian", "old_potzaoxian"],
			effect: {
				target(card, player, target, effect) {
					if (get.tag(card, "respondShan")) {
						return 0.7;
					}
					if (get.tag(card, "respondSha")) {
						return 0.7;
					}
				},
			},
			order: 9,
			respondShan: true,
			respondSha: true,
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
			backup: { audio: "potjixi" },
		},
	},
	old_potzaoxian: {
		audio: "potzaoxian",
		trigger: {
			global: "phaseEnd",
		},
		filter(event, player) {
			if (!player.hasSkill("old_pottuntian", null, null, false)) {
				return false;
			}
			const num = player.countCharge();
			return [0, 3].includes(num);
		},
		forced: true,
		async content(event, trigger, player) {
			player.addMark("old_potzaoxian", 1);
		},
		marktext: "峥",
		intro: {
			name: "峥嵘",
			content: "mark",
		},
		ai: {
			combo: ["old_pottuntian", "old_potjixi"],
		},
	},
};

export const translate = {
	old_pottuntian: "屯田",
	old_pottuntian_info: "蓄力技（1/3），出牌阶段限一次，你可以减少1点蓄力值，令一名角色将一张牌置于你的武将牌上，称为“田”。回合结束时，你摸X张牌（X为你本回合失去过的蓄力值数量）。你于回合外失去牌或“田”后，获得1点蓄力值。",
	old_potjixi: "急袭",
	old_potjixi_info: `若你拥有技能${get.poptip("old_pottuntian")}，你可移除1枚“峥嵘”标记，然后将一张“田”以不计入次数且无距离限制的方式使用或打出。`,
	old_potzaoxian: "凿险",
	old_potzaoxian_info: `锁定技，一名角色的回合结束时，若你拥有技能${get.poptip("old_pottuntian")}，且你拥有0或3点蓄力值，你获得1枚“峥嵘”标记。`,
	pot_chenjiao: "势陈矫",
	pot_chenjiao_prefix: "势",
	potqingyan: "清严",
	potqingyan_info: "当你需要使用【闪】或【无懈可击】时，可以展示X张手牌（X为本轮发动此技能的次数且至多为5）并视为使用之，然后此技能失效直到你手牌中没有以此法展示过的牌。",
	potceduan: "策断",
	potceduan_info: "出牌阶段限一次，你可以选择一名攻击范围包含你的角色，其攻击范围内的所有角色同时展示一张手牌，然后你将手牌中展示牌最多颜色的所有牌当做一张不计入次数限制的【杀】对其使用，若造成伤害，你摸一张牌。",
	"#potqingyan1": " 行如圭臬，无偏毫厘。",
	"#potqingyan2": " 既执权柄，不纵私欲。",
	"#potqingyan3": " 清风两袖，正色一堂。",
	"#potceduan1": "若蒙救援，使为外藩，则吴人可挫也。",
	"#potceduan2": "鄙郡虽小，形便之国也。",
	"#potceduan3": "江东虎狼，非王师不能制之。",
	"#pot_chenjiao:die": "纵无申胥之效，敢忘弘演之义乎？",
};

export const rank = "bp";

export const rarity = "rare";
