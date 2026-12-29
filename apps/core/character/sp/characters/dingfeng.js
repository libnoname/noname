import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dingfeng: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["reduanbing", "refenxun"],
	},
};

export const skill = {
	duanbing_heqi: { audio: 1 },
	reyingzi_heqi: { audio: 1 },
	fenwei_heqi: { audio: 1 },
	//新丁奉
	reduanbing: {
		audio: "duanbing",
		audioname2: { heqi: "duanbing_heqi" },
		trigger: { player: "useCard2" },
		filter(event, player) {
			if (event.card.name != "sha") {
				return false;
			}
			return game.hasPlayer(function (current) {
				return !event.targets.includes(current) && get.distance(player, current) <= 1 && player.canUse(event.card, current);
			});
		},
		direct: true,
		preHidden: ["reduanbing", "reduanbing_sha"],
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget(get.prompt(event.name), "为" + get.translation(trigger.card) + "增加一个目标", function (card, player, target) {
					return !_status.event.sourcex.includes(target) && get.distance(player, target) <= 1 && player.canUse(_status.event.card, target);
				})
				.set("sourcex", trigger.targets)
				.set("ai", function (target) {
					var player = _status.event.player;
					return get.effect(target, _status.event.card, player, player);
				})
				.set("card", trigger.card)
				.setHiddenSkill(event.name)
				.forResult();
			if (result.bool) {
				if (!event.isMine() && !event.isOnline()) {
					await game.delayx();
				}
				event.target = result.targets[0];
			} else {
				event.finish();
				return;
			}
			player.logSkill(event.name, event.target);
			trigger.targets.push(event.target);
		},
		ai: {
			effect: {
				player_use(card, player, target, current, isLink) {
					if (!isLink && card.name == "sha") {
						if (player._reduanbingtmp) {
							return;
						}
						player._reduanbingtmp = true;
						if (get.effect(target, card, player, player) <= 0) {
							delete player._reduanbingtmp;
							return;
						}
						if (
							game.hasPlayer(function (current) {
								return current != target && get.distance(player, current) <= 1 && player.canUse(card, current) && get.effect(current, card, player, player) > 0;
							})
						) {
							delete player._reduanbingtmp;
							return [1, 1];
						}
						delete player._reduanbingtmp;
					}
				},
			},
		},
		group: "reduanbing_sha",
		subSkill: {
			sha: {
				audio: "duanbing",
				audioname: ["heqi"],
				trigger: { player: "useCardToPlayered" },
				forced: true,
				filter(event, player) {
					return event.card.name == "sha" && !event.getParent().directHit.includes(event.target) && get.distance(player, event.target) <= 1;
				},
				logTarget: "target",
				async content(event, trigger, player) {
					const id = trigger.target.playerid;
					const map = trigger.getParent().customArgs;
					if (!map[id]) {
						map[id] = {};
					}
					if (typeof map[id].shanRequired === "number") {
						map[id].shanRequired++;
					} else {
						map[id].shanRequired = 2;
					}
				},
				ai: {
					directHit_ai: true,
					skillTagFilter(player, tag, arg) {
						if (arg.card.name != "sha" || arg.target.countCards("h", "shan") > 1 || get.distance(player, arg.target) > 1) {
							return false;
						}
					},
				},
			},
		},
	},
	refenxun: {
		audio: "fenxun",
		enable: "phaseUse",
		usable: 1,
		position: "he",
		filterTarget(card, player, target) {
			return target != player;
		},
		async content(event, trigger, player) {
			const { targets } = event;
			player.markAuto("refenxun2", targets);
			player.addTempSkill("refenxun2");
		},
		ai: {
			order: 6.5,
			result: {
				player(player, target) {
					if (get.distance(player, target) <= 1) {
						return 0;
					}
					var hs = player.getCards("h", "shunshou");
					if (hs.length && player.canUse(hs[0], target, false)) {
						return 1;
					}
					var geteff = function (current) {
						return player.canUse("sha", current, false, true) && get.effect(current, { name: "sha" }, player, player) > 0;
					};
					if (player.hasSha() && geteff(target)) {
						var num = game.countPlayer(function (current) {
							return current != player && get.distance(player, current) <= 1 && geteff(current);
						});
						if (num == 0) {
							if (
								game.hasPlayer(function (current) {
									return player.canUse("sha", current) && geteff(current) && current != target;
								})
							) {
								return 1;
							}
						} else if (num == 1) {
							return 1;
						}
					}
					return 0;
				},
			},
		},
	},
	refenxun2: {
		audio: "fenxun",
		trigger: {
			player: "phaseJieshuBegin",
		},
		forced: true,
		charlotte: true,
		sourceSkill: "refenxun",
		filter(event, player) {
			return (
				player.getHistory("sourceDamage", function (evt) {
					return player.storage.refenxun2.includes(evt.player);
				}).length == 0 &&
				player.countCards("he", function (card) {
					return lib.filter.cardDiscardable(card, player, "refenxun2");
				}) > 0
			);
		},
		async content(event, trigger, player) {
			player.chooseToDiscard({ position: "he", forced: true });
		},
		onremove: true,
		intro: {
			content: "到$的距离视为1",
		},
		mod: {
			globalFrom(from, to) {
				if (from.storage.refenxun2.includes(to)) {
					return -Infinity;
				}
			},
		},
	},
	fenxun: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		position: "he",
		filterTarget(card, player, target) {
			return target != player;
		},
		async content(event, trigger, player) {
			const { target } = event;
			player.markAuto("fenxun2", [target]);
			player.addTempSkill("fenxun2");
		},
		check(card) {
			if (card.name == "sha" && _status.event.player.countCards("h", "sha") <= 1) {
				return 0;
			}
			return 6 - get.value(card);
		},
		filterCard: true,
		ai: {
			order: 4,
			result: {
				player(player, target) {
					if (get.distance(player, target) <= 1) {
						return 0;
					}
					var hs = player.getCards("h", "shunshou");
					if (hs.length && player.canUse(hs[0], target, false)) {
						return 1;
					}
					var geteff = function (current) {
						return player.canUse("sha", current, false, true) && get.effect(current, { name: "sha" }, player, player) > 0;
					};
					if (player.hasSha() && geteff(target)) {
						var num = game.countPlayer(function (current) {
							return current != player && get.distance(player, current) <= 1 && geteff(current);
						});
						if (num == 0) {
							if (
								game.hasPlayer(function (current) {
									return player.canUse("sha", current) && geteff(current) && current != target;
								})
							) {
								return 1;
							}
						} else if (num == 1) {
							return 1;
						}
					}
					return 0;
				},
			},
		},
	},
	fenxun2: {
		mark: "character",
		onremove: true,
		intro: {
			content: "到$的距离视为1",
		},
		mod: {
			globalFrom(from, to) {
				if (from.getStorage("fenxun2").includes(to)) {
					return -Infinity;
				}
			},
		},
	},
	duanbing: {
		audio: 2,
		audioname2: { heqi: "duanbing_heqi" },
		trigger: { player: "useCard2" },
		filter(event, player) {
			if (event.card.name != "sha") {
				return false;
			}
			return game.hasPlayer(function (current) {
				return !event.targets.includes(current) && get.distance(player, current) <= 1 && player.canUse(event.card, current);
			});
		},
		direct: true,
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget(get.prompt("duanbing"), "为" + get.translation(trigger.card) + "增加一个目标", function (card, player, target) {
					return !_status.event.sourcex.includes(target) && get.distance(player, target) <= 1 && player.canUse(_status.event.card, target);
				})
				.set("sourcex", trigger.targets)
				.set("ai", function (target) {
					var player = _status.event.player;
					return get.effect(target, _status.event.card, player, player);
				})
				.set("card", trigger.card)
				.forResult();
			if (result.bool) {
				if (!event.isMine() && !event.isOnline()) {
					await game.delayx();
				}
				event.target = result.targets[0];
			} else {
				event.finish();
				return;
			}
			player.logSkill("duanbing", event.target);
			trigger.targets.push(event.target);
		},
		ai: {
			effect: {
				player_use(card, player, target, current, isLink) {
					if (!isLink && card.name == "sha") {
						if (player._duanbingtmp) {
							return;
						}
						player._duanbingtmp = true;
						if (get.effect(target, card, player, player) <= 0) {
							delete player._duanbingtmp;
							return;
						}
						if (
							game.hasPlayer(function (current) {
								return current != target && get.distance(player, current) <= 1 && player.canUse(card, current) && get.effect(current, card, player, player) > 0;
							})
						) {
							delete player._duanbingtmp;
							return [1, 1];
						}
						delete player._duanbingtmp;
					}
				},
			},
		},
	},
};

