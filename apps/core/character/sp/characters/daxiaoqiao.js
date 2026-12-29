import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	daxiaoqiao: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["new_xingwu", "new_luoyan"],
		names: "桥|null-桥|null",
	},
};

export const skill = {
	//新大小乔
	new_xingwu: {
		audio: "xingwu",
		trigger: {
			player: "phaseDiscardBegin",
		},
		direct: true,
		intro: {
			content: "expansion",
			markcount: "expansion",
			onunmark(storage, player) {
				player.removeAdditionalSkill("new_luoyan");
			},
		},
		onremove(player, skill) {
			var cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile(cards);
			}
		},
		filter(event, player) {
			return player.countCards("he") > 0;
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseCard("he", get.prompt("new_xingwu"), "将一张牌置于武将牌上作为“舞”")
				.set("ai", function (card) {
					if (_status.event.goon) {
						return 20 - get.value(card);
					}
					return 7 - get.value(card);
				})
				.set("goon", player.needsToDiscard() || player.getExpansions("new_xingwu").length > 1)
				.forResult();
			if (result.bool) {
				player.logSkill("new_xingwu");
				const cards = result.cards;
				const next = player.addToExpansion(cards, player, "give");
				next.gaintag.add("new_xingwu");
				await next;
				if (player.hasSkill("new_luoyan")) {
					player.addAdditionalSkill("new_luoyan", ["oltianxiang", "liuli"]);
				}
			} else {
				event.finish();
				return;
			}
			await game.delayx();
			const choices = [];
			event.addIndex = 0;
			if (player.getExpansions("new_xingwu").length > 2) {
				choices.push("将三张“星舞”牌置入弃牌堆");
			} else {
				event.addIndex++;
			}
			if (
				player.countCards("h", function (card) {
					return lib.filter.cardDiscardable(card, player, "new_xingwu");
				}) > 1
			) {
				choices.push("弃置两张手牌并将武将牌翻面");
			}
			if (choices.length) {
				const result2 = await player
					.chooseControl("cancel2")
					.set("prompt", "星舞：是否发射核弹？")
					.set("choiceList", choices)
					.set("ai", function () {
						var player = _status.event.player;
						if (player.getExpansions("new_xingwu").length > 2) {
							return 0;
						}
						if (player.isTurnedOver() || player.identity == "fan" || player.getEnemies().length == 1) {
							return 0;
						}
						return "cancel2";
					})
					.forResult();
				if (result2.control != "cancel2") {
					const num = result2.index + event.addIndex;
					if (num == 1) {
						await player.chooseToDiscard(true, "h", 2);
						await player.turnOver();
					} else {
						let result3;
						if (player.getExpansions("new_xingwu").length > 3) {
							result3 = await player.chooseButton(["请选择要移去的“星舞”牌", player.getExpansions("new_xingwu")], 3, true).forResult();
						} else {
							result3 = {
								bool: true,
								links: player.getExpansions("new_xingwu").slice(0),
							};
						}
						if (result3.bool && result3.links && result3.links.length == 3) {
							const cards = result3.links;
							await player.loseToDiscardpile(cards);
						} else {
							event.finish();
							return;
						}
					}
				} else {
					event.finish();
					return;
				}
			} else {
				event.finish();
				return;
			}
			const result4 = await player
				.chooseTarget("请选择【星舞】的目标", "弃置其装备区内的所有牌。然后对其造成2点伤害（目标为女性角色则改为1点）", true, lib.filter.notMe)
				.set("ai", function (target) {
					return (
						-get.attitude(_status.event.player, target) *
						Math.sqrt(
							4 +
								target.countCards("e", function (card) {
									return get.value(card, target) > 0;
								})
						) *
						(target.hasSex("female") ? 1 : 2)
					);
				})
				.forResult();
			if (result4.bool && result4.targets && result4.targets.length) {
				const target = result4.targets[0];
				player.line(target, "green");
				const num = target.countCards("e");
				if (num) {
					await player.discardPlayerCard(target, "e", num, true);
				}
				await target.damage(target.hasSex("female") ? 1 : 2);
			}
		},
		ai: {
			threaten: 1.5,
		},
	},
	new_luoyan: {
		init(player) {
			if (player.getExpansions("new_xingwu").length) {
				player.addAdditionalSkill("new_luoyan", ["oltianxiang", "liuli"]);
			}
		},
		onremove(player) {
			player.removeAdditionalSkill("new_luoyan");
		},
		derivation: ["oltianxiang", "liuli"],
		locked: true,
		ai: {
			combo: "new_xingwu",
		},
	},
	xingwu: {
		audio: 2,
		group: ["xingwu_color", "xingwu_color2"],
		subSkill: {
			color: {
				trigger: { player: "phaseZhunbeiBegin" },
				silent: true,
				async content(event, trigger, player) {
					player.storage.xingwu_color = ["black", "red"];
				},
			},
			color2: {
				trigger: { player: "useCard" },
				silent: true,
				filter(event, player) {
					return Array.isArray(player.storage.xingwu_color) && _status.currentPhase == player;
				},
				async content(event, trigger, player) {
					player.storage.xingwu_color.remove(get.color(trigger.card));
				},
			},
		},
		trigger: { player: "phaseDiscardBegin" },
		direct: true,
		filter(event, player) {
			if (!player.storage.xingwu_color) {
				return false;
			}
			var length = player.storage.xingwu_color.length;
			if (length == 0) {
				return false;
			}
			var hs = player.getCards("h");
			if (hs.length == 0) {
				return false;
			}
			if (length == 2) {
				return true;
			}
			var color = player.storage.xingwu_color[0];
			for (var i = 0; i < hs.length; i++) {
				if (get.color(hs[i]) == color) {
					return true;
				}
			}
			return false;
		},
		intro: {
			content: "cards",
		},
		init(player) {
			player.storage.xingwu = [];
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseCard(get.prompt("xingwu"), function (card) {
					return _status.event.player.storage.xingwu_color.includes(get.color(card));
				})
				.set("ai", function (card) {
					var player = _status.event.player;
					if (player.storage.xingwu.length == 2) {
						if (
							!game.hasPlayer(function (current) {
								return current != player && current.hasSex("male") && get.damageEffect(current, player, player) > 0 && get.attitude(player, current) < 0;
							})
						) {
							return 0;
						}
					}
					return 7 - get.value(card);
				})
				.forResult();
			if (result.bool) {
				player.logSkill("xingwu");
				if (player.storage.xingwu.length < 2) {
					player.$give(result.cards, player);
				}
				const loseNext = player.lose(result.cards, ui.special);
				player.storage.xingwu = player.storage.xingwu.concat(result.cards);
				player.markSkill("xingwu");
				player.syncStorage("xingwu");
				await loseNext;
			} else {
				event.finish();
				return;
			}
			if (player.storage.xingwu.length == 3) {
				player.$throw(player.storage.xingwu);
				while (player.storage.xingwu.length) {
					player.storage.xingwu.shift().discard();
				}
				player.unmarkSkill("xingwu");
				const result2 = await player
					.chooseTarget(function (card, player, target) {
						return target != player && target.hasSex("male");
					}, "对一名男性角色造成2点伤害并弃置其装备区内的牌")
					.set("ai", function (target) {
						var player = _status.event.player;
						if (get.attitude(player, target) > 0) {
							return -1;
						}
						return get.damageEffect(target, player, player) + target.countCards("e") / 2;
					})
					.forResult();
				if (result2.bool) {
					const target = result2.targets[0];
					const damageNext = target.damage(2);
					event.target = target;
					player.line(target, "green");
					await damageNext;
				} else {
					event.finish();
					return;
				}
			} else {
				event.finish();
				return;
			}
			if (event.target && event.target.isIn()) {
				const es = event.target.getCards("e");
				if (es.length) {
					await event.target.discard(es);
				}
			}
		},
		ai: {
			threaten: 1.5,
		},
	},
};

