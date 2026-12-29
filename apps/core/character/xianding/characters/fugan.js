import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	fugan: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["qiaojian", "xicha"],
	},
};

export const skill = {
	// 傅干
	qiaojian: {
		audio: 2,
		enable: "phaseUse",
		locked: false,
		filter(event, player) {
			return game.hasPlayer(current => current !== player && !player.getStorage("qiaojian_used").includes(current));
		},
		selectTarget: 1,
		prompt2: "选择一名其他角色，双方同时弃置至少一张牌并触发后续效果",
		filterTarget(card, player, target) {
			if (target === player) {
				return false;
			}
			if (player.getStorage("qiaojian_used").includes(target)) {
				return false;
			}
			return true;
		},
		async content(event, trigger, player) {
			const targets = event.targets;
			player.addTempSkill("qiaojian_used", "phaseChange");
			targets.forEach(target => player.markAuto("qiaojian_used", target));
			const resultMap = await game.chooseAnyOL([...targets, player], get.info(event.name).chooseToDiscard, [player, targets]).forResult();
			const resultp = resultMap.get(player);
			const discardedCards = resultp?.cards?.length ? [...resultp.cards] : [];
			const lose_list = [];
			for (const current of [player, ...targets]) {
				const result = resultMap.get(current);
				if (result?.cards?.length) {
					lose_list.push([current, result.cards]);
				}
			}
			await game.loseAsync({ lose_list }).setContent("discardMultiple");
			for (const target of targets) {
				const resultt = resultMap.get(target);
				let numt = 0;
				if (resultt?.cards?.length) {
					discardedCards.addArray(resultt.cards);
				}
				resultt?.cards?.forEach(card => (numt += get.number(card)));
				let nump = 0;
				resultp?.cards?.forEach(card => (nump += get.number(card)));
				if (nump > numt) {
					await player.recover();
					const choices = ["其下个回合首次使用【杀】与锦囊牌可各额外结算一次", "其下个回合不可使用伤害牌"];
					const result = await player
						.chooseControl({
							controls: choices,
							prompt: `巧谏：选择一项令${get.translation(target)}执行`,
							forced: true,
							att: get.attitude(player, target),
							ai() {
								return get.event().att > 0 ? "其下个回合首次使用【杀】与锦囊牌可各额外结算一次" : "其下个回合不可使用伤害牌";
							},
						})
						.forResult();
					let skillNext;
					if (result.index === 0) {
						skillNext = "qiaojian_extra";
					}
					if (result.index === 1) {
						skillNext = "qiaojian_nouse";
					}
					target.addSkill("qiaojian_mark");
					target.markAuto("qiaojian_mark", skillNext);
					target
						.when("phaseBegin")
						.assign({ firstDo: true })
						.vars({ skillNext: skillNext })
						.then(async (event2, trigger2, player2) => {
							player2.addTempSkill(skillNext);
							player2.unmarkSkill("qiaojian_mark");
							player2.removeSkill("qiaojian_mark");
						});
				} else {
					if (!discardedCards.length) {
						return;
					}
					game.log(player, "获得了", discardedCards);
					await player.gain(discardedCards, "gain2");
					player.addGaintag(discardedCards, "qiaojian_tag");
				}
			}
		},
		mod: {
			ignoredHandcard(card, player) {
				if (card.hasGaintag("qiaojian_tag")) {
					return true;
				}
			},
			cardDiscardable(card, player, name) {
				if (name === "phaseDiscard" && card.hasGaintag("qiaojian_tag")) {
					return false;
				}
			},
		},
		chooseToDiscard(player, source, targets, eventId) {
			const next = player.chooseToDiscard({
				position: "he",
				selectCard: [1, Infinity],
				prompt: "巧谏：弃置至少一张牌，根据弃牌点数和触发后续效果",
				chooseonly: true,
				forced: true,
				ai(card) {
					// 敌人之间：如果是自己就弃到其手牌-1或2张停下(牌少只弃一张)，否则看心情决定数量
					// 队友之间：一张
					const { player, source, targets } = get.event();
					const att = get.attitude(player, source);
					if (player === source) {
						if (att < 0) {
							let num = 2;
							if (player.countCards("h") < 3) {
								num = 1;
							}
							if (ui.selected.cards.length < Math.min(num, Math.max(targets[0].countCards("h") - 1, 1))) {
								return (6 - get.value(card)) * get.number(card);
							}
						} else {
							if (ui.selected.cards.length) {
								return 0;
							}
							return (6 - get.value(card)) * get.number(card);
						}
					} else {
						if (att < 0) {
							if (ui.selected.cards.length <= Math.floor(get.event().getRand() * 4)) {
								return (6 - get.value(card)) * get.number(card);
							}
						} else {
							if (ui.selected.cards.length) {
								return 0;
							}
							return (6 - get.value(card)) * (13 - get.number(card));
						}
					}
					return 0;
				},
			});
			next.set("source", source);
			next.set("targets", targets);
			next.set("id", eventId);
			next.set("_global_waiting", true);
			return next;
		},
		ai: {
			order: 7,
			result: {
				player(player, target) {
					if (player.countCards("h") > 2) {
						if (get.attitude(player, target) < 0) {
							return 65.7 + Math.random();
						} else {
							return 66;
						}
					}
				},
			},
		},
		subSkill: {
			extra: {
				charlotte: true,
				mark: true,
				marktext: "多",
				intro: {
					markcount: () => 0,
					content: "本回合首次使用【杀】与锦囊牌可各额外结算一次",
				},
				trigger: { player: "useCard" },
				filter(event, player) {
					const card = event.card;
					if (get.type(card) !== "trick" && card.name !== "sha") {
						return false;
					}
					if (card.name === "sha") {
						return player.getHistory("useCard", evt => evt.card.name === "sha", event).indexOf(event) === 0;
					}
					return player.getHistory("useCard", evt => get.type(evt.card) === "trick", event).indexOf(event) === 0;
				},
				prompt2(event, player) {
					return `令${get.translation(event.card)}额外结算一次`;
				},
				check(event, player) {
					if (get.tag(event.card, "norepeat")) {
						return false;
					}
					return !event.targets || event.targets.reduce((sum, target) => sum + get.effect(target, event.card, player, player), 0) > 0;
				},
				async content(event, trigger, player) {
					game.log(get.translation(trigger.card), "额外结算一次");
					trigger.effectCount++;
				},
			},
			nouse: {
				charlotte: true,
				mark: true,
				marktext: "禁",
				intro: {
					content: "不可使用伤害牌",
				},
				mod: {
					cardEnabled(card, player) {
						if (get.tag(card, "damage")) {
							return false;
						}
					},
				},
			},
			mark: {
				mark: true,
				marktext: "巧",
				charlotte: true,
				intro: {
					name: "巧谏",
					markcount: () => 0,
					content(storage, player) {
						if (player.getStorage("qiaojian_mark").includes("qiaojian_extra")) {
							return "下个回合首次使用【杀】与锦囊牌可各额外结算一次";
						}
						if (player.getStorage("qiaojian_mark").includes("qiaojian_nouse")) {
							return "下个回合不可使用伤害牌";
						}
						return "";
					},
				},
			},
			used: {
				charlotte: true,
				onremove: true,
				mark: true,
				marktext: "谏",
				intro: {
					content: "已对$发动过",
				},
			},
		},
	},
	xicha: {
		audio: 2,
		trigger: { player: "damageEnd" },
		filter(event, player) {
			return event.source?.hasCards("h");
		},
		getIndex(event, player) {
			return event.num;
		},
		check(event, player) {
			return get.attitude(player, event.source) < 0;
		},
		logTarget: "source",
		async content(event, trigger, player) {
			const target = trigger.source;
			const num = Math.min(target.countCards("h"), 2);
			if (!num) {
				return;
			}
			const result = await player
				.choosePlayerCard({
					prompt: `析察：秘密选择${get.translation(target)}${get.cnNumber(num)}张牌，若其下一张牌为这些牌则失效且你获得之`,
					position: "h",
					forced: true,
					visible: true,
					selectButton: num,
					ai(button) {
						const target = get.event().target;
						const card = button.link;
						const val = target.getUseValue(card);
						if (val > 0) {
							return val;
						}
						return get.value(card);
					},
					target,
				})
				.forResult();
			if (result?.bool) {
				const tag = `${event.name}_${player.playerid}`;
				game.addTempTag(tag, "invisible");
				target.addGaintag(result.links, tag);
				const effect = `${event.name}_effect`;
				player.addTempSkill(effect);
				player.markAuto(effect, [target]);
			}
		},
		subSkill: {
			effect: {
				charlotte: true,
				onremove: true,
				trigger: { global: "useCard" },
				filter(event, player) {
					return player.getStorage("xicha_effect").includes(event.player);
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const target = trigger.player;
					player.unmarkAuto(event.name, [target]);
					if (!player.getStorage(event.name).length) {
						player.removeSkill(event.name);
					}
					const card = trigger.card;
					target.removeGaintag(`xicha_${player.playerid}`);
					if (
						target.hasHistory("lose", evt => {
							const evtx = evt.relatedEvent || evt.getParent();
							return evtx === trigger && Object.values(evt.gaintag_map).flat().includes(`xicha_${player.playerid}`);
						})
					) {
						trigger.targets.length = 0;
						trigger.all_excluded = true;
						game.log(card, "被无效了");
						if (trigger.cards?.someInD()) {
							await player.gain(trigger.cards.filterInD(), "gain2");
						}
					}
				},
			},
		},
	},
};

export const translate = {
	fugan: "傅干",
	qiaojian: "巧谏",
	qiaojian_info: "出牌阶段每名角色限一次，你选择一名其他角色，双方同时弃置至少一张牌，若你弃置牌点数之和较大，你回复1点体力并选择一项：1、其下个回合首次使用【杀】与锦囊牌可各额外结算一次；2、其下个回合不可使用伤害牌。否则，你获得双方弃置牌并不计入手牌上限。",
	qiaojian_tag: "巧谏",
	xicha: "析察",
	xicha_info: "你受到1点伤害后，你可观看伤害来源手牌，并秘密选择其中两张牌，其下次使用牌时，若为此牌，令之无效，你获得之。",
	"#qiaojian1": "曹公奉天子诛暴乱，可谓顺道矣。",
	"#qiaojian2": "袁氏驱胡虏以凌中国，可谓逆德矣。",
	"#xicha1": "用武则先威，用文则先德。",
	"#xicha2": "治天下者，唯文与武。",
	"#fugan:die": "公不听我言，必遭其祸。",
};

export const characterTitle = {
	fugan: "察策明谏",
};

export const rank = "a";

export const rarity = "epic";
