import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	duxi: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["quxi", "bixiong"],
	},
};

export const skill = {
	//杜袭
	quxi: {
		audio: 2,
		trigger: { player: "phaseUseEnd" },
		direct: true,
		limited: true,
		skillAnimation: true,
		animationColor: "water",
		filter(event, player) {
			if (player.isTurnedOver()) {
				return false;
			}
			var list = game.filterPlayer(target => target != player && !target.hasMark("quxi_gain") && !target.hasMark("quxi_lose"));
			if (list.length < 2) {
				return false;
			}
			var nf = list[0].countCards("h");
			for (var i = 1; i < list.length; i++) {
				if (list[i].countCards("h") != nf) {
					return true;
				}
			}
			return false;
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget(2, get.prompt("quxi"), "选择两名手牌数不同的其他角色。你将翻至背面，令这两名角色中手牌数较少的角色获得另一名角色的一张牌并获得一枚“丰”，另一名角色获得一枚“歉”。", function (card, player, target) {
					if (player == target || target.hasMark("quxi_gain") || target.hasMark("quxi_lose")) {
						return false;
					}
					if (!ui.selected.targets.length) {
						return true;
					}
					return target.countCards("h") != ui.selected.targets[0].countCards("h");
				})
				.set("complexTarget", true)
				.set("ai", function (target) {
					if (!ui.selected.targets.length) {
						var player = _status.event.player,
							hs = target.countCards("h");
						if (
							game.hasPlayer(function (current) {
								return current != player && current != target && current.countCards("h") > hs && !current.hasMark("quxi_gain") && !current.hasMark("quxi_lose");
							})
						) {
							return get.attitude(player, target) / Math.sqrt(1 + target.countCards("h"));
						}
						return 0;
					}
					if (target.countCards("h") > ui.selected.targets[0].countCards("h")) {
						return -get.attitude(_status.event.player, target);
					}
					return 0;
				})
				.forResult();
			if (result.bool) {
				player.logSkill("quxi", result.targets);
				player.awakenSkill(event.name);
				player.skip("phaseDiscard");
				if (result.targets[0].countCards("h") > result.targets[1].countCards("h")) {
					result.targets.reverse();
				}
				event.gainner = result.targets[0];
				event.giver = result.targets[1];
				await player.turnOver();
			} else {
				event.finish();
				return;
			}
			await event.gainner.gainPlayerCard(event.giver, true, "he");
			player.addSkill("quxi_effect");
			event.gainner.addMark("quxi_gain", 1);
			event.giver.addMark("quxi_lose", 1);
		},
		subSkill: {
			effect: {
				global: "quxi_gainlose",
				trigger: { global: ["roundStart", "die"] },
				charlotte: true,
				direct: true,
				filter(event, player) {
					if (event.name == "die") {
						return event.player.countMark("quxi_gain") > 0 || event.player.countMark("quxi_lose") > 0;
					}
					return game.hasPlayer(function (target) {
						return target != player && (target.countMark("quxi_gain") > 0 || target.countMark("quxi_lose") > 0);
					});
				},
				async content(event, trigger, player) {
					if (trigger.name == "die") {
						const gain = trigger.player.countMark("quxi_gain"),
							lose = trigger.player.countMark("quxi_lose");
						const result = await player
							.chooseTarget("是否令一名角色获得" + get.translation(trigger.player) + "的“" + (gain && lose ? "丰”和“歉" : gain ? "丰" : "歉") + "”标记？", function (card, player, target) {
								return !target.hasMark("quxi_gain") && !target.hasMark("quxi_lose");
							})
							.set("goon", gain - lose)
							.set("ai", function (target) {
								var evt = _status.event;
								return evt.goon * get.attitude(evt.player, target);
							})
							.forResult();
						if (result.bool) {
							const targets = result.targets;
							if (targets.length < 2) {
								targets.unshift(trigger.player);
							}
							player.logSkill("quxi_effect", targets, false);
							player.line2(targets);
							const gain2 = targets[0].countMark("quxi_gain"),
								lose2 = targets[0].countMark("quxi_lose");
							if (gain2) {
								targets[0].removeMark("quxi_gain", gain2);
								targets[1].addMark("quxi_gain", gain2);
							}
							if (lose2) {
								targets[0].removeMark("quxi_lose", lose2);
								targets[1].addMark("quxi_lose", lose2);
							}
							await game.delayx();
							event.finish();
							return;
						}
					}
					if (
						game.hasPlayer(function (target) {
							return target.countMark("quxi_gain") > 0;
						})
					) {
						const result2 = await player
							.chooseTarget(2, "是否转移“丰”标记？", function (card, player, target) {
								if (ui.selected.targets.length) {
									return !target.hasMark("quxi_gain") && !target.hasMark("quxi_lose");
								}
								return target.countMark("quxi_gain") > 0;
							})
							.set("complexTarget", true)
							.set("complexSelect", true)
							.set("targetprompt", ["移走标记", "获得标记"])
							.set("ai", function (target) {
								var player = _status.event.player;
								if (!ui.selected.targets.length) {
									return -get.attitude(player, target);
								}
								return get.attitude(player, target);
							})
							.forResult();
						if (result2.bool) {
							const targets = result2.targets;
							player.logSkill("quxi_effect", targets, false);
							player.line2(targets);
							const gain = targets[0].countMark("quxi_gain");
							if (gain) {
								targets[0].removeMark("quxi_gain", gain);
								targets[1].addMark("quxi_gain", gain);
							}
							await game.delayx();
						}
					}
					if (
						game.hasPlayer(function (target) {
							return target.countMark("quxi_lose") > 0;
						})
					) {
						const result3 = await player
							.chooseTarget(2, "是否转移“歉”标记？", function (card, player, target) {
								if (ui.selected.targets.length) {
									return !target.hasMark("quxi_gain") && !target.hasMark("quxi_lose");
								}
								return target.countMark("quxi_lose") > 0;
							})
							.set("complexTarget", true)
							.set("complexSelect", true)
							.set("targetprompt", ["移走标记", "获得标记"])
							.set("ai", function (target) {
								var player = _status.event.player;
								if (!ui.selected.targets.length) {
									return get.attitude(player, target);
								}
								return -get.attitude(player, target);
							})
							.forResult();
						if (result3.bool) {
							const targets = result3.targets;
							player.logSkill("quxi_effect", targets, false);
							player.line2(targets);
							const gain = targets[0].countMark("quxi_lose");
							if (gain) {
								targets[0].removeMark("quxi_lose", gain);
								targets[1].addMark("quxi_lose", gain);
							}
							await game.delayx();
						}
					} else {
						event.finish();
					}
				},
			},
			gainlose: {
				trigger: { player: "phaseDrawBegin" },
				forced: true,
				filter(event, player) {
					if (event.numFixed) {
						return false;
					}
					return player.countMark("quxi_gain") - player.countMark("quxi_lose") != 0;
				},
				async content(event, trigger, player) {
					trigger.num += player.countMark("quxi_gain") - player.countMark("quxi_lose");
				},
			},
			gain: {
				marktext: "丰",
				intro: {
					name: "驱徙(丰)",
					name2: "丰",
					content: "mark",
				},
			},
			lose: {
				marktext: "歉",
				intro: {
					name: "驱徙(歉)",
					name2: "歉",
					content: "mark",
				},
			},
		},
	},
	bixiong: {
		audio: 2,
		trigger: {
			player: "loseAfter",
			global: "loseAsyncAfter",
		},
		forced: true,
		filter(event, player) {
			if (event.type != "discard" || event.getlx === false || event.getParent("phaseDiscard").player != player) {
				return false;
			}
			var evt = event.getl(player);
			return evt && evt.hs && evt.hs.length > 0;
		},
		async content(event, trigger, player) {
			const cards = [];
			const hs = trigger.getl(player).hs;
			for (const i of hs) {
				cards.add(get.suit(i, player));
			}
			player.addTempSkill("bixiong2", { player: "phaseBegin" });
			player.markAuto("bixiong2", cards);
		},
	},
	bixiong2: {
		onremove: true,
		mod: {
			targetEnabled(card, player, target) {
				if (player !== target && target.getStorage("bixiong2").includes(get.suit(card))) {
					return false;
				}
			},
		},
		intro: { content: "不能成为其他角色$牌的目标" },
	},
};