export const translate = {
	daxiaoqiao: "大乔小乔",
	new_xingwu: "星舞",
	new_xingwu_info: "弃牌阶段开始时，你可以将一张牌置于武将牌上，称为“舞”。然后你可以选择一项：①将三张“舞”置入弃牌堆；②弃置两张手牌并将武将牌翻面。若如此做，你选择一名角色，该角色弃置其装备区的所有牌并受到2点伤害（若为女性，则改为1点）。",
	new_luoyan: "落雁",
	new_luoyan_info: `锁定技，若你的武将牌上有“舞”，则你视为拥有${get.poptip("oltianxiang")}和${get.poptip("liuli")}。`,
	new_luoyan_tianxiang: "天香",
	new_luoyan_tianxiang_info: "",
	new_luoyan_liuli: "流离",
	new_luoyan_liuli_info: "",
	xingwu: "星舞",
	xingwu_info: "弃牌阶段开始时，你可以将一张与你本回合使用的牌颜色均不同的手牌置于武将牌上：若你有至少三张“星舞”牌，你移去“星舞”牌并选择一名男性角色，该角色受到2点伤害并弃置其装备区的所有牌。",
	"#xingwu1": "哼，不要小瞧女孩子哦！",
	"#xingwu2": "姐妹齐心，其利断金。",
	"#daxiaoqiao:die": "伯符，公瑾，请一定要守住我们的江东啊！",
	"#tianxiang_daxiaoqiao1": "哼，我才不怕你呢~",
	"#tianxiang_daxiaoqiao2": "替我挡着吧~",
};

export const characterTitle = {
	daxiaoqiao: "江东之花",
};

export const characterIntro = {
	daxiaoqiao: "大乔，庐江皖县人，为乔公长女，孙策之妻，容貌国色流离。小乔为大乔之妹，周瑜之妻，资貌绝伦。两人合称“二乔”。",
};

export const rank = "bm";

export const rarity = "rare";
