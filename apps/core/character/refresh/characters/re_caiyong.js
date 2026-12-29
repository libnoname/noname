import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_caiyong: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["rebizhuan", "retongbo"],
	},
};

export const skill = {
	//十周年蔡邕
	rebizhuan: {
		audio: 2,
		trigger: {
			player: "useCard",
			target: "useCardToTargeted",
		},
		filter(event, player) {
			if (event.name != "useCard" && event.player == event.target) {
				return false;
			}
			var num = 4 + Math.min(player.countMark("retongbo"), game.countPlayer());
			if (player.getExpansions("rebizhuan").length >= num) {
				return false;
			}
			return get.suit(event.card) == "spade";
		},
		marktext: "书",
		intro: {
			name: "辟撰(书)",
			name2: "书",
			content: "expansion",
			markcount: "expansion",
		},
		frequent: true,
		locked: false,
		async content(event, trigger, player) {
			const next = player.addToExpansion(get.cards(), "gain2");
			next.gaintag.add("rebizhuan");
			await next;
		},
		mod: {
			maxHandcard(player, num) {
				return num + player.getExpansions("rebizhuan").length;
			},
		},
		ai: {
			notemp: true,
		},
	},
	retongbo: {
		audio: 2,
		trigger: { player: "phaseDrawAfter" },
		direct: true,
		filter(event, player) {
			return player.getExpansions("rebizhuan").length > 0 && player.countCards("he") > 0;
		},
		async content(event, trigger, player) {
			const next = player.chooseToMove("通博：是否交换“书”和手牌？");
			next.set("list", [
				[get.translation(player) + "（你）的“书”", player.getExpansions("rebizhuan")],
				["你的牌", player.getCards("he")],
			]);
			next.set("filterMove", function (from, to) {
				return typeof to != "number";
			});
			next.set("processAI", function (list) {
				const player = _status.event.player;
				let cards = list[0][1].concat(list[1][1]),
					cards2 = [];
				cards.sort((a, b) => {
					return get.useful(a) - get.useful(b);
				});
				cards2 = cards.splice(0, player.getExpansions("rebizhuan").length);
				return [cards2, cards];
			});
			const result = await next.forResult();
			if (result?.bool) {
				const pushs = result.moved[0],
					gains = result.moved[1];
				pushs.removeArray(player.getExpansions("rebizhuan"));
				gains.removeArray(player.getCards("he"));
				if (!pushs.length || pushs.length != gains.length) {
					return;
				}
				player.logSkill("retongbo");
				await player.addToExpansion(pushs, "give", player).set("gaintag", ["rebizhuan"]);
				await player.gain(gains, "gain2");
				const cards = player.getExpansions("rebizhuan").slice(0);
				if (cards.length < 4) {
					return;
				}
				event.given = [];
				const list = cards.map(card => get.suit(card)).unique();
				if (list.length >= 4 && player.hp <= 2) {
					event.four = true;
				}
				while (event.given.length < 4) {
					const resultx = await player
						.chooseCardButton("是否将" + get.cnNumber(4 - event.given.length) + "张“书”交给任意名其他角色？", cards, [1, 4 - event.given.length], event.given.length > 0)
						.set("ai", function (button) {
							if (!_status.event.goon) {
								return 0;
							}
							var four = _status.event.getParent().four,
								given = _status.event.getParent().given;
							if (four) {
								return get.value(button.link) + (given.map(i => get.suit(i)).includes(get.suit(button.link)) ? 0 : 10);
							}
							if (ui.selected.buttons.length == 0) {
								return get.value(button.link);
							}
							return 0;
						})
						.set(
							"goon",
							game.hasPlayer(current => current != player && get.attitude(player, current) > 0)
						)
						.forResult();
					if (resultx?.bool) {
						for (var i = 0; i < resultx.links.length; i++) {
							cards.remove(resultx.links[i]);
						}
						const togive = resultx.links.slice(0);
						event.given.addArray(togive);
						const resulty = await player
							.chooseTarget("将" + get.translation(resultx.links) + "交给一名其他角色", true, function (card, player, target) {
								return target != player;
							})
							.set("ai", function (target) {
								var att = get.attitude(_status.event.player, target);
								if (_status.event.enemy) {
									return -att;
								} else if (att > 0) {
									return att / (1 + target.countCards("h"));
								} else {
									return att / 100;
								}
							})
							.set("enemy", get.value(togive[0], player, "raw") < 0)
							.forResult();
						if (resulty?.targets?.length) {
							const target = resulty.targets[0];
							player.line(target, "green");
							game.log(target, "获得了" + get.cnNumber(togive.length) + "张", "#g“书”");
							await target.gain(togive, "draw").set("giver", player);
						}
					} else {
						return;
					}
				}
				if (event.given.length == 4) {
					const suits = lib.suit.slice(0);
					event.given.forEach(i => suits.remove(get.suit(i, player)));
					if (suits.length == 0) {
						await player.recover();
						player.addMark("retongbo", 1, false);
					}
				}
			}
		},
		marktext: "博",
		intro: {
			content(storage, player) {
				var num = 4 + Math.min(storage, game.countPlayer());
				return "“书”的上限+" + num;
			},
		},
		ai: {
			combo: "rebizhuan",
		},
	},
};

export const translate = {
	re_caiyong: "界蔡邕",
	re_caiyong_prefix: "界",
	rebizhuan: "辟撰",
	rebizhuan_bg: "书",
	rebizhuan_info: "①当你使用♠牌时，或成为其他角色使用♠牌的目标后，你可以将牌堆顶的一张牌置于武将牌上，称为“书”（你至多拥有四张“书”）。②你的手牌上限+X（X为“书”数）。",
	retongbo: "通博",
	retongbo_info: "摸牌阶段结束时，你可以用任意手牌交换等量“书”。然后若“书”数至少为4，你可以将四张“书”任意交给其他角色。若你交出的牌花色各不相同，你回复1点体力且“书”的上限+1（至多增加等同存活角色数的上限）。",
	"#rebizhuan1": "笔书石碑，以助群儒正道。",
	"#rebizhuan2": "正定六经，是为天下之法。",
	"#retongbo1": "博览诗书，通古圣之学。",
	"#retongbo2": "通读经典，悟群贤之道。",
	"#re_caiyong:die": "乞受刑罚，以求继承汉史？",
};

export const characterTitle = {
	re_caiyong: "大鸿儒",
};

export const rank = "c";

export const rarity = "junk";