export const translate = {
	duxi: "杜袭",
	quxi: "驱徙",
	quxi_info: "限定技，出牌阶段结束时，你可跳过下个弃牌阶段并选择两名手牌数不同的其他角色。你将武将牌翻至背面，令这两名角色中手牌数较少的角色获得另一名角色的一张牌并获得一枚“丰”，另一名角色获得一枚“歉”。拥有“丰”/“歉”的角色的摸牌阶段额定摸牌数+1/-1。拥有“丰”/“歉”的角色死亡时，或每轮开始时，你可转移“丰”/“歉”。",
	bixiong: "避凶",
	bixiong2: "避凶",
	bixiong_info: "锁定技，当你于弃牌阶段弃置手牌后，其他角色不能使用与这些牌花色相同的牌指定你为目标直到你的下回合开始。",
	"#quxi1": "不自改悔，终须驱徙。",
	"#quxi2": "奈何驱徙，不使存活。",
	"#bixiong1": "避凶而从吉，以趋荆州。",
	"#bixiong2": "逢凶化吉，遇难成祥。",
	"#duxi:die": "避凶不及，难……也……",
};

export const characterTitle = {
	duxi: "平阳乡侯",
};

export const characterIntro = {
	duxi: "杜袭（生卒年不详），字子绪，颍川郡定陵县（今河南省襄城县）人。三国时期魏国重臣，东汉末年颍川“四大名士”之一，济阴太守杜根的孙子。建安初年，投奔司空曹操，历任西鄂县令、议郎、丞相军咨祭酒、魏王侍中、丞相长史、驸马都尉。魏文帝时期，出任督军粮御史、尚书，累封武平亭侯。魏明帝时期，担任大将军曹真和司马懿的军师，抵御蜀国进攻，拜太中大夫，受封平阳乡侯。卒于任上，获赠少府，谥号为定。",
};

export const rank = "bm";

export const rarity = "rare";
