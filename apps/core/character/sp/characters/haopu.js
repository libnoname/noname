import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	haopu: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["olzhenying"],
	},
};

export const skill = {
	//郝普
	olzhenying: {
		audio: 2,
		enable: "phaseUse",
		usable: 2,
		filter(event, player) {
			return game.hasPlayer(current => {
				return lib.skill.olzhenying.filterTarget(null, player, current);
			});
		},
		filterTarget(card, player, target) {
			return player != target && target.countCards("h") <= player.countCards("h");
		},
		async content(event, trigger, player) {
			let result;
			var send = function () {
				var next = game.createEvent("olzhenying_adjust", false);
				next.setContent(lib.skill.olzhenying.contentx);
				game.resume();
			};
			var sendback = function (result, player) {
				if (!result && typeof result !== "number") {
					result = player.getCards("h");
					if (!result.length) {
						result = 0;
					}
				}
				event.results.push([player, result]);
			};
			event.ai_targets = [];
			event.results = [];
			const { target } = event;
			let players = [player, target];
			for (let i = 0; i < players.length; i++) {
				if (_status.connectMode) {
					players[i].showTimer();
				}
				if (players[i].isOnline()) {
					event.withol = true;
					players[i].send(send);
					players[i].wait(sendback);
				} else if (players[i] == game.me) {
					event.withme = true;
					var next = game.createEvent("olzhenying_adjust", false);
					next.setContent(lib.skill.olzhenying.contentx);
					if (_status.connectMode) {
						game.me.wait(sendback);
					}
				} else {
					event.ai_targets.push(players[i]);
				}
			}
			if (event.ai_targets.length) {
				for (let i = 0; i < event.ai_targets.length; i++) {
					if (players.includes(event.ai_targets[i])) {
						const target = event.ai_targets[i];
						let cards = target.getCards("h");
						cards = cards.sort((a, b) => {
							return get.value(b) - get.value(a);
						});
						let beginInd = 1;
						let endInd = 2;
						const eff = get.effect(player, { name: "juedou" }, target, target),
							eff2 = get.effect(target, { name: "juedou" }, player, target);
						const att = get.attitude(player, target);
						if (att > 0 || eff2 > 0) {
							if (cards.length <= 2) {
								cards = 2 - cards.length;
							} else {
								beginInd = 2;
								endInd = 2;
							}
						} else {
							if (get.value(cards, target) <= 5 && !target.isZhu) {
								if (eff > 0 && Math.random() < 0.65) {
									beginInd = 0;
									endInd = 1;
								}
							}
						}
						if (typeof cards != "number") {
							cards = cards.slice([beginInd, endInd].randomGet(), cards.length);
						}
						sendback(cards, target);
						event.ai_targets.splice(i--, 1);
					}
				}
				if (event.ai_targets.length) {
					event.ai_targets.randomSort();
					setTimeout(function () {
						event.interval = setInterval(
							function () {
								var target = event.ai_targets.shift();
								var cards = target.getCards("h");
								cards = cards.sort((a, b) => {
									return get.value(b) - get.value(a);
								});
								var beginInd = 1;
								var endInd = 2;
								var eff = get.effect(player, { name: "juedou" }, target, target),
									eff2 = get.effect(target, { name: "juedou" }, player, target);
								var att = get.attitude(player, target);
								if (att > 0 || eff2 > 0) {
									if (cards.length <= 2) {
										cards = 2 - cards.length;
									} else {
										beginInd = 2;
										endInd = 2;
									}
								} else {
									if (get.value(cards, target) <= 5 && !target.isZhu) {
										if (eff > 0 && Math.random() < 0.65) {
											beginInd = 0;
											endInd = 1;
										}
									}
								}
								if (typeof cards != "number") {
									cards = cards.slice([beginInd, endInd].randomGet(), cards.length);
								}
								sendback(cards, target);
								if (!event.ai_targets.length) {
									clearInterval(event.interval);
									if (event.withai) {
										game.resume();
									}
								}
							},
							_status.connectMode ? 750 : 75
						);
					}, 500);
				}
			}
			if (event.withme) {
				await next;
				result = next.result || event._result;
				if (_status.connectMode) {
					game.me.unwait(result, game.me);
				} else {
					if (!result && typeof result !== "number") {
						result = game.me.getCards("h");
						if (!result.length) {
							result = 0;
						}
					}
					event.results.push([game.me, result]);
				}
			}
			if (event.withol && !event.resultOL) {
				await game.pause();
			}
			if (event.ai_targets.length > 0) {
				event.withai = true;
				await game.pause();
			}
			if (_status.connectMode) {
				for (const i of [player, target]) {
					i.hideTimer();
				}
			}
			const lose_list = [];
			const draw_list = [];
			event.results.sort((a, b) => lib.sort.seat(a[0], b[0]));
			for (const res of event.results) {
				const target = res[0],
					cardsx = res[1];
				if (!target || !cardsx) {
					continue;
				}
				if (typeof cardsx === "number") {
					draw_list.push([target, cardsx]);
				} else if (cardsx.length) {
					lose_list.push([target, cardsx]);
				}
			}
			if (lose_list.length) {
				await game
					.loseAsync({
						lose_list: lose_list,
					})
					.setContent("discardMultiple");
			}
			if (draw_list.length) {
				for (const list of draw_list) {
					const target = list[0],
						num = list[1];
					await target.draw(num, "nodelay");
				}
			}
			await game.delay();
			const num1 = player.countCards("h"),
				num2 = target.countCards("h");
			if (num1 == num2) {
				event.finish();
				return;
			}
			players = [player, target];
			if (num2 < num1) {
				players.reverse();
			}
			const card = {
				name: "juedou",
				isCard: true,
			};
			if (players[0].canUse(card, players[1])) {
				await players[0].useCard(card, players[1]);
			}
		},
		async contentx(event, trigger, player) {
			let result;
			let cards;
			const me = game.me;
			event.player = me;
			const num = me.countCards("h");
			if (num >= 2) {
				const cards = me.getCards("h", card => {
					return lib.filter.cardDiscardable(card, me, "olzhenying");
				});
				if (cards.length < num - 2) {
					event._result = { cards: cards };
					result = event._result;
				} else {
					result = await me
						.chooseCard("镇荧：请将手牌弃置至至多两张", [num - 2, num], true, (card, player, target) => {
							return lib.filter.cardDiscardable(card, player, "olzhenying");
						})
						.forResult();
				}
			} else {
				const choices = ["零", "一", "二"];
				result = await me
					.chooseControl(choices)
					.set("prompt", "镇荧：请选择要将手牌调整至的张数")
					.set("ai", () => {
						return [0, 1, 2].randomGet();
					})
					.forResult();
				const num1 = result.index;
				const len = me.countCards("h");
				if (len > num1) {
					const cards = me.getCards("h", card => {
						return lib.filter.cardDiscardable(card, me, "olzhenying");
					});
					if (num1 == 0 || cards.length < len - num1) {
						event._result = { cards: cards };
						result = event._result;
					} else {
						result = await me
							.chooseCard("镇荧：请将手牌弃置至" + get.cnNumber(num1) + "张", len - num1, true, (card, player, target) => {
								return lib.filter.cardDiscardable(card, player, "olzhenying");
							})
							.forResult();
					}
				} else {
					event._result = { cards: num1 - len };
					result = event._result;
				}
			}
			if (result && result.cards) {
				cards = result.cards;
			}
			event.result = cards;
		},
		ai: {
			order(item, player) {
				if (
					game.hasPlayer(current => {
						return current.countCards("h") < player.countCards("h");
					})
				) {
					return 3;
				}
				return 7;
			},
			result: {
				player(player, target) {
					var delt = 2 - player.countCards("h");
					return Math.sqrt(Math.abs(delt)) * Math.sign(delt) + 0.1;
				},
				target(player, target) {
					if (get.attitude(player, target) > 0 && target.countCards("h") + player.countCards("h") <= 3) {
						return 1;
					}
					return get.sgn(get.effect(target, { name: "juedou" }, player, target)) * 1.2;
				},
			},
		},
	},
};

