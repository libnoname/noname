import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	shen_huangzhong: {
		sex: "male",
		group: "shen",
		hp: 4,
		skills: ["new_dclieqiong", "dczhanjue"],
		groupInGuozhan: "shu",
	},
};

export const skill = {
	//神黄忠
	//丁真神将，赤矢神将，爆头神将，吃人神将
	dclieqiong: {
		audio: 2,
		trigger: { source: "damageSource" },
		filter(event, player) {
			return event.player.isIn() && event.source !== event.player;
		},
		frequent: true,
		logTarget: "player",
		prompt2: (event, player) => "击伤其一个部位",
		async cost(event, trigger, player) {
			const target = trigger.player;
			let places = lib.skill["dclieqiong"].derivation.slice();
			if (target.hasSex("male")) {
				places.push("dclieqiong_place8");
			}
			places = places.filter(i => {
				const storage = target.getStorage("dclieqiong_injury");
				if (!storage.length && i === "dclieqiong_place1") {
					return false;
				}
				return true;
			});
			if (!places.length) {
				return;
			}
			await Promise.all(event.next);
			event.videoId = lib.status.videoId++;
			if (player.isUnderControl()) {
				game.swapPlayerAuto(player);
			}
			const switchToAuto = function () {
				_status.imchoosing = false;
				if (event.dialog) {
					event.dialog.close();
				}
				if (event.control) {
					event.control.close();
				}
				game.resume();
				return Promise.resolve({
					bool: true,
					hurt: places.randomGet(),
				});
			};
			const chooseButton = (places, target) => {
				const { promise, resolve } = Promise.withResolvers();
				const event = _status.event;
				event.switchToAuto = function () {
					_status.imchoosing = false;
					resolve({
						bool: true,
						hurt: places.randomGet(),
					});
					if (event.dialog) {
						event.dialog.close();
					}
					if (event.control) {
						event.control.close();
					}
					if (event.control2) {
						event.control2.close();
					}
				};
				event.control = ui.create.control("cancel2", link => {
					event.dialog.close();
					event.control.close();
					if (event.control2) {
						event.control2.close();
					}
					game.resume();
					_status.imchoosing = false;
					event._result = { bool: false };
					resolve(event._result);
				});
				event.control2 = ui.create.control("ok", link => {
					event.dialog.close();
					event.control.close();
					event.control2.close();
					game.resume();
					_status.imchoosing = false;
					resolve(event._result);
				});
				event.control2.close();
				const dialog = ui.create.dialog("forcebutton", "hidden");
				event.dialog = dialog;
				//白底大图不加textPrompt了
				dialog.textPrompt = dialog.add(`<div class="text center">裂穹：是否击伤${get.translation(target)}的一个部位？</div>`);
				dialog.style.display = "flex";
				dialog.style.justifyContent = "center";
				dialog.style.alignItems = "center";
				dialog.style.position = "relative";
				dialog.style.width = "100%";
				dialog.style.height = "100%";
				dialog.id = "dclieqiong";
				dialog.classList.add("fixed");
				dialog.classList.add("scroll1");
				dialog.classList.add("scroll2");
				dialog.classList.add("center");
				dialog.classList.add("scroll3");
				dialog.classList.add("fullwidth");
				dialog.classList.add("fullheight");
				const target_img = document.createElement("div");
				const position = lib.skill["dclieqiong"].derivation.slice();
				if (target.hasSex("male")) {
					position.push("dclieqiong_place8");
				}
				target_img.style.width = "50%";
				target_img.style.height = "100%";
				target_img.style.position = "relative";
				target_img.style.overflow = "visible";
				target_img.style.boxSizing = "border-box";
				target_img.style.border = "1px solid black";
				target_img.style.backgroundColor = "rgb(255,178,102,0.5)";
				dialog.appendChild(target_img);
				target_img.style.backgroundImage = `url(${lib.assetURL}image/card/yiwu_${target.hasSex("male") ? "male" : "female"}.png)`;
				target_img.style.backgroundSize = "cover";
				target_img.style.backgroundRepeat = "no-repeat";
				target_img.style.backgroundSize = "contain";
				target_img.style.backgroundRepeat = "no-repeat";
				target_img.style.backgroundPosition = "center center";
				const number = target.hasSex("male")
					? [
							["7", "1"],
							//["5", "3"],
							//["4", "7"],
							["9", "5"],
							["9", "13"],
							["7", "3"],
							["7", "6"],
							["7", "8"],
						]
					: [
							["7", "1"],
							//["8", "3"],
							//["4", "7"],
							["9", "5"],
							["9", "13"],
							["6", "3"],
							["6", "6"],
						];
				const list = [];
				for (let i = 0; i < position.length; i++) {
					const num_px = document.createElement("div");
					num_px.classList.add("nodeintro");
					num_px.nodeTitle = get.translation(position[i]);
					num_px.nodeContent = get.skillInfoTranslation(position[i], null, false);
					num_px.style.width = "15%";
					num_px.style.height = "15%";
					num_px.id = position[i];
					num_px.style.position = "absolute";
					num_px.style.left = `${number[i][0] * 6}%`;
					num_px.style.top = `${number[i][1] * 6}%`;
					num_px.style.boxSizing = "border-box";
					num_px.style.backgroundImage = `url(${lib.assetURL}image/card/yiwu_click.png)`;
					num_px.style.backgroundSize = "cover";
					num_px.style.backgroundRepeat = "no-repeat";
					num_px.style.backgroundSize = "contain";
					num_px.style.backgroundRepeat = "no-repeat";
					num_px.style.backgroundPosition = "center center";
					num_px.addEventListener(lib.config.touchscreen ? "touchend" : "click", a => {
						const hurt = event._result?.position;
						event._result = {
							bool: true,
							hurt: a.target.id,
							position: a.target,
						};
						let bool = true;
						if (hurt) {
							hurt.style.backgroundImage = `url(${lib.assetURL}image/card/yiwu_click.png)`;
							if (hurt === a.target) {
								event._result = { bool: false };
								if (event.control2) {
									event.control2.close();
								}
								if (event.control) {
									event.control.open();
								}
								bool = false;
							}
						}
						if (bool) {
							a.target.style.backgroundImage = `url(${lib.assetURL}image/card/yiwu_click_chosen.png)`;
							if (event.control) {
								event.control.close();
							}
							if (!lib.config.autoskilllist.includes("dclieqiong")) {
								event.dialog.close();
								game.resume();
								_status.imchoosing = false;
								resolve(event._result);
							} else if (event.control2) {
								event.control2.open();
							}
						}
					});
					if (!lib.config.touchscreen) {
						if (lib.config.hover_all) {
							lib.setHover(num_px, ui.click.hoverplayer);
						}
						if (lib.config.right_info) {
							num_px.oncontextmenu = ui.click.rightplayer;
						}
					}
					list.push(num_px);
				}
				const selectedList = list.filter(i => places.includes(i.id));
				for (const i of selectedList) {
					target_img.appendChild(i);
				}
				dialog.open();
				game.pause();
				game.countChoose();
				return promise;
			};
			let next;
			if (event.isMine()) {
				next = chooseButton(places, target);
			} else if (event.isOnline()) {
				const { promise, resolve } = Promise.withResolvers();
				event.player.send(chooseButton, places, target);
				event.player.wait(async result => {
					if (result === "ai") {
						result = await switchToAuto();
					}
					resolve(result);
				});
				game.pause();
				next = promise;
			} else {
				next = switchToAuto();
			}
			const result = await next;
			if (event.control2) {
				event.control2.close();
			}
			game.resume();
			event.result = {
				bool: result.bool,
				targets: [target],
				cost_data: result.hurt,
			};
			event.result.targets = [target];
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const place = event.cost_data;
			player.popup(place, "fire");
			game.log(player, "击伤了", target, "的", `#y${get.translation(place)}`);
			target.addTempSkill("dclieqiong_injury");
			target.markAuto("dclieqiong_injury", [place]);
			switch (parseInt(place.slice("dclieqiong_place".length))) {
				case 1:
					if (target.getHp() > 0) {
						await target.loseHp(target.getHp());
						if (
							game.getGlobalHistory("everything", evt => {
								if (evt.name !== "die" || evt.player !== target) {
									return false;
								}
								return evt.reason?.getParent() === event;
							}).length > 0
						) {
							await player.gainMaxHp();
						}
					}
					break;
				case 2: {
					const cards = target.getEquips(1).slice().concat(target.getEquips("equip3_4"));
					if (cards.length) {
						await target.modedDiscard(cards, player);
					}
					break;
				}
				case 3:
					target.addTempSkill("dclieqiong_maxhand", { player: "phaseEnd" });
					break;
				case 4: {
					const cardx = target.getDiscardableCards(target, "h");
					const num = Math.ceil(cardx.length / 2);
					if (cardx.length) {
						await target.discard(cardx.randomGets(num));
					}
					break;
				}
				case 5:
					target.addTempSkill("dclieqiong_damage", { player: "phaseEnd" });
					break;
				case 6:
					target.addTempSkill("dclieqiong_use", { player: "phaseEnd" });
					break;
				case 7:
					target.addTempSkill("dclieqiong_respond", { player: "phaseEnd" });
					break;
				case 8: {
					game.broadcastAll(
						(player, sex) => {
							player.sex = sex;
						},
						target,
						"female"
					);
					game.log(target, "将性别变为了", "#y女性");
					const nvzhuang = get.cardPile("nvzhuang") || game.createCard("nvzhuang", "diamond", 6);
					await game.delayx();
					if (target.canEquip(nvzhuang, true)) {
						await target.equip(nvzhuang);
					}
					await target.gainMaxHp();
					break;
				}
			}
		},
		marktext: "赤",
		intro: { content: "mark" },
		// frequent: true,
		derivation: ["dclieqiong_place1", "dclieqiong_place4", "dclieqiong_place5", "dclieqiong_place6", "dclieqiong_place7"],
		subSkill: {
			injury: {
				charlotte: true,
				onremove: true,
			},
			maxhand: {
				charlotte: true,
				mark: true,
				marktext: "伤",
				intro: {
					name: "中伤 - 手部",
					content: "手牌上限变为原来的一半（向下取整）",
				},
				mod: {
					maxHandcard(player, num) {
						if (_status["dclieqiong_maxhand"]) {
							return;
						}
						_status["dclieqiong_maxhand"] = true;
						const numx = player.getHandcardLimit();
						delete _status["dclieqiong_maxhand"];
						return num - Math.ceil(numx);
					},
				},
			},
			damage: {
				charlotte: true,
				mark: true,
				marktext: "伤",
				intro: {
					name: "中伤 - 地机",
					content: "下次受到的伤害+1",
				},
				trigger: { player: "damageBegin2" },
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					trigger.num++;
					player.removeSkill(event.name);
				},
			},
			use: {
				charlotte: true,
				forced: true,
				mark: true,
				marktext: "伤",
				intro: {
					name: "中伤 - 中枢",
					content: (_, player) => `${_status.currentPhase === player ? "" : "下回合"}使用的下一张牌无效`,
				},
				trigger: {
					player: "useCard",
				},
				async content(event, trigger, player) {
					trigger.all_excluded = true;
					trigger.targets.length = 0;
					player.removeSkill("dclieqiong_use");
				},
			},
			respond: {
				charlotte: true,
				mark: true,
				marktext: "伤",
				intro: {
					name: "中伤 - 气海",
					content: (_, player) => "不能使用或打出红桃牌",
				},
				mod: {
					cardEnabled(card) {
						if (get.suit(card) === "heart") {
							return false;
						}
					},
					cardSavable(card) {
						if (get.suit(card) === "heart") {
							return false;
						}
					},
					cardRespondable(card) {
						if (get.suit(card) === "heart") {
							return false;
						}
					},
				},
			},
		},
	},
	new_dclieqiong: {
		audio: "dclieqiong",
		trigger: { source: "damageSource" },
		filter(event, player) {
			return event.player.isIn() && event.source !== event.player;
		},
		derivation: ["dclieqiong_place1", "dclieqiong_place4", "dclieqiong_place5", "dclieqiong_place6", "dclieqiong_place7"],
		positions: {
			head: {
				name: "天冲",
				info: "令其失去所有体力，若其因此死亡，你增加1点体力上限",
				css_male: {
					left: "50%",
					top: "14%",
				},
				css_female: {
					left: "45%",
					top: "10%",
				},
				async content(event, trigger, player) {
					const { target, position } = event;
					game.log(player, "击伤了", target, "的", "#y天冲");
					if (target.getHp() > 0) {
						await target.loseHp(target.getHp());
						if (
							game.getGlobalHistory("everything", evt => {
								if (evt.name !== "die" || evt.player !== target) {
									return false;
								}
								return evt.reason?.getParent() === event;
							}).length > 0
						) {
							await player.gainMaxHp();
						}
					}
				},
			},
			hand: {
				name: "力烽",
				info: "令其随机弃置一半手牌（向上取整）",
				css_male: {
					left: "28%",
					top: "40%",
				},
				css_female: {
					left: "72%",
					top: "40%",
				},
				async content(event, trigger, player) {
					const { target, position } = event;
					game.log(player, "击伤了", target, "的", "#y力烽");
					const cardx = target.getDiscardableCards(target, "h");
					const num = Math.ceil(cardx.length / 2);
					if (cardx.length) {
						await target.discard(cardx.randomGets(num));
					}
				},
			},
			leg: {
				name: "地机",
				info: "令其下一次受到的伤害+1直到其下个回合结束",
				css_male: {
					left: "35%",
					top: "80%",
				},
				css_female: {
					left: "67%",
					top: "80%",
				},
				async content(event, trigger, player) {
					const { target, position } = event;
					game.log(player, "击伤了", target, "的", "#y地机");
					target.addTip("new_dclieqiong_leg", "裂穹 地机");
					target
						.when({
							player: ["damageBegin3", "phaseEnd"],
						})
						.step(async (event, trigger, player) => {
							player.removeTip("new_dclieqiong_leg");
							if (trigger.name === "damage") {
								trigger.num++;
							}
						});
				},
			},
			chest: {
				name: "中枢",
				info: "令其使用的下一张牌无效直到其回合结束",
				css_male: {
					left: "50%",
					top: "30%",
				},
				css_female: {
					left: "40%",
					top: "25%",
				},
				async content(event, trigger, player) {
					const { target, position } = event;
					game.log(player, "击伤了", target, "的", "#y中枢");
					target.addTip("new_dclieqiong_chest", "裂穹 中枢");
					target
						.when({
							player: ["useCard", "phaseEnd"],
						})
						.step(async (event, trigger, player) => {
							player.removeTip("new_dclieqiong_chest");
							if (trigger.name === "useCard") {
								trigger.targets.length = 0;
								trigger.all_excluded = true;
							}
						});
				},
			},
			abdomen: {
				name: "气海",
				info: "令其不能使用或打出♥️牌直到其回合结束",
				css_male: {
					left: "50%",
					top: "42%",
				},
				css_female: {
					left: "40%",
					top: "35%",
				},
				async content(event, trigger, player) {
					const { target, position } = event;
					game.log(player, "击伤了", target, "的", "#y气海");
					target.addTempSkill("new_dclieqiong_abdomen", { player: "phaseEnd" });
				},
			},
		},
		async cost(event, trigger, player) {
			const target = trigger.player;
			const list = Object.keys(lib.skill[event.skill].positions);
			if (
				!player.hasHistory("useSkill", evt => {
					return evt.skill === event.skill && evt.targets?.includes(target);
				})
			) {
				list.remove("head");
			}
			if (!list.length) {
				event.result = { bool: false };
				return;
			}
			const result = await player
				.chooseButton([
					[
						dialog => {
							dialog.forcebutton = true;
							dialog.classList.add("forcebutton");
							dialog.listen(() => {
								const allpos = dialog.querySelectorAll(".position");
								allpos.forEach(pos => pos.classList.remove("selected_cp"));
							});
							dialog.classList.add("dclieqiong", "fixed", "fullheight");
							const { target, list } = get.event();
							dialog.style.backgroundImage = `url(${lib.assetURL}image/card/yiwu_${target.hasSex("male") ? "male" : "female"}.png)`;
							const title = ui.create.div(".title", dialog);
							title.innerHTML = `裂穹：是否击伤${get.translation(target)}的一个部位？`;
							//添加部位
							for (const pos of list) {
								const position = lib.skill.new_dclieqiong.positions[pos];
								const div = ui.create.div(".position", dialog, e => {
									e.stopPropagation();
									const allPosDiv = Array.from(dialog.querySelectorAll(".position"));
									allPosDiv.forEach(p => p.classList.remove("selected_cp"));
									div.classList.add("selected_cp");
									ui.selected.buttons = [div];
									ui.create.confirm("oc");
								});
								div.link = pos;
								const sex = target.hasSex("male") ? "male" : "female";
								div.css(position[`css_${sex}`] || {});
								div.setNodeIntro(position.name, position.info);
								div.style.setProperty("--info", `"【${position.name}】:${position.info}"`);
							}
						},
						"handle",
					],
				])
				.set("target", target)
				.set("list", list)
				.set("processAI", () => {
					const { player, target, list } = get.event();
					if (get.attitude(player, target) > 0) {
						return { bool: false };
					} else {
						return {
							bool: true,
							links: list.includes("head") ? ["head"] : ["abdomen"],
						};
					}
				})
				.set("switchToAuto", () => {
					_status.event.result = "ai";
					_status.event.dialog?.close();
					ui.confirm?.close();
				})
				.forResult();
			event.result = {
				bool: result.bool,
				targets: [target],
				cost_data: result.links,
			};
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
				cost_data: [position],
			} = event;
			game.broadcastAll(position => {
				if (lib.config.background_speak) {
					game.playAudio("skill", `dclieqiong_${position}`);
				}
			}, position);
			const positionObj = lib.skill[event.name].positions[position];
			const next = game.createEvent(`${event.name}_effect`, false);
			next.setContent(positionObj.content);
			next.set("target", target);
			next.set("player", player);
			next.set("position", positionObj);
			await next;
		},
		subSkill: {
			abdomen: {
				init(player, skill) {
					player.addTip(skill, "裂穹 气海");
				},
				onremove(player, skill) {
					player.removeTip(skill);
				},
				charlotte: true,
				mark: true,
				marktext: "伤",
				intro: {
					name: "中伤 - 气海",
					content: (_, player) => "不能使用或打出红桃牌",
				},
				mod: {
					cardEnabled(card) {
						if (get.suit(card) === "heart") {
							return false;
						}
					},
					cardSavable(card) {
						if (get.suit(card) === "heart") {
							return false;
						}
					},
					cardRespondable(card) {
						if (get.suit(card) === "heart") {
							return false;
						}
					},
				},
			},
		},
	},
	dczhanjue: {
		audio: 2,
		trigger: {
			player: "phaseUseBegin",
		},
		async cost(event, trigger, player) {
			const hps = [player.getHp(), player.getDamagedHp()];
			const list = [`${hps[0] > 0 ? `摸${get.cnNumber(hps[0])}张牌，` : ""}此阶段使用的下一张【杀】无距离限制且不能被响应。`, `${hps[1] > 0 ? `摸${get.cnNumber(hps[1])}张牌，` : ""}此阶段下一次造成伤害后，回复等量体力。`];
			const result = await player
				.chooseControlList({ list })
				.set("ai", () => {
					const player = get.event().player;
					let damaged = player.getDamagedHp();
					if (damaged) {
						damaged +=
							0.6 *
							(player.countCards("hs", card => {
								if (card.name === "sha" || !get.tag(card, "damage")) {
									return 0;
								}
								const info = get.info(card);
								if (!info || info.type !== "trick") {
									return false;
								}
								if (info.notarget) {
									return false;
								}
								if (info.selectTarget !== undefined) {
									if (Array.isArray(info.selectTarget)) {
										if (info.selectTarget[1] === -2) {
											return 1;
										}
										if (info.selectTarget[1] === -1) {
											let func = info.filterTarget;
											if (typeof func !== "function") {
												func = () => true;
											}
											return game.countPlayer(cur => {
												return func(card, player, cur);
											});
										}
										return Math.max(1, info.selectTarget[0], info.selectTarget[1]);
									} else {
										if (info.selectTarget === -2) {
											return 1;
										}
										if (info.selectTarget === -1) {
											let func = info.filterTarget;
											if (typeof func !== "function") {
												func = () => true;
											}
											return game.countPlayer(cur => {
												return func(card, player, cur);
											});
										}
										return Math.max(1, info.selectTarget);
									}
								}
								return 1;
							}) +
								Math.max(player.getCardUsable("sha"), player.countCards("hs", "sha")));
					}
					if (damaged > player.hp) {
						return "选项二";
					}
					return "选项一";
				})
				.forResult();
			event.result = {
				bool: result.control !== "cancel2",
				cost_data: result.control,
			};
		},
		async content(event, trigger, player) {
			if (event.cost_data === "选项一") {
				player.draw(player.getHp());
				player.addTempSkill("dczhanjue_directHit", { player: "phaseUseEnd" });
			} else {
				player.draw(player.getDamagedHp());
				player.addTempSkill("dczhanjue_recover", { player: "phaseUseEnd" });
			}
		},
		subSkill: {
			directHit: {
				audio: "dczhanjue",
				charlotte: true,
				forced: true,
				mod: {
					targetInRange(card) {
						if (card.name === "sha") {
							return true;
						}
					},
				},
				trigger: {
					player: "useCard",
				},
				filter(event, player) {
					return event.card.name === "sha";
				},
				async content(event, trigger, player) {
					trigger.directHit.addArray(game.players);
					game.log(trigger.card, "不可被响应");
					player.removeSkill(event.name);
				},
			},
			recover: {
				audio: "dczhanjue",
				trigger: {
					source: "damageSource",
				},
				forced: true,
				charlotte: true,
				content: async function (event, trigger, player) {
					if (player.isDamaged()) {
						player.recover(trigger.num);
					}
					player.removeSkill(event.name);
				},
			},
		},
	},
};

