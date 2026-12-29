import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhangshiping: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["olhongji", "olxinggu"],
	},
};

export const skill = {
	//张世平
	olhongji: {
		audio: 2,
		trigger: { global: "phaseZhunbeiBegin" },
		filter(event, player) {
			const list = player.getStorage("olhongji_used");
			if (event.player.isMinHandcard() && !list.includes("min")) {
				return true;
			}
			if (event.player.isMaxHandcard() && !list.includes("max")) {
				return true;
			}
			return false;
		},
		direct: true,
		async content(event, trigger, player) {
			let target = trigger.player;
			event.target = target;
			const list = player.getStorage("olhongji_used");
			let bool1 = target.isMinHandcard() && !list.includes("min"),
				str1 = "其手牌数为全场最少。你可以令其于本回合摸牌阶段结束后执行一个额外的摸牌阶段，然后本轮你不能再发动该分支。";
			let bool2 = target.isMaxHandcard() && !list.includes("max"),
				str2 = "其手牌数为全场最多。你可以令其于本回合出牌阶段结束后执行一个额外的出牌阶段，然后本轮你不能再发动该分支。";
			let next;
			if (bool1 && !bool2) {
				event.branch = 0;
				next = player
					.chooseBool(get.prompt("olhongji", target), str1)
					.set("ai", () => {
						return _status.event.bool;
					})
					.set("bool", get.attitude(player, trigger.player) > 1);
			} else if (!bool1 && bool2) {
				event.branch = 1;
				next = player
					.chooseBool(get.prompt("olhongji", target), str2)
					.set("ai", () => {
						return _status.event.bool;
					})
					.set("bool", get.attitude(player, trigger.player) > 1);
			} else if (bool1 && bool2) {
				next = player
					.chooseControl("摸牌阶段", "出牌阶段", "cancel2")
					.set("prompt", get.prompt("olhongji", target))
					.set("choiceList", [str1.slice(13), str2.slice(13)])
					.set("ai", () => _status.event.bool)
					.set("bool", () => (get.attitude(player, trigger.player) > 1 ? [0, 1].randomGet() : "cancel2"));
			}
			const result = await next.forResult();
			let choice = -1;
			if ((event.branch == 0 && result.bool) || result.control == "摸牌阶段") {
				choice = 0;
			}
			if ((event.branch == 1 && result.bool) || result.control == "出牌阶段") {
				choice = 1;
			}
			if (choice == 0) {
				player.logSkill("olhongji", target);
				target.addTempSkill("olhongji_draw");
			} else if (choice == 1) {
				player.logSkill("olhongji", target);
				target.addTempSkill("olhongji_use");
			}
			player.addTempSkill("olhongji_used", "roundStart");
			player.markAuto("olhongji_used", ["min", "max"][choice]);
		},
		ai: { expose: 0.25 },
		subSkill: {
			used: { charlotte: true, onremove: true },
			draw: {
				trigger: { player: "phaseDrawAfter" },
				charlotte: true,
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const evt = trigger.getParent("phase", true, true);
					if (evt?.phaseList) {
						evt.phaseList.splice(evt.num + 1, 0, "phaseDraw|olhongji");
					}
					player.removeSkill(event.name);
				},
			},
			use: {
				trigger: { player: "phaseUseAfter" },
				charlotte: true,
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const evt = trigger.getParent("phase", true, true);
					if (evt?.phaseList) {
						evt.phaseList.splice(evt.num + 1, 0, "phaseUse|olhongji");
					}
					player.removeSkill(event.name);
				},
			},
		},
	},
	olxinggu: {
		audio: 2,
		trigger: { global: "phaseBefore", player: "enterGame" },
		forced: true,
		locked: false,
		filter(event, player) {
			return event.name != "phase" || game.phaseNumber == 0;
		},
		onremove(player, skill) {
			var cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile(cards);
			}
		},
		group: "olxinggu_trade",
		async content(event, trigger, player) {
			const cards = [];
			for (let i = 0; i < 3; i++) {
				const card = get.cardPile2(function (card) {
					if (cards.includes(card)) {
						return false;
					}
					var type = get.subtype(card);
					return type == "equip3" || type == "equip4" || type == "equip6";
				});
				if (card) {
					cards.add(card);
				} else {
					break;
				}
			}
			if (cards.length) {
				const next = player.addToExpansion(cards, "draw");
				next.gaintag.add("olxinggu");
				await next;
			}
		},
		marktext: "贾",
		intro: {
			markcount: "expansion",
			mark(dialog, content, player) {
				var content = player.getExpansions("olxinggu");
				if (content && content.length) {
					if (player == game.me || player.isUnderControl()) {
						dialog.addAuto(content);
					} else {
						return "剩余" + get.cnNumber(content.length) + "匹马";
					}
				}
			},
		},
		subSkill: {
			trade: {
				audio: "olxinggu",
				trigger: { player: "phaseJieshuBegin" },
				filter(event, player) {
					return player.getExpansions("olxinggu").length;
				},
				direct: true,
				async content(event, trigger, player) {
					while (true) {
						const cards = player.getExpansions("olxinggu");
						if (_status.connectMode) {
							game.broadcastAll(function () {
								_status.noclearcountdown = true;
							});
						}
						const result = await player
							.chooseButton([get.prompt("olxinggu"), cards])
							.set("ai", button => {
								if (_status.event.toChoose == button.link) {
									return 1;
								}
								return 0;
							})
							.set(
								"toChoose",
								!event.aiCancel &&
									cards.find(card => {
										return game.hasPlayer(current => {
											if (!lib.skill.zhijian.filterTarget(card, player, current)) {
												return false;
											}
											return get.effect(current, card, player, player) > 0;
										});
									})
							)
							.forResult();
						if (result.bool) {
							const card = result.links[0];
							event.card = card;
							const result2 = await player
								.chooseTarget("将" + get.translation(card) + "置入一名其他角色的装备区", lib.skill.zhijian.filterTarget)
								.set("ai", target => {
									var player = _status.event.player;
									return get.effect(target, _status.event.card, player, player);
								})
								.set("card", card)
								.forResult();
							if (result2.bool) {
								const target = result2.targets[0];
								event.target = target;
								if (_status.connectMode) {
									game.broadcastAll(function () {
										delete _status.noclearcountdown;
										game.stopCountChoose();
									});
								}
								player.logSkill("olxinggu", target);
								player.$give(card, target, false);
								await target.equip(card);
								const card2 = get.cardPile2(cardx => {
									return get.suit(cardx) == "diamond";
								});
								if (card2) {
									await player.gain(card2, "gain2");
								} else {
									game.log("但是牌堆中并没有♦牌了！");
									player.chat("做了个亏本买卖…");
								}
								return;
							} else {
								if (!event.isMine() && !event.isOnline()) {
									event.aiCancel = true;
								}
							}
						} else {
							if (_status.connectMode) {
								game.broadcastAll(function () {
									delete _status.noclearcountdown;
									game.stopCountChoose();
								});
							}
							event.finish();
							return;
						}
					}
				},
			},
		},
	},
};

