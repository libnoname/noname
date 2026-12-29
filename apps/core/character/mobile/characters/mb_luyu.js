import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mb_luyu: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["mbbingfa", "mbshuxing"],
	},
};

export const skill = {
	//君子六艺
	//礼·卢毓
	mbbingfa: {
		audio: 4,
		logAudio(event) {
			if (typeof event == "number") {
				return `mbbingfa${event}.mp3`;
			}
			return 2;
		},
		trigger: {
			global: "roundStart",
		},
		filter(event, player) {
			return game.hasPlayer(current => !current.isTurnedOver());
		},
		async cost(event, trigger, player) {
			const falvs = lib.poptip.getInfo("bingfa_lvfa").slice(4).split("<br><li>");
			const result = await player
				.chooseButton([`###${get.prompt(event.skill)}###选择两条律法发布`, [falvs.map((value, index) => [index, value]), "textbutton"]], 2)
				.set("ai", button => {
					return Math.random();
				})
				.forResult();
			if (result?.bool && result.links?.length) {
				event.result = {
					bool: true,
					cost_data: result.links.map(index => [index, falvs[index]]),
				};
			}
		},
		async content(event, trigger, player) {
			const { name, cost_data: lvfas } = event,
				targets = game.filterPlayer(current => !current.isTurnedOver()).sortBySeat();
			const map = await game.chooseAnyOL(targets, get.info(name).chooseLvfa, [targets, player, lvfas]).forResult();
			const tickets = [0, 0, 0, 0];
			for (const target of targets) {
				if (target != player && target.hasSkill("mbbingfa_control")) {
					target.removeSkill("mbbingfa_control");
				}
				const result = map.get(target);
				if (result?.bool && result.links?.length) {
					lvfas.forEach(lvfa => {
						const count = result.links.filter(count => count === lvfa[0]).length;
						if (count > 0) {
							game.log(target, "为", `#r${lvfa[1]}`, "投出了", `#y${count}`, "票");
							tickets[lvfa[0]] += count;
						}
					});
				}
			}
			const maxTicket = tickets.maxBy();
			const enact = async lvfa => {
				const [index, prompt] = lvfa;
				if (tickets[index] !== maxTicket) {
					return;
				}
				game.log(`#r${prompt}`, "得票最多");
				player.addTip(`${name}_${index}`, `秉法 ${prompt.slice(0, 4)}`);
				player
					.when({
						global: "roundEnd",
					})
					.step(get.info(name).effect[index]);
			};
			await game.doAsyncInOrder(lvfas, enact, () => 1);
		},
		effect: [
			async (event, trigger, player) => {
				player.removeTip("mbbingfa_0");
				const players = game.filterPlayer(() => true);
				let max = 0,
					targets = [];
				for (const target of players) {
					const num = target
						.getRoundHistory("sourceDamage", evt => evt.num)
						.reduce((sum, evt) => {
							return sum + evt.num;
						}, 0);
					if (num > max) {
						targets = [target];
						max = num;
					}
					if (num === max) {
						targets.add(target);
					}
				}
				const func = async target => {
					await target.damage(2, "nosource");
				};
				if (targets.length) {
					player.logSkill("mbbingfa", targets, null, null, [get.rand(3, 4)]);
					await game.doAsyncInOrder(targets, func);
				}
			},
			async (event, trigger, player) => {
				player.removeTip("mbbingfa_1");
				const players = game.filterPlayer(() => true);
				let max = 0,
					targets = [];
				for (const target of players) {
					const num = target
						.getRoundHistory("gain", evt => evt.cards?.length)
						.reduce((sum, evt) => {
							return sum + evt.cards?.length;
						}, 0);
					if (num > max) {
						targets = [target];
						max = num;
					}
					if (num === max) {
						targets.add(target);
					}
				}
				const func = async target => {
					target.addSkill("mbbingfa_limit");
					target.addMark("mbbingfa_limit", 2, false);
				};
				if (targets.length) {
					player.logSkill("mbbingfa", targets, null, null, [get.rand(3, 4)]);
					await game.doAsyncInOrder(targets, func);
				}
			},
			async (event, trigger, player) => {
				player.removeTip("mbbingfa_2");
				const players = game.filterPlayer(() => true);
				let max = 0,
					targets = [];
				for (const target of players) {
					const num = game.getRoundHistory("changeHp", evt => evt.player == target && evt.num !== 0).length;
					if (num > max) {
						targets = [target];
						max = num;
					}
					if (num === max) {
						targets.add(target);
					}
				}
				const func = async target => {
					await target.loseMaxHp();
				};
				if (targets.length) {
					player.logSkill("mbbingfa", targets, null, null, [get.rand(3, 4)]);
					await game.doAsyncInOrder(targets, func);
				}
			},
			async (event, trigger, player) => {
				player.removeTip("mbbingfa_3");
				const players = game.filterPlayer(() => true);
				let max = 0,
					targets = [];
				for (const target of players) {
					const num = target.countCards("hej");
					if (num > max) {
						targets = [target];
						max = num;
					}
					if (num === max) {
						targets.add(target);
					}
				}
				const func = async target => {
					const targetx = game.filterPlayer(current => current != target);
					if (targetx?.length) {
						const func2 = async current => {
							if (target.countGainableCards(current, "he")) {
								await target.chooseToGive(current, "he", true);
							}
						};
						await game.doAsyncInOrder(targetx, func2);
					}
				};
				if (targets.length) {
					player.logSkill("mbbingfa", targets, null, null, [get.rand(3, 4)]);
					await game.doAsyncInOrder(targets, func);
				}
			},
		],
		chooseLvfa(player, targets, source, lvfas, eventId) {
			const num = game.countPlayer(current => {
				if (!targets.includes(current)) {
					return false;
				}
				if (current == player) {
					if (current.getStorage("mbbingfa_control").length) {
						return false;
					}
					return true;
				}
				return current.getStorage("mbbingfa_control").includes(player);
			});
			if (num > 1) {
				const event = get.event();
				const controls = [
					link => {
						const evt = get.event();
						if (evt.dialog && evt.dialog.buttons) {
							for (let i = 0; i < evt.dialog.buttons.length; i++) {
								const button = evt.dialog.buttons[i];
								button.classList.remove("selectable");
								button.classList.remove("selected");
								const counterNode = button.querySelector(".caption");
								if (counterNode) {
									counterNode.childNodes[0].innerHTML = ``;
								}
							}
							ui.selected.buttons.length = 0;
							game.check();
						}
						return;
					},
				];
				event.controls = [ui.create.control(controls.concat(["清除选择", "stayleft"]))];
			}
			const prompt = num > 0 ? `秉法：为本轮要执行的律法投票（你持有票数：${num}）` : "秉法：你没有投票权";
			const next = player
				.chooseButton([prompt, [lvfas, "textbutton"]])
				.set("ai", button => {
					return Math.random();
				})
				.set("maxNum", num)
				.set("filterButton", button => {
					const { maxNum } = get.event();
					const selected = ui.selected.buttons.slice();
					if (selected.length >= maxNum) {
						return false;
					}
					return true;
				})
				.set("custom", {
					add: {
						confirm(bool) {
							if (bool != true) {
								return;
							}
							const event = get.event().parent;
							if (event.controls) {
								event.controls.forEach(i => i.close());
							}
							if (ui.confirm) {
								ui.confirm.close();
							}
							game.uncheck();
						},
						button() {
							if (ui.selected.buttons.length) {
								return;
							}
							const event = get.event();
							if (event.dialog && event.dialog.buttons) {
								for (let i = 0; i < event.dialog.buttons.length; i++) {
									const button = event.dialog.buttons[i];
									const counterNode = button.querySelector(".caption");
									if (counterNode) {
										counterNode.childNodes[0].innerHTML = ``;
									}
								}
							}
							if (!ui.selected.buttons.length) {
								const evt = event.parent;
								if (evt.controls) {
									evt.controls[0].classList.add("disabled");
								}
							}
						},
					},
					replace: {
						button(button) {
							const event = get.event();
							if (!event.isMine() || !event.filterButton(button)) {
								return;
							}
							if (button.classList.contains("selectable") == false) {
								return;
							}
							button.classList.add("selected");
							ui.selected.buttons.push(button);
							let counterNode = button.querySelector(".caption");
							const count = ui.selected.buttons.filter(i => i == button).length;
							if (counterNode) {
								counterNode = counterNode.childNodes[0];
								counterNode.innerHTML = `×${count}`;
							} else {
								counterNode = ui.create.caption(`<span style="font-family:xinwei; text-shadow:#FFF 0 0 4px, #FFF 0 0 4px, rgba(74,29,1,1) 0 0 3px;">×${count}</span>`, button);
							}
							const evt = event.parent;
							if (evt.controls) {
								evt.controls[0].classList.remove("disabled");
							}
							game.check();
						},
					},
				})
				.set("id", eventId)
				.set("_global_waiting", true);
			if (num > 0) {
				next.set("selectButton", [1, num]);
			}
			return next;
		},
		subSkill: {
			limit: {
				markimage: "image/card/handcard.png",
				intro: {
					markcount(storage) {
						if (typeof storage !== "number" || storage == 0) {
							return null;
						}
						return `-${storage}`;
					},
					content: "手牌上限-#",
				},
				onremove: true,
				charlotte: true,
				mod: {
					maxHandcard(player, num) {
						return num - player.countMark("mbbingfa_limit");
					},
				},
			},
			control: {
				charlotte: true,
				onremove: true,
				mark: true,
				intro: {
					content: "你的投票权已被交给$",
				},
			},
		},
	},
	mbshuxing: {
		audio: 2,
		trigger: {
			global: "useCardToTarget",
		},
		filter(event, player) {
			if (player != _status.currentPhase) {
				return false;
			}
			if (event.target == player || event.card.name != "sha") {
				return false;
			}
			return !player.getStorage("mbshuxing_used").includes(event.target);
		},
		logTarget: "target",
		check(event, player) {
			const bool = get.effect(event.target, event.card, event.player, player) > 0,
				hasShan = target => {
					if (
						event.player.hasSkillTag("directHit_ai", true, {
							target: target,
							card: event.card,
						})
					) {
						return false;
					}
					if (target.hasKnownCards(player, card => get.name(card) == "shan")) {
						return true;
					}
					return target.countCards("h") >= Math.random() * 7;
				};
			if (!bool) {
				return true;
			}
			return hasShan(event.target);
		},
		async content(event, trigger, player) {
			player.addTempSkill("mbshuxing_used");
			const evt = trigger.getParent(),
				target = trigger.target;
			player.markAuto("mbshuxing_used", target);
			if (evt) {
				evt.excluded.add(target);
			}
			if (!target.countCards("h")) {
				return;
			}
			const { cards } = await target.showHandcards(`${get.translation(player)}发动了【束刑】`).forResult();
			if (cards.every(card => get.name(card) !== "shan")) {
				return;
			}
			const result = await target
				.chooseButton(
					[
						"束刑：选择一项",
						[
							[
								["losehp", "失去1点体力"],
								["give", `交给${get.translation(player)}你手牌中的【闪】和你下次【秉法】的投票权`],
							],
							"textbutton",
						],
					],
					true
				)
				.set("canGive", !target.hasSkill("mbbingfa_control"))
				.set("source", player)
				.set("filterButton", button => {
					const { player, canGive, source } = get.event();
					if (button.link == "losehp") {
						return true;
					}
					return canGive && player != source;
				})
				.set("ai", button => {
					return button.link == "give" ? 2 : 1;
				})
				.forResult();
			if (result?.bool && result.links?.length) {
				if (result.links.includes("losehp")) {
					await target.loseHp();
				}
				if (result.links.includes("give")) {
					const cards = target.getGainableCards(player, "he", card => get.name(card) == "shan");
					if (cards?.length) {
						await target.give(cards, player);
					}
					if (!target.hasSkill("mbbingfa_control")) {
						target.addSkill("mbbingfa_control");
						target.markAuto("mbbingfa_control", player);
					}
				}
			}
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
			},
		},
	},
};

