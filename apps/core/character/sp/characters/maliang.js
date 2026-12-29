import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	maliang: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["zishu", "yingyuan"],
	},
};

export const skill = {
	zishu: {
		audio: 2,
		locked: true,
		subSkill: {
			discard: {
				trigger: { global: "phaseJieshuEnd" },
				audio: "zishu",
				forced: true,
				filter(event, player) {
					if (_status.currentPhase != player) {
						const he = player.getCards("h");
						let bool = false;
						player.getHistory("gain", evt => {
							if (!bool && evt && evt.cards) {
								for (let i = 0; i < evt.cards.length; i++) {
									if (he.includes(evt.cards[i])) {
										bool = true;
									}
									break;
								}
							}
						});
						return bool;
					}
					return false;
				},
				async content(event, trigger, player) {
					const he = player.getCards("h");
					const list = [];
					player.getHistory("gain", evt => {
						if (evt && evt.cards) {
							for (let i = 0; i < evt.cards.length; i++) {
								if (he.includes(evt.cards[i])) {
									list.add(evt.cards[i]);
								}
							}
						}
					});
					player.$throw(list, 1000);
					await player.lose(list, ui.discardPile, "visible");
					game.log(player, "将", list, "置入弃牌堆");
				},
			},
			mark: {
				trigger: {
					player: "gainBegin",
					global: "phaseBeginStart",
				},
				silent: true,
				filter(event, player) {
					return event.name != "gain" || player != _status.currentPhase;
				},
				async content(event, trigger, player) {
					if (trigger.name === "gain") {
						trigger.gaintag.add("zishu");
					} else {
						player.removeGaintag("zishu");
					}
				},
			},
			draw: {
				trigger: {
					player: "gainAfter",
					global: "loseAsyncAfter",
				},
				audio: "zishu",
				forced: true,
				filter(event, player) {
					if (_status.currentPhase != player || event.getg(player).length == 0) {
						return false;
					}
					return event.getParent(2).name != "zishu_draw";
				},
				async content(event, trigger, player) {
					player.draw({ nodelay: true });
				},
			},
		},
		ai: {
			threaten: 1.2,
			nogain: 1,
			skillTagFilter(player) {
				return player != _status.currentPhase;
			},
		},
		group: ["zishu_draw", "zishu_discard", "zishu_mark"],
	},
	xinyingyuan: {
		audio: "yingyuan",
		trigger: { player: "useCardAfter" },
		direct: true,
		filter(event, player) {
			if (_status.currentPhase != player) {
				return false;
			}
			var type = get.type(event.card, "trick");
			return (
				player.getHistory("custom", function (evt) {
					return evt.xinyingyuan_name == type;
				}).length == 0
			);
		},
		async content(event, trigger, player) {
			event.type = get.type(trigger.card, "trick");
			const result = await player
				.chooseTarget(get.prompt("xinyingyuan"), "令一名其他角色随机从牌堆中获得一张" + get.translation(event.type) + "牌", function (card, player, target) {
					return target != player;
				})
				.set("ai", function (target) {
					var att = get.attitude(_status.event.player, target);
					if (att < 3) {
						return 0;
					}
					if (target.hasJudge("lebu")) {
						att /= 2;
					}
					if (target.hasSkillTag("nogain")) {
						att /= 10;
					}
					return att / (1 + get.distance(player, target, "absolute"));
				})
				.forResult();
			if (result.bool) {
				player.logSkill("xinyingyuan", result.targets[0]);
				const card = get.cardPile2(function (cardx) {
					return get.type(cardx, "trick") == event.type;
				}, "random");
				if (card) {
					await result.targets[0].gain(card, "log", "gain2");
				}
				player.getHistory("custom").push({ xinyingyuan_name: event.type });
			}
		},
	},
	yingyuan: {
		audio: 2,
		trigger: { player: "useCardAfter" },
		direct: true,
		filter(event, player) {
			if (_status.currentPhase != player) {
				return false;
			}
			if (
				player.getHistory("custom", function (evt) {
					return evt.yingyuan_name == event.card.name;
				}).length > 0
			) {
				return false;
			}
			return event.cards.filterInD().length > 0;
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget(get.prompt("yingyuan"), "将" + get.translation(trigger.cards) + "交给一名其他角色", function (card, player, target) {
					return target != player;
				})
				.set("ai", function (target) {
					if (target.hasJudge("lebu")) {
						return 0;
					}
					let att = get.attitude(_status.event.player, target),
						name = _status.event.cards[0].name;
					if (att < 3) {
						return 0;
					}
					if (target.hasSkillTag("nogain")) {
						att /= 10;
					}
					if (name === "sha" && target.hasSha()) {
						att /= 5;
					}
					if (name === "wuxie" && target.needsToDiscard(_status.event.cards)) {
						att /= 5;
					}
					return att / (1 + get.distance(player, target, "absolute"));
				})
				.set("cards", trigger.cards)
				.forResult();
			if (result.bool) {
				player.logSkill("yingyuan", result.targets[0]);
				await result.targets[0].gain(trigger.cards.filterInD(), "gain2");
				player.getHistory("custom").push({ yingyuan_name: trigger.card.name });
			}
		},
	},
};

export const translate = {
	maliang: "马良",
	zishu: "自书",
	zishu_info: "锁定技。①其他角色的结束阶段结束时，你将手牌区里所有你于此回合得到过的牌置入弃牌堆。②当你于回合内不因〖自书②〗而得到牌后，你摸一张牌。",
	yingyuan: "应援",
	yingyuan_info: "当你于回合内使用的牌结算完成后，你可以将其交给一名其他角色（相同牌名的牌每回合限一次）。",
	xinyingyuan: "应援",
	xinyingyuan_info: "当你于回合内使用一张牌后，你可以令一名其他角色随机从牌堆获得一张与该牌类型相同的牌（每种类型的牌每回合限一次）。",
	"#zishu1": "慢着，让我来！",
	"#zishu2": "身外之物，不要也罢！",
	"#yingyuan1": "接好嘞！",
	"#yingyuan2": "好牌只用一次怎么够？",
	"#maliang:die": "我的使命……完成了吗……",
};

export const characterTitle = {
	maliang: "白眉智士",
};

export const characterIntro = {
	maliang: "字季常，因眉毛中有白毛，人称白眉马良，马谡的兄长。马良在兄弟五人中名声最佳，因此有“马氏五常，白眉最良”的说法。",
};

export const rank = "bp";

export const rarity = "rare";
