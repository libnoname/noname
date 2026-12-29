import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_xushao: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["sbyingmen", "sbpingjian"],
	},
};

export const skill = {
	//江山如故·起
	sbyingmen: {
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		forced: true,
		filter(event, player) {
			return event.name != "phase" || game.phaseNumber == 0;
		},
		async content(event, trigger, player) {
			if (!_status.characterlist) {
				game.initCharacterList();
			}
			let characters = _status.characterlist.randomRemove(4);
			lib.skill.sbyingmen.addVisitors(characters, player);
			game.delayx();
		},
		ai: {
			combo: "sbpingjian",
		},
		group: "sbyingmen_reload",
		subSkill: {
			reload: {
				trigger: { player: "phaseBegin" },
				forced: true,
				async content(event, trigger, player) {
					if (!_status.characterlist) {
						game.initCharacterList();
					}
					const num = player.getStorage("sbyingmen").length;
					if (num > 0) {
						const result = await player
							.chooseButton(["盈门：是否移去任意名访客？", [player.getStorage("sbyingmen"), "character"]], [1, num])
							.set("ai", button => {
								return Math.random() > 0.8;
							})
							.forResult();
						if (result?.bool && result.links?.length) {
							lib.skill.sbyingmen.removeVisitors(result.links, player);
							game.log(player, "移去了", "#y" + get.translation(result.links));
						}
					}
					const characters = _status.characterlist.randomRemove(4 - player.getStorage("sbyingmen").length);
					if (characters.length) {
						lib.skill.sbyingmen.addVisitors(characters, player);
					}
					await game.delayx();
				},
			},
		},
		getSkills(characters, player) {
			let skills = [];
			for (let name of characters) {
				if (Array.isArray(get.character(name).skills)) {
					for (let skill of get.character(name).skills) {
						let list = get.skillCategoriesOf(skill, player);
						list.remove("锁定技");
						if (list.length > 0) {
							continue;
						}
						let info = get.info(skill);
						if (info && (!info.unique || info.gainable)) {
							// lib.skill.rehuashen.createAudio(name,skill,'jsrg_xushao');
							skills.add(skill);
						}
					}
				}
			}
			return skills;
		},
		addVisitors(characters, player) {
			player.addSkillBlocker("sbyingmen");
			game.log(player, "将", "#y" + get.translation(characters), "加入了", "#g“访客”");
			game.broadcastAll(
				function (player, characters) {
					player.tempname.addArray(characters);
					player.$draw(
						characters.map(function (name) {
							let cardname = "huashen_card_" + name;
							lib.card[cardname] = {
								fullimage: true,
								image: "character:" + name,
							};
							lib.translate[cardname] = get.rawName2(name);
							return game.createCard(cardname, " ", " ");
						}),
						"nobroadcast"
					);
				},
				player,
				characters
			);
			player.markAuto("sbyingmen", characters);
			let storage = player.getStorage("sbyingmen");
			let skills = lib.skill.sbyingmen.getSkills(storage, player);
			player.addInvisibleSkill(skills);
		},
		removeVisitors(characters, player) {
			let skills = lib.skill.sbyingmen.getSkills(characters, player);
			let characters2 = player.getStorage("sbyingmen").slice(0);
			characters2.removeArray(characters);
			skills.removeArray(lib.skill.sbyingmen.getSkills(characters2, player));
			if (Array.isArray(player.tempname)) {
				game.broadcastAll((player, characters) => player.tempname.removeArray(characters), player, characters);
			}
			player.unmarkAuto("sbyingmen", characters);
			_status.characterlist.addArray(characters);
			player.removeInvisibleSkill(skills);
		},
		onremove(player, skill) {
			lib.skill.sbyingmen.removeVisitors(player.getStorage("sbyingmen"), player);
			player.removeSkillBlocker("sbyingmen");
		},
		skillBlocker(skill, player) {
			if (!player.invisibleSkills.includes(skill) || skill == "sbpingjian" || skill == "sbyingmen") {
				return false;
			}
			player.removeSkillBlocker("sbyingmen");
			const bool = !player.hasSkill("sbpingjian");
			player.addSkillBlocker("sbyingmen");
			return bool;
		},
		marktext: "客",
		intro: {
			name: "访客",
			mark(dialog, storage, player) {
				if (!storage || !storage.length) {
					return "当前没有“访客”";
				}
				dialog.addSmall([storage, "character"]);
				let skills = lib.skill.sbyingmen.getSkills(storage, player);
				if (skills.length) {
					dialog.addText("<li>当前可用技能：" + get.translation(skills), false);
				}
			},
		},
	},
	sbpingjian: {
		trigger: { player: ["useSkill", "logSkillBegin"] },
		forced: true,
		locked: false,
		filter(event, player) {
			let skill = get.sourceSkillFor(event);
			return player.invisibleSkills.includes(skill) && lib.skill.sbyingmen.getSkills(player.getStorage("sbyingmen"), player).includes(skill);
		},
		async content(event, trigger, player) {
			const visitors = player.getStorage("sbyingmen").slice(0);
			const drawers = visitors.filter(function (name) {
				return get.character(name).skills?.includes(get.sourceSkillFor(trigger));
			});
			event.drawers = drawers;
			const dialog = ["评鉴：请选择移去一张“访客”"];
			if (drawers.length) {
				dialog.push('<div class="text center">如果移去' + get.translation(drawers) + "，则你摸一张牌</div>");
			}
			dialog.push([visitors, "character"]);
			const result = await player.chooseButton(dialog, true).set("direct", true).forResult();
			if (result?.bool) {
				lib.skill.sbyingmen.removeVisitors(result.links, player);
				game.log(player, "移去了", "#y" + get.translation(result.links[0]));
				if (event.drawers.includes(result.links[0])) {
					player.addTempSkill("sbpingjian_draw");
					player.markAuto("sbpingjian_draw", [trigger.skill]);
				}
			}
		},
		group: "sbpingjian_trigger",
		subSkill: {
			draw: {
				charlotte: true,
				onremove: true,
				trigger: { player: ["useSkillAfter", "logSkill"] },
				forced: true,
				popup: false,
				filter(event, player) {
					return player.getStorage("sbpingjian_draw").includes(event.skill);
				},
				async content(event, trigger, player) {
					player.unmarkAuto(event.name, [trigger.skill]);
					await player.draw();
					if (!player.getStorage(event.name).length) {
						player.removeSkill(event.name);
					}
				},
			},
			trigger: {
				trigger: { player: "triggerInvisible" },
				forced: true,
				forceDie: true,
				popup: false,
				charlotte: true,
				priority: 10,
				filter(event, player) {
					if (event.revealed) {
						return false;
					}
					let info = get.info(event.skill);
					if (info.charlotte) {
						return false;
					}
					let skills = lib.skill.sbyingmen.getSkills(player.getStorage("sbyingmen"), player);
					game.expandSkills(skills);
					return skills.includes(event.skill);
				},
				async content(event, trigger, player) {
					let result;
					if (get.info(trigger.skill).silent) {
						return;
					} else {
						const info = get.info(trigger.skill);
						// 这里的trigger（event._trigger）即是content.createTrigger的event
						const evt = trigger,
							evtTrigger = evt._trigger;
						let str;
						let check = info.check;
						// 照抄content.createTrigger的技能提示部分
						if (info.prompt) {
							str = info.prompt;
						} else {
							if (typeof info.logTarget == "string") {
								str = get.prompt(evt.skill, evtTrigger[info.logTarget], player);
							} else if (typeof info.logTarget == "function") {
								const logTarget = info.logTarget(evtTrigger, player, evt.triggername, evt.indexedData);
								if (get.itemtype(logTarget)?.indexOf("player") == 0) {
									str = get.prompt(evt.skill, logTarget, player);
								}
							} else {
								str = get.prompt(evt.skill, null, player);
							}
						}
						if (typeof str == "function") {
							str = str(evtTrigger, player, evt.triggername, evt.indexedData);
						}
						let next = player.chooseBool("评鉴：" + str);
						next.set("yes", !info.check || info.check(evtTrigger, player, evt.triggername, evt.indexedData));
						next.set("hsskill", evt.skill);
						next.set("forceDie", true);
						next.set("ai", function () {
							return _status.event.yes;
						});
						if (typeof info.prompt2 == "function") {
							next.set("prompt2", info.prompt2(evtTrigger, player, evt.triggername, evt.indexedData));
						} else if (typeof info.prompt2 == "string") {
							next.set("prompt2", info.prompt2);
						} else if (info.prompt2 != false) {
							if (lib.dynamicTranslate[evt.skill]) {
								next.set("prompt2", lib.dynamicTranslate[evt.skill](player, evt.skill));
							} else if (lib.translate[evt.skill + "_info"]) {
								next.set("prompt2", lib.translate[evt.skill + "_info"]);
							}
						}
						if (trigger.skillwarn) {
							if (next.prompt2) {
								next.set("prompt2", '<span class="thundertext">' + trigger.skillwarn + "。</span>" + next.prompt2);
							} else {
								next.set("prompt2", trigger.skillwarn);
							}
						}
						result = await next.forResult();
					}
					if (result?.bool) {
						if (!get.info(trigger.skill).cost) {
							trigger.revealed = true;
						}
					} else {
						trigger.untrigger();
						trigger.cancelled = true;
					}
				},
			},
		},
		ai: { combo: "sbyingmen" },
	},
};

export const translate = {
	jsrg_xushao: "起许劭",
	jsrg_xushao_prefix: "起",
	sbyingmen: "盈门",
	sbyingmen_info: "锁定技。①游戏开始时，你将武将牌堆中随机四张武将牌置于你的武将牌上，称为“访客”。②回合开始时，你可选择是否移去任意张”访客“，然后若你的“访客”数小于4，你随机从武将牌堆中将“访客”补至四张。",
	sbpingjian: "评鉴",
	sbpingjian_info: "你可以于满足你“访客”上的一个无技能标签或仅有锁定技标签的技能条件的时机发动此技能，然后你选择移去一张“访客”。若移去的是本次发动技能的“访客”，则你于此技能结算结束时摸一张牌。",
};

export const characterTitle = {
	jsrg_xushao: "识人读心",
};

export const characterFilter = {
	jsrg_xushao(mode) {
		return mode != "guozhan";
	},
};

export const rank = "c";

export const rarity = "rare";
