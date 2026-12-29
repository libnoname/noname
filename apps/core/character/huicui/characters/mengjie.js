import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mengjie: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["dcyinlu", "dcyouqi"],
	},
};

export const skill = {
	//孟节
	dcyinlu: {
		audio: 2,
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		forced: true,
		locked: false,
		derivation: ["dcyinlu_lequan", "dcyinlu_huoxi", "dcyinlu_zhangqi", "dcyinlu_yunxiang"],
		global: ["dcyinlu_lequan", "dcyinlu_huoxi", "dcyinlu_zhangqi", "dcyinlu_yunxiang"],
		group: "dcyinlu_move",
		filter(event, player) {
			return event.name != "phase" || game.phaseNumber == 0;
		},
		hasMark(target) {
			return lib.skill.dcyinlu.derivation.some(i => target.hasMark(i));
		},
		async content(event, trigger, player) {
			const marks = lib.skill.dcyinlu.derivation.slice(0, 3);
			const num = Math.min(3, game.countPlayer());
			const result = await player
				.chooseTarget({
					prompt: `引路：令${get.cnNumber(num)}名角色分别获得〖引路〗标记`,
					forced: true,
					selectTarget: num,
					complexTarget: true,
					targetprompt: () => {
						return get.translation(lib.skill.dcyinlu.derivation[ui.selected.targets.length - 1]);
					},
					ai(target) {
						const player = get.player();
						if (ui.selected.targets?.length == 2) {
							return get.effect(target, { name: "losehp" }, player, player);
						}
						return get.attitude(player, target);
					},
				})
				.forResult();
			if (result?.bool && result.targets?.length) {
				const targets = result.targets;
				player.line(targets);
				for (let i = 0; i < targets.length; i++) {
					targets[i].addMark(marks[i]);
					if (player != targets[i] && targets[i].identityShown) {
						if (get.mode() != "identity" || player.identity != "nei") {
							player.addExpose(0.3);
						}
					}
				}
				const target = targets.randomGet();
				if (num < 3) {
					target.addMark(marks[2]);
				}
				if (num < 2) {
					target.addMark(marks[1]);
				}
			}
			player.addMark("dcyinlu_yunxiang", 1);
			player.addMark("dcyinlu_xiang", 1);
			game.log(player, "获得了1点芸香值");
		},
		subSkill: {
			move: {
				audio: "dcyinlu",
				trigger: {
					player: "phaseZhunbeiBegin",
					global: "die",
				},
				direct: true,
				filter(event, player) {
					if (event.name == "die") {
						return lib.skill.dcyinlu.hasMark(event.player);
					}
					return game.hasPlayer(current => {
						return lib.skill.dcyinlu.hasMark(current);
					});
				},
				async content(event, trigger, player) {
					if (trigger.name != "die") {
						if (_status.connectMode) {
							game.broadcastAll(function () {
								_status.noclearcountdown = true;
							});
						}
						try {
							const targetResult = await player
								.chooseTarget(get.prompt("dcyinlu_move"), "移动一名角色的〖引路〗标记", 2, (card, player, target) => {
									if (ui.selected.targets.length == 0) {
										return lib.skill.dcyinlu.hasMark(target);
									}
									return true;
								})
								.set("ai", target => {
									const player = _status.event.player;
									if (ui.selected.targets.length == 0) {
										const owned = lib.skill.dcyinlu.derivation.filter(i => target.hasMark(i));
										const att = get.attitude(player, target);
										if (att > 0) {
											if (owned.includes("dcyinlu_zhangqi")) {
												return target.hasCard({ suit: "spade" }, "he") ? 5 : 10;
											}
											if (
												owned.includes("dcyinlu_lequan") &&
												target.isHealthy() &&
												game.hasPlayer(current => {
													return current != target && get.recoverEffect(current, player, player) > 0;
												})
											) {
												return 2;
											}
											return 0;
										}
										if (att < 0) {
											if (owned.some(i => i != "dcyinlu_zhangqi")) {
												return 8;
											}
											return 0;
										}
										if (
											owned.includes("dcyinlu_zhangqi") &&
											game.hasPlayer(current => {
												return current != target && get.effect(current, { name: "losehp" }, player, player) > 0;
											})
										) {
											return 3;
										}
										return 1;
									} else {
										const targetx = ui.selected.targets[0];
										const att = get.attitude(player, targetx),
											att2 = get.attitude(player, target);
										const owned = lib.skill.dcyinlu.derivation.filter(i => targetx.hasMark(i));
										if (att > 0) {
											if (owned.includes("dcyinlu_zhangqi")) {
												return -att2;
											}
											if (owned.includes("dcyinlu_lequan")) {
												return get.recoverEffect(target, player, player);
											}
										} else if (att < 0) {
											if (owned.some(i => i != "dcyinlu_zhangqi")) {
												return att2;
											}
										} else {
											if (owned.includes("dcyinlu_zhangqi")) {
												return get.effect(target, { name: "losehp" }, player, player);
											}
											return att2;
										}
									}
									return Math.random();
								})
								.set("complexTarget", true)
								.forResult();
							if (!targetResult?.bool || !targetResult.targets?.length) {
								return;
							}
							const marks = lib.skill.dcyinlu.derivation;
							const targets = targetResult.targets;
							const owned = marks.filter(mark => targets[0].hasMark(mark));
							let mark;
							if (owned.length == 1) {
								mark = owned[0];
							} else {
								const controlResult = await player
									.chooseControl(owned)
									.set("prompt", "引路：选择要移动" + get.translation(targets[0]) + "的标记")
									.set(
										"choiceList",
										owned.map(mark => {
											return '<div class="skill">【' + get.translation(mark) + "】</div><div>" + lib.translate[mark + "_info"] + "</div>";
										})
									)
									.set("displayIndex", false)
									.set("ai", () => {
										return _status.event.choice;
									})
									.set(
										"choice",
										(function () {
											const att = get.attitude(player, targets[0]),
												att2 = get.attitude(player, targets[1]);
											if (att > 0) {
												if (owned.includes("dcyinlu_zhangqi") && att2 < 0) {
													return "dcyinlu_zhangqi";
												}
												if (owned.includes("dcyinlu_lequan") && att2 > 0) {
													return "dcyinlu_lequan";
												}
											} else if (att < 0) {
												const marksx = owned.filter(i => i != "dcyinlu_zhangqi");
												if (marksx.length && att2 > 0) {
													return marksx[0];
												}
												return owned[0];
											} else {
												if (owned.includes("dcyinlu_zhangqi")) {
													return "dcyinlu_zhangqi";
												}
											}
											if (owned.length > 1) {
												owned.remove("dcyinlu_zhangqi");
											}
											return owned[0];
										})()
									)
									.forResult();
								mark = controlResult.control;
							}
							const count = targets[0].countMark(mark);
							player.logSkill("dcyinlu_move", targets, false);
							player.line2(targets, mark == "dcyinlu_zhangqi" ? "fire" : "green");
							targets[1].addMark(mark, count);
							if (mark == "dcyinlu_yunxiang") {
								targets[1].addMark("dcyinlu_xiang", targets[0].countMark("dcyinlu_xiang"));
							}
							targets[0].removeMark(mark, count);
							if (player != targets[1] && targets[1].identityShown) {
								if (get.mode() != "identity" || player.identity != "nei") {
									player.addExpose(0.3);
								}
							}
							return;
						} finally {
							if (_status.connectMode) {
								game.broadcastAll(function () {
									delete _status.noclearcountdown;
									game.stopCountChoose();
								});
							}
						}
					}

					event.marks = lib.skill.dcyinlu.derivation.filter(mark => trigger.player.hasMark(mark));
					while (event.marks.length) {
						const mark = event.marks[0];
						const result = await player
							.chooseTarget("引路：是否转移“" + get.translation(mark) + "”标记？")
							.set("ai", target => {
								const player = _status.event.player,
									mark = _status.event.mark;
								if (mark == "dcyinlu_zhangqi") {
									return get.effect(target, { name: "losehp" }, player, player) + 0.1;
								}
								if (mark == "dcyinlu_lequan") {
									return get.recoverEffect(target, player, player) + get.attitude(player, target) / 5;
								}
								return get.attitude(player, target);
							})
							.set("mark", mark)
							.forResult();
						if (result.bool) {
							const target = result.targets[0];
							player.logSkill("dcyinlu_move", target);
							const count = trigger.player.countMark(mark);
							target.addMark(mark, count);
							if (mark == "dcyinlu_yunxiang") {
								target.addMark("dcyinlu_xiang", trigger.player.countMark("dcyinlu_xiang"));
							}
							trigger.player.removeMark(mark, count, false);
							if (player != target && target.identityShown) {
								if (get.mode() != "identity" || player.identity != "nei") {
									player.addExpose(0.3);
								}
							}
						}
						event.marks.shift();
					}
				},
			},
			lequan: {
				trigger: { player: "phaseJieshuBegin" },
				direct: true,
				charlotte: true,
				filter(event, player) {
					return player.hasMark("dcyinlu_lequan") && game.hasPlayer(current => current.hasSkill("dcyinlu"));
				},
				marktext: "乐",
				intro: {
					name: "乐泉",
					name2: "乐泉",
					markcount: () => 0,
					content: "结束阶段，你可以弃置一张♦牌，然后回复1点体力。",
				},
				async content(event, trigger, player) {
					const result = await player
						.chooseToDiscard("乐泉：是否弃置一张♦牌，然后回复1点体力？", { suit: "diamond" }, "he")
						.set("ai", card => {
							if (_status.event.goon) {
								return 7 - get.value(card);
							}
							return 0;
						})
						.set("logSkill", "dcyinlu_lequan")
						.set("goon", get.recoverEffect(player, player))
						.forResult();
					if (result.bool) {
						await player.recover();
					}
				},
			},
			huoxi: {
				trigger: { player: "phaseJieshuBegin" },
				direct: true,
				charlotte: true,
				filter(event, player) {
					return player.hasMark("dcyinlu_huoxi") && game.hasPlayer(current => current.hasSkill("dcyinlu"));
				},
				marktext: "藿",
				intro: {
					name: "藿溪",
					name2: "藿溪",
					markcount: () => 0,
					content: "结束阶段，你可以弃置一张♥牌，然后摸两张牌。",
				},
				async content(event, trigger, player) {
					const result = await player
						.chooseToDiscard("藿溪：是否弃置一张♥牌，然后摸两张牌？", { suit: "heart" }, "he")
						.set("ai", card => {
							return 6 - get.value(card);
						})
						.set("logSkill", "dcyinlu_huoxi")
						.forResult();
					if (result.bool) {
						await player.draw(2);
					}
				},
			},
			zhangqi: {
				trigger: { player: "phaseJieshuBegin" },
				forced: true,
				direct: true,
				charlotte: true,
				filter(event, player) {
					return player.hasMark("dcyinlu_zhangqi") && game.hasPlayer(current => current.hasSkill("dcyinlu"));
				},
				marktext: "瘴",
				intro: {
					name: "瘴气",
					name2: "瘴气",
					markcount: () => 0,
					content: "锁定技。结束阶段，你须弃置一张♠牌，否则失去1点体力。",
				},
				async content(event, trigger, player) {
					const result = await player
						.chooseToDiscard("瘴气：弃置一张♠牌，或失去1点体力", { suit: "spade" }, "he")
						.set("ai", card => {
							if (_status.event.goon) {
								return 7 - get.value(card);
							}
							return 0;
						})
						.set("logSkill", "dcyinlu_zhangqi")
						.set("goon", get.effect(player, { name: "losehp" }, player) < 0)
						.forResult();
					if (!result.bool) {
						player.logSkill("dcyinlu_zhangqi");
						await player.loseHp();
					}
				},
			},
			yunxiang: {
				trigger: { player: ["phaseJieshuBegin", "damageBegin4"] },
				direct: true,
				charlotte: true,
				filter(event, player) {
					if (!game.hasPlayer(current => current.hasSkill("dcyinlu"))) {
						return false;
					}
					if (event.name == "phaseJieshu") {
						return player.hasMark("dcyinlu_yunxiang");
					}
					return player.hasMark("dcyinlu_yunxiang") && player.hasMark("dcyinlu_xiang");
				},
				onremove(player) {
					delete player.storage.dcyinlu_xiang;
				},
				marktext: "芸",
				intro: {
					name: "芸香",
					name2: "芸香",
					markcount(storage, player) {
						return player.countMark("dcyinlu_xiang");
					},
					content(storage, player) {
						return "①结束阶段，你可以弃置一张♣牌，获得1点“芸香”值。②当你受到伤害时，你可以扣减所有“芸香”值，减少等量的伤害。<li>当前芸香值：" + player.countMark("dcyinlu_xiang");
					},
				},
				async content(event, trigger, player) {
					let result;
					if (trigger.name == "phaseJieshu") {
						result = await player
							.chooseToDiscard("芸香：是否弃置一张♣牌，获得1枚“香”？", { suit: "club" }, "he")
							.set("ai", card => {
								return 6 - get.value(card) + 2.5 * _status.event.player.countMark("dcyinlu_xiang");
							})
							.set("logSkill", "dcyinlu_yunxiang")
							.forResult();
					} else {
						result = await player
							.chooseBool("芸香：是否移去所有“香”，令此伤害-" + player.countMark("dcyinlu_xiang") + "？")
							.set("ai", () => {
								return _status.event.bool;
							})
							.set("bool", get.damageEffect(player, trigger.source, player) < 0)
							.forResult();
					}
					if (result.bool) {
						if (trigger.name == "phaseJieshu") {
							player.addMark("dcyinlu_xiang", 1, false);
							game.log(player, "获得了1点芸香值");
						} else {
							player.logSkill("dcyinlu_yunxiang");
							var num = player.countMark("dcyinlu_xiang");
							player.removeMark("dcyinlu_xiang", num, false);
							game.log(player, "扣减了", num, "点芸香值");
							trigger.num = Math.max(0, trigger.num - num);
						}
					}
				},
			},
		},
	},
	dcyouqi: {
		audio: 2,
		trigger: { global: "loseAfter" },
		filter(event, player) {
			if (event.getParent(3).name.indexOf("dcyinlu_") != 0 || player == event.player) {
				return false;
			}
			return true;
		},
		derivation: "dcyouqi_faq",
		direct: true,
		forced: true,
		async content(event, trigger, player) {
			if (Math.random() < 1.25 - 0.25 * get.distance(player, trigger.player) || get.isLuckyStar(player)) {
				player.logSkill("dcyouqi");
				player.gain(trigger.cards.filterInD("d"), "gain2");
			}
		},
		ai: {
			combo: "dcyinlu",
		},
	},
};

