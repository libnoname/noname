import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	wupu: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["dcduanti", "dcshicao"],
	},
};

export const skill = {
	//吴普
	dcduanti: {
		audio: 2,
		trigger: {
			player: ["useCardAfter", "respondAfter"],
		},
		forced: true,
		filter(event, player) {
			return event._copdcduanti;
		},
		onremove: ["dcduanti", "dcduanti_counter"],
		group: "dcduanti_counter",
		async content(event, trigger, player) {
			await player.recover();
			if (player.countMark("dcduanti") >= 5) {
				return;
			}
			player.addMark("dcduanti", 1, false);
			await player.gainMaxHp();
		},
		subSkill: {
			counter: {
				trigger: {
					player: ["useCard1", "respond"],
				},
				forced: true,
				charlotte: true,
				popup: false,
				firstDo: true,
				async content(event, trigger, player) {
					if (!player.countMark("dcduanti_counter")) {
						const num = game.getAllGlobalHistory("everything", evt => {
							return evt.player === player && ["useCard", "respond"].includes(evt.name) && evt !== trigger;
						}).length;
						if (num) {
							player.addMark("dcduanti_counter", num, false);
						}
					}
					player.addMark("dcduanti_counter", 1, false);
					if (player.countMark("dcduanti_counter") % 5 === 0) {
						trigger._copdcduanti = true;
					}
					player.markSkill("dcduanti");
				},
			},
		},
		intro: {
			markcount(storage, player) {
				return player.countMark("dcduanti_counter");
			},
			content(storage, player) {
				return `<li>已使用过${get.cnNumber(player.countMark("dcduanti_counter"))}张牌<br><li>已以此法增加${player.countMark("dcduanti")}点体力上限`;
			},
		},
	},
	dcshicao: {
		audio: 2,
		enable: "phaseUse",
		onremove: ["dcshicao_aiRecord"],
		chooseButton: {
			dialog(event, player) {
				return ui.create.dialog("###识草###选择一种类型与要摸牌的来源", [["caoying_basic", "caoying_trick", "caoying_equip"], "vcard"], [["牌堆顶", "牌堆底"], "tdnodes"]);
			},
			check(button) {
				const player = get.player();
				const bottom = player.storage.dcshicao_bottom,
					aiStorage = player.getStorage("dcshicao_aiRecord");
				if (bottom && aiStorage.length > 0 && ui.cardPile.lastChild && get.name(ui.cardPile.lastChild, false) === get.name(aiStorage.lastItem, false)) {
					if (button.link === "牌堆底" || button.link[2].slice(8) === get.type2(aiStorage.lastItem, false)) {
						return 20;
					}
				}
				if (button.link === "牌堆顶" || button.link[2].slice(8) === "basic") {
					return 10;
				}
				return 5 + Math.random();
			},
			filter(button, player) {
				if (!ui.selected.buttons.length) {
					return true;
				}
				return ui.selected.buttons[0].parentNode != button.parentNode;
			},
			select: 2,
			backup(links, player) {
				if (links[0].includes("牌堆")) {
					links.reverse();
				}
				return {
					audio: "dcshicao",
					type: links[0][2].slice(8),
					pos: links[1],
					filterCard: () => false,
					selectCard: -1,
					async content(event, trigger, player) {
						let { type, pos } = lib.skill.dcshicao_backup;
						game.log(player, "声明了", `#y${get.translation(type)}牌`);
						const next = player.draw();
						const bottom = pos === "牌堆底";
						if (bottom) {
							next.set("bottom", true);
							if (player.getStorage("dcshicao_aiRecord").length > 0) {
								player.storage.dcshicao_aiRecord.pop();
							}
						}
						const drawnCards = (await next.forResult()).cards;
						if (get.type2(drawnCards[0], player) === type) {
							return;
						}
						let cards;
						if (!bottom) {
							cards = get.bottomCards(2);
							cards.reverse();
						} else {
							cards = get.cards(2);
						}
						await game.cardsGotoOrdering(cards);
						await player.viewCards(`${bottom ? "牌堆顶" : "牌堆底"}的两张牌(靠左的在牌堆更靠上)`, cards);
						player.storage.dcshicao_record = cards.slice();
						player.storage.dcshicao_aiRecord = cards.slice();
						player.storage.dcshicao_bottom = !bottom;
						const skill = "dcshicao";
						player.localMarkSkill(skill, player, event);
						if (bottom) {
							cards.reverse();
						}
						await game.cardsGotoPile(cards, bottom ? "insert" : null);
						player.tempBanSkill(skill);
					},
					ai: {
						result: { player: 1 },
					},
				};
			},
			prompt(links, player) {
				return `点击“确定”，从${links[1]}摸一张牌`;
			},
		},
		intro: {
			mark(dialog, content, player) {
				var cards = player.getStorage("dcshicao_record");
				if (cards && cards.length) {
					if (player.isUnderControl(true)) {
						dialog.addText(`上一次观看的${player.storage.dcshicao_bottom ? "牌堆底" : "牌堆顶"}的牌：`);
						dialog.addAuto(cards);
						dialog.addText("（牌堆顶——牌堆底）");
					} else {
						return "不给看";
					}
				}
			},
		},
		subSkill: {
			backup: {},
		},
		ai: {
			order: 8,
			result: {
				player: 1,
			},
		},
	},
	//新杀曹爽
	dcjianzhuan: {
		audio: 2,
		trigger: { player: "useCard" },
		filter(event, player) {
			const evtx = event.getParent("phaseUse");
			return (
				player.isPhaseUsing() &&
				player.getHistory("useSkill", evt => {
					return evt.skill == "dcjianzhuan" && evt.event.getParent("phaseUse") == evtx;
				}).length <
					4 - player.getStorage("dcjianzhuan").length
			);
		},
		forced: true,
		derivation: "dcjianzhuan_faq",
		async content(event, trigger, player) {
			const evtx = event.getParent("phaseUse"),
				num = player.getHistory("useSkill", evt => {
					return evt.skill == "dcjianzhuan" && evt.event.getParent("phaseUse") == evtx;
				}).length,
				info = get.info("dcjianzhuan").choices;
			let choices = [],
				choiceList = [],
				map = {};
			for (const i in info) {
				map[info[i].intro] = i;
				if (player.getStorage("dcjianzhuan").includes(i) || player.getStorage("dcjianzhuan_used").includes(i)) {
					continue;
				}
				choices.push(info[i].intro);
				choiceList.push(info[i].introx(num));
			}
			const { control } = await player
				.chooseControl(choices)
				.set("choiceList", choiceList)
				.set("ai", () => {
					const player = get.event().player,
						num = get.event().num,
						info = get.info("dcjianzhuan").choices;
					let choices = get.event().controls.slice(),
						map = get.event().map;
					return choices.sort((a, b) => info[map[b]].ai_effect(player, num) - info[map[a]].ai_effect(player, num))[0];
				})
				.set("num", num)
				.set("map", map)
				.set("prompt", "渐专：请选择一项执行")
				.forResult();
			if (control) {
				if (!player.storage.dcjianzhuan_used) {
					player.when("phaseUseAfter").step(async () => delete player.storage.dcjianzhuan_used);
				}
				player.markAuto("dcjianzhuan_used", [map[control]]);
				await info[map[control]].content(player, num);
			}
		},
		choices: {
			discard_target: {
				intro: "拆牌",
				introx: num => `令一名其他角色弃置${get.cnNumber(num)}张牌`,
				weight: 1,
				ai_effect(player, num) {
					return game.hasPlayer(target => {
						return player != target && get.effect(target, { name: "guohe_copy2" }, player, player) > 0;
					})
						? 2 + num
						: 0;
				},
				async content(player, num = 1) {
					if (!game.hasPlayer(current => current != player)) {
						return;
					}
					const { bool, targets } = await player
						.chooseTarget(`令一名其他角色弃置${get.cnNumber(num)}张牌`, true, lib.filter.notMe)
						.set("ai", target => {
							return get.effect(target, { name: "guohe_copy2" }, get.event().player, get.event().player) * Math.sqrt(Math.min(get.event().num, target.countDiscardableCards(target, "he")));
						})
						.set("num", num)
						.forResult();
					if (bool) {
						const target = targets[0];
						player.line(target);
						await target.chooseToDiscard(num, "he", true);
					}
				},
			},
			draw_self: {
				intro: "摸牌",
				introx: num => `摸${get.cnNumber(num)}张牌`,
				weight: 1,
				ai_effect(player, num) {
					return 3;
				},
				async content(player, num = 1) {
					await player.draw(num);
				},
			},
			recast_self: {
				intro: "重铸",
				introx: num => `重铸${get.cnNumber(num)}张牌`,
				weight: 1,
				ai_effect(player, num) {
					return 1;
				},
				async content(player, num = 1) {
					if (!player.hasCard(lib.filter.cardRecastable, "he")) {
						return;
					}
					const { bool, cards } = await player
						.chooseCard(`重铸${get.cnNumber(num)}张牌`, "he", num, lib.filter.cardRecastable, true)
						.set("ai", lib.skill.zhiheng.check)
						.forResult();
					if (bool) {
						await player.recast(cards);
					}
				},
			},
			discard_self: {
				intro: "弃牌",
				introx: num => `弃置${get.cnNumber(num)}张牌`,
				weight: "90%",
				ai_effect(player, num) {
					let cards = player.getCards("hs");
					cards.sort((a, b) => get.value(b) - get.value(a));
					cards = cards.slice(0, -Math.min(num, cards.length));
					return cards.some(card => player.hasValueTarget(card, true, true)) ? 4 : -4;
				},
				async content(player, num = 1) {
					await player.chooseToDiscard(num, "he", true, "allowChooseAll");
				},
			},
		},
		group: "dcjianzhuan_remove",
		subSkill: {
			remove: {
				audio: "dcjianzhuan",
				trigger: { player: "phaseUseEnd" },
				filter(event, player) {
					if (player.getStorage("dcjianzhuan").length >= 3) {
						return false;
					}
					return player.getStorage("dcjianzhuan_used").length >= 4 - player.getStorage("dcjianzhuan").length;
				},
				forced: true,
				async content(event, trigger, player) {
					const info = get.info("dcjianzhuan").choices;
					let map = {};
					let unfixedWeightTotal = 0,
						remainedWeight = 100;
					let entries = [];
					for (const i in info) {
						const infox = info[i];
						map[infox.intro] = i;
						if (player.getStorage("dcjianzhuan").includes(i)) {
							continue;
						}
						let weight = (infox.weight || 1).toString();
						if (weight.endsWith("%")) {
							weight = Math.min(remainedWeight, parseInt(weight.slice(0, -1)));
							entries.push([infox.intro, weight]);
							remainedWeight -= weight;
						} else {
							weight = parseInt(weight);
							unfixedWeightTotal += weight;
							entries.push([infox.intro, -weight]);
						}
					}
					entries = entries.map(entry => {
						let weight = entry[1];
						if (weight < 0) {
							weight = (-remainedWeight / unfixedWeightTotal) * weight;
						}
						return [entry[0], weight];
					});
					let rand = Math.random() * 100;
					let removeChoice = entries.find(entry => {
						rand -= entry[1];
						return rand < 0;
					})[0];
					if (get.isLuckyStar(player) && Object.keys(entries).includes("弃牌")) {
						removeChoice = "弃牌";
					}
					player.markAuto("dcjianzhuan", [map[removeChoice]]);
					player.popup(removeChoice);
					game.log(player, "移去了", "#g" + removeChoice, "项");
				},
			},
		},
		mark: true,
		intro: {
			markcount(storage) {
				return 4 - (storage || []).length;
			},
			content(storage) {
				if (!(storage || []).length) {
					return "暂未移去任何项";
				}
				const info = get.info("dcjianzhuan").choices;
				let str = "";
				for (const i of storage) {
					str += info[i].intro;
					str += "、";
				}
				str = str.slice(0, -1);
				return "已移去" + str + "项";
			},
		},
	},
	dcfanshi: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			return 4 - player.getStorage("dcjianzhuan").length < 2;
		},
		forced: true,
		juexingji: true,
		skillAnimation: true,
		animationColor: "thunder",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const info = get.info("dcjianzhuan").choices;
			let choices = [];
			for (const i in info) {
				if (!player.getStorage("dcjianzhuan").includes(i)) {
					choices.push(i);
				}
			}
			if (choices.length) {
				for (const choice of choices) {
					for (let i = 1; i <= 3; i++) {
						await info[choice].content(player, 1);
					}
				}
			}
			await player.gainMaxHp(2);
			await player.recover(2);
			await player.changeSkills(["dcfudou"], ["dcjianzhuan"]);
		},
		derivation: "dcfudou",
		ai: { combo: "dcjianzhuan" },
	},
	dcfudou: {
		audio: 2,
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			if (event.targets.length != 1 || event.target == player) {
				return false;
			}
			const color = get.color(event.card);
			if (!["black", "red"].includes(color)) {
				return false;
			}
			const damage = event.target.getAllHistory("sourceDamage", evt => evt.player == player).length;
			return Math.min(1, damage) == (color == "black");
		},
		check(event, player) {
			const color = get.color(event.card);
			if (color == "red") {
				return get.attitude(player, event.target) > 0;
			}
			if (player.getHp() + player.countCards("hs", card => player.canSaveCard(card, player)) <= 1) {
				return false;
			}
			return get.effect(player, { name: "losehp" }, player, player) >= get.effect(event.target, { name: "losehp" }, player, player);
		},
		prompt2(event, player) {
			return "与" + get.translation(event.target) + "各" + (get.color(event.card) == "black" ? "失去1点体力" : "摸一张牌");
		},
		logTarget: "target",
		async content(event, trigger, player) {
			const color = get.color(trigger.card),
				target = trigger.target;
			if (color == "red") {
				await player.draw("nodelay");
				await target.draw();
			} else {
				await player.loseHp();
				await target.loseHp();
			}
		},
	},
	//司马师
	dcsanshi: {
		audio: 2,
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		forced: true,
		filter(event, player) {
			return event.name != "phase" || game.phaseNumber == 0;
		},
		group: ["dcsanshi_gain", "dcsanshi_directHit"],
		async content(event, trigger, player) {
			const recordedNumbers = [];
			let num = get.rand(0, ui.cardPile.childNodes.length - 1);
			for (let i = 0; i < ui.cardPile.childNodes.length; i++) {
				let j = i + num;
				if (j >= ui.cardPile.childNodes.length) {
					j -= ui.cardPile.childNodes.length;
				}
				const card = ui.cardPile.childNodes[j],
					number = get.number(card, false);
				if (!recordedNumbers.includes(number)) {
					recordedNumbers.add(number);
					card.storage.dcsanshi = true;
					num = get.rand(0, ui.cardPile.childNodes.length - 1);
				}
			}
			player.addSkill("dcsanshi_mark");
		},
		subSkill: {
			gain: {
				audio: "dcsanshi",
				trigger: { global: "phaseEnd" },
				filter(event, player) {
					return game.hasGlobalHistory("cardMove", evt => {
						if (evt.name == "lose") {
							if (evt.position !== ui.discardPile) {
								return false;
							}
						} else if (evt.name !== "cardsDiscard") {
							return false;
						}
						if (lib.skill.dcsanshi_gain.notUseOrRespond(evt, player)) {
							return evt.cards.some(card => {
								return card.storage.dcsanshi && get.position(card) === "d";
							});
						}
						return false;
					});
				},
				forced: true,
				notUseOrRespond(event, player) {
					if (event.name !== "cardsDiscard") {
						return true;
					}
					const evtx = event.getParent();
					if (evtx.name !== "orderingDiscard") {
						return true;
					}
					const evt2 = evtx.relatedEvent || evtx.getParent();
					return !["useCard", "respond"].includes(evt2.name) || evt2.player !== player;
				},
				async content(event, trigger, player) {
					const cards = [];
					game.checkGlobalHistory("cardMove", evt => {
						if (evt.name == "lose") {
							if (evt.position !== ui.discardPile) {
								return false;
							}
						} else if (evt.name !== "cardsDiscard") {
							return false;
						}
						if (lib.skill.dcsanshi_gain.notUseOrRespond(evt, player)) {
							cards.addArray(
								evt.cards.filter(card => {
									return card.storage.dcsanshi && get.position(card) === "d";
								})
							);
						}
					});
					if (cards.length) {
						player.gain(cards, "gain2");
					}
				},
			},
			directHit: {
				audio: "dcsanshi",
				trigger: { player: "useCard" },
				forced: true,
				filter(event, player) {
					return (
						event.cards &&
						event.cards.some(card => {
							return card.storage.dcsanshi;
						})
					);
				},
				async content(event, trigger, player) {
					trigger.directHit.addArray(game.filterPlayer());
					game.log(trigger.card, "不可被响应");
				},
			},
			mark: {
				trigger: {
					player: "gainEnd",
					global: "loseAsyncEnd",
				},
				forced: true,
				popup: false,
				silent: true,
				lastDo: true,
				filter(event, player) {
					if (!["dcsanshi", "dcchenlve"].every(skill => player.hasSkill(skill, null, false, false))) {
						return false;
					}
					const cards = event.getg(player);
					if (!cards.length) {
						return false;
					}
					return cards.some(card => card.storage.dcsanshi);
				},
				async content(event, trigger, player) {
					var cards = trigger.getg(player);
					if (cards.length) {
						cards = cards.filter(card => card.storage.dcsanshi);
						player.addGaintag(cards, "dcsanshi_tag");
					}
				},
			},
		},
		ai: {
			threaten: 3,
		},
	},
	dczhenrao: {
		audio: 2,
		trigger: { global: "useCardToPlayered" },
		filter(event, player) {
			if (
				(() => {
					if (event.player === player) {
						if (!event.isFirstTarget) {
							return false;
						}
						return event.targets.some(target => target !== player);
					}
					return event.target === player;
				})()
			) {
				return event.targets.concat(event.player).some(target => {
					return target.countCards("h") > player.countCards("h") && !player.getStorage("dczhenrao").includes(target);
				});
			}
			return false;
		},
		direct: true,
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget(get.prompt("dczhenrao"), "对一名可选角色造成1点伤害", (card, player, target) => {
					return get.event().targets.includes(target) && !player.getStorage("dczhenrao").includes(target);
				})
				.set(
					"targets",
					trigger.targets.concat(trigger.player).filter(target => target.countCards("h") > player.countCards("h"))
				)
				.set("ai", target => {
					const player = get.player();
					return get.damageEffect(target, player, player);
				})
				.forResult();
			if (!result.bool) {
				return;
			}
			const target = result.targets[0];
			player.logSkill("dczhenrao", target);
			if (!player.storage.dczhenrao) {
				player.when({ global: "phaseAfter" }).step(async () => player.unmarkSkill("dczhenrao"));
			}
			player.markAuto("dczhenrao", target);
			await target.damage();
			await game.delayx();
		},
		intro: {
			content: "已以此法对$造成过伤害",
			onunmark: true,
		},
		ai: {
			expose: 0.2,
			threaten: 3,
		},
	},
	dcchenlve: {
		audio: 2,
		enable: "phaseUse",
		limited: true,
		skillAnimation: true,
		animationColor: "thunder",
		manualConfirm: true,
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const cards = ["cardPile", "discardPile"].map(pos => Array.from(ui[pos].childNodes)).flat();
			const sishiList = [];
			const isSishi = card => card.storage.dcsanshi;
			const lose_list = [],
				players = game.filterPlayer();
			players.forEach(current => {
				const pos = "ej" + (current !== player ? "h" : "");
				const sishis = current.getCards(pos, isSishi);
				if (sishis.length > 0) {
					current.$throw(sishis);
					lose_list.push([current, sishis]);
					sishiList.addArray(sishis);
				}
			});
			if (lose_list.length) {
				await game.loseAsync({ lose_list }).setContent("chooseToCompareLose");
				await game.delayx();
			}
			sishiList.addArray(cards.filter(isSishi));
			player.gain(sishiList, "gain2");
			player
				.when("phaseUseEnd")
				.filter(evt => evt === event.getParent("phaseUse"))
				.step(async () => {
					const lose_list = [],
						players = game.filterPlayer();
					players.forEach(current => {
						const cards = current.getCards("hej").filter(card => sishiList.includes(card));
						if (cards.length > 0) {
							current.$throw(cards, 1000);
							lose_list.push([current, cards]);
						}
					});
					if (lose_list.length) {
						await game.loseAsync({ lose_list }).setContent("chooseToCompareLose");
					}
					await game.cardsGotoSpecial(sishiList);
					game.log(sishiList, "被移出了游戏");
				});
			player
				.when("die")
				.assign({
					forceDie: true,
				})
				.step(async () => {
					await game.cardsDiscard(sishiList);
					game.log(sishiList, "被置入了弃牌堆");
				});
		},
		ai: {
			order: 0.5,
			result: {
				player(player) {
					if (player.getHp(true) > 1 && player.countCards("he") > 1) {
						return 0;
					}
					if (!player.isDamaged() && (player.countCards("h") > 1 || player.countCards("e") > 0)) {
						return 0;
					}
					return 13;
				},
			},
			combo: "dcsanshi",
		},
	},
	//王凌
	dcjichou: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			const evts = player.getHistory("useCard");
			const names = evts.map(evt => evt.card.name).unique();
			return evts.length > 0 && evts.length === names.length && evts.some(evt => evt.cards.some(card => get.position(card) === "d"));
		},
		async content(event, trigger, player) {
			const cards = [];
			player.checkHistory("useCard", evt => {
				cards.addArray(evt.cards.filterInD("d"));
			});
			const num = Math.min(cards.length, game.countPlayer());
			if (_status.connectMode) {
				game.broadcastAll(() => {
					_status.noclearcountdown = true;
				});
			}
			const { bool, links } = await player
				.chooseButton([`集筹：将${num < cards.length ? "至多" + get.cnNumber(num) + "张牌" : "任意张牌"}交给等量角色`, cards], "allowChooseAll")
				.set("selectButton", [1, num])
				.set("population", [game.countPlayer(current => get.attitude(player, current) > 0), game.countPlayer(current => get.attitude(player, current) < 0)])
				.set("ai", button => {
					const card = button.link,
						population = get.event().population;
					if (ui.selected.buttons.length > population[0] + population[1]) {
						return 0;
					}
					if (ui.selected.buttons.length > get.event().population[0]) {
						return 2 - get.value(card);
					}
					return 2 + get.value(card);
				})
				.forResult();
			if (bool) {
				const { bool, targets } = await player
					.chooseTarget(`集筹：请选择${get.cnNumber(links.length)}名角色`, `操作提示：请按照顺序选择要交给牌的目标，令这些角色按顺序获得这些牌：${get.translation(links)}`, true, links.length)
					.set(
						"values",
						links.map(i => get.value(i))
					)
					.set("ai", target => {
						const att = get.attitude(get.player(), target);
						const chosenNum = ui.selected.targets.length,
							values = get.event().values;
						if (values[chosenNum] > 0) {
							return att;
						}
						return 0.01 - att;
					})
					.forResult();
				if (_status.connectMode) {
					game.broadcastAll(() => {
						delete _status.noclearcountdown;
						game.stopCountChoose();
					});
				}
				if (bool) {
					const gain_list = [],
						givenCards = [];
					targets.forEach((target, i) => {
						player.line(target, "green");
						gain_list.push([target, links[i]]);
						givenCards.push(links[i]);
						game.log(player, "将", links[i], "交给了", target);
					});
					event.getParent().set("givenCards", givenCards);

					await game
						.loseAsync({
							gain_list,
							player: player,
							cards: givenCards,
							giver: player,
							animate: "gain2",
						})
						.setContent("gaincardMultiple");
					const names = givenCards.map(card => card.name).toUniqued();
					await game.delayx();
					const newNames = names.filter(name => !player.getStorage(event.name).includes(name));
					if (newNames.length) {
						player.markAuto(event.name, newNames);
						await player.draw(newNames.length);
					}
				}
			}
			if (_status.connectMode) {
				game.broadcastAll(() => {
					delete _status.noclearcountdown;
					game.stopCountChoose();
				});
			}
		},
		onremove: true,
		intro: { content: "已交出牌名：$" },
	},
	dcmouli: {
		audio: 2,
		trigger: { player: "phaseEnd" },
		filter(event, player) {
			const names = [];
			player.checkAllHistory("useSkill", evt => {
				if (evt.skill !== "dcjichou") {
					return;
				}
				const evtx = evt.event;
				if (evtx.givenCards) {
					names.addArray(evtx.givenCards.map(card => get.name(card, false)));
				}
			});
			return names.length > 5;
		},
		forced: true,
		juexingji: true,
		skillAnimation: true,
		animationColor: "water",
		derivation: ["dczifu"],
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.gainMaxHp();
			await player.recover();
			await player.addSkills("dczifu");
		},
		ai: {
			combo: "dcjichou",
		},
	},
	dczifu: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		forced: true,
		async content(event, trigger, player) {
			const maxLimit = Math.min(5, player.maxHp);
			let count = player.countCards("h");
			if (count < maxLimit) {
				await player.draw(maxLimit - count);
			}
			if (!player.hasHistory("gain", evt => evt.getParent(2) === event)) {
				return;
			}
			count = player.countCards("h");
			const toKeepCount = player
				.getCards("h")
				.map(card => get.name(card))
				.unique().length;
			if (count > toKeepCount) {
				const { bool, cards } = await player
					.chooseCard("自缚：选择要保留的手牌", "选择不同牌名的手牌各一张，然后弃置其余手牌", toKeepCount)
					.set("filterCard", card => {
						if (!ui.selected.cards.length) {
							return true;
						}
						const name = get.name(card, player);
						if (ui.selected.cards.some(card => get.name(card, player) === name)) {
							return false;
						}
						return true;
					})
					.set("complexCard", true)
					.set("ai", get.value)
					.forResult();
				if (!bool) {
					return;
				}
				const toDiscard = player.getCards("h").removeArray(cards);
				if (toDiscard.length) {
					player.discard(toDiscard);
				}
			}
		},
		ai: {
			halfneg: true,
		},
	},
	//蒋济
	dcshiju: {
		audio: 2,
		global: "dcshiju_global",
		subSkill: {
			global: {
				audio: "dcshiju",
				forceaudio: true,
				enable: "phaseUse",
				filter(event, player) {
					if (!player.countCards("he")) {
						return false;
					}
					return game.hasPlayer(current => current.hasSkill("dcshiju") && !current.hasSkill("dcshiju_targeted"));
				},
				filterTarget(card, player, target) {
					return target.hasSkill("dcshiju") && !target.hasSkill("dcshiju_targeted");
				},
				selectTarget() {
					const num = game.countPlayer(current => current.hasSkill("dcshiju") && !current.hasSkill("dcshiju_targeted"));
					return num > 1 ? 1 : -1;
				},
				filterCard: true,
				position: "he",
				check(card) {
					const player = get.player();
					if (get.type(card) === "equip") {
						const subtype = get.subtype(card);
						let valueFix = 0;
						if (
							game.hasPlayer(current => {
								if (!current.hasSkill("dcshiju") || current.hasSkill("dcshiju_targeted")) {
									return false;
								}
								if (current.hasUseTarget(card) && !player.countEmptySlot(subtype)) {
									return true;
								}
							})
						) {
							valueFix += 5;
						}
						return valueFix + 6 - get.value(card);
					}
					if (get.is.damageCard(card)) {
						return 10 - get.value(card);
					}
					return 6 - get.value(card);
				},
				prompt() {
					const list = game.filterPlayer(current => {
						return current.hasSkill("dcshiju") && !current.hasSkill("dcshiju_targeted");
					});
					return `将一张牌交给${get.translation(list)}${list.length > 1 ? "中的一人" : ""}，其可以使用此牌，且你本回合的攻击范围+X（X为其装备区的牌数）。若此牌为装备牌或此牌造成了伤害，你与其各摸两张牌。`;
				},
				discard: false,
				lose: false,
				log: false,
				prepare(cards, player, targets) {
					targets[0].logSkill("dcshiju");
				},
				async content(event, trigger, player) {
					const card = event.cards[0],
						target = event.target;
					target.addTempSkill("dcshiju_targeted", "phaseUseAfter");
					if (target != player) {
						await player.give(card, target);
					} else if (get.type(card) == "equip" && get.position(card) == "e") {
						await player.give(card, target);
					}
					if (!target.getCards("h").includes(card)) {
						return;
					}
					const next = target.chooseUseTarget(card);
					const result = await next.forResult();
					if (!result?.bool) {
						return;
					}
					const count = target.countCards("e");
					if (count > 0) {
						player.addTempSkill("dcshiju_range");
						player.addMark("dcshiju_range", count, false);
					}
					if (get.type(card) == "equip" || target.hasHistory("sourceDamage", evt => evt.getParent(3) === next)) {
						await game.asyncDraw([player, target], 2);
					}
				},
				ai: {
					order: 8,
					result: {
						target(player, target) {
							const card = ui.selected.cards[0];
							if (!card) {
								return;
							}
							if (target.hasSkillTag("nogain")) {
								return 0;
							}
							if (card.name == "du" && target.hasSkillTag("nodu")) {
								return 0;
							}
							if (get.value(card) < 0) {
								return -5;
							}
							const nh = target.countCards("h");
							return Math.max(1, 5 - nh);
						},
					},
				},
			},
			range: {
				charlotte: true,
				onremove: true,
				mod: {
					attackRange(player, num) {
						return num + player.countMark("dcshiju_range");
					},
				},
				intro: { content: "本回合攻击范围+#" },
			},
			targeted: { charlotte: true },
		},
	},
	dcyingshi: {
		audio: 2,
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			if (!event.isFirstTarget) {
				return false;
			}
			if (event.card.storage?.dcyingshi) {
				return false;
			}
			return get.type(event.card) === "trick";
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget()
				.set("prompt", get.prompt2(event.skill))
				.set("filterTarget", (card, player, target) => {
					return get.event().getTrigger().targets.includes(target);
				})
				.set("ai", target => {
					const player = get.player(),
						trigger = get.event().getTrigger();
					const num = player.countCards("e");
					const effect = get.effect(target, trigger.card, player, player);
					if (!num) {
						if (effect > 0 && get.attitude(player, target) < 0) {
							return 0;
						}
						return effect;
					}
					return Math.max(effect, get.effect(target, { name: "guohe_copy2" }, target, player) * num);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0],
				count = player.countCards("e") + 1;
			let result;
			const prompt = `###${get.translation(player)}对你发动了【应时】###弃置${get.cnNumber(count)}张牌，令其本回合不能再发动〖应时〗，或令其于此牌结算后视为对你使用一张同名牌"`;
			result = await target
				.chooseToDiscard(prompt, count, "he")
				.set("ai", card => {
					if (get.event().goon) {
						return 15 - get.value(card);
					}
					return 0;
				})
				.set("goon", !get.tag(trigger.card, "norepeat") && get.effect(target, trigger.card, trigger.player, target) < 0)
				.forResult();
			if (result?.bool) {
				player.tempBanSkill("dcyingshi");
			} else {
				const cardx = {
					name: trigger.card.name,
					nature: trigger.card.nature,
					isCard: true,
					storage: { dcyingshi: true },
				};
				player
					.when({ global: "useCardAfter" })
					.filter(evt => evt === trigger.getParent())
					.step(async (event, trigger, player) => {
						const next = player.useCard(get.copy(cardx), target, false);
						if (trigger.addedTarget) {
							next.addedTarget = trigger.addedTarget;
						}
						if (trigger.addedTargets && trigger.addedTargets.length) {
							next.addedTargets = trigger.addedTargets.slice(0);
						}
					});
			}
		},
	},
};

