import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	huangchengyan: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["guanxu", "yashi"],
	},
};

export const skill = {
	//黄承彦
	guanxu: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return game.hasPlayer(current => lib.skill.guanxu.filterTarget(null, player, current));
		},
		filterTarget(card, player, target) {
			return target != player && target.countCards("h") > 0;
		},
		async content(event, trigger, player) {
			const { target } = event;
			const cards = get.cards(5, true);
			game.updateRoundNumber();
			let hs = target.getCards("h");
			const dialog = ["观虚：选择要操作的牌", '<div class="text center">' + get.translation(target) + "的手牌</div>", hs, '<div class="text center">牌堆顶</div>', cards];
			const result = await player
				.chooseButton(dialog, 2)
				.set("filterButton", function (button) {
					if (ui.selected.buttons.length) {
						return get.position(button.link) != get.position(ui.selected.buttons[0].link);
					}
					return true;
				})
				.set("cards1", hs)
				.set("cards2", cards)
				.set("ai", function (button) {
					var card = button.link,
						cards1 = _status.event.cards1.slice(0);
					var cards2 = _status.event.cards2.slice(0),
						target = _status.event.getParent().target;
					if (!ui.selected.buttons.length) {
						if (!cards1.includes(card)) {
							return 0;
						}
						cards1.remove(card);
						var suits = cards2.map(function (i) {
							return get.suit(i, target);
						});
						for (var i of lib.suit) {
							var num = cards1.filter(function (c) {
								return get.suit(c, target) == i;
							}).length;
							if (num > 2 || (num > 1 && suits.includes(i))) {
								return 20 + get.value(card);
							}
						}
						return get.value(card);
					}
					cards1.remove(ui.selected.buttons[0].link);
					cards1.push(card);
					for (var i of lib.suit) {
						if (
							cards1.filter(function (c) {
								return get.suit(c, target) == i;
							}).length > 2
						) {
							return 20 - get.value(card);
						}
						return get.value(ui.selected.buttons[0].link) - get.value(card);
					}
				})
				.forResult();
			if (result.bool) {
				const cards2 = result.links;
				if (get.position(cards2[0]) != "h") {
					cards2.reverse();
				}
				const next = target.lose(cards2[0], ui.cardPile);
				next.insert_index_card = cards2[1];
				next.insert_index = function (event) {
					return event.insert_index_card;
				};
				await next;
				await target.gain(cards2[1], "draw");
			} else {
				event.finish();
				return;
			}
			game.updateRoundNumber();
			const suits = [],
				map = {};
			hs = target.getCards("h");
			if (hs.length) {
				for (const i of hs) {
					if (!lib.filter.canBeDiscarded(i, player, target, "guanxu")) {
						continue;
					}
					const suit = get.suit(i, target);
					if (!map[suit]) {
						map[suit] = 1;
					} else {
						map[suit]++;
					}
					if (map[suit] > 2) {
						suits.add(suit);
					}
				}
				const next = player.discardPlayerCard(target, 3, "visible", "h");
				next.set("suits", suits);
				next.set("filterButton", function (button) {
					var suit = get.suit(button.link);
					if (!ui.selected.buttons.length) {
						return _status.event.suits.includes(suit);
					}
					return suit == get.suit(ui.selected.buttons[0].link);
				});
				if (suits.length) {
					next.set("forced", true);
				}
				await next;
			}
		},
		ai: {
			order: 9,
			result: {
				target(player, target) {
					if (target.countCards("h") > 3) {
						return -5;
					}
					if (target.countCards("h") == 3) {
						return -3;
					}
					return -0.5;
				},
			},
		},
	},
	yashi: {
		audio: 2,
		trigger: { player: "damageEnd" },
		direct: true,
		filter(event, player) {
			if (event.source && event.source.isIn()) {
				return true;
			}
			return game.hasPlayer(current => lib.skill.guanxu.filterTarget(null, player, current));
		},
		async content(event, trigger, player) {
			event.addIndex = 0;
			const choiceList = [];
			if (trigger.source && trigger.source.isIn()) {
				choiceList.push("令" + get.translation(trigger.source) + "的所有非锁定技失效");
			} else {
				event.addIndex++;
			}
			if (game.hasPlayer(current => lib.skill.guanxu.filterTarget(null, player, current))) {
				choiceList.push("发动一次〖观虚〗");
			}
			const result = await player
				.chooseControl("cancel2")
				.set("prompt", get.prompt("yashi"))
				.set("choiceList", choiceList)
				.set("ai", function () {
					var player = _status.event.player,
						source = _status.event.getTrigger().source,
						index = _status.event.getParent().addIndex;
					if (
						game.hasPlayer(function (current) {
							return current != player && current.countCards("h") > 3 && get.attitude(player, current) < 0;
						})
					) {
						return 1 - index;
					}
					if (source && source.isIn() && get.attitude(player, source) < 0 && !source.hasSkill("fengyin")) {
						return 0;
					}
					if (
						game.hasPlayer(function (current) {
							return current != player && current.countCards("h") > 0 && get.attitude(player, current) < 0;
						})
					) {
						return 1 - index;
					}
					return "cancel2";
				})
				.forResult();
			if (result.control != "cancel2") {
				if (result.index + event.addIndex == 0) {
					const target = trigger.source;
					player.logSkill("yashi", target);
					//target.removeSkill('fengyin');
					target.addTempSkill("fengyin", { player: "phaseBegin" });
					event.finish();
					return;
				} else {
					const result2 = await player
						.chooseTarget(true, "请选择〖观虚〗的目标", lib.skill.guanxu.filterTarget)
						.set("ai", function (target) {
							var player = _status.event.player;
							return get.effect(target, "guanxu", player, player);
						})
						.forResult();
					if (result2.bool) {
						const target = result2.targets[0];
						player.logSkill("yashi", target);
						const next = game.createEvent("yashi_guanxu");
						next.player = player;
						next.target = target;
						next.setContent(lib.skill.guanxu.content);
					}
				}
			} else {
				event.finish();
				return;
			}
		},
	},
};

