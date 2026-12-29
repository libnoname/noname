import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	guānning: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["dcxiuwen", "longsong"],
	},
};

export const skill = {
	//关宁
	dcxiuwen: {
		audio: 2,
		trigger: { player: "useCard" },
		filter(event, player) {
			return !player.getStorage("dcxiuwen").includes(event.card.name);
		},
		frequent: true,
		async content(event, trigger, player) {
			player.markAuto("dcxiuwen", [trigger.card.name]);
			await player.draw();
		},
		intro: { content: "已使用：$" },
	},
	oldlongsong: {
		audio: "dclongsong",
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			return player.hasCards("h");
		},
		getSkills(target, player, trigger) {
			return target.getSkills(null, false).filter(skill => {
				const skills = game.expandSkills([skill]);
				return skills.some(skillx => {
					const info = get.info(skillx);
					if (!info || !info.enable || (info.usable && !(info.usable >= 1))) {
						return false;
					}
					if (info.enable !== "phaseUse" && (!Array.isArray(info.enable) || !info.enable.includes("phaseUse"))) {
						return false;
					}
					if (info.viewAs && info.usable && info.usable !== 1) {
						return false;
					}
					if (info.juexingji || info.hiddenSkill || info.charlotte || info.limited || info.dutySkill) {
						return false;
					}
					if ((!info.usable || info.usable > 1) && info.filter) {
						let bool1;
						let bool2;
						let bool3;
						try {
							bool1 = info.filter(trigger, player);
							const num = player.getStat().skill[skillx];
							player.getStat().skill[skillx] = 1;
							bool2 = info.filter(trigger, player);
							if (!num) {
								delete player.getStat().skill[skillx];
							} else {
								player.getStat().skill[skillx] = num;
							}
							bool3 = !(bool1 && !bool2);
						} catch (e) {
							console.trace(e);
						}
						if (!bool1 && !bool2 && get.skillInfoTranslation(skill, player).indexOf("出牌阶段限一次") === -1) {
							return false;
						}
						if ((bool1 || bool2) && bool3) {
							return false;
						}
					}
					return true;
				});
			});
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCardTarget({
					filterCard: true,
					selectCard: 1,
					filterTarget(card, player, target) {
						return player !== target;
					},
					ai1(card) {
						return 6 - get.value(card);
					},
					ai2(target) {
						const att = get.attitude(_status.event.player, target);
						const trigger = _status.event.getTrigger();
						const player = _status.event.player;
						return lib.skill.oldlongsong.getSkills(target, player, trigger).length * 3 + att / 3;
					},
					prompt: get.prompt2(event.skill),
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			player.line(target, "green");
			await player.give(event.cards, target);
			const skills = lib.skill.oldlongsong.getSkills(target, player, trigger);
			if (!skills.length) {
				return;
			}
			if (!event.isMine() && !event.isOnline()) {
				await game.delayx();
			}
			target.disableSkill("oldlongsong_back", skills);
			target.markAuto("oldlongsong_back", skills);
			target.addTempSkill("oldlongsong_back", ["phaseUseAfter", "phaseAfter"]);
			const skillNames = skills.map(skill => `【${get.translation(skill)}】`).join("、");
			game.log(target, "的技能", `#g${skillNames}`, "失效了");
			// game.log(player,'获得了技能','#g'+str);
			for (const skill of skills) {
				player.addTempSkills(skill, ["phaseUseAfter", "phaseAfter"]);
			}
		},
		ai: { expose: 0.2 },
		subSkill: {
			back: {
				charlotte: true,
				onremove(player, skill) {
					const skills = player.getStorage("oldlongsong_back");
					for (const key of skills) {
						game.log(player, "恢复了技能", `#g【${get.translation(key)}】`);
						delete player.storage[key];
					}
					player.enableSkill(skill);
					player.popup(skills, "thunder");
				},
			},
		},
	},
	dclongsong: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			return player.hasCards("h");
		},
		getSkills(target, skills) {
			return (target && !skills ? target.getSkills(null, false) : skills).filter(skill => {
				const description = get.skillInfoTranslation(skill, target);
				if (description.indexOf("当你于出牌阶段") !== -1) {
					return true;
				}
				const expandedSkills = game.expandSkills([skill]);
				return expandedSkills.some(skillx => {
					const info = get.info(skillx);
					if (!info || !info.enable) {
						return false;
					}
					if (info.enable !== "phaseUse" && info.enable !== "chooseToUse" && (!Array.isArray(info.enable) || (!info.enable.includes("phaseUse") && !info.enable.includes("chooseToUse")))) {
						return false;
					}
					if (info.juexingji || info.hiddenSkill || info.charlotte || info.limited || info.dutySkill) {
						return false;
					}
					if (info.ai && info.ai.notemp) {
						return false;
					}
					return true;
				});
			});
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCardTarget({
					filterCard: { color: "red" },
					selectCard: 1,
					position: "he",
					filterTarget(card, player, target) {
						return player !== target;
					},
					ai1(card) {
						return 6 - get.value(card);
					},
					ai2(target) {
						const att = get.attitude(_status.event.player, target);
						return lib.skill.dclongsong.getSkills(target).length * 2 + att / 2.5;
					},
					prompt: get.prompt2(event.skill),
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			player.line(target, "green");
			await player.give(event.cards, target);
			const skills = lib.skill.dclongsong.getSkills(target);
			if (!skills.length) {
				return;
			}
			if (!event.isMine() && !event.isOnline()) {
				await game.delayx();
			}
			target.disableSkill("dclongsong_back", skills);
			target.markAuto("dclongsong_back", skills);
			player.addTempSkill("dclongsong_remove", ["phaseUseAfter", "phaseAfter"]);
			player.markAuto("dclongsong_remove", skills);
			target.addTempSkill("dclongsong_back", ["phaseUseAfter", "phaseAfter"]);
			const skillNames = skills.map(skill => `【${get.translation(skill)}】`).join("、");
			game.log(target, "的技能", `#g${skillNames}`, "失效了");
			// game.log(player,'获得了技能','#g'+str);
			for (const skill of skills) {
				player.addTempSkills(skill, ["phaseUseAfter", "phaseAfter"]);
			}
		},
		ai: { expose: 0.2 },
		subSkill: {
			back: {
				charlotte: true,
				onremove(player, skill) {
					const skills = player.getStorage("dclongsong_back");
					for (const key of skills) {
						game.log(player, "恢复了技能", `#g【${get.translation(key)}】`);
						//delete player.storage[key];
					}
					player.enableSkill(skill);
					player.popup(skills, "thunder");
				},
			},
			remove: {
				trigger: { player: ["useSkill", "logSkillBegin"] },
				forced: true,
				charlotte: true,
				popup: false,
				onremove: true,
				filter(event, player) {
					const skill = get.sourceSkillFor(event);
					return player.getStorage("dclongsong_remove").includes(skill) && !player.getStockSkills(false, true).includes(skill);
				},
				async content(event, trigger, player) {
					const skill = get.sourceSkillFor(trigger);
					await player.removeSkills(skill);
					player.unmarkAuto("dclongsong_remove", [skill]);
				},
			},
		},
	},
	longsong: {
		audio: "dclongsong",
		trigger: { player: "phaseUseBegin" },
		getSkills(skills, len) {
			skills = skills.filter(skill => {
				let str = get.skillInfoTranslation(skill, get.event().player);
				if (str.indexOf("当你于出牌阶段外") != -1) {
					return false;
				}
				if (str.indexOf("当你于出牌阶段") != -1) {
					return true;
				}
				let ss = game.expandSkills([skill]);
				if (
					ss.some(skillx => {
						let info = get.info(skillx);
						if (!info || !info.enable) {
							return false;
						}
						if (info.enable != "phaseUse" && info.enable != "chooseToUse" && (!Array.isArray(info.enable) || (!info.enable.includes("phaseUse") && !info.enable.includes("chooseToUse")))) {
							return false;
						}
						if (info.juexingji || info.hiddenSkill || info.charlotte || info.limited || info.dutySkill) {
							return false;
						}
						if (info.ai && info.ai.notemp) {
							return false;
						}
						return true;
					})
				) {
					return true;
				}
				return false;
			});
			if (len && !skills.length) {
				if (!_status.characterlist) {
					game.initCharacterList();
				}
				let allList = _status.characterlist.slice(0);
				allList.randomSort();
				for (const name of allList) {
					const curSkills = lib.character[name][3];
					const filteredSkills = lib.skill.longsong.getSkills(curSkills);
					if (filteredSkills.length > 0) {
						return filteredSkills.randomGets(1);
					}
				}
			}
			return skills;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCardTarget({
					prompt: get.prompt2(event.skill),
					filterTarget(card, player, target) {
						if (target === player) {
							return false;
						}
						const skills = lib.skill.longsong.getSkills(target.getSkills(null, false)).map(skill => get.translation(skill));
						if (skills.length) {
							target.prompt(skills.join("<br>"));
						}
						return true;
					},
					filterCard: { color: "red" },
					selectCard: [0, 1],
					ai1(card) {
						const ai2 = get.event().ai2;
						if (
							game.hasPlayer(current => {
								return ai2(current) > 0;
							})
						) {
							return -1 - get.value(card);
						}
						return 6 - get.value(card);
					},
					ai2(target) {
						const player = get.event().player,
							att = get.attitude(player, target);
						if (att > 0 && !target.hasGainableCards(player, "he")) {
							return 0;
						}
						return lib.skill.longsong.getSkills(target.getSkills(null, false)).length + (att > 0 ? 0 : Math.max(0, get.effect(target, { name: "shunshou_copy2" }, player, player)));
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0],
				cards = event.cards,
				gainableCards = target.getGainableCards(player, "he").filter(card => get.color(card) == "red");
			if (cards) {
				await player.give(cards, target);
			} else {
				if (gainableCards.length) {
					await player.gain(gainableCards.randomGet(), target, "giveAuto", "bySelf");
				} else {
					player.popup("杯具");
					player.chat("无牌可得？！");
					game.log("但是", target, "没有红色牌可被" + get.translation(player) + "获得！");
				}
			}
			let skills = lib.skill.longsong.getSkills(target.getSkills(null, false), true);
			if (!event.isMine() && !event.isOnline()) {
				await game.delayx();
			}
			if (!skills.length) {
				return;
			}
			let skill;
			if (skills.length == 1) {
				skill = skills[0];
			} else {
				skill = (
					await player
						.chooseControl(skills)
						.set(
							"choiceList",
							skills.map(i => {
								return '<div class="skill">' + (lib.translate[i + "_ab"] || lib.translate[i]) + "</div><div>" + get.skillInfoTranslation(i, player, false) + "</div>";
							})
						)
						.set("displayIndex", false)
						.set("prompt", "龙诵：请选择你要获得的技能")
						.set("ai", () => {
							var list = _status.event.controls.slice();
							return list.sort((a, b) => {
								return get.skillRank(b, "in") - get.skillRank(a, "in");
							})[0];
						})
						.forResult()
				).control;
			}
			player.addTempSkill("dclongsong_remove", ["phaseUseAfter", "phaseAfter"]);
			player.markAuto("dclongsong_remove", [skill]);
			await player.addTempSkills(skill, ["phaseUseAfter", "phaseAfter"]);
		},
	},
	//伏完
	dcmoukui: {
		audio: "moukui",
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			return event.card?.name == "sha" && event.isFirstTarget;
		},
		async cost(event, trigger, player) {
			const result = await player
				.chooseButton([
					get.prompt(event.skill),
					[
						[
							["draw", "摸一张牌"],
							["discard", "弃置" + (trigger.targets.length == 1 ? get.translation(trigger.targets[0]) : "一名目标角色") + "的一张牌"],
						],
						"textbutton",
					],
				])
				.set("filterButton", button => {
					const player = get.player();
					if (
						button.link == "discard" &&
						_status.event.getTrigger().targets.every(target => {
							return !target.hasDiscardableCards(player, "he");
						})
					) {
						return false;
					}
					return true;
				})
				.set("ai", button => {
					const player = get.player();
					if (
						button.link == "discard" &&
						_status.event.getTrigger().targets.every(target => {
							return get.effect(target, { name: "guohe_copy2" }, player, player) <= 0;
						})
					) {
						return 0;
					}
					return 1;
				})
				.set("selectButton", [1, 2])
				.forResult();
			event.result = {
				bool: result?.bool,
				cost_data: result?.links,
			};
		},
		async content(event, trigger, player) {
			const choices = event.cost_data;
			if (choices.includes("draw")) {
				game.log(player, "选择了", "#y选项一");
				await player.draw();
			}
			if (choices.includes("discard")) {
				game.log(player, "选择了", "#y选项二");
				const targets = trigger.targets.filter(current => current.hasDiscardableCards(player, "he"));
				if (!targets.length) {
					return;
				}
				const reult =
					targets.length == 1
						? { bool: true, targets }
						: await player
								.chooseTarget("谋溃：弃置一名目标角色的一张牌", true, (card, player, target) => {
									return get.event().targets?.includes(target);
								})
								.set("targets", targets)
								.set("ai", target => {
									const player = get.player();
									return get.effect(target, { name: "guohe_copy2" }, player, player);
								})
								.forResult();
				if (reult?.bool) {
					const target = reult.targets[0];
					await player.discardPlayerCard(target, true, "he").set("boolline", true);
					if (choices.includes("draw")) {
						player.addTempSkill(event.name + "_conseq");
						player.markAuto(event.name + "_conseq", [[trigger.card, target]]);
					}
				}
			}
		},
		subSkill: {
			conseq: {
				charlotte: true,
				onremove: true,
				trigger: { global: ["shaMiss", "useCardToExcluded", "eventNeutralized", "shaCancelled"] },
				filter(event, player) {
					if (!event.card) {
						return false;
					}
					if (!player.getStorage("dcmoukui_conseq").some(([card, target]) => event.card == card && target?.isIn())) {
						return false;
					}
					return true;
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					let list = player.getStorage(event.name).filter(([card, target]) => trigger.card == card);
					player.unmarkAuto(event.name, list);
					if (!player.getStorage(event.name).length) {
						player.removeSkill(event.name);
					}
					list = list.filter(([card, target]) => target?.isIn()).map(item => item[1]);
					for (const target of list.sortBySeat()) {
						if (!target.isIn()) {
							continue;
						}
						await game.delayx();
						await target.discardPlayerCard(player, true, "he").set("boolline", true);
					}
				},
			},
		},
	},
};

export const translate = {
	dcmoukui: "谋溃",
	dcmoukui_info: "当你使用【杀】指定第一个目标后，你可以选择任意项：1.摸一张牌；2.弃置其中一个目标角色一张牌。若你均选择，当此【杀】被无效后或被抵消后，该角色弃置你一张牌。",
	guānning: "关宁",
	dcxiuwen: "修文",
	dcxiuwen_info: "当你使用牌时，若你未记录此牌牌名，你可以记录之并摸一张牌。",
	oldlongsong: "龙诵",
	oldlongsong_info: "出牌阶段开始时，你可以将一张手牌交给一名其他角色。然后其须选择其所有的发动时机为出牌阶段内的空闲时间点且你至多能于此阶段发动一次的技能，其于此阶段这些技能失效，你获得这些技能。",
	dclongsong: "龙诵",
	dclongsong_info: "出牌阶段开始时，你可以将一张红色牌交给一名其他角色。然后其须选择其所有的发动时机包含“出牌阶段”的技能，其于此阶段这些技能失效，你获得这些技能且至多可以发动一次。",
	longsong: "龙诵",
	longsong_info: "出牌阶段开始时，你可以交给或获得一名其他角色一张红色牌，然后你本阶段获得其发动时机包含“出牌阶段”的一项技能且至多可以发动一次。若其没有符合条件的技能，则改为随机获得一个满足条件的技能。",
	"#dcxiuwen1": "书生笔下三尺剑，毫锋可杀人。",
	"#dcxiuwen2": "吾以书执剑，可斩世间魍魉。",
	"#dclongsong1": "百家诸子，且听九霄龙吟。",
	"#dclongsong2": "朗朗书声，岂虚于刀斧铮鸣。",
	"#guānning:die": "为国捐生，虽死无憾……",
};

export const characterTitle = {
	guānning: "承义秉文",
};

export const characterIntro = {
	guānning: "关宁，《三国演义》的虚构人物，为关定之子，关平的哥哥，学文。关羽前往冀州寻找刘备时曾居于关定庄，关定命关宁、关平二子出拜。后关羽同刘备回到关定庄时，关羽向刘备介绍关宁、关平二人，关定即提出让关平拜关羽为义父。",
};

export const rank = "a";

export const rarity = "epic";
