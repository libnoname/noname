import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	macheng: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["mashu", "olchenglie"],
	},
};

export const skill = {
	//马承
	olchenglie: {
		audio: 2,
		trigger: { player: "useCard2" },
		filter(event, player) {
			if (event.card.name != "sha") {
				return false;
			}
			return game.hasPlayer(function (current) {
				return !event.targets.includes(current) && player.canUse(event.card, current);
			});
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt(event.skill), "为" + get.translation(trigger.card) + "多指定至多两个目标，并发动后续效果", [1, 2], (card, player, target) => {
					var evt = _status.event.getTrigger();
					return !evt.targets.includes(target) && player.canUse(evt.card, target);
				})
				.set("ai", function (target) {
					var player = _status.event.player,
						evt = _status.event.getTrigger();
					return get.effect(target, evt.card, player, player);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			let { targets } = event;
			trigger.targets.addArray(targets);
			targets = trigger.targets;
			let cards = get.cards(targets.length, true);
			await player.showCards(cards, get.translation(player) + "发动了【骋烈】", true).set("clearArena", false);
			const hs = player.getCards("h");
			const next = player.chooseToMove("骋烈：是否交换一张牌？");
			next.set("list", [
				["〖骋烈〗展示", cards, "olchenglie"],
				["你的手牌", hs],
			]);
			next.set("filterMove", function (from, to, moved) {
				if (typeof to == "number") {
					return false;
				}
				var player = _status.event.player;
				var hs = player.getCards("h");
				var changed = hs.filter(function (card) {
					return !moved[1].includes(card);
				});
				var changed2 = moved[1].filter(function (card) {
					return !hs.includes(card);
				});
				if (changed.length < 1) {
					return true;
				}
				var pos1 = moved[0].includes(from.link) ? 0 : 1,
					pos2 = moved[0].includes(to.link) ? 0 : 1;
				if (pos1 == pos2) {
					return true;
				}
				if (pos1 == 0) {
					if (changed.includes(from.link)) {
						return true;
					}
					return changed2.includes(to.link);
				}
				if (changed2.includes(from.link)) {
					return true;
				}
				return changed.includes(to.link);
			});
			next.set("processAI", function (list) {
				var cards1 = list[0][1].slice(),
					cards2 = list[1][1].slice();
				var card1 = cards1.sort((a, b) => get.value(b) - get.value(a))[0];
				var card2 = cards2.sort((a, b) => get.value(a) - get.value(b))[0];
				if (card1 && card2 && get.value(card1) > get.value(card2)) {
					cards1.remove(card1);
					cards2.remove(card2);
					cards1.push(card2);
					cards2.push(card1);
				}
				return [cards1, cards2];
			});
			const result = await next.forResult();
			if (result.moved?.length) {
				const { moved } = result;
				let card1, card2;
				for (const i of moved[0]) {
					if (!cards.includes(i)) {
						card1 = i;
					}
				}
				for (const i of moved[1]) {
					if (!hs.includes(i)) {
						card2 = i;
					}
				}
				if (card1 && card2) {
					player.$throw(1, 1000);
					cards.forEach((i, ind, arr) => {
						if (i == card2) {
							arr[ind] = card1;
						}
					});
					/*await player
						.lose(card1, ui.cardPile)
						.set("insert_index", event => event.cardx)
						.set("cardx", card2);*/
					await player.lose(card1, ui.ordering);
					await player.gain(card2, "draw");
					game.log(player, "交换了一张牌");
				}
				game.broadcastAll(ui.clear);
				//await game.cardsGotoOrdering(cards);
				const given = [];
				const cardsx = cards.slice();
				while (targets.some(i => !given.includes(i) && i.isIn()) && cardsx.length) {
					const result = await player
						.chooseButtonTarget({
							createDialog: ["骋烈：将这些牌置于目标角色的武将牌上", cardsx],
							forced: true,
							filterButton: true,
							filterTarget(card, player, target) {
								return !get.event().given.includes(target) && get.event().targets.includes(target);
							},
							given: given,
							targets: targets,
							ai2(target) {
								const color = get.color(ui.selected.buttons[0].link),
									player = _status.event.player;
								const evt = _status.event.getTrigger();
								if (color == "red") {
									const eff = get.effect(target, evt.card, player, target),
										att = get.attitude(player, target);
									if (eff >= 0 && att < 0) {
										return -1;
									}
									if (eff < 0 && att < 0 && target.hasCard(card => ["shan", "caochuan"].includes(get.name(card)), "hs")) {
										return 10;
									}
								}
								return 1;
							},
						})
						.forResult();
					if (result.targets?.length && result.links?.length) {
						const {
							targets: [target],
							links: [card],
						} = result;
						player.line(target);
						given.push(target);
						const next = target.addToExpansion(card);
						next.gaintag.add(event.name);
						player.addTempSkill("olchenglie_effect", "phaseUseAfter");
						trigger.card.storage ??= {};
						trigger.card.storage.olchenglie = player;
						target.storage.olchenglie_viewer = player;
						cardsx.remove(card);
						const cardx = player == game.me || player.isUnderControl() ? card : 1;
						player.$give(cardx, target, false);
						await next;
					}
					await game.delayx();
				}
			}
		},
		marktext: "骋",
		intro: {
			markcount: "expansion",
			mark(dialog, content, player) {
				var content = player.getExpansions("olchenglie");
				if (content && content.length) {
					if (game.me == player.storage.olchenglie_viewer) {
						dialog.addAuto(content);
					} else {
						return "有" + get.cnNumber(content.length) + "张扣置的“骋烈”牌";
					}
				}
			},
			content(content, player) {
				var content = player.getExpansions("olchenglie");
				if (content && content.length) {
					if (game.me == player.storage.olchenglie_viewer) {
						return get.translation(content);
					}
					return "有" + get.cnNumber(content.length) + "张扣置的“骋烈”牌";
				}
			},
		},
		subSkill: {
			effect: {
				trigger: { global: "useCardAfter" },
				forced: true,
				charlotte: true,
				forceDie: true,
				popup: false,
				filter(event, player) {
					return event.card.storage && event.card.storage.olchenglie;
				},
				async content(event, trigger, player) {
					const targets = game
						.filterPlayer(current => {
							var cards = current.getExpansions("olchenglie");
							return cards.some(i => get.color(i, false) == "red");
						})
						.sortBySeat();
					const togive = trigger.card.storage.olchenglie;
					if (targets?.length && togive.isIn()) {
						await game.doAsyncInOrder(targets, async target => {
							player.line(target);
							if (
								target.hasHistory("useCard", evt => {
									return evt.respondTo && evt.respondTo[1] == trigger.card;
								})
							) {
								return target.chooseToGive("骋烈：交给" + get.translation(togive) + "一张牌", true, "he", player);
							} else {
								return target.recover();
							}
						});
					}
					await game.doAsyncInOrder(
						game.filterPlayer(target => {
							return target.countExpansions("olchenglie");
						}),
						async target => {
							delete target.storage.olchenglie_viewer;
							return target.loseToDiscardpile(target.getExpansions("olchenglie"));
						}
					);
				},
			},
		},
	},
};

export const translate = {
	macheng: "马承",
	olchenglie: "骋烈",
	olchenglie_info: "当你使用【杀】选择目标后，你可以令至多两名角色也成为此牌目标，并亮出牌堆顶的等同于目标数张牌，然后你可以将一张手牌与其中一张牌交换，将这些牌扣置于每名目标角色武将牌上，称为“骋烈”牌。此牌结算结束后：1.若有红色“骋烈”牌的角色：响应过此【杀】，其交给你一张牌；未响应此【杀】，其回复1点体力；2.有“骋烈”牌的角色将其“骋烈”牌置入弃牌堆。",
	"#olchenglie1": "策马逐金雕，跨鞍寻天狼！",
	"#olchenglie2": "铁蹄踏南北，烈马惊黄沙！",
	"#macheng:die": "儿有辱父祖之威名……",
};

export const characterTitle = {
	macheng: "孤蹄踏乱",
};

export const characterIntro = {
	macheng: "马承，蜀汉骠骑将军马超之子。仕蜀汉，马超死后继承其斄乡侯爵位。",
};

export const rank = "c";

export const rarity = "rare";