export const translate = {
	huangchengyan: "OL黄承彦",
	huangchengyan_prefix: "OL",
	guanxu: "观虚",
	guanxu_info: "出牌阶段限一次，你可以观看一名其他角色的手牌，然后你可将其中一张手牌与牌堆顶五张牌中的一张交换。若如此做，你弃置其手牌中三张花色相同的牌。",
	yashi: "雅士",
	yashi_info: `当你受到一次伤害后，你可选择一项：1. 令伤害来源的非锁定技无效直到其下个回合开始；2. 对一名其他角色发动${get.poptip("guanxu")}。`,
	"#guanxu1": "不识此阵者，必为所迷。",
	"#guanxu2": "虚实相生，变化无穷。",
	"#yashi1": "德行贞绝者，谓其雅士。",
	"#yashi2": "鸿儒雅士，闻见多矣。",
	"#huangchengyan:die": "皆为虚妄……",
};

export const characterTitle = {
	huangchengyan: "沔阳雅士",
};

export const characterIntro = {
	huangchengyan: "黄承彦，生卒年不详，汉末三国时期沔阳名士，诸葛亮岳父，黄月英之父。南郡大士蔡讽的女婿，与襄阳名士上层社会圈子：庞统（凤雏）、庞德公、司马徽、徐庶等人交好。《襄阳记》：黄承彦者，高爽开列，为沔阳名士，谓诸葛孔明曰：“闻君择妇，身有丑女，黄头黑色，而才堪配。”孔明许，即载送之。时人以为笑乐，乡里为之谚曰：“莫作孔明择妇，正得阿承丑女。”",
};

export const rank = "am";

export const rarity = "rare";
