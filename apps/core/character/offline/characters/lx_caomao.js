import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	lx_caomao: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["lxqianlong", "lxweitong"],
		isZhugong: true,
		dieAudios: ["mb_caomao"],
	},
};

export const skill = {
	//曹髦
	lxqianlong: {
		audio: "mbqianlong",
		persevereSkill: true,
		forced: true,
		locked: false,
		keepSkill: true,
		derivation: ["lxjuejin", "lxwuhui"],
		trigger: {
			player: "enterGame",
			global: "phaseBefore",
		},
		filter(event, player) {
			return event.name != "phase" || game.phaseNumber == 0;
		},
		async content(event, trigger, player) {
			let num = game.hasPlayer(current => {
				return current !== player && current.group === "wei" && player.hasZhuSkill("lxweitong", current);
			})
				? 8
				: 5;
			if (!_status.characterlist) {
				game.initCharacterList();
			}
			const alllist = _status.characterlist.slice();
			game.countPlayer2(current => {
				alllist.removeArray([current.name, current.name1, current.name2]);
			});
			const characters = alllist.filter(name => get.characterSurname(name).some(j => j[0] == "曹") && get.character(name, 1) == "wei").randomGets(num);
			const skills = characters.flatMap(name => get.character(name).skills);
			if (!characters.length || !skills.length) {
				player.popup("孩子你都禁了什么将");
				return;
			}
			const list = [];
			for (const skill of skills) {
				list.push([skill, `<div class="popup text" style="width:calc(100% - 10px);display:inline-block"><div class="skill">【` + get.translation(skill) + "】</div><div>" + lib.translate[skill + "_info"] + "</div></div>"]);
			}
			num = Math.min(5, skills.length);
			const result =
				skills.length > num
					? await player
							.chooseButton({
								createDialog: [`潜龙：获得其中任意${num}个技能`, [list, "textbutton"]],
								selectButton: num,
								forced: true,
								ai(button) {
									const skill = button.link;
									const info = get.info(skill);
									if (!info || info.ai?.neg || info.ai?.combo) {
										return 0;
									}
									return 1 + Math.random();
								},
							})
							.forResult()
					: { bool: true, links: skills };
			if (result?.bool && result.links?.length) {
				const skills = result.links;
				player.markAuto(event.name, skills);
				await player.addAdditionalSkills(event.name, skills, true);
			}
		},
		intro: {
			content(storage, player) {
				let str = "";
				const skills = player.getStorage("lxqianlong");
				for (const skill of skills) {
					str += `${get.poptip(skill)}`;
				}
				return str;
			},
		},
		group: ["lxqianlong_remove", "lxqianlong_juexing"],
		subSkill: {
			remove: {
				audio: "lxqianlong",
				trigger: { global: "roundEnd" },
				filter(event, player) {
					return player.getStorage("lxqianlong").containsSome(...player.getSkills(null, false, false));
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					const skills = player.getStorage("lxqianlong").filter(skill => player.getSkills(null, false, false).includes(skill));
					const list = [];
					for (const skill of skills) {
						list.push([skill, `<div class="popup text" style="width:calc(100% - 10px);display:inline-block"><div class="skill">【` + get.translation(skill) + "】</div><div>" + lib.translate[skill + "_info"] + "</div></div>"]);
					}
					if (skills.length) {
						const result =
							skills.length > 1
								? await player
										.chooseButton({
											createDialog: ["潜龙：请失去一个技能", [list, "textbutton"]],
											forced: true,
											ai(button) {
												return 1 + Math.random();
											},
										})
										.forResult()
								: { bool: true, links: skills };
						if (result?.bool && result.links?.length) {
							const skill = result.links[0];
							await player.removeSkills(skill);
							//小巧思
							get.info("potyinhui").refreshSkill(player, skill);
						}
					}
				},
			},
			juexing2: { charlotte: true },
			juexing: {
				audio: "lxqianlong",
				forced: true,
				locked: false,
				skillAnimation: true,
				animationColor: "wood",
				trigger: {
					player: ["dying", "changeSkillsAfter"],
				},
				filter(event, player) {
					//本来想用history的  但是这里的本意明显是获得此技能后首次进入濒死干脆加个skill算了
					return (event.name == "dying" && !player.hasSkill("lxqianlong_juexing2")) || (!player.getStorage("lxqianlong").some(skill => player.hasSkill(skill, null, false, false)) && event.removeSkill?.length);
				},
				async content(event, trigger, player) {
					if (trigger.name == "dying") {
						player.addSkill(event.name + "2");
					}
					await player.recoverTo(player.maxHp);
					player.insertPhase();
					await player.addSkills(["lxjuejin", "lxwuhui"]);
				},
			},
		},
	},
	lxweitong: {
		audio: "mbweitong",
		persevereSkill: true,
		zhuSkill: true,
		trigger: {
			player: "lxqianlongBegin",
		},
		forced: true,
		locked: false,
		async content(event, trigger, player) {},
		ai: {
			combo: "mbqianlong",
		},
	},
	lxjuejin: {
		audio: "mbjuejin",
		persevereSkill: true,
		limited: true,
		skillAnimation: true,
		animationColor: "wood",
		manualConfirm: true,
		enable: "phaseUse",
		filterTarget: true,
		selectTarget: -1,
		multiline: true,
		multitarget: true,
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			player.changeSkin({ characterName: "lx_caomao" }, "lx_caomao_shadow");
			const targets = event.targets.sortBySeat();
			await game.doAsyncInOrder(targets, async target => {
				let delt = target.getHp() - 1,
					num = Math.abs(delt);
				if (delt != 0) {
					if (delt > 0) {
						const next = target.changeHp(-delt);
						next._triggered = null;
						await next;
					} else {
						num = 1 - target.getHp(true);
						await target.recover(num);
					}
				}
				if (delt > 0) {
					await target.changeHujia(num + (player == target ? 2 : 0), null, true);
				} else if (player == target) {
					await target.changeHujia(2, null, true);
				}
			});
			game.addGlobalSkill("lxjuejin_xiangsicunwei");
			player.$fullscreenpop("向死存魏！", "thunder");
			const cards = ["cardPile", "discardPile"].map(pos => Array.from(ui[pos].childNodes)).flat();
			const filter = card => ["shan", "tao", "jiu"].includes(card.name);
			const cardx = cards.filter(filter);
			if (cardx.length) {
				await game.cardsGotoSpecial(cardx);
				game.log(cardx, "被移出了游戏");
			}
			for (const target of game.filterPlayer()) {
				const sishis = target.getCards("hej", filter);
				if (sishis.length) {
					target.$throw(sishis);
					game.log(sishis, "被移出了游戏");
					await target.lose(sishis, ui.special);
				}
			}
		},
		ai: {
			order: 0.1,
			result: {
				player(player) {
					let eff = 1;
					game.countPlayer(current => {
						const att = get.attitude(player, current),
							num = Math.abs(current.getHp(true) - 1);
						const delt = Math.max(0, num + current.hujia - 5);
						eff -= att * delt;
					});
					return eff > 0 ? 1 : 0;
				},
			},
		},
		subSkill: {
			xiangsicunwei: {
				forced: true,
				silent: true,
				firstDo: true,
				trigger: {
					player: "gainAfter",
					global: "loseAsyncAfter",
				},
				getIndex(event, player) {
					return game
						.filterPlayer(current => {
							const cards = event.getg?.(current);
							if (!cards?.length) {
								return false;
							}
							return cards.some(card => ["shan", "tao", "jiu"].includes(card.name));
						})
						.sortBySeat();
				},
				async content(event, trigger, player) {
					const target = event.indexedData;
					const cards = trigger.getg(target).filter(card => ["shan", "tao", "jiu"].includes(card.name));
					if (cards.length) {
						await target.recast(cards);
					}
				},
			},
		},
	},
	lxwuhui: {
		audio: "mbcmqingzheng",
		persevereSkill: true,
		limited: true,
		skillAnimation: true,
		animationColor: "wood",
		manualConfirm: true,
		enable: "phaseUse",
		keepSkill: true,
		filter(event, player) {
			return player.getStorage("lxqianlong").length && player.getStorage("lxqianlong").some(skill => !player.hasSkill(skill, null, false, false));
		},
		changeLimit(skill) {
			game.broadcastAll(skill => {
				//限定技标签
				const info = get.info(skill);
				info.limited = true;
				info.skillAnimation = true;
				info.animationColor = "wood";
				//修改描述
				if (lib.dynamicTranslate[skill]) {
					lib.dynamicTranslate[skill] = `限定技，${lib.dynamicTranslate[skill]}`;
				} else {
					lib.translate[skill + "_info"] = `限定技，${lib.translate[skill + "_info"]}`;
				}
				game.finishSkill(skill);
			}, skill);
			return skill;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			player.addSkill(event.name + "_limit");
			player.addTempSkill(event.name + "_use");
			const skills = player.getStorage("lxqianlong").filter(skill => !player.hasSkill(skill, null, false, false));
			const skillx = [];
			if (skills.length) {
				for (let skill of skills) {
					const info = get.info(skill);
					if (!info) {
						continue;
					}
					if (info?.limited) {
						skillx.push(skill);
					} else {
						skill = get.info(event.name).changeLimit(skill);
						skillx.push(skill);
					}
				}
			}
			await player.addAdditionalSkills("lxqianlong", skillx, true);
			player.markAuto(event.name, skillx);
		},
		ai: {
			order: 114514,
			result: {
				player: 1,
			},
			combo: "lxqianlong",
		},
		subSkill: {
			use: {
				charlotte: true,
				mark: true,
				intro: { content: "本回合使用牌无次数限制" },
				mod: {
					cardUsable: () => Infinity,
				},
			},
			limit: {
				charlotte: true,
				silent: true,
				popup: false,
				firstDo: true,
				trigger: {
					player: ["useSkill", "logSkillBegin", "changeSkillsAfter"],
				},
				filter(event, player) {
					if (event.name == "changeSkills") {
						return event.removeSkill?.length && player.getStorage("lxwuhui").containsSome(...event.removeSkill);
					}
					if (["global", "equip"].includes(event.type)) {
						return false;
					}
					const skill = get.sourceSkillFor(event);
					if (!skill || !player.getStorage("lxwuhui").includes(skill)) {
						return false;
					}
					return true;
				},
				async content(event, trigger, player) {
					if (trigger.name == "changeSkills") {
						const skills = trigger.removeSkill;
						player.unmarkAuto("lxwuhui", skills);
						if (!player.getStorage("lxwuhui").length) {
							await player.die();
						}
					} else {
						const skill = get.sourceSkillFor(trigger);
						player.awakenSkill(skill);
					}
				},
			},
		},
	},
};

