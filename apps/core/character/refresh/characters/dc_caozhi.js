import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_caozhi: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["reluoying", "dcjiushi"],
	},
};

export const skill = {
	//新杀界曹植
	dcjiushi: {
		audio: 2,
		trigger: {
			player: "useCardAfter",
		},
		filter(event, player) {
			return event.card.name == "jiu";
		},
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			player.addTempSkill("dcjiushi_sha", { player: "phaseEnd" });
			player.addMark("dcjiushi_sha", 1, false);
		},
		group: ["dcjiushi_use", "dcjiushi_damage"],
		subSkill: {
			use: {
				audio: "dcjiushi",
				enable: "chooseToUse",
				hiddenCard(player, name) {
					if (name == "jiu") {
						return !player.isTurnedOver();
					}
					return false;
				},
				filter(event, player) {
					if (player.isTurnedOver()) {
						return false;
					}
					return event.filterCard({ name: "jiu", isCard: true }, player, event);
				},
				async content(event, trigger, player) {
					if (_status.event.getParent(2).type == "dying") {
						event.dying = player;
						event.type = "dying";
					}
					await player.turnOver();
					await player.useCard({ name: "jiu", isCard: true }, player);
				},
				ai: {
					save: true,
					skillTagFilter(player, tag, arg) {
						return !player.isTurnedOver() && _status.event?.dying == player;
					},
					order: 5,
					result: {
						player(player) {
							if (_status.event.parent.name == "phaseUse") {
								if (player.countCards("h", "jiu") > 0) {
									return 0;
								}
								if (player.getEquip("zhuge") && player.countCards("h", "sha") > 1) {
									return 0;
								}
								if (!player.countCards("h", "sha")) {
									return 0;
								}
								var targets = [];
								var target;
								var players = game.filterPlayer();
								for (var i = 0; i < players.length; i++) {
									if (get.attitude(player, players[i]) < 0) {
										if (player.canUse("sha", players[i], true, true)) {
											targets.push(players[i]);
										}
									}
								}
								if (targets.length) {
									target = targets[0];
								} else {
									return 0;
								}
								var num = get.effect(target, { name: "sha" }, player, player);
								for (var i = 1; i < targets.length; i++) {
									var num2 = get.effect(targets[i], { name: "sha" }, player, player);
									if (num2 > num) {
										target = targets[i];
										num = num2;
									}
								}
								if (num <= 0) {
									return 0;
								}
								var e2 = target.getEquip(2);
								if (e2) {
									if (e2.name == "tengjia") {
										if (
											!player.countCards("h", {
												name: "sha",
												nature: "fire",
											}) &&
											!player.getEquip("zhuque")
										) {
											return 0;
										}
									}
									if (e2.name == "renwang") {
										if (!player.countCards("h", { name: "sha", color: "red" })) {
											return 0;
										}
									}
									if (e2.name == "baiyin") {
										return 0;
									}
								}
								if (player.getEquip("guanshi") && player.countCards("he") > 2) {
									return 1;
								}
								return target.countCards("h") > 3 ? 0 : 1;
							}
							if (player == _status.event.dying || player.isTurnedOver()) {
								return 3;
							}
						},
					},
					effect: {
						target(card, player, target) {
							if (target.isTurnedOver()) {
								if (get.tag(card, "damage")) {
									if (player.hasSkillTag("jueqing", false, target)) {
										return [1, -2];
									}
									if (target.hp == 1) {
										return;
									}
									return [1, target.countCards("h") / 2];
								}
							}
						},
					},
				},
			},
			damage: {
				audio: "dcjiushi",
				trigger: { player: "damageEnd" },
				check(event, player) {
					return player.isTurnedOver();
				},
				prompt: "是否发动【酒诗】，将武将牌翻面？",
				filter(event, player) {
					if (event.checkJiushi) {
						return true;
					}
					return false;
				},
				async content(event, trigger, player) {
					await player.turnOver();
				},
			},
			sha: {
				charlotte: true,
				onremove: true,
				mod: {
					cardUsable(card, player, num) {
						if (card.name == "sha") {
							return num + player.countMark("dcjiushi_sha");
						}
					},
				},
			},
		},
	},
	reluoying: {
		audio: 2,
		audioname: ["dc_caozhi", "ol_caozhi"],
		group: ["reluoying_discard", "reluoying_judge"],
		subfrequent: ["judge"],
		subSkill: {
			discard: {
				audio: "reluoying",
				audioname: ["dc_caozhi", "ol_caozhi"],
				trigger: { global: ["loseAfter", "loseAsyncAfter"] },
				filter(event, player) {
					if (event.type != "discard" || event.getlx === false) {
						return false;
					}
					var cards = event.cards.slice(0);
					var evt = event.getl(player);
					if (evt && evt.cards) {
						cards.removeArray(evt.cards);
					}
					for (var i = 0; i < cards.length; i++) {
						if (cards[i].original != "j" && get.suit(cards[i], event.player) == "club" && get.position(cards[i], true) == "d") {
							return true;
						}
					}
					return false;
				},
				direct: true,
				async content(event, trigger, player) {
					// step 0
					if (trigger.delay == false) {
						await game.delay();
					}
					// step 1
					var cards = [],
						cards2 = trigger.cards.slice(0),
						evt = trigger.getl(player);
					if (evt && evt.cards) {
						cards2.removeArray(evt.cards);
					}
					for (var i = 0; i < cards2.length; i++) {
						if (cards2[i].original != "j" && get.suit(cards2[i], trigger.player) == "club" && get.position(cards2[i], true) == "d") {
							cards.push(cards2[i]);
						}
					}
					let result;
					if (cards.length) {
						result = await player
							.chooseButton(["落英：选择要获得的牌", cards], [1, cards.length])
							.set("ai", function (button) {
								return get.value(button.link, _status.event.player, "raw");
							})
							.forResult();
					}
					// step 2
					if (result && result.bool) {
						player.logSkill(event.name);
						await player.gain(result.links, "gain2", "log");
					}
				},
			},
			judge: {
				audio: "reluoying",
				audioname: ["dc_caozhi", "ol_caozhi"],
				trigger: { global: "cardsDiscardAfter" },
				direct: true,
				filter(event, player) {
					var evt = event.getParent().relatedEvent;
					if (!evt || evt.name != "judge") {
						return;
					}
					if (evt.player == player) {
						return false;
					}
					if (get.position(event.cards[0], true) != "d") {
						return false;
					}
					return get.suit(event.cards[0]) == "club";
				},
				async content(event, trigger, player) {
					// step 0
					const result = await player
						.chooseButton(["落英：选择要获得的牌", trigger.cards], [1, trigger.cards.length])
						.set("ai", function (button) {
							return get.value(button.link, _status.event.player, "raw");
						})
						.forResult();
					// step 1
					if (result.bool) {
						player.logSkill(event.name);
						await player.gain(result.links, "gain2", "log");
					}
				},
			},
		},
	},
	chengzhang: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		derivation: "rejiushi_mark",
		forced: true,
		juexingji: true,
		skillAnimation: true,
		animationColor: "water",
		filter(event, player) {
			var num = 0;
			player.getAllHistory("sourceDamage", function (evt) {
				num += evt.num;
			});
			if (num >= 7) {
				return true;
			}
			player.getAllHistory("damage", function (evt) {
				num += evt.num;
			});
			return num >= 7;
		},
		async content(event, trigger, player) {
			player.markSkill("rejiushi_mark");
			player.awakenSkill(event.name);
			player.storage.chengzhang = true;
			await player.recover();
			await player.draw();
		},
		ai: {
			combo: "rejiushi",
		},
	},
	rejiushi: {
		audio: 2,
		group: ["rejiushi1", "rejiushi3", "rejiushi_gain"],
		subfrequent: ["gain"],
		subSkill: {
			gain: {
				audio: "rejiushi",
				trigger: { player: "turnOverAfter" },
				frequent: true,
				filter(event, player) {
					return player.storage.chengzhang == true;
				},
				prompt: "是否发动【酒诗】，从牌堆中随机获得一张锦囊牌？",
				async content(event, trigger, player) {
					const card = get.cardPile2(card => get.type2(card) == "trick", "random");
					if (card) {
						await player.gain(card, "gain2", "log");
					}
				},
			},
		},
	},
	rejiushi1: {
		hiddenCard(player, name) {
			if (name == "jiu") {
				return !player.isTurnedOver();
			}
			return false;
		},
		audio: "rejiushi",
		enable: "chooseToUse",
		sourceSkill: "rejiushi",
		filter(event, player) {
			if (player.classList.contains("turnedover")) {
				return false;
			}
			return event.filterCard({ name: "jiu", isCard: true }, player, event);
		},
		async content(event, trigger, player) {
			if (_status.event.getParent(2).type == "dying") {
				event.dying = player;
				event.type = "dying";
			}
			await player.turnOver();
			await player.useCard({ name: "jiu", isCard: true }, player);
		},
		ai: {
			save: true,
			skillTagFilter(player, tag, arg) {
				return !player.isTurnedOver() && _status.event?.dying == player;
			},
			order: 5,
			result: {
				player(player) {
					if (_status.event.parent.name == "phaseUse") {
						if (player.countCards("h", "jiu") > 0) {
							return 0;
						}
						if (player.getEquip("zhuge") && player.countCards("h", "sha") > 1) {
							return 0;
						}
						if (!player.countCards("h", "sha")) {
							return 0;
						}
						var targets = [];
						var target;
						var players = game.filterPlayer();
						for (var i = 0; i < players.length; i++) {
							if (get.attitude(player, players[i]) < 0) {
								if (player.canUse("sha", players[i], true, true)) {
									targets.push(players[i]);
								}
							}
						}
						if (targets.length) {
							target = targets[0];
						} else {
							return 0;
						}
						var num = get.effect(target, { name: "sha" }, player, player);
						for (var i = 1; i < targets.length; i++) {
							var num2 = get.effect(targets[i], { name: "sha" }, player, player);
							if (num2 > num) {
								target = targets[i];
								num = num2;
							}
						}
						if (num <= 0) {
							return 0;
						}
						var e2 = target.getEquip(2);
						if (e2) {
							if (e2.name == "tengjia") {
								if (!player.countCards("h", { name: "sha", nature: "fire" }) && !player.getEquip("zhuque")) {
									return 0;
								}
							}
							if (e2.name == "renwang") {
								if (!player.countCards("h", { name: "sha", color: "red" })) {
									return 0;
								}
							}
							if (e2.name == "baiyin") {
								return 0;
							}
						}
						if (player.getEquip("guanshi") && player.countCards("he") > 2) {
							return 1;
						}
						return target.countCards("h") > 3 ? 0 : 1;
					}
					if (player == _status.event.dying || player.isTurnedOver()) {
						return 3;
					}
				},
			},
			effect: {
				target(card, player, target) {
					if (target.isTurnedOver()) {
						if (get.tag(card, "damage")) {
							if (player.hasSkillTag("jueqing", false, target)) {
								return [1, -2];
							}
							if (target.hp == 1) {
								return;
							}
							return [1, target.countCards("h") / 2];
						}
					}
				},
			},
		},
	},
	rejiushi3: {
		audio: "rejiushi",
		trigger: { player: "damageEnd" },
		sourceSkill: "rejiushi",
		check(event, player) {
			return player.isTurnedOver();
		},
		filter(event, player) {
			if (
				player.hasHistory("useCard", evt => {
					if (evt.card.name != "jiu" || evt.getParent().name != "rejiushi1") {
						return false;
					}
					return evt.getParent("damage", true) == event;
				})
			) {
				return false;
			}
			return player.isTurnedOver();
		},
		prompt(event, player) {
			var str = "是否发动【酒诗】，将武将牌翻面";
			if (!player.storage.chengzhang) {
				str += "，并获得牌堆中的一张锦囊牌";
			}
			str += "？";
			return str;
		},
		async content(event, trigger, player) {
			await player.turnOver();
			if (!player.storage.chengzhang) {
				const card = get.cardPile2(card => get.type2(card) == "trick");
				if (card) {
					await player.gain(card, "gain2", "log");
				}
			}
		},
	},
	rejiushi_mark: {
		mark: true,
		marktext: "改",
		intro: {
			content: "当你需要使用【酒】时，若你的武将牌正面向上，你可以翻面，视为使用一张【酒】。当你受到伤害后，若你的武将牌于受到伤害时背面向上，你可以翻面。当你翻面时，你获得牌堆中的一张随机锦囊牌。",
		},
	},
};