export const translate = {
	haopu: "郝普",
	olzhenying: "镇荧",
	olzhenying_info: "出牌阶段限两次。你可以选择一名手牌数不大于你的其他角色，你与其同时将手牌摸或弃置至至多两张。然后你与其中手牌数较少的角色视为对另一名角色使用一张【决斗】。",
	"#olzhenying1": "吾闻世间有忠义，今欲为之。",
	"#olzhenying2": "吴虽兵临三郡，普宁死不降。",
	"#haopu:die": "徒做奔臣，死无其所……",
};

export const characterTitle = {
	haopu: "惭恨入地",
};

export const characterIntro = {
	haopu: "郝普，字子太，义阳（治所在今湖北枣阳东南）人。刘备入川后，郝普为零陵太守。建安二十年（215年），吴将吕蒙进攻荆州三郡，唯有郝普坚守待援。但援兵久久不至，其挚友邓玄之又被吕蒙所骗，郝普也因此上当，投降吴国。湘水划界后，郝普回归刘备。建安二十四年（219年），吕蒙再次袭击荆州，击败关羽，郝普再次投降，最终归顺吴国并官至廷尉。郝普与隐蕃亲善，隐蕃蓄谋叛变事情败露，他受到牵连，因此自杀。在刘备集团的5个荆州郡守中，郝普是唯一一个抵抗过东吴的荆州郡守。",
};

export const rank = "b";

export const rarity = "junk";