export const translate = {
	mengjie: "孟节",
	dcyinlu: "引路",
	dcyinlu_info: `①游戏开始时，你令三名角色依次分别获得${get.poptip("dcyinlu_lequan")}、${get.poptip("dcyinlu_huoxi")}、${get.poptip("dcyinlu_zhangqi")}标记（若场上角色数为2则改为令这两名角色依次获得“乐泉”和“藿溪”，之后随机一名角色获得“瘴气”），然后你获得${get.poptip("dcyinlu_yunxiang")}标记并获得1点“芸香”值。②准备阶段/有${get.poptip("dcyinlu")}标记的角色死亡时，你可以移动一名角色的1枚/其的所有${get.poptip("dcyinlu")}标记。`,
	dcyinlu_lequan: "乐泉",
	dcyinlu_lequan_info: "结束阶段，你可以弃置一张♦牌，然后回复1点体力。",
	dcyinlu_huoxi: "藿溪",
	dcyinlu_huoxi_info: "结束阶段，你可以弃置一张♥牌，然后摸两张牌。",
	dcyinlu_zhangqi: "瘴气",
	dcyinlu_zhangqi_info: "锁定技，结束阶段，你须弃置一张♠牌，否则失去1点体力。",
	dcyinlu_yunxiang: "芸香",
	dcyinlu_yunxiang_info: "①结束阶段，你可以弃置一张♣牌，获得1点“芸香”值。②当你受到伤害时，你可以扣减所有“芸香”值，减少等量的伤害。",
	dcyouqi: "幽栖",
	dcyouqi_info: `锁定技，当其他角色因${get.poptip("dcyinlu")}标记弃置牌后，你有一定概率获得此牌。`,
	dcyouqi_faq: "〖幽栖〗概率<br>",
	dcyouqi_faq_info: `当满足${get.poptip("dcyouqi")}条件时，系统生成一个随机数X∈[0,1)。若X小于(1.25-0.25Y)，或幸运星模式已开启，你获得此牌（Y为你至该角色的距离）。`,
	"#dcyinlu1": "南疆苦瘴，非土人不得过。",
	"#dcyinlu2": "闻丞相南征，某特来引之。",
	"#dcyouqi1": "寒烟锁旧山，坐看云起出。",
	"#dcyouqi2": "某隐居山野，不慕富贵功名。",
	"#mengjie:die": "蛮人无知，请丞相教之……",
};

export const characterTitle = {
	mengjie: "万安隐者",
};

export const characterIntro = {
	mengjie: "孟节，南中蛮王孟获之兄。是小说《三国演义》中杜撰的人物，史上并无记载。诸葛亮南征孟获之时，帐下军士因误饮哑泉之水失语。当地山神告知诸葛亮，言万安溪畔有一高士隐居彼处，号“万安隐者”。其草庵后有一泉，名安乐泉，可解哑泉之毒。庵前生有一草，名薤叶芸香，可防瘴气之染。诸葛亮于是带人连夜前往其隐居之处，求得泉水草叶解毒防瘴，拜求隐士姓名，方知其名为孟节，由此而叹：“方信盗跖、下惠之事，今亦有之。”诸葛亮欲申奏刘禅，立其为王，孟节辞之。又以金帛赠之，孟节坚辞不受。诸葛亮嗟叹不已，拜别而回。",
};

export const rank = "b";

export const rarity = "rare";