export const translate = {
	reluoying: "落英",
	reluoying_discard: "落英",
	reluoying_judge: "落英",
	reluoying_info: "当其他角色的梅花牌因弃置或判定而进入弃牌堆后，你可以获得之。",
	rejiushi: "酒诗",
	rejiushi_info: `当你需要使用【酒】时，若你的武将牌正面向上，你可以翻面，视为使用一张【酒】。当你受到伤害后，若你的武将牌背面向上且你未因此次伤害发动过此技能，你可以翻面并从牌堆中随机获得一张锦囊牌。`,
	rejiushi1: "酒诗",
	rejiushi3: "酒诗",
	rejiushi_mark: "酒诗·改",
	rejiushi_mark_info: `当你需要使用【酒】时，若你的武将牌正面向上，你可以翻面，视为使用一张【酒】。当你受到伤害后，若你的武将牌背面向上且你未因此次伤害发动过${get.poptip("rejiushi")}，你可以翻面。当你翻面时，你从牌堆中随机获得一张锦囊牌。`,
	chengzhang: "成章",
	chengzhang_info: `觉醒技，准备阶段开始时，若你造成伤害与受到伤害值之和累计7点或以上，则你回复1点体力并摸一张牌，然后修改${get.poptip("rejiushi")}。`,
	dc_caozhi: "界曹植",
	dc_caozhi_prefix: "界",
	dcjiushi: "酒诗",
	dcjiushi_info: "①当你需要使用【酒】时，若你的武将牌正面向上，你可以翻面，视为使用一张【酒】。②当你受到伤害后，若你的武将牌于受到伤害时背面向上，你可以翻面。③当你使用【酒】后，你使用【杀】的次数上限+1直到你的下个回合结束。",
	"#dcjiushi1": "花开易见落难寻。",
	"#dcjiushi2": "金樽盛清酒，烟景入诗篇。",
	"#dc_caozhi:die": "一生轻松待来生……",
	"#reluoying_dc_caozhi1": "花落断情伤，心碎斩痴妄。",
	"#reluoying_dc_caozhi2": "流水不言恨，落英难解愁。",
};

export const dynamicTranslate = {
	rejiushi(player) {
		if (player.storage.chengzhang) {
			return "当你需要使用【酒】时，若你的武将牌正面向上，你可以翻面，视为使用一张【酒】。当你受到伤害后，若你的武将牌于受到伤害时背面向上，你可以翻面。当你翻面时，你获得牌堆中的一张随机锦囊牌。";
		}
		return "当你需要使用【酒】时，若你的武将牌正面向上，你可以翻面，视为使用一张【酒】。当你受到伤害后，若你的武将牌于受到伤害时背面向上，你可以翻面并获得牌堆中的一张随机锦囊牌。";
	},
};

export const characterTitle = {
	dc_caozhi: "八斗之才",
};

export const rank = "bm";

export const rarity = "rare";