export const translate = {
	zhangshiping: "张世平",
	olhongji: "鸿济",
	olhongji_info: "每轮每项各限一次。一名角色的准备阶段，若其手牌数最少/最多，你可以令其于本回合第一个摸牌阶段/出牌阶段后执行一个额外的摸牌阶段/出牌阶段（若其条件同时满足则只能选择一项）。",
	olxinggu: "行贾",
	olxinggu_info: "①游戏开始时，你将牌堆中的三张坐骑牌扣置于武将牌上。②结束阶段，你可以将一张〖行贾①〗牌置于一名其他角色的装备区，然后你从牌堆获得一张♦牌。",
	"#olhongji1": "玄德公当世人杰，奇货可居。",
	"#olhongji2": "张某慕君高义，愿鼎力相助。",
	"#olxinggu1": "乱世烽烟，贾者如火中取栗尔。",
	"#olxinggu2": "天下动荡，货行千里可易千金。",
	"#zhangshiping:die": "奇货犹在，其人老矣……",
};

export const characterTitle = {
	zhangshiping: "中山大商",
};

export const characterIntro = {
	zhangshiping: "张世平是东汉末期的中山商人，曾与苏双同路，资助刘备组织武装、建立政权。于《三国演义》第一回出场，刘关张桃园三结义时资助刘备良马五十匹，金银五百两，镔铁一千斤。刘备所使用的“双股剑”、关羽所使用的“青龙偃月刀（又名‘冷艳锯’）”、张飞所使用的“丈八点钢矛（又名‘丈八蛇矛’）”皆由这一千斤上好镔铁打造而成。",
};

export const rank = "b";

export const rarity = "rare";
