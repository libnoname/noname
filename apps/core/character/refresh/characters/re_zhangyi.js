import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_zhangyi: {
		sex: "male",
		group: "shu",
		hp: 5,
		skills: ["rewurong", "reshizhi"],
	},
};

export const skill = {
	reshizhi: {
		audio: 2,
		mod: {
			cardname(card, player) {
				if (card.name == "shan" && player.hp == 1) {
					return "sha";
				}
			},
		},
		trigger: { source: "damageEnd" },
		forced: true,
		filter(event, player) {
			return event.card && event.card.name == "sha" && player.hp == 1 && event.cards && event.cards.length == 1 && event.cards[0].name == "shan";
		},
		async content(event, trigger, player) {
			await player.recover();
		},
		ai: {
			halfneg: true,
		},
	},
	//界陈群
	redingpin: {
		audio: 2,
		enable: "phaseUse",
		onChooseToUse(event) {
			if (event.type != "phase" || game.online) {
				return;
			}
			var list = [],
				player = event.player;
			player.getHistory("useCard", function (evt) {
				list.add(get.type2(evt.card));
			});
			player.getHistory("lose", function (evt) {
				if (evt.type != "discard" || evt.getParent(2).redingpin_ignore) {
					return;
				}
				for (var i of evt.cards2) {
					list.add(get.type2(i, evt.hs.includes(i) ? player : false));
				}
			});
			event.set("redingpin_types", list);
		},
		filter(event, player) {
			var list = event.redingpin_types || [];
			return (
				player.countCards("he", function (card) {
					return !list.includes(get.type2(card));
				}) > 0
			);
		},
		filterCard(card) {
			var list = _status.event.redingpin_types || [];
			return !list.includes(get.type2(card));
		},
		position: "he",
		filterTarget(card, player, target) {
			return !target.hasSkill("redingpin2");
		},
		async content(event, trigger, player) {
			const { target } = event;
			const judgeResult = await target
				.judge(function (card) {
					var evt = _status.event.getParent("redingpin"),
						suit = get.suit(card);
					switch (suit) {
						case "club":
						case "spade":
							return evt.target.hp;
						case "diamond":
							return get.sgn(get.attitude(evt.target, evt.player)) * -3;
					}
					return 0;
				})
				.forResult();
			judgeResult.judge2 = function (result) {
				if (result.color == "black") {
					return true;
				}
				return false;
			};
			switch (judgeResult.suit) {
				case "spade":
				case "club":
					if (target.hp > 0) {
						target.draw(Math.min(3, target.hp));
					}
					target.addTempSkill("redingpin2");
					break;
				case "heart":
					event.getParent().redingpin_ignore = true;
					break;
				case "diamond":
					player.turnOver();
					break;
			}
		},
		ai: {
			order: 9,
			result: {
				target(player, target) {
					if (player.isTurnedOver()) {
						return target.hp;
					}
					var card = ui.cardPile.firstChild;
					if (!card) {
						return;
					}
					if (get.color(card) == "black") {
						return target.hp;
					}
					return 0;
				},
			},
		},
	},
	redingpin2: { charlotte: true },
	rewurong: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.countCards("h") > 0;
		},
		filterTarget(card, player, target) {
			return target != player && target.countCards("h") > 0;
		},
		async content(event, trigger, player) {
			const { target } = event;

			// step 0
			if (target.countCards("h") == 0 || player.countCards("h") == 0) {
				return;
			}

			// step 1
			const sendback = function () {
				if (_status.event != event) {
					return function () {
						event.resultOL = _status.event.resultOL;
					};
				}
			};

			if (player.isOnline()) {
				player.wait(sendback);
				event.ol = true;
				player.send(function () {
					game.me.chooseCard(true).set("glow_result", true).ai = function () {
						return Math.random();
					};
					game.resume();
				});
			} else {
				event.localPlayer = true;
				const hasShan = !target.countCards("h", "shan");
				player.chooseCard(true).set("glow_result", true).ai = function (card) {
					if (hasShan && get.name(card) == "sha") {
						return 1;
					}
					return Math.random();
				};
			}

			if (target.isOnline()) {
				target.wait(sendback);
				event.ol = true;
				target.send(function () {
					const rand = Math.random() < 0.4;
					game.me
						.chooseCard(true)
						.set("glow_result", true)
						.set("ai", function (card) {
							if (rand) {
								return card.name == "shan" ? 1 : 0;
							}
							return card.name == "shan" ? 0 : 1;
						});
					game.resume();
				});
			} else {
				event.localTarget = true;
			}

			// step 2
			let result;
			if (event.localPlayer) {
				result = await player
					.chooseCard(true)
					.set("glow_result", true)
					.set("ai", function (card) {
						if (!target.countCards("h", "shan") && get.name(card) == "sha") {
							return 1;
						}
						return Math.random();
					})
					.forResult();
				event.card1 = result.cards[0];
			}

			if (event.localTarget) {
				const rand = Math.random() < 0.4;
				result = await target
					.chooseCard(true)
					.set("glow_result", true)
					.set("ai", function (card) {
						if (rand) {
							return card.name == "shan" ? 1 : 0;
						}
						return card.name == "shan" ? 0 : 1;
					})
					.forResult();
				event.card2 = result.cards[0];
			}

			// step 3
			if (!event.resultOL && event.ol) {
				game.pause();
			}

			// step 4
			try {
				if (!event.card1) {
					event.card1 = event.resultOL[player.playerid].cards[0];
				}
				if (!event.card2) {
					event.card2 = event.resultOL[target.playerid].cards[0];
				}
				if (!event.card1 || !event.card2) {
					throw new Error("err");
				}
			} catch (e) {
				console.log(e);
				return;
			}

			game.broadcastAll(
				function (card1, card2) {
					card1.classList.remove("glow");
					card2.classList.remove("glow");
				},
				event.card1,
				event.card2
			);

			// step 5
			game.broadcastAll(function () {
				ui.arena.classList.add("thrownhighlight");
			});
			game.addVideo("thrownhighlight1");
			player.$compare(event.card1, target, event.card2);
			game.delay(4);

			// step 6
			let next = game.createEvent("showCards");
			next.player = player;
			next.cards = [event.card1];
			next.setContent("emptyEvent");
			game.log(player, "展示了", event.card1);

			// step 7
			next = game.createEvent("showCards");
			next.player = target;
			next.cards = [event.card2];
			next.setContent("emptyEvent");
			game.log(target, "展示了", event.card2);

			// step 8
			const name1 = get.name(event.card1);
			const name2 = get.name(event.card2);

			if (name1 == "sha" && name2 != "shan") {
				target.$gain2(event.card2);
				const clone = event.card1.clone;
				if (clone) {
					clone.style.transition = "all 0.5s";
					clone.style.transform = "scale(1.2)";
					clone.delete();
					game.addVideo("deletenode", player, get.cardsInfo([clone]));
				}
				game.broadcast(function (card) {
					const clone = card.clone;
					if (clone) {
						clone.style.transition = "all 0.5s";
						clone.style.transform = "scale(1.2)";
						clone.delete();
					}
				}, event.card1);
				await target.damage("nocard");
			} else if (name1 != "sha" && name2 == "shan") {
				target.$gain2(event.card2);
				const clone = event.card1.clone;
				if (clone) {
					clone.style.transition = "all 0.5s";
					clone.style.transform = "scale(1.2)";
					clone.delete();
					game.addVideo("deletenode", player, get.cardsInfo([clone]));
				}
				game.broadcast(function (card) {
					const clone = card.clone;
					if (clone) {
						clone.style.transition = "all 0.5s";
						clone.style.transform = "scale(1.2)";
						clone.delete();
					}
				}, event.card1);
				await player.gainPlayerCard(target, true, "he");
			} else {
				player.$gain2(event.card1);
				target.$gain2(event.card2);
			}

			game.broadcastAll(function () {
				ui.arena.classList.remove("thrownhighlight");
			});
			game.addVideo("thrownhighlight2");
		},
		ai: {
			order: 6,
			result: {
				target: -1,
			},
		},
	},
};