export const translate = {
	dcshiju: "势举",
	dcshiju_info: "一名角色的出牌阶段限一次。其可以交给你一张牌（若其为你则改为选择一张自己装备区的牌获得之或选择一张手牌），你可以使用此牌，然后其本回合攻击范围+X（X为你装备区里的牌数）。若此牌为装备牌或此牌造成了伤害，你与其各摸两张牌。",
	dcyingshi: "应时",
	dcyingshi_info: "当你不因此技能使用普通锦囊牌指定目标后，你可令其中一个目标选择一项：⒈令你于此牌结算结束后视为对其使用一张与此牌牌名相同的牌；⒉弃置X张牌，你本回合不能再发动此技能（X为你装备区里的牌数+1）。",
	dcjichou: "集筹",
	dcjichou_info: "结束阶段结束时，若你本回合使用过牌且这些牌的牌名均不同，你可以观看位于弃牌堆中的这些牌，选择任意张牌并选择等量角色，将这些牌交给这些角色各一张，然后你摸X张牌（X为其中此前未因此给出过的牌名数）。",
	dcmouli: "谋立",
	dcmouli_info: `觉醒技，回合结束时，若你因${get.poptip("dcjichou")}给出的牌的牌名总数大于5，你加1点体力上限并回复1点体力，然后获得${get.poptip("dczifu")}。`,
	dczifu: "自缚",
	dczifu_info: "锁定技，出牌阶段开始时，你将手牌摸至体力上限（至多摸至五张）。若你以此法得到牌，你须选择手牌中不同牌名的牌各一张，然后弃置其余的手牌。",
	dcsanshi: "散士",
	dcsanshi_tag: "死士",
	dcsanshi_info: "锁定技。①游戏开始时，你令系统将牌堆中每个点数的随机一张牌永久标记为“死士”（“死士”对你可见）。②一名角色的回合结束时，若本回合有“死士”不因你使用或打出而进入弃牌堆，你于弃牌堆中获得这些牌。③你使用“死士”不能被响应。",
	dczhenrao: "震扰",
	dczhenrao_info: "每回合每名角色限一次。当你使用牌指定第一个目标后，若目标角色包含其他角色，或当其他角色使用牌指定你为目标后，你可以选择手牌数大于你的其中一个目标或此牌的使用者，然后对其造成1点伤害。",
	dcchenlve: "沉略",
	dcchenlve_info: "限定技，出牌阶段，你可以将牌堆、弃牌堆、场上及其他角色的手牌区里的所有“死士”置入处理区，然后你获得这些牌。若如此做，你获得如下效果：1.此阶段结束时，你将这些牌移出游戏；2.当你死亡时，你将所有以此法移出游戏的“死士”置入弃牌堆。",
	dcjianzhuan: "渐专",
	dcjianzhuan_info: "锁定技。①当你于出牌阶段使用牌时，你选择此阶段未执行过的一项执行：⒈令一名其他角色弃置X张牌；⒉摸X张牌；⒊重铸X张牌；⒋弃置X张牌（X为此技能于本阶段的发动次数）。②出牌阶段结束时，若你本阶段执行过〖渐专①〗的所有选项且〖渐专①〗剩余选项数大于1，则你随机移除〖渐专①〗的一项。",
	dcjianzhuan_faq: "渐专概率",
	dcjianzhuan_faq_info: "<br>当系统随机选择要删除的选项时，“弃置X张牌”的选项概率固定为90%；剩余选项平分剩余的10%概率。<br>如第一次删除时，删除弃牌选项概率为90%，其余三个选项被删除的概率均为3.33%，若删除了非弃牌选项，第二次删除时，删除弃牌选项的概率依旧是90%，其余两个选项被删除的概率均为5%。",
	dcfanshi: "返势",
	dcfanshi_info: `觉醒技，结束阶段，若〖渐专①〗剩余选项数小于2，则你执行三次X视为1的剩余选项，然后增加2点体力上限并回复2点体力，失去${get.poptip("dcjianzhuan")}并获得${get.poptip("dcfudou")}。`,
	dcfudou: "覆斗",
	dcfudou_info: "当你使用黑色牌/红色牌指定唯一目标后，若该角色不为你，且其于本局游戏对你/未对你造成过伤害，则你可以与其各失去1点体力/各摸一张牌。",
	wupu: "吴普",
	dcduanti: "锻体",
	dcduanti_info: "锁定技，当你使用或打出牌结算结束后，若此牌是你本局游戏使用或打出过的牌中的第5X张牌（X∈N⁺），你回复1点体力，然后若你以此法增加的上限小于5，你加1点体力上限。",
	dcshicao: "识草",
	dcshicao_info: "出牌阶段，你可以声明一种类型，然后选择从牌堆顶或牌堆底摸一张牌。若此牌类型与你声明的类型不同，你观看牌堆另一端的两张牌，此技能本回合失效。",
	"#dcduanti1": "流水不腐，户枢不蠹。",
	"#dcduanti2": "五禽锻体，百病不侵。",
	"#dcshicao1": "掌中非药，乃活人之根本。",
	"#dcshicao2": "药长于草木，然草木非皆可入药。",
	"#wupu:die": "医者，不可使人长生……",
	"#dcjianzhuan1": "今作擎天之柱，何怜八方风雨？",
	"#dcjianzhuan2": "吾寄百里之命，当居万丈危楼。",
	"#dcfanshi1": "垒巨木为寨，发屯兵自守。",
	"#dcfanshi2": "吾居伊周之位，怎可以罪见黜？",
	"#dcsanshi1": "春雨润物，未觉其暖，已见其青。",
	"#dcsanshi2": "养士效孟尝，用时可得千臂之助力。",
	"#dczhenrao1": "此病需静养，怎堪兵戈铁马之扰。",
	"#dczhenrao2": "孤值有疾，竟为文家小儿所扰。",
	"#dcchenlve1": "怀泰山之重，必立以千仞。",
	"#dcchenlve2": "万世之勋待取，此乃亮剑之时。",
	"#dcjichou1": "备武整戈，待天下风起之时。",
	"#dcjichou2": "定淮联兖，邀群士共襄大义。",
	"#dcmouli1": "君上暗弱，以致受制于强臣。",
	"#dcmouli2": "吾闻楚王彪有智勇，可迎之于许都。",
	"#dczifu1": "今势穷，吾自缚于斯，请太傅发落。",
	"#dczifu2": "凌有罪，公劳师而来，唯系首待斩。",
	"#dcshiju1": "借力为己用，可攀青云直上。",
	"#dcshiju2": "应势而动，事半而功倍。",
	"#dcyingshi1": "今君失道寡助，何不审时以降？",
	"#dcyingshi2": "君既掷刀于地，可保富贵无虞。",
	"#dcfudou1": "既作困禽，何妨铤险以覆车？",
	"#dcfudou2": "据将覆之巢，必作犹斗之困兽。",
};

