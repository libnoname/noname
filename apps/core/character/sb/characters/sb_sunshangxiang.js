import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sb_sunshangxiang: {
		sex: "female",
		group: "shu",
		hp: 4,
		skills: ["sbjieyin", "sbliangzhu", "sbxiaoji"],
		doubleGroup: ["shu", "wu"],
	},
};

export const skill = {
	//孙尚香
	sbjieyin: {
		audio: 4,
		dutySkill: true,
		initGroup: "shu",
		trigger: { global: "phaseUseBegin" },
		filter(event, player) {
			return player.getStorage("sbjieyin").includes(event.player);
		},
		logAudio: () => 1,
		async cost(event, trigger, player) {
			const target = trigger.player;
			const num = Math.min(3, game.roundNumber);
			const list = [];
			const choiceList = [`令${get.translation(target)}获得1点护甲`, `获得${get.translation(target)}至多${get.cnNumber(num)}张牌，然后将势力变更为吴`];
			if (target.hujia < 5) {
				list.push("选项一");
			} else {
				choiceList[0] = `<span style="opacity:0.5">${choiceList[0]}</span>`;
			}
			list.push("选项二");
			const result =
				list.length > 1
					? await player
							.chooseControl({
								controls: list,
								choiceList: choiceList,
								prompt: `结姻：请选择一项`,
								ai() {
									const { player, controls, target } = get.event();
									if (get.attitude(player, target) < 0) {
										return "选项二";
									}
									if (controls.includes("选项一")) {
										return "选项一";
									}
									return controls.randomGet();
								},
							})
							.set("target", target)
							.forResult()
					: { control: list[0] };
			if (typeof result?.control === "string") {
				event.result = {
					bool: true,
					cost_data: result.control,
				};
			}
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const link = event.cost_data;
			const target = event.targets[0];
			if (link === "选项一") {
				await target.changeHujia(1, null, true);
			} else {
				const num = Math.min(3, game.roundNumber);
				if (target.countGainableCards(player, "he")) {
					await player.gainPlayerCard({ target, forced: true, position: "he", selectButton: [1, num], allowChooseAll: true });
				}
				await player.changeGroup("wu");
			}
		},
		onremove: true,
		intro: { content: "结姻角色：$" },
		group: ["sbjieyin_init", "sbjieyin_fail", "sbjieyin_achieve"],
		subSkill: {
			fail: {
				audio: "sbjieyin2.mp3",
				trigger: {
					global: "dieAfter",
					player: "changeGroupAfter",
				},
				filter(event, player) {
					if (event.name === "die") {
						return player.getStorage("sbjieyin").includes(event.player);
					}
					return player.group === "wu";
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					if (trigger.name === "die") {
						await player.loseMaxHp();
					}
					player.awakenSkill("sbjieyin");
					game.log(player, "使命失败");
					player.setStorage("sbjieyin", [], true);
					const cards = player.getCards("h", card => get.suit(card) === "heart" && player.canRecast(card));
					if (cards.length) {
						await player.recast(cards);
					}
					await player.draw({ num: 2 });
				},
			},
			achieve: {
				audio: "sbjieyin",
				logAudio: event => (event.player.hujia >= 5 ? "sbjieyin3.mp3" : "sbjieyin4.mp3"),
				trigger: { global: ["changeHujiaEnd", "loseEnd", "equipEnd", "addJudgeEnd", "gainEnd", "loseAsyncEnd", "addToExpansionEnd"] },
				skillAnimation: true,
				animationColor: "metal",
				filter(event, player) {
					if (event.name === "changeHujia") {
						return player.getStorage("sbjieyin").includes(event.player) && (event.player.hujia === 5 || event.player.countCards("e") === 4);
					}
					return game.hasPlayer(current => {
						if (!player.getStorage("sbjieyin").includes(current)) {
							return false;
						}
						const evt = event.getl(current);
						if (event.name === "equip" && event.player === current && (!evt || evt.cards.length !== 1)) {
							return current.hujia === 5 || current.countCards("e") === 4;
						}
						return evt?.es?.length && (current.hujia === 5 || current.countCards("e") === 4);
					});
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					player.awakenSkill("sbjieyin");
					game.log(player, "使命成功");
					player.addSkill("sbjieyin_effect");
					const map = { hujia: false, equip: false };
					if (trigger.name === "changeHujia") {
						const target = trigger.player;
						if (target.hujia === 5) {
							map.hujia = true;
						}
						if (target.countCards("e") === 4) {
							map.equip = true;
						}
					} else {
						const bool1 = game.hasPlayer(current => {
							if (!player.getStorage("sbjieyin").includes(current)) {
								return false;
							}
							const evt = trigger.getl(current);
							if (trigger.name === "equip" && trigger.player === current && (!evt || evt.cards.length !== 1)) {
								return current.hujia === 5;
							}
							return evt?.es?.length && current.hujia === 5;
						});
						const bool2 = game.hasPlayer(current => {
							if (!player.getStorage("sbjieyin").includes(current)) {
								return false;
							}
							const evt = trigger.getl(current);
							if (trigger.name === "equip" && trigger.player === current && (!evt || evt.cards.length !== 1)) {
								return current.countCards("e") === 4;
							}
							return evt?.es?.length && current.countCards("e") === 4;
						});
						if (bool1) {
							map.hujia = true;
						}
						if (bool2) {
							map.equip = true;
						}
					}
					player.setStorage("sbjieyin_effect", map, true);
				},
			},
			init: {
				audio: "sbjieyin1.mp3",
				trigger: {
					global: "phaseBefore",
					player: "enterGame",
				},
				filter(event, player) {
					return game.hasPlayer(current => current !== player && !player.getStorage("sbjieyin").includes(current)) && (event.name !== "phase" || game.phaseNumber === 0);
				},
				async cost(event, trigger, player) {
					event.result = await player
						.chooseTarget({
							forced: true,
							prompt: "请选择一名其他角色为“结姻”角色",
							filterTarget(card, player, target) {
								return player !== target && !player.getStorage("sbjieyin").includes(target);
							},
							ai(target) {
								const player = get.player();
								return get.attitude(player, target);
							},
						})
						.forResult();
				},
				async content(event, trigger, player) {
					const target = event.targets[0];
					player.markAuto("sbjieyin", target);
					if (target.identityShown && (get.mode() !== "identity" || player.identity !== "nei")) {
						player.addExpose(0.3);
					}
					await game.delayx();
				},
			},
			effect: {
				audio: "sbjieyin",
				charlotte: true,
				onremove: true,
				intro: {
					content(storage = { hujia: false, equip: false }, player) {
						if (!storage.hujia && !storage.equip) {
							return "无加成";
						}
						let str = "";
						if (storage.equip) {
							str += "发动【枭姬】后，本回合使用【杀】的次数上限+1";
						}
						if (storage.hujia) {
							if (storage.equip) {
								str += "，且若为本轮首次发动，则你获得1点护甲";
							} else {
								str += "每轮首次发动【枭姬】后，获得1点护甲";
							}
						}
						return str;
					},
				},
				trigger: { player: "logSkill" },
				filter(event, player) {
					if (event.skill !== "sbxiaoji") {
						return false;
					}
					if (
						player.getStorage("sbjieyin_effect", {}).hujia &&
						player
							.getRoundHistory("useSkill", evt => evt.skill === "sbxiaoji")
							.map(evt => evt.event)
							.indexOf(event.log_event) === 0
					) {
						return true;
					}
					if (player.getStorage("sbjieyin_effect", {}).equip) {
						return true;
					}
					return false;
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					if (
						player.getStorage(event.name, {}).hujia &&
						player
							.getRoundHistory("useSkill", evt => evt.skill === "sbxiaoji")
							.map(evt => evt.event)
							.indexOf(trigger.log_event) === 0
					) {
						await player.changeHujia(1, null, true);
					}
					if (player.getStorage(event.name, {}).equip) {
						player.addTempSkill("sbjieyin_sha");
						player.addMark("sbjieyin_sha", 1, false);
					}
				},
			},
			sha: {
				charlotte: true,
				onremove: true,
				marktext: "枭",
				intro: { content: "本回合使用【杀】的次数+#" },
				mod: {
					cardUsable(card, player, num) {
						if (card.name === "sha") {
							return num + player.countMark("sbjieyin_sha");
						}
					},
				},
			},
		},
		derivation: "sbxiaoji",
	},
	sbliangzhu: {
		audio: 2,
		groupSkill: "shu",
		trigger: { global: "recoverAfter" },
		filter(event, player) {
			if (player.group !== "shu") {
				return false;
			}
			const targets = game.filterPlayer(current => player.getStorage("sbjieyin").includes(current));
			if (targets.includes(event.player)) {
				return true;
			}
			return player === event.player && targets.length > 0;
		},
		forced: true,
		logTarget(event, player) {
			const targets = game.filterPlayer(current => player.getStorage("sbjieyin").includes(current));
			if (event.player === player) {
				return targets.sortBySeat();
			}
			return player;
		},
		async content(event, trigger, player) {
			await game.asyncDraw(event.targets);
		},
		group: "sbliangzhu_effect",
		subSkill: {
			effect: {
				audio: "sbliangzhu",
				trigger: { player: "phaseUseEnd" },
				filter(event, player) {
					if (player.group !== "shu") {
						return false;
					}
					return player.isDamaged() || game.hasPlayer(current => player.getStorage("sbjieyin").includes(current));
				},
				forced: true,
				async content(event, trigger, player) {
					if (player.isHealthy()) {
						const targets = game.filterPlayer(current => player.getStorage("sbjieyin").includes(current));
						if (!targets.length) {
							return;
						}
						const cards = ["cardPile", "discardPile"]
							.map(pos => Array.from(ui[pos].childNodes))
							.flat()
							.filter(card => get.type(card) === "equip")
							.randomGets(3);
						if (cards.length) {
							const result = await player
								.chooseButtonTarget({
									createDialog: [`良助：令一名“结姻”角色获得其中一张装备牌`, cards],
									filterTarget(card, player, target) {
										return get.event().targets?.includes(target);
									},
									forced: true,
									ai1(button) {
										return get.value(button.link);
									},
									ai2(target) {
										return get.attitude(get.player(), target);
									},
									targets,
								})
								.forResult();
							if (result?.bool && result.links?.length && result.targets?.length) {
								const card = result.links[0];
								const target = result.targets[0];
								await target.gain({ cards: [card], giver: player, animate: "draw" });
								if (target.hasUseTarget(card) && target.getCards("h").includes(card) && get.type(card, target) === "equip" && target.hasEmptySlot(get.equiptype(card))) {
									await target.chooseUseTarget({ card, forced: true, addCount: false });
								}
							}
						} else {
							player.chat("没有装备？");
						}
					} else {
						await player.recover();
					}
				},
			},
		},
	},
	sbxiaoji: {
		//玩家是否有成功/失败的使命技
		hasAchievedDutySkill(player, achieved = true) {
			const branch = achieved ? "_achieve" : "_fail";
			return player.hasAllHistory("useSkill", evt => {
				const skills = [evt.skill];
				game.expandSkills(skills, true);
				for (const skill of skills) {
					const sourceSkill = get.sourceSkillFor(skill);
					const info = get.info(sourceSkill);
					return skill.endsWith(branch) && player.awakenedSkills.includes(sourceSkill) && info?.dutySkill;
				}
			});
		},
		audio: 2,
		trigger: { global: ["loseAfter", "equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"] },
		forced: true,
		locked: false,
		getIndex(event, player) {
			const cards = [];
			const bool = get.info("sbxiaoji").hasAchievedDutySkill(player);
			const targets = game.filterPlayer(current => {
				return current === player || (bool && player.getStorage("sbjieyin").includes(current));
			});
			return targets.reduce((num, current) => {
				const evt = event.getl?.(current);
				return num + (evt?.es?.length || 0);
			}, 0);
		},
		async content(event, trigger, player) {
			await player.draw({ num: 2 });
			const bool = get.info(event.name).hasAchievedDutySkill(player, false);
			if (game.hasPlayer(current => current.hasDiscardableCards(player, "ej")) && bool) {
				const result = await player
					.chooseTarget({
						prompt: "枭姬：你可以弃置场上的一张牌",
						filterTarget(card, player, target) {
							return target.hasDiscardableCards(player, "ej");
						},
						ai(target) {
							const player = get.player();
							return get.effect(target, { name: "guohe_copy", position: "ej" }, player, player);
						},
					})
					.forResult();
				if (result?.bool && result?.targets?.length) {
					await player.discardPlayerCard({ target: result.targets[0], position: "ej", forced: true });
				}
			}
		},
		ai: {
			noe: true,
			reverseEquip: true,
			effect: {
				target(card, player, target, current) {
					if (get.type(card) === "equip" && !get.cardtag(card, "gifts")) {
						return [1, 3];
					}
				},
			},
		},
	},
};

