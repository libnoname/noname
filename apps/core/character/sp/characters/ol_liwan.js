import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_liwan: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["relianju", "resilv"],
	},
};

export const skill = {
	//李婉
	ollianju: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			var history = player.getHistory("useCard");
			if (!history.length) {
				return false;
			}
			var evt = history[history.length - 1];
			return evt.cards && evt.cards.filterInD("d").length;
		},
		direct: true,
		async content(event, trigger, player) {
			const history = player.getHistory("useCard");
			const evt = history[history.length - 1];
			event.evt = evt;
			const result = await player
				.chooseTarget(get.prompt("ollianju"), "令一名角色获得" + get.translation(evt.cards.filterInD("d")) + "并记录" + get.translation(evt.card.name), lib.filter.notMe)
				.set("ai", target => {
					var player = _status.event.player,
						att = get.attitude(player, target);
					var cards = _status.event.cards;
					if (cards.filter(card => get.name(card, false) == "du").length >= Math.ceil(cards.length / 2)) {
						att *= -1;
					}
					if (target.skipList.includes("phaseUse") || target.hasJudge("lebu")) {
						return att / 20;
					}
					return att;
				})
				.set("cards", evt.cards.filterInD("d"))
				.forResult();
			if (result.bool) {
				const target = result.targets[0];
				player.logSkill("oliandui", target);
				await target.gain(evt.cards.filterInD("d"), "gain2");
				player.addSkill("ollianju_effect");
				player.storage.ollianju = evt.card.name;
				player.markSkill("ollianju");
				if (!player.storage.ollianju_effect[target.playerid]) {
					player.storage.ollianju_effect[target.playerid] = [];
				}
				player.storage.ollianju_effect[target.playerid].add(evt.card.name);
			}
		},
		onunmark: true,
		intro: {
			content(storage, player) {
				var str = "当前最后一次记录牌名：" + get.translation(storage);
				if (player.storage.ollianju_effect) {
					for (var i in player.storage.ollianju_effect) {
						var target = game.findPlayer(target => target.playerid == i);
						if (!i) {
							continue;
						}
						str += "<br>";
						str += get.translation(target) + "的下个结束阶段，其可令你获得其本回合使用的最后一张牌对应的所有位于弃牌堆的实体牌";
						str += "，然后若此牌名为" + get.translation(player.storage.ollianju_effect[i]) + "，则你失去1点体力，否则你可以视为使用" + get.translation(player.storage.ollianju_effect[i]);
					}
				}
				return str;
			},
		},
		subSkill: {
			effect: {
				init(player) {
					if (!player.storage.ollianju_effect) {
						player.storage.ollianju_effect = {};
					}
				},
				charlotte: true,
				trigger: { global: ["phaseJieshuBegin", "die"] },
				filter(event, player) {
					return player.storage.ollianju_effect[event.player.playerid];
				},
				direct: true,
				async content(event, trigger, player) {
					if (trigger.name == "phaseJieshu") {
						event.list = player.storage.ollianju_effect[trigger.player.playerid];
					}
					delete player.storage.ollianju_effect[trigger.player.playerid];
					const history = trigger.player.getHistory("useCard");
					const evt = history[history.length - 1];
					event.evt = evt;
					if (trigger.name == "die" || !history.length || !evt.cards || !evt.cards.filterInD("d").length) {
						event.finish();
						return;
					}
					const result = await trigger.player
						.chooseBool(get.prompt("ollianju", player), "令" + get.translation(player) + "获得" + get.translation(evt.cards.filterInD("d")) + (event.list.includes(evt.card.name) ? "，然后" + get.translation(player) + "失去1点体力" : ""))
						.set("choice", get.attitude(trigger.player, player) > 0 && (!event.list.includes(evt.card.name) || player.getHp() > 1))
						.forResult();
					if (result.bool) {
						const cards = evt.cards.filterInD("d");
						trigger.player.line(player);
						await player.gain(cards, "gain2");
						if (event.list.includes(evt.card.name)) {
							await player.loseHp();
						} else {
							const card = {
								name: evt.card.name,
								isCard: true,
							};
							if (player.hasUseTarget(card)) {
								await player.chooseUseTarget(card, false);
							}
						}
					}
				},
			},
		},
	},
	olsilv: {
		audio: 2,
		trigger: {
			player: ["loseAfter", "gainAfter"],
			global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		filter(event, player) {
			var name = player.storage.ollianju;
			if (!name) {
				return false;
			}
			const list = player.getStorage("olsilv_used");
			if (event.getg) {
				return event.getg(player).some(card => card.name == name) && !list.includes("gain");
			}
			return event.getl(player).cards2.some(card => card.name == name) && !list.includes("lose");
		},
		forced: true,
		async content(event, trigger, player) {
			player.addTempSkill("olsilv_used");
			player.markAuto("olsilv_used", trigger.getg ? "gain" : "lose");
			if (!trigger.visible) {
				let cards;
				const name = player.storage.ollianju;
				if (trigger.getg) {
					cards = trigger.getg(player).filter(card => card.name == name);
				} else {
					cards = trigger.getl(player).cards2.filter(card => card.name == name);
				}
				if (cards.length) {
					player.showCards(cards, get.translation(player) + "发动了【思闾】");
				}
			}
			await player.draw();
		},
		ai: { combo: "ollianju" },
		subSkill: {
			used: { charlotte: true },
		},
	},
	relianju: {
		audio: "ollianju",
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			return player.hasHistory("useCard", evt => {
				return (evt.cards || []).some(card => get.position(card, true) == "d");
			});
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt(event.skill), "令一名其他角色获得你本回合使用的且进入弃牌堆的至多两张颜色相同的牌", lib.filter.notMe)
				.set("ai", target => {
					const player = get.event().player;
					let att = get.attitude(_status.event.player, target);
					if (target.hasJudge("lebu")) {
						att /= 2;
					}
					if (target.hasSkillTag("nogain")) {
						att /= 10;
					}
					return att / (1 + get.distance(player, target, "absolute"));
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const cards = player
					.getHistory("useCard", evt => {
						return (evt.cards || []).some(card => get.position(card, true) == "d");
					})
					.reduce((sum, evt) => {
						return sum.addArray(evt.cards.filter(card => get.position(card, true) == "d"));
					}, []),
				target = event.targets[0];
			const result = await player
				.chooseButton(["联句：选择令" + get.translation(target) + "获得的牌", cards], [1, 2], true)
				.set("filterButton", button => {
					return !ui.selected.buttons.some(but => get.color(but.link) != get.color(button.link));
				})
				.set("ai", button => {
					return get.value(button.link, get.event().target);
				})
				.set("target", target)
				.forResult();
			if (result.bool) {
				const color = get.color(result.links[0], false);
				const next = target.gain(result.links, "gain2");
				next.gaintag.add("resilv");
				await next;
				player
					.when({ global: "phaseJieshuBegin" })
					.filter(
						evt => evt.player == target /*&&
							target.hasHistory("useCard", evt => {
								return (evt.cards || []).some(card => get.position(card, true) == "d" && get.color(card) != color);
							})*/
					)
					.step(async (event, trigger, player) => {
						const cards = trigger.player
							.getHistory("useCard", evt => {
								return (evt.cards || []).some(card => get.position(card, true) == "d" && get.color(card) != color);
							})
							.reduce((sum, evt) => {
								return sum.addArray(evt.cards.filter(card => get.position(card, true) == "d" && get.color(card) != color));
							}, []);
						if (!cards?.length) {
							return;
						}
						const result = await player
							.chooseButton(["联句：请选择获得的牌", cards], [1, 2])
							.set("filterButton", button => {
								return !ui.selected.buttons.some(but => get.color(but.link) != get.color(button.link));
							})
							.set("ai", button => {
								return get.value(button.link, get.event().target);
							})
							.forResult();
						if (result?.bool && result?.links?.length) {
							const next = player.gain(result.links, "gain2");
							next.gaintag.add("resilv");
							await next;
						}
					});
			}
		},
	},
	resilv: {
		audio: "olsilv",
		trigger: { player: "damageEnd" },
		forced: true,
		async content(event, trigger, player) {
			const next = player.draw();
			next.gaintag.add("resilv");
			await next;
		},
		//group: "resilv_restore",
		init(player, skill) {
			player.addSkill(`${skill}_restore`);
		},
		onremove(player, skill) {
			player.removeSkill(`${skill}_restore`);
		},
		subSkill: {
			restore: {
				audio: "olsilv",
				charlotte: true,
				trigger: { global: ["loseAfter", "loseAsyncAfter"] },
				filter(event, player) {
					if (event.type != "discard" || event.getlx === false) {
						return false;
					}
					if (event.name == "lose") {
						if (!event.player.isIn()) {
							return false;
						}
						return event.cards2.some(card => {
							return (event.gaintag_map[card.cardid] || []).includes("resilv") && get.position(card, true) == "d";
						});
					}
					return game.hasPlayer(target => {
						return target.hasHistory("lose", evt => {
							if (evt.getParent() != event || evt.position != ui.discardPile) {
								return false;
							}
							return evt.cards2.some(card => {
								if (get.position(card, true) != "d") {
									return false;
								}
								return (evt.gaintag_map[card.cardid] || []).includes("resilv");
							});
						});
					});
				},
				forced: true,
				logTarget(event, player) {
					if (event.name == "lose") {
						return event.player;
					}
					return game
						.filterPlayer(target => {
							return target.hasHistory("lose", evt => {
								if (evt.getParent() != event || evt.position != ui.discardPile) {
									return false;
								}
								return evt.cards2.some(card => {
									if (get.position(card, true) != "d") {
										return false;
									}
									return evt.gaintag_map[card.cardid] && evt.gaintag_map[card.cardid].includes("resilv");
								});
							});
						})
						.sortBySeat();
				},
				async content(event, trigger, player) {
					if (trigger.name == "lose") {
						await trigger.player.gain(
							trigger.cards2.filter(card => {
								return (trigger.gaintag_map[card.cardid] || []).includes("resilv") && get.position(card, true) == "d";
							}),
							"gain2"
						);
					} else {
						for (const target of lib.skill.resilv_restore.logTarget(trigger, player)) {
							await target.gain(
								target
									.getHistory("lose", evt => {
										if (evt.getParent() != trigger || evt.position != ui.discardPile) {
											return false;
										}
										return evt.cards2.some(card => {
											if (get.position(card, true) != "d") {
												return false;
											}
											return (evt.gaintag_map[card.cardid] || []).includes("resilv");
										});
									})
									.reduce((sum, evt) => {
										return sum.addArray(
											evt.cards2.filter(card => {
												if (get.position(card, true) != "d") {
													return false;
												}
												return (evt.gaintag_map[card.cardid] || []).includes("resilv");
											})
										);
									}, []),
								"gain2"
							);
						}
					}
				},
			},
		},
	},
};