export const translate = {
	shen_huangzhong: "神黄忠",
	shen_huangzhong_prefix: "神",
	dclieqiong: "裂穹",
	dclieqiong_info: "当你对一名其他角色造成伤害后，你可以在任意部位中选择一个“击伤”；若你击伤了一名角色，则本回合再次击伤该角色时出现“天冲”选项。",
	new_dclieqiong: "裂穹",
	new_dclieqiong_info: `当你对一名其他角色造成伤害后，你可以在任意部位中选择一个“${get.poptip({
		id: "dclieqiong_jishang",
		name: "击伤",
		type: "character",
		info: `
				<li><span style='font-family: yuanli'>力烽</span>：令其随机弃置一半手牌（向上取整）；<br>
				<li><span style='font-family: yuanli'>地机</span>：令其下一次受到的伤害+1直到其下个回合结束；<br>
				<li><span style='font-family: yuanli'>中枢</span>：令其使用的下一张牌无效直到其回合结束；<br>
				<li><span style='font-family: yuanli'>气海</span>：令其不能使用或打出红桃牌直到其下个回合结束；
			`,
	})}”；若你击伤了一名角色，则本回合再次击伤该角色时出现“${get.poptip({
		id: "dclieqiong_tianchong",
		name: "天冲",
		type: "character",
		info: "令其失去所有体力，若其因此死亡，你增加1点体力上限。",
	})}”选项。`,
	dclieqiong_place1: "天冲",
	dclieqiong_place1_info: "令其失去所有体力，若其因此死亡，你增加1点体力上限。",
	//"dclieqiong_place2": "肩部",
	//"dclieqiong_place2_info": "令其弃置装备区里的武器牌和坐骑牌",
	//"dclieqiong_place3": "手部",
	//"dclieqiong_place3_info": "令其手牌上限视为原来的一半（向下取整）直到其下个回合结束。",
	dclieqiong_place4: "力烽",
	dclieqiong_place4_info: "令其随机弃置一半手牌（向上取整）。",
	dclieqiong_place5: "地机",
	dclieqiong_place5_info: "令其下一次受到的伤害+1直到其下个回合结束。",
	dclieqiong_place6: "中枢",
	dclieqiong_place6_info: "令其使用的下一张牌无效直到其回合结束。",
	dclieqiong_place7: "气海",
	dclieqiong_place7_info: "令其不能使用或打出红桃牌直到其下个回合结束。",
	dclieqiong_place8: "玉泉",
	dclieqiong_place8_info: "令其将性别变为女性、将【女装】置入装备区且体力上限+1。",
	dczhanjue: "斩决",
	dczhanjue_info: "出牌阶段开始时，你可以选择一项：1.摸体力值张牌，此阶段使用的下一张【杀】无距离限制且不能被响应。2.摸已损失体力值张牌，此阶段下一次造成伤害后，回复等量体力。",
	"#dclieqiong1": "横眉蔑风雨，引弓狩天狼。",
	"#dclieqiong2": "一箭出，万军毙！",
	"#dczhanjue1": "流不尽的英雄血，斩不尽的逆贼头！",
	"#dczhanjue2": "长刀渴血，当饲英雄胆！",
	"#shen_huangzhong:die": "箭雨曾蔽日，今夕却成绝响。",
};

export const characterTitle = {
	shen_huangzhong: "战意破苍穹",
};

export const rank = "ap";

export const rarity = "legend";