export const translate = {
	dingfeng: "丁奉",
	duanbing: "短兵",
	duanbing_info: "当你使用【杀】选择目标后，你可以令一名距离为1的其他角色也成为此牌的目标。",
	fenxun: "奋迅",
	fenxun2: "奋迅",
	fenxun_info: "出牌阶段限一次，你可以弃置一张牌并选择一名其他角色，你于本回合内至其的距离视为1。",
	reduanbing: "短兵",
	reduanbing_info: "你使用【杀】选择目标后，可以为此【杀】增加一名距离为1的额外目标。你对距离为1的角色使用的【杀】需两张【闪】才能抵消。",
	refenxun: "奋迅",
	refenxun2: "奋迅",
	refenxun_info: "出牌阶段限一次，你可以选择一名其他角色，然后本回合你计算与其的距离视为1；结束阶段开始时，若你未对其造成过伤害，你弃一张牌。",
	"#fenxun1": "取封侯爵赏，正在今日！",
	"#fenxun2": "给我拉过来！",
	"#dingfeng:die": "这风，太冷了……",
	"#duanbing_heqi1": "可真是把好刀啊！",
	"#reyingzi_heqi1": "人靠衣装马靠鞍！",
	"#fenwei_heqi1": "我的船队，要让全建业城都看见！",
	"#duanbing1": "众将官，短刀出鞘。",
	"#duanbing2": "短兵轻甲也可取汝性命！",
};

export const characterTitle = {
	dingfeng: "清侧重臣",
};

export const characterIntro = {
	dingfeng: "吴国将领。年少时以骁勇为小将，经常奋勇杀敌，屡立功勋，此后又于东兴之战中“雪中奋短兵”，大破侵犯东吴的魏军。吴景帝孙休在位时，丁奉设计除掉了东吴的权臣孙綝，被拜为大将军，后为右大司马、左军师。",
};

export const rank = "b";

export const rarity = "rare";