export const translate = {
	ol_liwan: "OL李婉",
	ol_liwan_prefix: "OL",
	ollianju: "联句",
	ollianju_info: "结束阶段，你可以令一名其他角色获得你本回合使用的最后一张牌A对应的所有位于弃牌堆的实体牌并记录A的牌名，然后其下个结束阶段可以令你获得其本回合使用的最后一张牌B对应的所有位于弃牌堆的实体牌，然后若A与B的牌名相同，则你失去1点体力；若A与B的牌名不同，则你可以视为使用A。",
	olsilv: "思闾",
	olsilv_info: `锁定技，每回合每项限一次，当你获得或失去你发动${get.poptip("ollianju")}记录的最后一次牌名的同名牌后，你展示这些牌，然后摸一张牌。`,
	relianju: "联句",
	relianju_info: "结束阶段，你可以令一名其他角色获得你本回合使用的至多两张位于弃牌堆且颜色相同的牌，称为“思闾”，然后你于其下个结束阶段可以获得其本回合使用的至多两张的位于弃牌堆且颜色相同且颜色不同于你本次获得的牌的颜色的牌，称为“思闾”。",
	resilv: "思闾",
	resilv_info: "锁定技。①当你受到伤害后，你摸一张牌，称为“思闾”。②一名角色因弃置“思闾”牌使“思闾”牌进入弃牌堆后，其获得之。",
	"#olsilv1": "大义同胶漆，匪石心不移。",
	"#olsilv2": "人谁不虑终，日月有合离。",
	"#ollianju1": "叹息亦何为，但恐大义亏。",
	"#ollianju2": "室中是阿谁，叹息声正悲。",
	"#ol_liwan:die": "及尔偕老，老使我怨……",
};

export const characterTitle = {
	ol_liwan: "遐雁归迩",
};

export const rank = "bp";

export const rarity = "rare";