export const translate = {
	re_zhangyi: "界张嶷",
	re_zhangyi_prefix: "界",
	rewurong: "怃戎",
	rewurong_info: "出牌阶段限一次，你可以令一名其他角色与你同时展示一张手牌：若你展示的是【杀】且该角色展示的不是【闪】，则你对其造成1点伤害；若你展示的不是【杀】且该角色展示的是【闪】，则你获得其一张牌。",
	redingpin: "定品",
	redingpin_info: `出牌阶段，你可以弃置一张本回合未使用过/弃置过的类型的牌并选择一名角色。其进行判定，若结果为：黑色，其摸X张牌（X为其体力值且至多为3）且本回合内不能再成为此技能的目标；红桃，你令此次弃置的牌不计入此技能弃置牌合法性的检测；方片，你将武将牌翻面。`,
	reshizhi: "矢志",
	reshizhi_info: "锁定技，若你的体力值为1，则你的【闪】视为【杀】，且当你使用对应的实体牌为一张【闪】的非转化普通【杀】造成伤害后，你回复1点体力。",
	"#rewurong1": "策略以入算，果烈以立威！",
	"#rewurong2": "诈与和亲，不攻可得！",
	"#reshizhi1": "护汉成勋业，矢志报国恩。",
	"#reshizhi2": "怀精忠之志，坦赤诚之心。",
	"#re_zhangyi:die": "挥师未捷，杀身以报！",
};

export const characterTitle = {
	re_zhangyi: "通壮逾古",
};

export const rank = "b";

export const rarity = "rare";
