import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ym_guanyinping: {
		sex: "female",
		group: "shu",
		hp: 4,
		skills: ["ymsaxue", "ymxianfeng"],
	},
};

export const skill = {
	//关银屏
	ymsaxue: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return game.countPlayer(current => !current.isLinked()) > 1;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt(event.skill),
					prompt2: "横置两名角色",
					filterTarget(card, player, target) {
						return !target.isLinked();
					},
					selectTarget: 2,
					ai(target) {
						const player = get.player();
						if (target === player) {
							return 1;
						}
						return -get.attitude(player, target);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const targets = event.targets.sortBySeat();
			await game.doAsyncInOrder(targets, async target => {
				await target.link(true);
			});
			let result;
			if (game.hasPlayer(current => current !== player)) {
				result = await player
					.chooseTarget({
						prompt: "洒血：选择一名其他角色对你和其造成共计2点火焰伤害",
						filterTarget: lib.filter.notMe,
						forced: true,
						ai(target) {
							return -get.attitude(get.player(), target) * (target.isLinked() ? 2 : 0);
						},
					})
					.forResult();
				if (result?.bool && result.targets?.length) {
					const target = result.targets[0];
					player.line(target);
					const func = () => {
						const event = get.event();
						const controls = [
							link => {
								const targets = game.filterPlayer();
								if (targets.length) {
									for (const target of targets) {
										target.classList.remove("selectable");
										target.classList.remove("selected");
										const counterNode = target.querySelector(".caption");
										if (counterNode) {
											counterNode.childNodes[0].innerHTML = ``;
										}
									}
									ui.selected.targets.length = 0;
									game.check();
								}
								return;
							},
						];
						event.controls = [ui.create.control(controls.concat(["清除选择", "stayleft"]))];
					};
					if (event.isMine()) {
						func();
					} else if (event.isOnline()) {
						event.player.send(func);
					}
					const num = 2;
					result = await target
						.chooseTarget({
							prompt: `${get.translation(player)}对你发动了洒血：请分配2点火焰伤害`,
							filterTarget(card, player, target) {
								return target === player || target === get.event().targetx;
							},
							selectTarget: 2,
							ai(target) {
								const player = get.player();
								return get.damageEffect(target, player, player, "fire");
							},
							forced: true,
							custom: {
								add: {
									confirm(bool) {
										if (bool !== true) {
											return;
										}
										const event = get.event().parent;
										if (event.controls) {
											event.controls.forEach(i => {
												if (i.innerText === "清除选择") {
													i.custom();
												}
												i.close();
											});
										}
										if (ui.confirm) {
											ui.confirm.close();
										}
										game.uncheck();
									},
									target() {
										if (ui.selected.targets.length) {
											return;
										}
										const targets = game.filterPlayer();
										if (targets.length) {
											for (const target of targets) {
												const counterNode = target.querySelector(".caption");
												if (counterNode) {
													counterNode.childNodes[0].innerHTML = ``;
												}
											}
										}
										if (!ui.selected.targets.length) {
											const evt = event.parent;
											if (evt.controls) {
												evt.controls[0].classList.add("disabled");
											}
										}
									},
								},
								replace: {
									target(target) {
										const event = get.event();
										const sum = get.event().sum;
										if (!event.isMine()) {
											return;
										}
										if (target.classList.contains("selectable") === false) {
											return;
										}
										if (ui.selected.targets.length >= sum) {
											return false;
										}
										target.classList.add("selected");
										ui.selected.targets.push(target);
										let counterNode = target.querySelector(".caption");
										const count = ui.selected.targets.filter(i => i === target).length;
										if (counterNode) {
											counterNode = counterNode.childNodes[0];
											counterNode.innerHTML = `×${count}`;
										} else {
											counterNode = ui.create.caption(`<span style="font-size:24px; font-family:xinwei; text-shadow:#FFF 0 0 4px, #FFF 0 0 4px, rgba(74,29,1,1) 0 0 3px;">×${count}</span>`, target);
											counterNode.style.right = "30px";
											counterNode.style.bottom = "15px";
										}
										const evt = event.parent;
										if (evt.controls) {
											evt.controls[0].classList.remove("disabled");
										}
										game.check();
									},
								},
							},
						})
						.set("targetx", player)
						.set("sum", num)
						.forResult();
					if (result?.bool && result.targets?.length) {
						if (!event.isMine()) {
							await game.delay();
						}
						const targets = result.targets.sortBySeat();
						for (const i of [player, target]) {
							if (targets.includes(i)) {
								i.classList.remove("selectable");
								i.classList.remove("selected");
								const counterNode = i.querySelector(".caption");
								if (counterNode) {
									counterNode.childNodes[0].innerHTML = ``;
								}
								await i.damage({ source: target, nature: "fire", num: targets.filter(y => y === i).length });
							}
						}
					}
				}
			}
		},
	},
	ymxianfeng: {
		audio: 2,
		trigger: { player: "damageEnd" },
		filter(event, player) {
			return event.source?.isIn() && event.source.hasDiscardableCards(player, "he");
		},
		getIndex: event => event.num,
		async cost(event, trigger, player) {
			const target = trigger.source;
			const list = [event.skill, target];
			event.result = await player
				.discardPlayerCard({
					target,
					prompt: get.prompt(...list),
					prompt2: "弃置其一张牌，若此牌花色为本回合首次进入弃牌堆，你获得之",
					position: "he",
					ai(button) {
						if (!get.event().att) {
							return 0;
						}
						const card = button.link;
						if (get.position(card) !== "e") {
							return 1;
						}
						return get.value(card) * (get.subtypes(card).includes("equip2") ? 5 : 1);
					},
				})
				.set("att", get.attitude(player, target) < 0)
				.set("logSkill", list)
				.forResult();
		},
		popup: false,
		logTarget: "source",
		async content(event, trigger, player) {
			const {
				cards: [card],
			} = event;
			const suit = get.suit(card);
			let num = 0;
			game.getGlobalHistory("cardMove", evt => {
				if (evt.name !== "lose" && evt.name !== "cardsDiscard") {
					return false;
				}
				if (evt.name === "lose" && evt.position !== ui.discardPile) {
					return false;
				}
				if (evt === trigger || evt.getParent() === trigger) {
					return false;
				}
				if (evt.cards?.some(card => get.suit(card) === suit)) {
					num++;
				}
			});
			if (num === 1 && [card].someInD("od")) {
				await player.gain({ cards: [card], animate: "gain2" });
			}
		},
	},
};

export const translate = {
	ym_guanyinping: "春秋关银屏",
	ym_guanyinping_prefix: "春秋",
	ymsaxue: "洒血",
	ymsaxue_info: "准备阶段，你可以横置两名角色，然后令一名其他角色对你与其造成共计2点火焰伤害（其先为每名目标分配造成伤害的点数，然后由你先进行结算）。",
	ymxianfeng: "衔锋",
	ymxianfeng_info: "当你受到1点伤害后，你可以弃置伤害来源一张牌，若此牌花色为本回合首次进入弃牌堆，你获得之。",
};

export const characterTitle = {
	ym_guanyinping: "铁衣蔷薇",
};

export const rank = "bm";

export const rarity = "rare";
