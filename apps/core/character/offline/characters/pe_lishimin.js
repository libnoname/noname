import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	pe_lishimin: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["pepozhen", "petaoge", "pezhenguan"],
	},
};

export const skill = {
	//天策上将-李世民
	pepozhen: {
		audio: 2,
		persevereSkill: true,
		forced: true,
		locked: false,
		trigger: { source: "damageSource" },
		filter(event, player) {
			const target = event.player;
			if (player === target || !target?.isIn()) {
				return false;
			}
			if (!target.getStorage("pepozhen_used").includes("选项一") && !player.getStorage("pepozhen_use").includes(target)) {
				return true;
			}
			if (!target.getStorage("pepozhen_used").includes("选项二") && target.hasGainableCards(player, "hej")) {
				return true;
			}
			if (!target.getStorage("pepozhen_used").includes("选项三")) {
				return true;
			}
			return false;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const target = trigger.player;
			const list = [];
			const choiceList = [`令${get.translation(player)}对你使用牌无距离次数限制`, `交给${get.translation(player)}一个区域内的所有牌`, "体力上限调整为1且失去所有技能"];
			if (!target.getStorage("pepozhen_used").includes("选项一") && !player.getStorage("pepozhen_use").includes(target)) {
				list.push("选项一");
			} else {
				choiceList[0] = `<span style="opacity:0.5">${choiceList[0]}</span>`;
			}
			if (!target.getStorage("pepozhen_used").includes("选项二") && target.hasGainableCards(player, "hej")) {
				list.push("选项二");
			} else {
				choiceList[1] = `<span style="opacity:0.5">${choiceList[1]}</span>`;
			}
			if (!target.getStorage("pepozhen_used").includes("选项三")) {
				list.push("选项三");
			} else {
				choiceList[2] = `<span style="opacity:0.5">${choiceList[2]}</span>`;
			}
			if (list.length) {
				let result;
				result =
					list.length > 1
						? await target
								.chooseControl({
									prompt: `${get.translation(player)}对你发动了【破阵】，请选择一项`,
									choiceList: choiceList,
									controls: list,
									ai() {
										const { controls, player, source } = get.event();
										if (get.attitude(player, source) > 0) {
											if (controls.includes("选项二")) {
												return "选项二";
											} else if (controls.includes("选项一")) {
												return "选项一";
											}
										}
										if (controls.includes("选项一")) {
											return "选项一";
										} else if (controls.includes("选项二")) {
											return "选项二";
										}
										return controls.slice(0).randomGet();
									},
								})
								.set("source", player)
								.forResult()
						: { control: list[0] };
				if (typeof result?.control === "string") {
					const control = result.control;
					target.addTempSkill(`${event.name}_used`);
					target.markAuto(`${event.name}_used`, [control]);
					if (control === "选项一") {
						player.addSkill(`${event.name}_use`);
						player.markAuto(`${event.name}_use`, [target]);
					} else if (control === "选项二") {
						const map = { h: "手牌区", e: "装备区", j: "判定区" };
						const pos = ["h", "e", "j"].filter(i => target.countGainableCards(player, i));
						if (pos.length) {
							result =
								pos.length > 1
									? await target
											.chooseControl({
												controls: pos.map(i => map[i]),
												prompt: `选择一个区域内的所有牌交给${get.translation(player)}`,
												ai() {
													const { player, source, controls } = get.event();
													if (get.attitude(player, source) > 0) {
														if (controls.includes("h") && player.countGainableCards(source, "h") > 3) {
															return "h";
														}
													}
													if (controls.includes("j")) {
														return "j";
													}
													if (controls.includes("e") && player.countGainableCards(source, "e") < 3) {
														return "e";
													}
													return controls.slice(0).randomGet();
												},
											})
											.set("source", player)
											.forResult()
									: { control: pos[0] };
							const reverseMap = Object.fromEntries(Object.entries(map).map(([k, v]) => [v, k]));
							const cards = target.getGainableCards(player, reverseMap[result.control]);
							if (cards?.length) {
								await target.give(cards, player);
							}
						}
					} else {
						if (target.maxHp > 1) {
							await target.loseMaxHp(target.maxHp - 1);
						} else if (target.maxHp < 1) {
							await target.gainMaxHp(1 - target.maxHp);
						}
						await target.removeSkills(
							target.getSkills(null, false, false).filter(skill => {
								const info = get.info(skill);
								return info && !info.charlotte;
							})
						);
					}
				}
			}
		},
		subSkill: {
			used: { charlotte: true, onremove: true },
			use: {
				charlotte: true,
				onremove: true,
				intro: { content: "对$使用牌无距离次数限制" },
				mod: {
					targetInRange(card, player, target) {
						if (player.getStorage("pepozhen_use").includes(target)) {
							return true;
						}
					},
					cardUsableTarget(card, player, target) {
						if (player.getStorage("pepozhen_use").includes(target)) {
							return Infinity;
						}
					},
				},
			},
		},
	},
	petaoge: {
		audio: 2,
		enable: ["chooseToUse"],
		filter(event, player) {
			if (!["basic", "trick"].some(type => player.hasCard(card => get.type2(card) === type, "he") && !player.getStorage("petaoge_used").includes(type))) {
				return false;
			}
			return get.inpileVCardList(info => {
				const types = ["basic", "trick"].removeArray(player.getStorage("petaoge_used"));
				if (!types.includes(get.type2(info[2]))) {
					return false;
				}
				return event.filterCard(
					get.autoViewAs(
						{
							name: info[2],
							nature: info[3],
						},
						"unsure"
					),
					player,
					event
				);
			}).length;
		},
		chooseButton: {
			dialog(event, player) {
				const list = get.inpileVCardList(info => {
					const types = ["basic", "trick"].removeArray(player.getStorage("petaoge_used")).filter(i => player.hasCard(card => get.type2(card) === i, "he"));
					if (!types.includes(get.type2(info[2]))) {
						return false;
					}
					return event.filterCard(
						get.autoViewAs(
							{
								name: info[2],
								nature: info[3],
							},
							"unsure"
						),
						player,
						event
					);
				});
				return ui.create.dialog("韬戈", [list, "vcard"]);
			},
			filter(button, player) {
				return _status.event.getParent().filterCard(
					{
						name: button.link[2],
					},
					player,
					_status.event.getParent()
				);
			},
			check(button) {
				if (_status.event.getParent().type !== "phase") {
					return 1;
				}
				const player = get.player();
				if (["wugu", "zhulu_card", "yiyi", "lulitongxin", "lianjunshengyan", "diaohulishan"].includes(button.link[2])) {
					return 0;
				}
				return player.getUseValue({
					name: button.link[2],
					nature: button.link[3],
				});
			},
			backup(links, player) {
				return {
					link: links[0][2],
					filterCard(card) {
						return get.type2(card) === get.type2(lib.skill.petaoge_backup.link);
					},
					audio: "petaoge",
					popname: true,
					check(card) {
						return 8 - get.value(card);
					},
					position: "he",
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
					},
					log: false,
					async precontent(event, trigger, player) {
						player.logSkill("petaoge");
						player.addTempSkill("petaoge_used");
						player.markAuto("petaoge_used", [get.type2(event.result.card)]);
					},
				};
			},
			prompt(links, player) {
				return `将一张牌当做${get.translation(links[0][3]) || ""}${get.translation(links[0][2])}使用`;
			},
		},
		hiddenCard(player, name) {
			if (!lib.inpile.includes(name) || !player.countCards("he")) {
				return false;
			}
			const type = get.type2(name);
			return ["basic", "trick"].removeArray(player.getStorage("petaoge_used")).includes(type);
		},
		ai: {
			fireAttack: true,
			respondSha: true,
			respondShan: true,
			skillTagFilter(player) {
				if (!player.countCards("he") || player.getStorage("petaoge_used").includes("basic")) {
					return false;
				}
			},
			order: 7,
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
			backup: {},
			used: { charlotte: true, onremove: true },
		},
	},
	pezhenguan: {
		audio: 2,
		zhuSkill: true,
		forced: true,
		locked: false,
		trigger: {
			global: ["roundStart", "roundEnd"],
		},
		filter(event, player) {
			return game.hasPlayer(current => current !== player);
		},
		async content(event, trigger, player) {
			const groups = game
				.filterPlayer(current => current !== player)
				.sortBySeat()
				.map(current => current.group)
				.unique();
			while (groups.length) {
				const group = groups.shift();
				if (game.hasPlayer(current => current !== player && current.group === group)) {
					const result =
						game.countPlayer(current => current !== player && current.group === group) > 1
							? await player
									.chooseTarget({
										prompt2: `贞观：令一名${get.translation(group)}势力的其他角色摸一张牌`,
										filterTarget(card, player, target) {
											return target !== player && target.group === group;
										},
										forced: true,
										ai(target) {
											return get.attitude(get.player(), target);
										},
									})
									.forResult()
							: { bool: true, targets: game.filterPlayer(current => current !== player && current.group === group) };
					if (result?.bool && result.targets?.length) {
						const target = result.targets[0];
						player.line(target);
						await target.draw({ num: 1 });
					}
				}
			}
			const num = game.countGroup();
			await player.draw({ num: num });
		},
	},
};

export const translate = {
	pe_lishimin: "李世民",
	pepozhen: "破阵",
	pepozhen_info: `${get.poptip("rule_chihengji")}，你对其他角色造成伤害后，令其选择一项其本回合未选择的：1.你对其使用牌无次数距离限制；2.其交给你一个区域内的所有牌；3.其体力上限调整至1且失去所有技能。`,
	petaoge: "韬戈",
	petaoge_info: "每回合每种类别限一次，你可以将一张非装备牌当做同类别的牌使用。",
	pezhenguan: "贞观",
	pezhenguan_info: "主公技，每轮开始时或结束时，你令每种势力的一名其他角色摸一张牌，然后你摸X张牌（X为场上势力数）。",
};

export const characterTitle = {
	pe_lishimin: "天策上将",
};

export const rank = "ap";

export const rarity = "legend";
