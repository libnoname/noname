import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_sufei: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["zhengjian", "gaoyuan"],
	},
};

export const skill = {
	zhengjian: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		locked: true,
		direct: true,
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget("请选择【诤荐】的目标", lib.translate.zhengjian_info)
				.set("ai", function (target) {
					if (target.hasSkill("zhengjian_mark")) {
						return 0;
					}
					if (player == target) {
						return 0.5;
					}
					return get.attitude(_status.event.player, target) * (1 + target.countCards("h"));
				})
				.forResult();
			if (result.bool) {
				const target = result.targets[0];
				player.logSkill("zhengjian", target);
				target.addSkill("zhengjian_mark");
			}
		},
		group: "zhengjian_draw",
		ai: {
			notemp: true,
		},
	},
	zhengjian_draw: {
		audio: "zhengjian",
		trigger: { player: "phaseBegin" },
		forced: true,
		sourceSkill: "zhengjian",
		filter(event) {
			return game.hasPlayer(function (current) {
				return current.hasSkill("zhengjian_mark");
			});
		},
		logTarget(event) {
			return game.filterPlayer(function (current) {
				return current.hasSkill("zhengjian_mark");
			});
		},
		async content(event, trigger, player) {
			const list = game.filterPlayer(function (current) {
				return current.countMark("zhengjian_mark") > 0;
			});
			if (list.length > 1) {
				await game.asyncDraw(list, function (target) {
					return Math.min(5, target.maxHp, target.countMark("zhengjian_mark"));
				});
			} else if (list.length == 1) {
				await list[0].draw(Math.min(5, list[0].maxHp, list[0].countMark("zhengjian_mark")));
			}
			game.countPlayer(function (current) {
				current.removeSkill("zhengjian_mark");
			});
			if (list.length > 1) {
				await game.delayx();
			}
		},
	},
	zhengjian_mark: {
		trigger: { player: ["useCard1", "respond"] },
		silent: true,
		firstDo: true,
		onremove: true,
		charlotte: true,
		sourceSkill: "zhengjian",
		async content(event, trigger, player) {
			player.addMark("zhengjian_mark", 1, false);
		},
		init(player, skill) {
			if (!player.storage[skill]) {
				player.storage[skill] = 0;
			}
		},
		mark: true,
		intro: {
			content: "已使用/打出过#张牌",
		},
	},
	gaoyuan: {
		audio: 2,
		trigger: { target: "useCardToTarget" },
		direct: true,
		filter(event, player) {
			if (event.card.name != "sha") {
				return false;
			}
			if (player.countCards("he") == 0) {
				return false;
			}
			return game.hasPlayer(function (current) {
				return current != event.player && current != player && current.hasSkill("zhengjian_mark") && lib.filter.targetEnabled(event.card, event.player, current);
			});
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseCardTarget({
					position: "he",
					filterCard: lib.filter.cardDiscardable,
					filterTarget(card, player, target) {
						var trigger = _status.event;
						if (target != player && target != trigger.source) {
							if (target.hasSkill("zhengjian_mark") && lib.filter.targetEnabled(trigger.card, trigger.source, target)) {
								return true;
							}
						}
						return false;
					},
					ai1(card) {
						return get.unuseful(card) + 9;
					},
					ai2(target) {
						if (_status.event.player.countCards("h", "shan")) {
							return -get.attitude(_status.event.player, target);
						}
						if (get.attitude(_status.event.player, target) < 5) {
							return 6 - get.attitude(_status.event.player, target);
						}
						if (_status.event.player.hp == 1 && player.countCards("h", "shan") == 0) {
							return 10 - get.attitude(_status.event.player, target);
						}
						if (_status.event.player.hp == 2 && player.countCards("h", "shan") == 0) {
							return 8 - get.attitude(_status.event.player, target);
						}
						return -1;
					},
					prompt: get.prompt("gaoyuan"),
					prompt2: "弃置一张牌，将此【杀】转移给一名有“诤”的角色",
					source: trigger.player,
					card: trigger.card,
				})
				.forResult();
			if (result.bool) {
				const target = result.targets[0];
				player.logSkill(event.name, target);
				await player.discard(result.cards);
				const evt = trigger.getParent();
				evt.triggeredTargets2.remove(player);
				evt.targets.remove(player);
				evt.targets.push(target);
			}
		},
		ai: {
			combo: "zhengjian",
		},
	},
	//一 将 成 名
	zhilve: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		forced: true,
		async content(event, trigger, player) {
			const result = !player.canMoveCard()
				? { index: 1 }
				: await player
						.chooseControl()
						.set("choiceList", ["移动场上的一张牌，若你以此法移动了：装备区的牌，你失去1点体力；判定区的牌，本回合你手牌上限-1", "本回合的摸牌阶段多摸一张牌且第一张杀无距离次数限制"])
						.set("ai", () => {
							if (get.player().canMoveCard(true)) return 0;
							return 1;
						})
						.forResult();
			if (result?.index === 0) {
				const result = await player.moveCard(true, "请移动场上的一张牌，若你以此法移动了：装备区的牌，你失去1点体力；判定区的牌，本回合你手牌上限-1").forResult();
				if (result?.position === "e") {
					await player.loseHp();
				} else if (result?.position === "j") {
					player.addTempSkill(event.name + "_dis");
				}
			} else if (result?.index === 1) {
				player.addTempSkill(event.name + "_yingzi");
				if (!player.hasHistory("useCard", evt => evt.card.name == "sha")) {
					player.addTempSkill(event.name + "_xiandeng");
				}
			}
		},
		subSkill: {
			dis: {
				charlotte: true,
				mark: true,
				markimage: "image/card/handcard.png",
				intro: { content: "本回合手牌上限-1" },
				mod: {
					maxHandcard(player, num) {
						return num - 1;
					},
				},
			},
			yingzi: {
				charlotte: true,
				mark: true,
				intro: { content: "本回合摸牌阶段多摸一张牌" },
				trigger: { player: "phaseDrawBegin2" },
				forced: true,
				popup: false,
				filter(event, player) {
					return !event.numFixed;
				},
				async content(event, trigger, player) {
					trigger.num++;
				},
			},
			xiandeng: {
				charlotte: true,
				mark: true,
				intro: { content: "本回合使用的第一张【杀】无距离限制且不计入次数限制" },
				mod: {
					targetInRange(card, player) {
						if (card.name == "sha") {
							return true;
						}
					},
				},
				trigger: { player: "useCard1" },
				forced: true,
				popup: false,
				firstDo: true,
				filter(event, player) {
					return event.card.name == "sha";
				},
				async content(event, trigger, player) {
					player.removeSkill(event.name);
					if (trigger.addCount !== false) {
						trigger.addCount = false;
						const stat = player.getStat().card,
							name = trigger.card.name;
						if (typeof stat[name] === "number") {
							stat[name]--;
						}
					}
				},
			},
		},
	},
	xhzhiyan: {
		enable: "phaseUse",
		audio: 2,
		filter(event, player) {
			return player.countCards("h") != player.maxHp;
		},
		filterCard: true,
		selectCard() {
			var player = _status.event.player;
			var num = Math.max(0, player.countCards("h") - player.maxHp);
			return [num, num];
		},
		check(card) {
			var player = _status.event.player;
			if (
				player.getUseValue(card) <= 0 &&
				game.hasPlayer(function (current) {
					return current != player && get.value(card, current) * get.attitude(player, current) > 0;
				})
			) {
				return 1;
			}
			return 0;
		},
		async content(event, trigger, player) {
			let cards = event.cards;
			if (!cards.length) {
				await player.draw(player.maxHp - player.countCards("h"));
				player.addTempSkill("zishou2");
				return;
			}
			cards = cards.filterInD("d");
			if (!cards.length) {
				return;
			}
			const result1 = await player
				.chooseButton(["是否将其中的一张牌交给一名其他角色？", cards])
				.set("", function (button) {
					var player = _status.event.player;
					if (
						game.hasPlayer(function (current) {
							return current != player && get.value(button.link, current) * get.attitude(player, current) > 0;
						})
					) {
						return Math.abs(get.value(button.link));
					}
					return 0;
				})
				.forResult();
			if (!result1.bool || !game.hasPlayer(current => current != player)) {
				return;
			}
			const card = result1.links[0];
			event.card = card;
			const result2 = await player
				.chooseTarget(true, lib.filter.notMe, "选择一名其他角色获得" + get.translation(card))
				.set("ai", function (target) {
					return get.value(_status.event.getParent().card, target) * get.attitude(_status.event.player, target);
				})
				.forResult();
			const target = result2.targets[0];
			player.line(target, "green");
			await target.gain(card, "gain2", "log");
		},
		ai: {
			order(obj, player) {
				if (player.countCards("h") > player.maxHp) {
					return 10;
				}
				return 0.5;
			},
			result: {
				player: 1,
			},
		},
	},
	//水 果 忍 者
	zhengjing_guanju: { audio: true },
};

export const translate = {
	sp_sufei: "手杀苏飞",
	sp_sufei_prefix: "手杀",
	zhengjian: "诤荐",
	zhengjian_draw: "诤荐",
	zhengjian_mark: "诤荐",
	zhengjian_info: "锁定技，结束阶段，你令一名角色获得一枚“诤”。回合开始时，你令有“诤”的角色移去“诤”并摸X张牌（X为其最后一次获得“诤”后使用和打出的牌数，且至多不能超过其体力上限或5）。",
	gaoyuan: "告援",
	gaoyuan_info: "当你成为【杀】的目标时，你可弃置一张牌将此【杀】转移给一名有“诤”且不是此【杀】使用者的其他角色。",
	"#zhengjian1": "此人有雄猛逸才，还请明公观之。",
	"#zhengjian2": "若明公得此人才，定当如虎添翼。",
	"#gaoyuan1": "还请告知兴霸，请他务必相助。",
	"#gaoyuan2": "如今事急，唯有兴霸可救。",
	"#sp_sufei:die": "本可共图大业，奈何主公量狭器小啊……",
};

export const characterTitle = {
	sp_sufei: "诤友投明",
};

export const rank = "am";

export const rarity = "epic";