export const translate = {
	mb_luyu: "礼卢毓",
	mb_luyu_prefix: "礼",
	mbbingfa: "秉法",
	mbbingfa_info: `每轮开始时，你可选择两条${get.poptip({
		id: "bingfa_lvfa",
		name: "律法",
		type: "character",
		info: `<li>本轮造成伤害最多者受到2点无来源伤害<br><li>本轮获得牌数最多者手牌上限-2<br><li>本轮体力变化次数最多者减少1点体力上限<br><li>区域内牌数最多者交给每名其他角色各一张牌`,
	})}并令所有未翻面的角色投票，得票最多的${get.poptip("bingfa_lvfa")}于本轮结束时执行。`,
	mbshuxing: "束刑",
	mbshuxing_info: `你的回合内每名角色限一次，一名其他角色成为【杀】的目标时，你可令此【杀】对其无效并展示其手牌，若其中有【闪】，你令其选择一项：1.失去1点体力；2.交给你其手牌中【闪】和其下次${get.poptip("mbbingfa")}的投票权。`,
	"#mbbingfa1": "法者，天下之程式，万世之仪表。",
	"#mbbingfa2": "明主之国，无书简之文，以法为教。",
	"#mbbingfa3": "成有功则疏贱必赏，成有过则近爱必诛。",
	"#mbbingfa4": "赏偷，则功臣惰其业；赦罚，则奸臣易其非。",
	"#mbshuxing1": "事无目见耳闻，岂可臆断论罪？",
	"#mbshuxing2": "夫女子之情，以接见而恩生，成妇而义重。",
	"#mb_luyu:die": "臣闻君明则臣直，此所以有敢过谏也……",
};

export const characterTitle = {
	mb_luyu: "守礼贞固",
};

export const rank = "am";

export const rarity = "epic";
