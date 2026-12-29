import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xuwen: {
		sex: "female",
		hp: 3,
		group: "wei",
		skills: ["dcfuhui", "dcmohua"],
	},
};

export const skill = {
	//徐妏
	dcfuhui: {
		audio: 2,
		enable: "chooseToUse",
		onChooseToUse(event) {
			if (game.online) {
				return;
			}
			const player = event.player;
			const used = game
				.getGlobalHistory("useCard", evt => {
					return evt.card?.storage?.dcfuhui === player && (evt.cards ?? []).length === 2;
				})
				.map(evt => evt.cards.map(card => get.suit(card, evt.player)).toUniqued());
			event.set("usedSuit", used);
		},
		filter(event, player) {
			/*if (
				player
					.getCards("hs")
					.map(i => get.suit(i))
					.unique().length < 2
			) {
				return false;
			}*/
			if (player.countCards("hs") < 2) {
				return false;
			}
			return get
				.inpileVCardList(info => {
					const name = info[2];
					if (get.type(name) !== "basic" && get.type(name) !== "trick") {
						return false;
					}
					return !player.getStorage("dcfuhui_used").includes(name);
				})
				.some(card => event.filterCard(get.autoViewAs({ name: card[2], nature: card[3] }, "unsure"), player, event));
		},
		chooseButton: {
			dialog(event, player) {
				const list = get
					.inpileVCardList(info => {
						const name = info[2];
						if (get.type(name) !== "basic" && get.type(name) !== "trick") {
							return false;
						}
						return !player.getStorage("dcfuhui_used").includes(name);
					})
					.filter(card => event.filterCard(get.autoViewAs({ name: card[2], nature: card[3] }, "unsure"), player, event));
				return ui.create.dialog("赋绘", [list, "vcard"]);
			},
			check(button) {
				if (get.event().getParent().type !== "phase") {
					return 1;
				}
				return get.event().player.getUseValue({
					name: button.link[2],
					nature: button.link[3],
				});
			},
			backup(links, player) {
				return {
					audio: "dcfuhui",
					/*filterCard(card, player) {
						return !ui.selected.cards.some(i => get.suit(i) === get.suit(card));
					},*/
					filterCard: true,
					//complexCard: true,
					selectCard: 2,
					popname: true,
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
						storage: {
							dcfuhui: player,
						},
					},
					ai1(card) {
						return 1 / (get.value(card) || 0.5);
					},
					log: false,
					position: "hs",
					async precontent(event, trigger, player) {
						player.logSkill("dcfuhui");
						player.addTempSkill("dcfuhui_used");
						player.markAuto("dcfuhui_used", [event.result.card.name]);
						player
							.when({
								global: "useCard",
							})
							.filter(evt => evt.getParent() === event.getParent())
							.step(async (event, trigger, player) => {
								const sort = (a, b) => lib.suits.indexOf(a) - lib.suits.indexOf(b);
								const suits = trigger.cards.map(i => get.suit(i, player)).sort(sort);
								if (
									!game.hasGlobalHistory(
										"useCard",
										evt => {
											if (evt === trigger || (evt.cards ?? []).length !== 2) {
												return false;
											}
											if (evt.card?.storage?.dcfuhui !== player) {
												return false;
											}
											const suits2 = evt.cards.map(i => get.suit(i, evt.player)).sort(sort);
											return suits.length === suits2.length && suits.every((suit, i) => suit === suits2[i]);
										},
										trigger
									)
								) {
									await player.draw();
								}
							});
					},
				};
			},
			prompt(links, player) {
				//花色各不相同的
				const prompt = `将两张手牌当作${get.translation(links[0][3] || "")}【${get.translation(links[0][2])}】使用`;
				const prompt2 = [];
				const used = get.event().usedSuit;
				const suits = lib.suit.slice(0).addArray(player.getCards("hs").map(card => get.suit(card)));
				for (const suit1 of suits) {
					const list = [];
					for (const suit2 of suits) {
						const combo = [suit1, suit2].toUniqued();
						if (
							used?.length &&
							used.some(record => {
								if (record.length !== combo.length) {
									return false;
								}
								return record.containsAll(...combo);
							})
						) {
							list.add(`<span style="opacity:0.5">${get.translation(suit1)}${get.translation(suit2)}</span>`);
						} else {
							list.add(`<span class="greentext">${get.translation(suit1)}${get.translation(suit2)}</span>`);
						}
					}
					prompt2.add(`<div class="text center">${list.join(" ")}</div>`);
				}
				return `###${prompt}###${prompt2.join("<br>")}`;
			},
		},
		hiddenCard(player, name) {
			/*if (
				player
					.getCards("hs")
					.map(i => get.suit(i))
					.unique().length < 2
			) {
				return false;
			}*/
			if (player.countCards("hs") < 2) {
				return false;
			}
			if (get.type(name) !== "basic" && get.type(name) !== "trick") {
				return false;
			}
			if (player.getStorage("dcfuhui_used").includes(name)) {
				return false;
			}
			return lib.inpile.includes(name);
		},
		ai: {
			order(item, player) {
				if (player && get.event().type === "phase") {
					const list = get
						.inpileVCardList(info => {
							const name = info[2];
							if (get.type(name) !== "basic" && get.type(name) !== "trick") {
								return false;
							}
							return !player.getStorage("dcfuhui_used").includes(name);
						})
						.map(card => {
							return { name: card[2], nature: card[3] };
						})
						.filter(card => player.getUseValue(card, true, true) > 0);
					if (!list.length) {
						return 0;
					}
					list.sort((a, b) => (player.getUseValue(b, true, true) || 0) - (player.getUseValue(a, true, true) || 0));
					return get.order(list[0], player) * 0.99;
				}
				return 0.001;
			},
			respondSha: true,
			respondShan: true,
			skillTagFilter(player, tag, arg) {
				if (arg === "respond") {
					return false;
				}
				const name = tag === "respondSha" ? "sha" : "shan";
				return lib.skill["dcfuhui"].hiddenCard(player, name);
			},
			result: {
				player(player) {
					if (_status.event?.dying) {
						return get.attitude(player, _status.event.dying);
					}
					return 1;
				},
			},
		},
		subSkill: {
			backup: { audio: "dcfuhui" },
			used: {
				charlotte: true,
				onremove: true,
			},
			effect: {
				charlotte: true,
				trigger: { player: "useCard" },
				filter(event, player) {
					if (event.skill !== "dcfuhui_backup" || (event.cards ?? []).length !== 2) {
						return false;
					}
					const sort = (a, b) => lib.suits.indexOf(a) - lib.suits.indexOf(b);
					const suits = event.cards.map(i => get.suit(i, player)).sort(sort);
					return !player.hasHistory(
						"useCard",
						evt => {
							if (evt === event || (evt.cards ?? []).length !== 2) {
								return false;
							}
							const suits2 = evt.cards.map(i => get.suit(i, player)).sort(sort);
							return suits.length === suits2.length && suits.every((suit, i) => suit === suits2[i]);
						},
						event
					);
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					await player.draw();
				},
			},
		},
	},
	dcmohua: {
		audio: 2,
		trigger: { global: "phaseEnd" },
		filter(event, player) {
			if (_status.currentPhase === player) {
				return false;
			}
			const history = event.player.getHistory("useCard", evt => evt.isPhaseUsing(event.player) && get.type(evt.card) !== "equip");
			return history.length && player.hasUsableCard(history[0].card.name);
		},
		check(event, player) {
			const history = event.player.getHistory("useCard", evt => evt.isPhaseUsing(event.player) && get.type(evt.card) !== "equip");
			const { name } = history[0].card;
			const card = { name, storage: { dcmohua: history[0] } };
			return event.player.hasValueTarget(new lib.element.VCard(card), true, true);
		},
		round: 1,
		logTarget: "player",
		async content(event, trigger, player) {
			player.addTempSkill("dcmohua_effect");
			player.setStorage("dcmohua_effect", trigger.player);
			const history = trigger.player.getHistory("useCard", evt => evt.isPhaseUsing(trigger.player) && get.type(evt.card) !== "equip");
			for (const evt of history) {
				const { name } = evt.card;
				const card = (event.card = { name, storage: { dcmohua: evt } });
				const next = player.chooseToUse(function (card, player, target) {
					const { cardx } = get.event();
					if (!cardx || get.name(card) !== cardx.name) {
						return false;
					}
					return lib.filter.filterCard.apply(this, arguments);
				});
				next.set("dcmohua", true);
				next.set("manualConfirm", true);
				next.set("openskilldialog", `${get.translation(event.name)}：请选择【${get.translation(card.name)}】的目标`);
				next.set("cardx", card);
				const result = await next.forResult();
				if (!result?.bool) {
					break;
				}
			}
			player.removeSkill("dcmohua_effect");
		},
		onChooseToUse(event) {
			const evt = event.getParent();
			if (evt.name === "dcmohua" && evt.player === event.player) {
				const evt2 = evt.card.storage.dcmohua;
				if (Array.isArray(evt2.targets)) {
					event.targetprompt2.add(target => {
						if (target.isIn() && evt2.targets.includes(target)) {
							return "原目标";
						}
					});
				}
			}
		},
		subSkill: {
			effect: {
				charlotte: true,
				priority: Infinity,
				trigger: { player: "useCardBefore" },
				direct: true,
				filter(event, player) {
					const target = player.getStorage("dcmohua_effect");
					return get.itemtype(target) === "player" && target?.isIn();
				},
				logTarget: (event, player) => player.getStorage("dcmohua_effect"),
				async content(event, trigger, player) {
					trigger.player = player.getStorage("dcmohua_effect");
					trigger.noai = true;
					await game.delay(0.5);
				},
				mod: {
					selectTarget(card, player, range) {
						const source = player.getStorage("dcmohua_effect");
						if (!source.isIn() || get.itemtype(source) !== "player") {
							return;
						}
						const evt = get.event().getParent("chooseToUse", true, true);
						if (!evt?.dcmohua) {
							return;
						}
						const info = get.info(card);
						const select = get.copy(info.selectTarget);
						if (select === undefined) {
							if (info.filterTarget === undefined) {
								return [0, 0];
							}
							range = [1, 1];
						} else if (typeof select === "number") {
							range = [select, select];
						} else if (get.itemtype(select) === "select") {
							range = select;
						} else if (typeof select === "function") {
							range = select(card, source);
							if (typeof range === "number") {
								range = [range, range];
							}
						}
						game.checkMod(card, source, range, "selectTarget", source);
					},
					cardEnabled2(card, player, event) {
						const source = player.getStorage("dcmohua_effect");
						if (!source.isIn() || get.itemtype(source) !== "player") {
							return;
						}
						const evt = get.event().getParent("chooseToUse", true, true);
						if (!evt?.dcmohua) {
							return;
						}
						const check = game.checkMod(card, source, event, "unchanged", "cardEnabled2", source);
						return check;
					},
					cardEnabled(card, player, event) {
						const source = player.getStorage("dcmohua_effect");
						if (!source.isIn() || get.itemtype(source) !== "player") {
							return;
						}
						const evt = get.event().getParent("chooseToUse", true, true);
						if (!evt?.dcmohua) {
							return;
						}
						if (event === "forceEnable") {
							const mod = game.checkMod(card, source, event, "unchanged", "cardEnabled", source);
							if (mod !== "unchanged") {
								return mod;
							}
							return true;
						} else {
							const filter = get.info(card).enable;
							if (!filter) {
								return;
							}
							const mod = game.checkMod(card, player, source, "unchanged", "cardEnabled", source);
							if (mod !== "unchanged") {
								return mod;
							}
							if (typeof filter === "boolean") {
								return filter;
							}
							if (typeof filter === "function") {
								return filter(card, source, event);
							}
						}
					},
					cardUsable(card, player, num) {
						const source = player.getStorage("dcmohua_effect");
						if (!source.isIn() || get.itemtype(source) !== "player") {
							return;
						}
						const evt = get.event().getParent("chooseToUse", true, true);
						if (!evt?.dcmohua) {
							return;
						}
						let event = _status.event;
						if (event.type === "chooseToUse_button") {
							event = event.getParent();
						}
						/*if (source != _status.event.player) {
							return true;
						}*/
						const info = get.info(card);
						if (info.updateUsable === "phaseUse") {
							if (event.getParent().name !== "phaseUse") {
								return true;
							}
							if (event.getParent().player !== source) {
								return true;
							}
						}
						event.addCount_extra = true;
						num = info.usable;
						if (typeof num === "function") {
							num = num(card, source);
						}
						num = game.checkMod(card, source, num, event, "cardUsable", source);
						if (typeof num !== "number") {
							return true;
						}
						if (source.countUsed(card) < num) {
							return true;
						}
						if (
							game.hasPlayer(current => {
								return game.checkMod(card, source, current, false, "cardUsableTarget", source);
							})
						) {
							return true;
						}
						return false;
					},
					playerEnabled(card, player, target) {
						const source = player.getStorage("dcmohua_effect");
						if (!source.isIn() || get.itemtype(source) !== "player") {
							return;
						}
						const evt = get.event().getParent("chooseToUse", true, true);
						if (!evt?.dcmohua) {
							return;
						}
						return lib.filter.targetEnabledx(card, source, target);
					},
					targetInRange(card, player, target) {
						const source = player.getStorage("dcmohua_effect");
						if (!source.isIn() || get.itemtype(source) !== "player") {
							return;
						}
						const evt = get.event().getParent("chooseToUse", true, true);
						if (!evt?.dcmohua) {
							return;
						}
						return lib.filter.targetInRange(card, source, target);
					},
				},
				group: "dcmohua_draw",
			},
			draw: {
				charlotte: true,
				trigger: { global: "useCard" },
				filter(event, player) {
					let evt = event.getParent(2);
					if (!event.targets?.length || evt.name !== "dcmohua" || evt.player !== player) {
						return false;
					}
					evt = evt.card.storage.dcmohua;
					return evt.targets?.length && evt.targets.containsSome(...event.targets);
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const evt = trigger.getParent(2);
					const targets = evt.card.storage.dcmohua.targets.filter(target => trigger.targets.includes(target));
					await player.draw(targets.length);
				},
			},
		},
	},
};

export const translate = {
	xuwen: "徐妏",
	dcfuhui: "赋绘",
	dcfuhui_info: "每种牌名每回合限一次，你可将两张手牌当作任意一张基本牌或普通锦囊牌使用。你以此法使用牌时，若这两张手牌的花色组合为本回合首次使用，你摸一张牌。",
	dcmohua: "摹画",
	dcmohua_info: "每轮限一次，其他角色回合结束时，你可依序使用其出牌阶段使用的相同牌名的非装备牌（使用者视为该角色）。若此牌目标与其使用该牌的目标有重合，你摸重合目标数的牌。",
	"#dcfuhui1": "笔落惊鸿，墨染云山。",
	"#dcfuhui2": "丹青不须拘纸砚，星斗作毫云为宣。",
	"#dcmohua1": "展卷摹孤雁，墨中含泪，怨伊迟迟归。",
	"#dcmohua2": "昨日莲茎画不直，原是心中生了情根。 ",
	"#xuwen:die": "画人画心，难画骨。 ",
};

export const characterTitle = {
	xuwen: "笔授魂赋",
};

export const characterIntro = {
	xuwen: "徐氏，曹魏重臣徐邈之女，西晋名将王濬之妻，史载才貌德俱全。",
};

export const rank = "a";
