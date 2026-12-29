import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_dengzhi: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["olxiuhao", "olsujian"],
	},
};

export const skill = {
	//邓芝
	olxiuhao: {
		audio: 2,
		trigger: { global: "damageBegin4" },
		usable: 1,
		filter(event, player) {
			return event.source && event.source.isIn() && [event.source, event.player].includes(player) && event.source != event.player;
		},
		logTarget(event, player) {
			return player == event.player ? event.source : event.player;
		},
		check(event, player) {
			_status.olxiuhao_judging = true;
			var bool = false;
			if (get.attitude(player, event.player) > 0) {
				bool = true;
			} else if (2 * get.effect(event.source, { name: "draw" }, player, _status.event.player) + event.num * get.damageEffect(player, event.source, _status.event.player, event.nature) > 0) {
				bool = true;
			} else if (event.source.hasSkillTag("nogain")) {
				bool = true;
			}
			delete _status.olxiuhao_judging;
			return bool;
		},
		async content(event, trigger, player) {
			trigger.cancel();
			trigger.source.draw(2);
		},
		ai: {
			effect: {
				target(card, player, target) {
					if (!_status.olxiuhao_judging && get.tag(card, "damage") && get.attitude(target, player) > 0 && player != target && !target.storage.counttrigger?.olxiuhao) {
						return [0, 0.5, 0, 0.5];
					}
				},
				player(card, player, target) {
					if (!_status.olxiuhao_judging && get.tag(card, "damage") && get.attitude(player, target) > 0 && player != target && !player.storage.counttrigger?.olxiuhao) {
						return [0, 0.5, 0, 0.5];
					}
				},
			},
		},
	},
	olsujian: {
		audio: 2,
		trigger: { player: "phaseDiscardBefore" },
		forced: true,
		async content(event, trigger, player) {
			trigger.setContent(lib.skill.olsujian.phaseDiscard);
		},
		async phaseDiscard(event, trigger, player) {
			game.log(player, "进入了弃牌阶段");
			game.broadcastAll(function (player) {
				if (lib.config.show_phase_prompt) {
					player.popup("弃牌阶段", null, false);
				}
			}, player);
			event.trigger("phaseDiscard");
			let cards = lib.skill.olsujian.update(player);
			if (!cards.length) {
				event.finish();
				return;
			}
			event.cards = cards;
			const str = get.translation(cards);
			const result = await player
				.chooseControl()
				.set("choiceList", ["将" + str + "分配给任意名其他角色", "弃置" + str + "并弃置一名其他角色至多等量的牌"])
				.set("ai", function () {
					var cards = _status.event.getParent().cards,
						player = _status.event.player;
					if (
						!game.hasPlayer(function (current) {
							return player !== current && get.attitude(player, current) > 0;
						})
					) {
						return 1;
					}
					if (
						game.hasPlayer(function (current) {
							var att = get.attitude(player, current);
							return (
								att &&
								current.countDiscardableCards(player, "he", function (i) {
									if (att > 0) {
										return get.value(i, current) < 0;
									}
									return get.value(i, current) >= 4;
								}) >= cards.length &&
								get.effect(current, { name: "guohe_copy2" }, player, player) > 0
							);
						})
					) {
						return 1;
					}
					return 0;
				})
				.forResult();
			if (result.index == 1) {
				cards = event.cards.filter(function (i) {
					return lib.filter.cardDiscardable(i, player, "olsujian");
				});
				if (cards.length) {
					event.num = cards.length;
					const next = player.discard(cards);
					event.cards = cards;
					await next;
					if (
						game.hasPlayer(function (current) {
							return current != player && current.countDiscardableCards(player, "he") > 0;
						})
					) {
						const result2 = await player
							.chooseTarget(true, "弃置一名其他角色的至多" + get.cnNumber(event.num) + "张牌", function (card, player, current) {
								return current != player && current.countDiscardableCards(player, "he") > 0;
							})
							.set("ai", function (current) {
								var att = get.attitude(player, current);
								if (
									current.countDiscardableCards(player, "he", function (i) {
										if (att > 0) {
											return get.value(i, current) >= 4;
										}
										return get.value(i, current) <= 0;
									}) >= event.num
								) {
									return 4 * get.effect(current, { name: "guohe_copy2" }, player, player);
								}
								return get.effect(current, { name: "guohe_copy2" }, player, player);
							})
							.forResult();
						if (result2.bool) {
							const target = result2.targets[0];
							player.line(target, "green");
							await player.discardPlayerCard(target, true, [1, event.num]);
						}
						event.finish();
						return;
					} else {
						event.finish();
						return;
					}
				} else {
					event.finish();
					return;
				}
			}
			if (_status.connectMode) {
				game.broadcastAll(function () {
					_status.noclearcountdown = true;
				});
			}
			event.given_map = {};
			while (true) {
				const result3 = await player
					.chooseCardTarget({
						filterCard(card) {
							return card.hasGaintag("olsujian");
						},
						filterTarget: lib.filter.notMe,
						selectCard: [1, cards.length],
						forced: true,
						prompt: "请选择要分配的卡牌和目标",
						ai1(card) {
							if (!ui.selected.cards.length) {
								return 1;
							}
							return 0;
						},
						ai2(target) {
							var player = _status.event.player,
								card = ui.selected.cards[0];
							var val = target.getUseValue(card);
							if (val > 0) {
								return val * get.attitude(player, target) * 2;
							}
							return get.value(card, target) * get.attitude(player, target);
						},
					})
					.forResult();
				if (result3.bool) {
					const res = result3.cards,
						target = result3.targets[0].playerid;
					player.removeGaintag("olsujian", res);
					player.addGaintag(res, "olsujian_given");
					cards.removeArray(res);
					if (!event.given_map[target]) {
						event.given_map[target] = [];
					}
					event.given_map[target].addArray(res);
					if (!cards.length) {
						break;
					}
				} else {
					event.finish();
					return;
				}
			}
			if (_status.connectMode) {
				game.broadcastAll(function () {
					delete _status.noclearcountdown;
					game.stopCountChoose();
				});
			}
			const map = [],
				cards2 = [];
			for (let i in event.given_map) {
				const source = (_status.connectMode ? lib.playerOL : game.playerMap)[i];
				player.line(source, "green");
				map.push([source, event.given_map[i]]);
				cards2.addArray(event.given_map[i]);
			}
			if (map.length) {
				await game
					.loseAsync({
						gain_list: map,
						player: player,
						cards: cards2,
						giver: player,
						animate: "giveAuto",
					})
					.setContent("gaincardMultiple");
			}
			event.cards = [];
		},
		update(player) {
			player.removeGaintag("olsujian");
			var hs = player.getCards("h");
			player.getHistory("gain", function (evt) {
				hs.removeArray(evt.cards);
			});
			if (hs.length) {
				player.addGaintag(hs, "olsujian");
			}
			return hs;
		},
		group: "olsujian_sync",
		subSkill: {
			sync: {
				trigger: { player: ["phaseBeginStart", "gainBegin"] },
				forced: true,
				popup: false,
				firstDo: true,
				filter(event, player) {
					if (event.name == "gain") {
						return player == _status.currentPhase && event.getParent("olsujian").player != player;
					}
					return true;
				},
				async content(event, trigger, player) {
					lib.skill.olsujian.update(player);
				},
			},
		},
	},
};

export const translate = {
	ol_dengzhi: "OL邓芝",
	ol_dengzhi_prefix: "OL",
	olxiuhao: "修好",
	olxiuhao_info: "每回合限一次。当你受到其他角色造成的伤害时，或其他角色受到你造成的伤害时，你可防止此伤害，然后令伤害来源摸两张牌。",
	olsujian: "素俭",
	olsujian_given: "已分配",
	olsujian_info: "锁定技，弃牌阶段开始前，你将此阶段的规则改为：{你选择一项：①将所有不为本回合得到的手牌分配给其他角色。②弃置这些手牌，然后弃置一名其他角色至多等量的牌}。",
	"#olxiuhao1": "吴蜀合同，可御魏敌。",
	"#olxiuhao2": "与吴修好，共为唇齿。",
	"#olsujian1": "不苟素俭，不置私产。",
	"#olsujian2": "高风亮节，摆袖却金。",
	"#ol_dengzhi:die": "修好未成，蜀汉恐危……",
};

export const characterTitle = {
	ol_dengzhi: "绝境的外交家",
};

export const rank = "b";

export const rarity = "rare";