export const dynamicTranslate = {
	dcjianzhuan(player) {
		let str = "锁定技。①当你于出牌阶段使用牌时，你选择此阶段未执行过的一项执行：";
		const list = ["⒈令一名其他角色弃置X张牌", "；", "⒉摸X张牌", "；", "⒊重铸X张牌", "；", "⒋弃置X张牌"],
			info = get.info("dcjianzhuan").choices,
			storage = player.getStorage("dcjianzhuan");
		let choices = [];
		for (const k in info) {
			choices.push(k);
		}
		for (let i = 0; i < list.length; i++) {
			const j = i / 2,
				goon = Array.from({ length: list.length })
					.map((_, i) => i)
					.includes(j);
			if (goon && storage.includes(choices[j])) {
				str += '<span style="text-decoration: line-through;">';
			}
			str += list[i];
			if (goon && storage.includes(choices[j])) {
				str += "</span>";
			}
		}
		return str + "（X为此技能于本阶段的发动次数）。②出牌阶段结束时，若你本阶段执行过〖渐专①〗的所有选项且〖渐专①〗剩余选项数大于1，则你随机移除〖渐专①〗的一项。";
	},
};

export const characterTitle = {
	wupu: "健体养魄",
};

export const characterIntro = {
	wupu: "吴普，三国时期医药学家。名医华佗弟子。广陵(今扬州)人。约三世纪中叶在世。他以华佗所创五禽戏进行养生锻炼，因获长寿，“年九十余，耳目聪明，齿牙完坚”，但主要是在本草学上有一定成就。所撰《吴普本草》六卷，又名《吴氏本草》，为《神农本草经》古辑注本之一。流行于世达数百年，后代有不少子书引述其内容，如南北朝贾思勰《齐民要术》、唐代官修《艺文类聚》，《唐书·艺文志》还载有该书六卷书目。宋初所修《太平御览》，仍收载其较多条文。自此该书即散佚不存，清焦循有辑本。据辑佚可知，此书对本草药性的叙述较为详明，书中对某一类药常列述前代诸家关于药性的不同叙述，总汇魏晋以前药性研究之成果，又详载药物产地及其生态环境，略述药物形态及采造时月、加工方法等。但南朝齐、梁时陶弘景《本草经集注》对其“草石不分，虫兽无辨”有所批评。",
};

export const rank = "a";

export const rarity = "epic";
