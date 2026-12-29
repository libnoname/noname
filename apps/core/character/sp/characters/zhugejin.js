import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhugejin: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["huanshi", "olhongyuan", "olmingzhe"],
		names: "诸葛|瑾",
		clans: ["琅琊诸葛氏"],
	},
};

export const skill = {
	olhongyuan: {
		audio: "hongyuan",
		trigger: { player: "gainAfter", global: "loseAsyncAfter" },
		filter(event, player) {
			if (!player.countCards("he") || player.hasSkill("olhongyuan_blocker", null, null, false)) {
				return false;
			}
			return event.getg(player).length >= 2;
		},
		async content(event, trigger, player) {
			player.addTempSkill("olhongyuan_blocker", ["phaseZhunbeiBefore", "phaseJudgeBefore", "phaseDrawBefore", "phaseUseBefore", "phaseDiscardBefore", "phaseJieshuBefore", "phaseBefore"]);
			let selectedTargets = [];
			while (
				selectedTargets.length < 2 &&
				player.countCards("he") &&
				game.hasPlayer(target => {
					return target != player && !selectedTargets.includes(target);
				})
			) {
				const { bool, targets, cards } = await player
					.chooseCardTarget({
						prompt: "弘援：将一张牌交给一名其他角色",
						filterCard: true,
						position: "he",
						filterTarget(card, player, target) {
							return target != player && !get.event().selectedTargets.includes(target);
						},
						complexCard: true,
						complexTarget: true,
						complexSelect: true,
						ai1(card) {
							const player = get.event().player;
							if (
								!game.hasPlayer(current => {
									if (get.event().selectedTargets.includes(current)) {
										return false;
									}
									return current != player && get.attitude(player, current) > 0 && !current.hasSkillTag("nogain");
								})
							) {
								return -get.value(card);
							}
							return 4 + (player.hasSkill("olmingzhe") && get.color(card) == "red" ? 2 : 0) - Math.max(player.getUseValue(card), get.value(card, player));
						},
						ai2(target) {
							const player = _status.event.player,
								att = get.attitude(player, target);
							if (!ui.selected.cards.length) {
								return att;
							}
							const card = ui.selected.cards[0],
								val = get.value(card, target);
							if (val < 0) {
								return -att * Math.sqrt(-val);
							}
							return att * Math.sqrt(val + 2);
						},
					})
					.set("selectedTargets", selectedTargets)
					.forResult();
				if (bool) {
					const target = targets[0];
					selectedTargets.push(target);
					player.line(target);
					await player.give(cards, target);
				} else {
					break;
				}
			}
		},
		ai: { threaten: 0.8 },
		subSkill: { blocker: { charlotte: true } },
	},
	olmingzhe: {
		audio: "mingzhe",
		trigger: {
			player: "loseAfter",
			global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		forced: true,
		filter(event, player) {
			if (player.isPhaseUsing()) {
				return false;
			}
			var evt = event.getl(player);
			for (var i of evt.cards2) {
				if (get.color(i, player) == "red") {
					return true;
				}
			}
			return false;
		},
		async content(event, trigger, player) {
			if (!trigger.visible) {
				const cards = trigger.getl(player).hs.filter(i => {
					return get.color(i, player) === "red";
				});
				if (cards.length > 0) {
					player.showCards(cards, `${get.translation(player)}发动了【明哲】`);
				}
			}
			player.draw();
		},
	},
	//吕范
	xindiaodu: {
		audio: "diaodu",
		group: "xindiaodu_use",
		frequent: true,
		preHidden: true,
		isFriendOf(player, target) {
			if (get.mode() == "guozhan") {
				return player.isFriendOf(target);
			}
			return player.group == target.group;
		},
		subSkill: {
			temp: { charlotte: true },
			use: {
				trigger: {
					global: "useCard",
				},
				filter(event, player) {
					return get.type(event.card) == "equip" && event.player.isIn() && lib.skill.xindiaodu.isFriendOf(player, event.player) && (player == event.player || player.hasSkill("xindiaodu")) && !event.player.hasSkill("xindiaodu_temp");
				},
				direct: true,
				async content(event, trigger, player) {
					const next = trigger.player.chooseBool("是否发动【调度】摸一张牌？");
					if (player.hasSkill("xindiaodu")) {
						next.set("frequentSkill", "xindiaodu");
					}
					if (player == trigger.player) {
						next.setHiddenSkill("xindiaodu");
					}
					const result = await next.forResult();
					if (result.bool) {
						player.logSkill("xindiaodu", trigger.player);
						await trigger.player.draw("nodelay");
						trigger.player.addTempSkill("xindiaodu_temp");
					}
				},
			},
		},
		trigger: {
			player: "phaseUseBegin",
		},
		filter(event, player) {
			return game.hasPlayer(function (current) {
				return lib.skill.xindiaodu.isFriendOf(current, player) && current.countGainableCards(player, "e") > 0;
			});
		},
		direct: true,
		async content(event, trigger, player) {
			const next = player
				.chooseTarget(get.prompt2(event.name), function (card, player, current) {
					return lib.skill.xindiaodu.isFriendOf(current, player) && current.countGainableCards(player, "e") > 0;
				})
				.setHiddenSkill(event.name);
			next.ai = function (target) {
				var num = 1;
				if (target.hasSkill("gz_xiaoji")) {
					num += 2.5;
				}
				if (target.isDamaged() && target.getEquip("baiyin")) {
					num += 2.5;
				}
				if (target.hasSkill("xuanlve")) {
					num += 2;
				}
				return num;
			};
			const result = await next.forResult();
			if (result.bool) {
				event.target1 = result.targets[0];
				player.logSkill(event.name, event.target1);
				const result2 = await player.gainPlayerCard(event.target1, "e", true).forResult();
				if (result2.bool && player.getCards("h").includes(result2.cards[0])) {
					event.card = result2.cards[0];
					const result3 = await player
						.chooseTarget("是否将" + get.translation(event.card) + "交给一名其他角色？", function (card, player, current) {
							return current != player && current != _status.event.target1;
						})
						.set("target1", event.target1)
						.forResult();
					if (result3.bool) {
						const target = result3.targets[0];
						player.line(target, "green");
						player.give(event.card, target);
					}
				} else {
					event.finish();
					return;
				}
			} else {
				event.finish();
				return;
			}
		},
	},
	hongyuan: {
		trigger: { player: "phaseDrawBegin2" },
		direct: true,
		audio: 2,
		filter(event, player) {
			return !event.numFixed && event.num > 0;
		},
		async content(event, trigger, player) {
			let check;
			if (player.countCards("h") == 0) {
				check = false;
			} else {
				check =
					game.countPlayer(function (current) {
						return player != current && get.attitude(player, current) > 1;
					}) >= 2;
			}
			let result;
			if (get.is.versus()) {
				event.versus = true;
				const next = player.chooseBool(get.prompt2("hongyuan"));
				next.ai = function () {
					return (
						game.countPlayer(function (current) {
							return player.side == current.side;
						}) > 2
					);
				};
				result = await next.forResult();
			} else {
				result = await player
					.chooseTarget(
						get.prompt2("hongyuan"),
						[1, 2],
						function (card, player, target) {
							return player != target;
						},
						function (target) {
							if (!_status.event.check) {
								return 0;
							}
							return get.attitude(_status.event.player, target);
						}
					)
					.set("check", check)
					.forResult();
			}
			if (result.bool) {
				let targets;
				if (event.versus) {
					targets = game.filterPlayer(function (current) {
						return current != player && current.side == player.side;
					});
				} else {
					targets = result.targets;
				}
				player.logSkill("hongyuan", targets);
				const drawNext = game.asyncDraw(targets);
				trigger.num--;
				await drawNext;
			}
		},
	},
	huanshi: {
		audio: 2,
		trigger: { global: "judge" },
		filter(event, player) {
			return player.countCards("he") > 0;
		},
		logTarget: "player",
		check(event, player) {
			if (get.attitude(player, event.player) <= 0) {
				return false;
			}
			var cards = player.getCards("he");
			var judge = event.judge(event.player.judging[0]);
			for (var i = 0; i < cards.length; i++) {
				var judge2 = event.judge(cards[i]);
				if (judge2 > judge) {
					return true;
				}
				if (_status.currentPhase != player && judge2 == judge && get.color(cards[i]) == "red" && get.useful(cards[i]) < 5) {
					return true;
				}
			}
			return false;
		},
		async content(event, trigger, player) {
			const target = trigger.player;
			const judge = trigger.judge(target.judging[0]);
			const attitude = get.attitude(target, player);
			const result = await target
				.choosePlayerCard("请选择代替判定的牌", "he", "visible", true, player)
				.set("ai", function (button) {
					var card = button.link;
					var judge = _status.event.judge;
					var attitude = _status.event.attitude;
					var result = trigger.judge(card) - judge;
					var player = _status.event.player;
					if (result > 0) {
						return 20 + result;
					}
					if (result == 0) {
						if (_status.currentPhase == player) {
							return 0;
						}
						if (attitude >= 0) {
							return get.color(card) == "red" ? 7 : 0 - get.value(card);
						} else {
							return get.color(card) == "black" ? 10 : 0 + get.value(card);
						}
					}
					if (attitude >= 0) {
						return get.color(card) == "red" ? 0 : -10 + result;
					} else {
						return get.color(card) == "black" ? 0 : -10 + result;
					}
				})
				.set("filterButton", function (button) {
					var player = _status.event.target;
					var card = button.link;
					var mod2 = game.checkMod(card, player, "unchanged", "cardEnabled2", player);
					if (mod2 != "unchanged") {
						return mod2;
					}
					var mod = game.checkMod(card, player, "unchanged", "cardRespondable", player);
					if (mod != "unchanged") {
						return mod;
					}
					return true;
				})
				.set("judge", judge)
				.set("attitude", attitude)
				.forResult();
			if (result.bool) {
				event.card = result.links[0];
				const respondNext = player.respond(event.card, "highlight", "noOrdering");
				respondNext.nopopup = true;
				await respondNext;
				if (trigger.player.judging[0].clone) {
					trigger.player.judging[0].clone.classList.remove("thrownhighlight");
					game.broadcast(function (card) {
						if (card.clone) {
							card.clone.classList.remove("thrownhighlight");
						}
					}, trigger.player.judging[0]);
					game.addVideo("deletenode", player, get.cardsInfo([trigger.player.judging[0].clone]));
				}
				game.cardsDiscard(trigger.player.judging[0]);
				trigger.player.judging[0] = event.card;
				trigger.orderingCards.add(event.card);
				game.log(trigger.player, "的判定牌改为", event.card);
				await game.delay(2);
			} else {
				event.finish();
			}
		},
		ai: {
			rejudge: true,
			tag: {
				rejudge: 1,
			},
		},
	},
	mingzhe: {
		audio: 2,
		audioname2: { wangyuanji: "qc_mingzhe" },
		trigger: {
			player: ["useCard", "respond", "loseAfter"],
			global: "loseAsyncAfter",
		},
		frequent: true,
		getIndex(event, player) {
			if (event.name.indexOf("lose") != 0) {
				return 1;
			}
			return event.getl?.(player)?.cards2?.filter(card => get.color(card, player) == "red").length;
		},
		filter(event, player) {
			if (player == _status.currentPhase) {
				return false;
			}
			if (event.name.indexOf("lose") != 0) {
				return get.color(event.card) == "red";
			}
			return event.type == "discard";
		},
		async content(event, trigger, player) {
			await player.draw();
		},
		ai: { threaten: 0.7 },
	},
};

export const translate = {
	zhugejin: "诸葛瑾",
	mingzhe: "明哲",
	huanshi: "缓释",
	hongyuan: "弘援",
	hongyuan_info: "摸牌阶段，你可以少摸一张牌并指定至多两名其他角色。若如此做，这些角色各摸一张牌。",
	hongyuan_info_combat: "摸牌阶段，你可以少摸一张牌。若如此做，其他友方角色各摸一张牌。",
	huanshi_info: "一名角色的判定牌生效前，你可令其观看你的手牌。若如此做，该角色选择你的一张牌，你打出此牌代替之。",
	mingzhe_info: "当你于回合外使用或打出红色牌，或因弃置失去一张红色牌后，你可以摸一张牌。",
	xindiaodu: "调度",
	xindiaodu_info: "①每回合限一次，与你势力相同的角色使用装备牌时，其可以摸一张牌。②出牌阶段开始时，你可以获得与你势力相同的一名角色装备区内的一张牌，然后你可以将此牌交给另一名其他角色。",
	olhongyuan: "弘援",
	olhongyuan_info: "每阶段限一次。当你一次性获得至少两张牌以后，你可以将至多两张牌交给等量名角色。",
	olmingzhe: "明哲",
	olmingzhe_info: "锁定技，当你于出牌阶段外失去红色牌后，你展示这些牌中所有背面朝上移动的牌（没有则不展示），然后摸一张牌。",
	"#huanshi1": "缓乐之危急，释兵之困顿。",
	"#huanshi2": "尽死生之力，保友邦之安。",
	"#hongyuan1": "自舍其身，施于天下。",
	"#hongyuan2": "诸将莫慌，粮草已到。",
	"#mingzhe1": "明以洞察，哲以保身。",
	"#mingzhe2": "塞翁失马，焉知非福？",
	"#zhugejin:die": "君臣不相负，来世复君臣……",
};

export const characterTitle = {
	zhugejin: "联盟的维系者",
};

export const characterIntro = {
	zhugejin: "字子瑜，吴国大臣，诸葛亮之兄，诸葛恪之父。经鲁肃推荐，为东吴效力。胸怀宽广，温厚诚信，得到孙权的深深信赖，努力缓和蜀汉与东吴的关系。建安二十五年（220年）吕蒙病逝，诸葛瑾代吕蒙领南郡太守，驻守公安。孙权称帝后，诸葛瑾官至大将军，领豫州牧。",
};

export const rank = "bp";

export const rarity = "rare";