export const translate = {
	lx_caomao: "PE曹髦",
	lx_caomao_prefix: "PE",
	lxqianlong: "潜龙",
	lxqianlong_info: `持恒技，游戏开始时，你随机获得五个魏势力曹姓武将牌并选择其中的任意五个技能获得；每轮结束时，你失去一个以此法获得的技能。当你失去所有因“潜龙”获得的技能时或首次进入濒死状态，你回复体力至上限并于本回合结束后执行一个额外回合，然后你获得${get.poptip("lxjuejin")}和${get.poptip("lxwuhui")}。`,
	lxweitong: "卫统",
	lxweitong_info: `持恒技，主公技，游戏开始时，若场上有其他魏势力角色，则你因${get.poptip("lxqianlong")}获得的武将牌改为8张。`,
	lxjuejin: "决进",
	lxjuejin_info: `持恒技，限定技，出牌阶段，你可令所有角色依次调整体力至1点并获得X点护甲（X为其因调整减少的体力值，你以此获得的护甲值额外+2）。然后你将场上、弃牌堆、所有角色手牌中的【闪】，【桃】，【酒】移出游戏且增加全局技能“${get.poptip({
		id: "lxjuejin_xiangsi",
		name: "向死存魏",
		info: "当有角色获得【闪】【桃】【酒】时立即重铸之。",
		type: "character",
	})}”。`,
	lxwuhui: "无回",
	lxwuhui_info: `持恒技，限定技，出牌阶段，你可重新获得游戏开始时因${get.poptip("lxqianlong")}获得的所有技能（以此法获得的技能标签改为限定技）且你本回合使用牌无次数限制。当你再次失去这些技能后，你死亡。`,
};

export const characterTitle = {
	lx_caomao: "向死存魏",
};

export const rank = "bp";

export const rarity = "rare";