export const translate = {
	sb_sunshangxiang_prefix: "谋",
	sb_sunshangxiang: "谋孙尚香",
	sbjieyin: "结姻",
	sbjieyin_info: `使命技。①你的登场势力为蜀。②游戏开始时，你选择并记录一名其他角色，称为“结姻”角色。③“结姻”角色死亡后，你减少1点体力上限；“结姻”角色的出牌阶段开始时，你选择一项：1.令其获得1点护甲；2.你获得其至多X张牌（X为游戏轮数且至多为3），然后将势力变更为吴。④成功：若“结姻”角色护甲值为5，你每轮首次发动${get.poptip("sbxiaoji")}后获得1点护甲。⑤成功：若“结姻”角色装备区牌数为4，你发动${get.poptip("sbxiaoji")}后，本回合使用【杀】的次数上限+1。⑥失败：若“结姻”角色死亡或你的势力为吴，你清除“结姻”记录，重铸所有红桃手牌，然后摸两张牌。`,
	sbliangzhu: "良助",
	sbliangzhu_info: "蜀势力技，锁定技。①你或“结姻”角色回复体力后，对方摸一张牌。②出牌阶段结束时，若你已受伤，你回复1点体力；否则你观看三张装备牌，然后选择交给一名“结姻”角色（若其对应装备栏为空置则其使用之）。",
	sbxiaoji: "枭姬",
	sbxiaoji_info: "①你失去装备区里的一张牌后，你摸两张牌。②若你：有失败的使命技，你因〖枭姬①〗执行摸牌后可以弃置场上一张牌；有成功的使命技，你可以于“结姻”角色失去装备后发动〖枭姬①〗。",
	"#sbjieyin1": "君若不负吾心，妾自随君千里。",
	"#sbjieyin2": "夫妻之情既断，何必再问归期！",
	"#sbjieyin3": "此生得遇夫君，实乃妾身幸事。",
	"#sbjieyin4": "今日良姻即结，你我永为夫妇。",
	"#sbliangzhu1": "助君得胜战，跃马提缨枪！",
	"#sbliangzhu2": "平贼成君业，何惜上沙场！",
	"#sbxiaoji1": "吾之所通，何止十八般兵刃！",
	"#sbxiaoji2": "既如此，就让尔等见识一番！",
	"#sb_sunshangxiang:die": "此去一别，竟无再见之日……",
};

export const characterTitle = {
	sb_sunshangxiang: "骄豪明俏",
};

export const rank = "bm";

export const rarity = "junk";
