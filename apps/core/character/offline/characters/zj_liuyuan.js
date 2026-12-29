import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zj_liuyuan: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["zj_jianxi", "zj_zhaofu", "zj_tuicheng"],
		groupBorder: "devil",
	},
};

export const skill = {
	zj_jianxi: {
		audio: 2,
		trigger: { player: "damageEnd" },
		frequent: true,
		initSkill(name) {
			game.broadcastAll(() => {
				_status.jianxiSkill ??= {};
			});
			if (!_status.characterlist) {
				game.initCharacterList();
			}
			if (!(name in _status.jianxiSkill)) {
				const characters = _status.characterlist.slice(0);
				const skills = [];
				characters.forEach(character => {
					const skillsx = get.character(character, 3);
					skillsx.forEach(skill => {
						const info = get.info(skill);
						if (!info || info.charlotte) {
							return false;
						}
						if (info.derivation) {
							let list = info.derivation;
							if (!Array.isArray(list)) {
								list = [list];
							}
							list.forEach(deriSkill => {
								const infox = get.info(deriSkill);
								if (!infox || infox.charlotte) {
									return false;
								}
								if (!get.skillInfoTranslation(deriSkill).includes(`【${get.translation(name)}】`)) {
									return false;
								}
								skills.add([deriSkill, character]);
							});
						}
						if (!get.skillInfoTranslation(skill).includes(`【${get.translation(name)}】`)) {
							return false;
						}
						skills.add([skill, character]);
					});
				});
				game.broadcastAll(skills => (_status.jianxiSkill[name] = skills), skills);
			}
			return _status.jianxiSkill[name];
		},
		async content(event, trigger, player) {
			let result = (await player.draw().forResult()).cards;
			if (get.itemtype(result) !== "cards") {
				return;
			}
			await player.showCards(result, `${get.translation(player)}发动了【兼习】`);
			const name = get.name(result[0]);
			result = await player
				.chooseButton([
					[
						dialog => {
							dialog.add("兼习", "forcebutton");
							dialog.addText(`声明一个含有【${get.translation(get.event().cardName)}】的技能，或点击“取消”令你使用基本牌的数值+1`);
							const caption = ui.create.div(".searcher.caption");
							const input = document.createElement("input").css({
								textAlign: "center",
								border: "solid 2px #294510",
								borderRadius: "6px",
								fontWeight: "bold",
								fontSize: "21px",
							});
							input.type = "text";
							input.placeholder = "请输入技能id/技能名";
							input.spellcheck = false;
							//使用click事件确定，因为用input事件，难以解决按下a键会触发自动托管的bug
							const find = ui.create.button(["find", "确定"], "tdnodes");
							find.style.display = "inline";
							const updateFind = () => {
								const value = input.value.trim();
								caption.link = value;
								ui.selected.buttons.add(caption);
								ui.create.confirm();
								ui.click.ok();
							};
							find.addEventListener("click", updateFind);
							input.onkeydown = e => {
								e.stopPropagation();
								if (e.key === "Enter") {
									updateFind();
								}
							};
							//阻止冒泡以防止触发窗口被拖动而无法选中文字
							input.onmousedown = e => e.stopPropagation();
							caption.append(input, find);
							dialog.content.appendChild(caption);
						},
						"handle",
					],
				])
				.set("cardName", name)
				.set("processAI", () => {
					// 单纯输入字符串，不是选牌或者按钮，需要使用processAI直接输出选择结果
					const skills = get
						.info("zj_jianxi")
						.initSkill(get.event().cardName)
						.filter(skill => !game.hasPlayer(current => current.hasSkill(skill[0])))
						.sort((a, b) => {
							const value = list => {
								const [skill, name] = list;
								let value = get.skillRank(skill, "inout") * get.rank(name, true);
								if (["relonghun", "dunshi", "olfuhun", "mbjuejin", "dcjiushi"].includes(skill)) {
									value *= 24;
								}
								const info = get.info(skill);
								if (info?.ai?.neg) {
									value = 0;
								}
								if (info?.ai?.combo) {
									let skills = info.ai.combo;
									if (!Array.isArray(skills)) {
										skills = [skills];
									}
									if (!skills.every(skill => player.hasSkill(skill, null, null, false))) {
										value = 0;
									}
								}
								return value;
							};
							return value(b) - value(a);
						});
					const choice = skills?.length ? skills[0][0] : ["wusheng", "jiang", "hunzi"].randomGet();
					return { bool: true, links: [choice] };
				})
				.set("switchToAuto", () => {
					_status.event.result = "ai";
					_status.event.dialog?.close();
					ui.confirm?.close();
				})
				.forResult();
			if (!result?.links?.length) {
				player.addSkill("zj_jianxi_effect");
				player.addMark("zj_jianxi_effect", 1, false);
				return;
			}
			let skill;
			const str = `【${get.translation(name)}】`;
			const [link] = result.links;
			if (link in lib.skill) {
				skill = link;
			} else {
				const skills = get
					.info(event.name)
					.initSkill(name)
					.filter(skill => {
						if (game.hasPlayer(current => current.hasSkill(skill[0]))) {
							return false;
						}
						return get.translation(skill[0], "skill") === link;
					});
				if (skills.length) {
					const result =
						skills.length === 1
							? { bool: true, links: skills }
							: await player
									.chooseButton(
										[
											"选择你要声明的技能",
											[
												skills,
												(item, type, position, noclick, node) => {
													node = ui.create.buttonPresets.skill(item, "skill", position, noclick);
													node._customintro = (uiintro, evt) => {
														const skill = node.link;
														uiintro.add(get.translation(skill));
														if (node.owner) {
															uiintro.add(`持有者 ${get.slimName(node.owner)}`);
														}
													};
													return node;
												},
											],
										],
										true
									)
									.forResult();
					if (result?.links?.length) {
						skill = Array.isArray(result.links[0]) ? result.links[0][0] : result.links[0];
					}
				}
			}
			if (skill) {
				game.log(player, "声明了技能", `【${get.translation(skill)}】`);
				player.chat(`我声明技能【${get.translation(skill)}】`);
				if (get.skillInfoTranslation(skill).includes(str) && !game.hasPlayer(current => current.hasSkill(skill))) {
					const skills = get.info(event.name).initSkill(name);
					const list = skills.find(info => info[0] === skill);
					if (list[1]) {
						player.flashAvatar(event.name, list[1]);
					}
					await player.addSkills(skill);
					return;
				}
				game.log("可是", `【${get.translation(skill)}】`, "并不符合条件！");
				player.popup("杯具");
				await game.delay();
			}
			player.addMark("zj_jianxi_effect", 1, false);
		},
		ai: {
			maixie: true,
			effect: {
				target(card, player, target) {
					if (get.tag(card, "damage")) {
						if (player.hasSkillTag("jueqing", false, target)) {
							return [1, -2];
						}
						if (target.hp > 1 || target.hasSkillTag("save", true, target)) {
							return [1, 0.7];
						}
					}
				},
			},
		},
		//onremove: ["zj_jianxi_effect"],
		//group: "zj_jianxi_effect",
		subSkill: {
			effect: {
				charlotte: true,
				intro: { content: "使用基本牌的数值+#" },
				trigger: { player: ["useCard", "respond"] },
				locked: false,
				forced: true,
				filter(event, player) {
					return get.type(event.card) === "basic" && player.hasMark("zj_jianxi_effect");
				},
				async content(event, trigger, player) {
					trigger.baseDamage += player.countMark(event.name);
				},
			},
		},
	},
	zj_zhaofu: {
		audio: 2,
		trigger: { player: ["useCardAfter", "damageBegin4"] },
		forced: true,
		isMinSkill(player) {
			const countSkill = current =>
				current.getSkills(null, false, false).filter(skill => {
					const info = get.info(skill);
					if (!info || info.charlotte) {
						return false;
					}
					return true;
				}).length;
			const bool = game.hasPlayer(current => current.getSeatNum() > 0);
			const first = game.findPlayer(current => (bool ? current.getSeatNum() === 1 : current === _status.roundStart));
			return first && countSkill(player) < countSkill(first);
		},
		filter(event, player) {
			if (event.name === "damage") {
				return event.num > 1;
			}
			if (!get.is.damageCard(event.card)) {
				return false;
			}
			return get.info("zj_zhaofu").isMinSkill(player);
		},
		async content(event, trigger, player) {
			if (trigger.name === "damage") {
				trigger.num = 1;
			} else {
				await player.loseMaxHp();
			}
		},
		mod: {
			aiOrder(player, card, num) {
				const bool = get.info("zj_zhaofu").isMinSkill(player);
				if (bool && get.itemtype(card) === "card" && get.tag(card, "damage")) {
					return Math.min(num, 0);
				}
			},
			aiValue(player, card, num) {
				const bool = get.info("zj_zhaofu").isMinSkill(player);
				if (bool && get.itemtype(card) === "card" && get.tag(card, "damage")) {
					return Math.min(num, 0);
				}
			},
			aiUseful(player, card, num) {
				const bool = get.info("zj_zhaofu").isMinSkill(player);
				if (bool && get.itemtype(card) === "card" && get.tag(card, "damage")) {
					return Math.min(num, 0);
				}
			},
		},
	},
	zj_tuicheng: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			if (event.type === "wuxie") {
				return false;
			}
			if (!player.countCards("hes", card => get.is.damageCard(card))) {
				return false;
			}
			return get.inpileVCardList(info => {
				if (info[0] !== "basic") {
					return false;
				}
				const card = get.autoViewAs({ name: info[2], nature: info[3], storage: { tuicheng: true } }, "unsure");
				return event.filterCard(card, player, event) && game.countPlayer(current => lib.filter.targetEnabled2(card, player, current)) > 1;
			}).length;
		},
		chooseButton: {
			dialog(event, player) {
				const vcards = get.inpileVCardList(info => {
					if (info[0] !== "basic") {
						return false;
					}
					const card = get.autoViewAs({ name: info[2], nature: info[3], storage: { tuicheng: true } }, "unsure");
					return event.filterCard(card, player, event) && game.countPlayer(current => lib.filter.targetEnabled2(card, player, current)) > 1;
				});
				return ui.create.dialog("推诚", [vcards, "vcard"]);
			},
			check(button) {
				if (get.event().getParent().type !== "phase") {
					return 1;
				}
				return get.player().getUseValue({ name: button.link[2], nature: button.link[3], storage: { tuicheng: true } });
			},
			backup(links, player) {
				return {
					audio: "zj_tuicheng",
					popname: true,
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
						storage: {
							tuicheng: true,
						},
					},
					filterTarget(card, player, target) {
						if (!card) {
							card = get.card();
						}
						return lib.filter.targetEnabled2(card, player, target) && lib.filter.targetInRange(card, player, target);
					},
					filterCard(card, player) {
						return get.is.damageCard(card);
					},
					selectCard: 1,
					position: "hes",
					selectTarget: 2,
					async precontent(event, trigger, player) {
						event.getParent().addCount = false;
						player
							.when({
								player: "useCardAfter",
							})
							.filter(evt => evt.getParent() === event.getParent())
							.step(async (event, trigger, player) => {
								const targets = trigger.targets.filter(target => target.isIn());
								const cards = trigger.cards?.filterInD("od");
								if (!targets?.length || !cards?.length) {
									return;
								}
								const result =
									targets.length > 1
										? await player
												.chooseTarget(`令一名目标角色获得${get.translation(cards)}`, true, (card, player, target) => get.event().targets.includes(target))
												.set("targets", targets)
												.set("ai", target => get.attitude(get.player(), target))
												.forResult()
										: {
												bool: true,
												targets: targets,
											};
								if (result?.bool && result.targets?.length) {
									await result.targets[0].gain(cards, "gain2");
								}
							});
					},
				};
			},
			prompt(links, player) {
				return `将一张伤害牌当${get.translation(links[0][3]) || ""}${get.translation(links[0][2])}对两名角色使用`;
			},
		},
		ai: {
			order: 6,
			result: {
				player: 1,
			},
		},
		locked: false,
		mod: {
			cardUsable(card, player, num) {
				if (card?.storage?.tuicheng) {
					return Infinity;
				}
			},
		},
	},
};

export const translate = {
	zj_liuyuan: "刘渊",
	zj_jianxi: "兼习",
	zj_jianxi_info: "当你受到伤害后，你可以摸一张牌并展示之，然后你须声明一个描述中含有此牌牌名且不在场上的技能并获得之，否则令你使用基本牌的数值+1。",
	zj_zhaofu: "朝缚",
	zj_zhaofu_info: "锁定技，①若你的技能数小于一号位的技能数，你使用伤害牌后减少1点体力上限。②你受到大于1的伤害时，将此伤害改为1。",
	zj_tuicheng: "推诚",
	zj_tuicheng_info: "出牌阶段限一次，你可以将一张伤害牌当作无次数限制的基本牌对两名角色使用，然后令其中一名角色获得此牌。",
};

export const characterTitle = {
	zj_liuyuan: "留质洛阳",
};

export const rank = "ap";

export const rarity = "legend";
