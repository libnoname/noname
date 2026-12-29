import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xushao: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["pingjian"],
	},
};

export const skill = {
	pingjian: {
		initList() {
			game.initCharacterList();
		},
		init(player) {
			player.addSkill("pingjian_check");
			if (!player.storage.pingjian_check) {
				player.storage.pingjian_check = {};
			}
		},
		audio: 2,
		trigger: { player: ["damageEnd", "phaseJieshuBegin"] },
		frequent: true,
		async content(event, trigger, player) {
			if (Object.keys(player.storage.pingjian_check)?.length) {
				Object.keys(player.storage.pingjian_check).forEach(skill => {
					player.removeSkill(skill);
					const names = player.tempname && player.tempname.filter(i => get.character(i, 3)?.includes(skill));
					if (names) {
						get.nameList(player).forEach(name => {
							const { tempname } = get.character(name);
							if (tempname && Array.isArray(tempname)) {
								names.removeArray(tempname);
							}
						});
						game.broadcastAll((player, names) => player.tempname.removeArray(names), player, names);
					}
					delete player.storage.pingjian_check[skill];
				});
			}
			if (!_status.characterlist) {
				game.initCharacterList();
			}
			const allList = _status.characterlist.slice(0);
			game.countPlayer(current => {
				if (current.name && lib.character[current.name] && current.name.indexOf("gz_shibing") !== 0 && current.name.indexOf("gz_jun_") !== 0) {
					allList.add(current.name);
				}
				if (current.name1 && lib.character[current.name1] && current.name1.indexOf("gz_shibing") !== 0 && current.name1.indexOf("gz_jun_") !== 0) {
					allList.add(current.name1);
				}
				if (current.name2 && lib.character[current.name2] && current.name2.indexOf("gz_shibing") !== 0 && current.name2.indexOf("gz_jun_") !== 0) {
					allList.add(current.name2);
				}
			});
			const list = [];
			const skills = [];
			const map = [];
			allList.randomSort();
			const triggerName = event.triggername;
			for (const name of allList) {
				if (name.indexOf("zuoci") !== -1 || name.indexOf("xushao") !== -1) {
					continue;
				}
				const characterSkills = lib.character[name][3];
				for (const skill of characterSkills) {
					if (player.getStorage("pingjian").includes(skill)) {
						continue;
					}
					if (player.hasSkill(skill, null, null, false)) {
						continue;
					}
					if (skills.includes(skill)) {
						list.add(name);
						if (!map[name]) {
							map[name] = [];
						}
						map[name].push(skill);
						skills.add(skill);
						continue;
					}
					const expandedSkills = [skill];
					game.expandSkills(expandedSkills);
					for (const expandedSkill of expandedSkills) {
						const info = lib.skill[expandedSkill];
						if (get.is.zhuanhuanji(expandedSkill, player)) {
							continue;
						}
						if (!info || !info.trigger || !info.trigger.player || info.silent || info.limited || info.juexingji || info.hiddenSkill || info.dutySkill || (info.zhuSkill && !player.isZhu2())) {
							continue;
						}
						if (info.trigger.player === triggerName || (Array.isArray(info.trigger.player) && info.trigger.player.includes(triggerName))) {
							if (info.ai && (info.ai.combo || info.ai.notemp || info.ai.neg)) {
								continue;
							}
							if (info.init) {
								continue;
							}
							if (info.filter) {
								try {
									const bool = info.filter(trigger, player, triggerName);
									if (!bool) {
										continue;
									}
								} catch (e) {
									continue;
								}
							}
							list.add(name);
							if (!map[name]) {
								map[name] = [];
							}
							map[name].push(skill);
							skills.add(skill);
							break;
						}
					}
				}
				if (list.length > 2) {
					break;
				}
			}
			if (!skills.length) {
				return;
			}
			event.list = list;
			const result = await player
				.chooseControl({ controls: skills })
				.set("dialog", ["评鉴：请选择尝试发动的技能", [list, "character"]])
				.forResult();
			player.markAuto("pingjian", [result.control]);
			player.addTempSkill(result.control);
			player.storage.pingjian_check[result.control] = trigger.name === "damage" ? trigger : "phaseJieshu";
			const name = event.list.find(name => lib.character[name][3].includes(result.control));
			// if(name) lib.skill.rehuashen.createAudio(name,result.control,'xushao');
			if (name) {
				game.broadcastAll((player, name) => player.tempname.add(name), player, name);
			}
		},
		group: "pingjian_use",
		phaseUse_special: [],
		ai: { threaten: 5 },
	},
	pingjian_use: {
		audio: "pingjian",
		enable: "phaseUse",
		usable: 1,
		manualConfirm: true,
		sourceSkill: "pingjian",
		prompt: () => lib.translate.pingjian_info,
		async content(event, trigger, player) {
			if (Object.keys(player.storage.pingjian_check)?.length) {
				Object.keys(player.storage.pingjian_check).forEach(skill => {
					player.removeSkill(skill);
					const names = player.tempname && player.tempname.filter(i => get.character(i, 3)?.includes(skill));
					if (names) {
						get.nameList(player).forEach(name => {
							const { tempname } = get.character(name);
							if (tempname && Array.isArray(tempname)) {
								names.removeArray(tempname);
							}
						});
						game.broadcastAll((player, names) => player.tempname.removeArray(names), player, names);
					}
					delete player.storage.pingjian_check[skill];
				});
			}
			const list = [];
			const skills = [];
			const map = [];
			const phaseUseEvent = event.getParent(2);
			if (!_status.characterlist) {
				game.initCharacterList();
			}
			const allList = _status.characterlist.slice(0);
			game.countPlayer(current => {
				if (current.name && lib.character[current.name] && current.name.indexOf("gz_shibing") !== 0 && current.name.indexOf("gz_jun_") !== 0) {
					allList.add(current.name);
				}
				if (current.name1 && lib.character[current.name1] && current.name1.indexOf("gz_shibing") !== 0 && current.name1.indexOf("gz_jun_") !== 0) {
					allList.add(current.name1);
				}
				if (current.name2 && lib.character[current.name2] && current.name2.indexOf("gz_shibing") !== 0 && current.name2.indexOf("gz_jun_") !== 0) {
					allList.add(current.name2);
				}
			});
			allList.randomSort();
			for (const name of allList) {
				if (name.indexOf("zuoci") !== -1 || name.indexOf("xushao") !== -1) {
					continue;
				}
				const characterSkills = lib.character[name][3];
				for (const skill of characterSkills) {
					if (player.getStorage("pingjian").includes(skill)) {
						continue;
					}
					if (player.hasSkill(skill, null, null, false)) {
						continue;
					}
					if (get.is.locked(skill, player)) {
						continue;
					}
					const skillInfoText = get.plainText(lib.translate[`${skill}_info`] || "");
					if (skills.includes(skill) || (skillInfoText.includes("当你于出牌阶段") && !skillInfoText.includes("当你于出牌阶段外"))) {
						list.add(name);
						map[name] ??= [];
						map[name].push(skill);
						skills.add(skill);
						continue;
					}
					const expandedSkills = [skill];
					game.expandSkills(expandedSkills);
					for (const expandedSkill of expandedSkills) {
						const skillInfo = lib.skill[expandedSkill];
						if (get.is.zhuanhuanji(expandedSkill, player)) {
							continue;
						}
						if (!skillInfo || !skillInfo.enable || skillInfo.charlotte || skillInfo.limited || skillInfo.juexingji || skillInfo.hiddenSkill || skillInfo.dutySkill || (skillInfo.zhuSkill && !player.isZhu2())) {
							continue;
						}
						if (skillInfo.enable === "phaseUse" || (Array.isArray(skillInfo.enable) && skillInfo.enable.includes("phaseUse")) || skillInfo.enable === "chooseToUse" || (Array.isArray(skillInfo.enable) && skillInfo.enable.includes("chooseToUse"))) {
							if (skillInfo.ai && (skillInfo.ai.combo || skillInfo.ai.notemp || skillInfo.ai.neg)) {
								continue;
							}
							if (skillInfo.init || skillInfo.onChooseToUse) {
								continue;
							}
							if (skillInfo.filter) {
								try {
									const bool = skillInfo.filter(phaseUseEvent, player);
									if (!bool) {
										continue;
									}
								} catch (e) {
									continue;
								}
							} else if (skillInfo.viewAs && typeof skillInfo.viewAs !== "function") {
								try {
									if (phaseUseEvent.filterCard && !phaseUseEvent.filterCard(skillInfo.viewAs, player, phaseUseEvent)) {
										continue;
									}
									if (skillInfo.viewAsFilter && skillInfo.viewAsFilter(player) === false) {
										continue;
									}
								} catch (e) {
									continue;
								}
							}
							list.add(name);
							if (!map[name]) {
								map[name] = [];
							}
							map[name].push(skill);
							skills.add(skill);
							break;
						}
					}
				}
				if (list.length > 2) {
					break;
				}
			}
			if (!skills.length) {
				return;
			}
			event.list = list;
			const result = await player
				.chooseControl({ controls: skills })
				.set("dialog", ["评鉴：请选择尝试发动的技能", [list, "character"]])
				.forResult();
			player.markAuto("pingjian", [result.control]);
			player.addTempSkill(result.control);
			player.storage.pingjian_check[result.control] = "phaseUse";
			const name = event.list.find(name => lib.character[name][3].includes(result.control));
			// if(name) lib.skill.rehuashen.createAudio(name,result.control,'xushao');
			if (name) {
				game.broadcastAll((player, name) => player.tempname.add(name), player, name);
			}
		},
		ai: { order: 12, result: { player: 1 } },
	},
	pingjian_check: {
		charlotte: true,
		trigger: { player: ["useSkill", "logSkillBegin"] },
		sourceSkill: "pingjian",
		filter(event, player) {
			const info = get.info(event.skill);
			if (info && info.charlotte) {
				return false;
			}
			const skill = get.sourceSkillFor(event);
			return player.storage.pingjian_check[skill];
		},
		direct: true,
		firstDo: true,
		priority: Infinity,
		async content(event, trigger, player) {
			const skill = get.sourceSkillFor(trigger);
			player.removeSkill(skill);
			const names = player.tempname && player.tempname.filter(i => get.character(i, 3)?.includes(skill));
			if (names) {
				get.nameList(player).forEach(name => {
					const { tempname } = get.character(name);
					if (tempname && Array.isArray(tempname)) {
						names.removeArray(tempname);
					}
				});
				game.broadcastAll((player, names) => player.tempname.removeArray(names), player, names);
			}
			delete player.storage.pingjian_check[skill];
		},
		group: "pingjian_check2",
	},
	pingjian_check2: {
		charlotte: true,
		trigger: { player: ["phaseUseEnd", "damageEnd", "phaseJieshuBegin"] },
		sourceSkill: "pingjian",
		filter(event, player) {
			return Object.keys(player.storage.pingjian_check).find(skill => {
				if (event.name !== "damage") {
					return player.storage.pingjian_check[skill] === event.name;
				}
				return player.storage.pingjian_check[skill] === event;
			});
		},
		direct: true,
		lastDo: true,
		priority: -Infinity,
		async content(event, trigger, player) {
			const skills = Object.keys(player.storage.pingjian_check).filter(skill => {
				if (trigger.name !== "damage") {
					return player.storage.pingjian_check[skill] === trigger.name;
				}
				return player.storage.pingjian_check[skill] === trigger;
			});
			player.removeSkill(skills);
			const names = player.tempname && player.tempname.filter(i => skills.some(skill => get.character(i, 3)?.includes(skill)));
			if (names) {
				get.nameList(player).forEach(name => {
					const { tempname } = get.character(name);
					if (tempname && Array.isArray(tempname)) {
						names.removeArray(tempname);
					}
				});
				game.broadcastAll((player, names) => player.tempname.removeArray(names), player, names);
			}
			for (const skill of skills) {
				delete player.storage.pingjian_check[skill];
			}
		},
	},
};

export const translate = {
	xushao: "许劭",
	pingjian: "评荐",
	pingjian_use: "评荐",
	pingjian_info: "结束阶段开始时/当你受到伤害后/出牌阶段限一次，你可以令系统随机检索出三张拥有发动时机为结束阶段开始时/当你受到伤害后/出牌阶段的技能的武将牌。然后你可以选择尝试发动其中一个技能。每个技能每局游戏只能选择一次。",
	"#pingjian1": "识人读心，评荐推达。",
	"#pingjian2": "月旦雅评，试论天下。",
	"#xushao:die": "守节好耻，不可逡巡……",
};

export const characterTitle = {
	xushao: "识人读心",
};

export const characterIntro = {
	xushao: "许劭（150年—195年），字子将。汝南平舆（今河南平舆县射桥镇）人。东汉末年著名人物评论家。据说他每月都要对当时人物进行一次品评，人称为“月旦评”。曾任汝南郡功曹，后南渡投靠扬州刺史刘繇。刘繇被孙策击败后，许劭随其逃往豫章郡，并在豫章去世。",
};

export const rank = "a";

export const rarity = "legend";
