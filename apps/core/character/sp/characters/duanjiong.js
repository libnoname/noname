import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	duanjiong: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["olsaogu"],
	},
};

export const skill = {
	//段颎
	olsaogu: {
		audio: 2,
		zhuanhuanji: true,
		mark: true,
		marktext: "☯",
		intro: {
			content(storage) {
				if (storage) {
					return "转换技。①出牌阶段，你可以摸一张牌。②结束阶段，你可以弃置一张牌，令一名其他角色摸一张牌。";
				}
				return "转换技。①出牌阶段，你可以弃置两张牌（不能包含你本阶段弃置过的花色），然后使用其中的【杀】。②结束阶段，你可以弃置一张牌，令一名其他角色弃置两张牌，然后其使用弃置的【杀】。";
			},
		},
		onChooseToUse(event) {
			if (!game.online && !event.olsaogu) {
				var list = [],
					player = event.player;
				var evtx = event.getParent("phaseUse");
				player.getHistory("lose", evt => {
					if (evt.type == "discard" && evt.getParent("phaseUse") == evtx) {
						list.addArray(evt.cards2);
					}
				});
				event.set("olsaogu", list);
			}
		},
		enable: "phaseUse",
		filter(event, player) {
			var storage = player.storage.olsaogu;
			if (storage) {
				return true;
			}
			return (
				player.getDiscardableCards(player, "he").filter(card => {
					if (event.olsaogu && event.olsaogu.some(cardx => get.suit(cardx, false) == get.suit(card, player))) {
						return false;
					}
					return true;
				}).length > 1
			);
		},
		filterCard(card, player) {
			if (player.storage.olsaogu) {
				return false;
			}
			if (_status.event.olsaogu && _status.event.olsaogu.some(cardx => get.suit(cardx, false) == get.suit(card, player))) {
				return false;
			}
			return true;
		},
		selectCard() {
			var player = _status.event.player;
			return player.storage.olsaogu ? -1 : 2;
		},
		position: "he",
		check(card) {
			const player = get.player(),
				event = get.event();
			if (card.name == "sha") {
				if (event.getStepCache("useShaValue") === undefined) {
					event.putStepCache("useShaValue", player.getUseValue("sha", true, false));
				}
				return event.getStepCache("useShaValue") > 0 ? 10 : -1;
			}
			return 6 - get.value(card);
		},
		prompt() {
			var player = _status.event.player;
			var storage = player.storage.olsaogu;
			if (storage) {
				return "摸一张牌";
			}
			var list = _status.event.olsaogu,
				str = "";
			if (list && list.length) {
				var text = "",
					suits = list
						.reduce(function (list, card) {
							return (list.add(get.suit(card, false)), list);
						}, [])
						.sort((a, b) => lib.suit.indexOf(b) - lib.suit.indexOf(a));
				for (var i = 0; i < suits.length; i++) {
					text += get.translation(suits[i]);
				}
				str += "（不能弃置" + text + "花色的牌）";
			}
			return "弃置两张牌" + str + "，然后使用其中的【杀】";
		},
		async content(event, trigger, player) {
			player.changeZhuanhuanji("olsaogu");
			if (!event.cards.length) {
				await player.draw();
			} else {
				const cardx = event.cards.filter(card => card.name == "sha");
				if (cardx.length) {
					const next = game.createEvent("olsaogu_chooseToUseSha");
					next.player = player;
					next.cards = cardx;
					next.setContent(lib.skill.olsaogu.chooseToUseSha);
				}
			}
		},
		ai: {
			order(item, player) {
				return get.order({ name: "sha" }, player) - 0.2;
			},
			result: {
				player(player) {
					var storage = player.storage.olsaogu;
					if (storage) {
						return 1;
					}
					if (
						player.getDiscardableCards(player, "he").filter(card => {
							if (card.name != "sha") {
								return false;
							}
							if (_status.event.olsaogu && _status.event.olsaogu.some(cardx => get.suit(cardx, false) == get.suit(card, player))) {
								return false;
							}
							return true;
						}).length
					) {
						return 1;
					}
					return 0;
				},
			},
		},
		group: "olsaogu_effect",
		subSkill: {
			effect: {
				trigger: { player: "phaseJieshuBegin" },
				filter(event, player) {
					if (_status.connectMode) {
						return player.countCards("he");
					}
					return player.countDiscardableCards(player, "he");
				},
				direct: true,
				async content(event, trigger, player) {
					const list = [];
					player.getHistory("lose", evt => {
						if (evt.type == "discard" && evt.getParent("phaseJieshu").name == "phaseJieshu") {
							list.addArray(evt.cards2);
						}
					});
					event.list = list;
					let str;
					const storage = player.storage.olsaogu;
					if (storage) {
						str = "弃置一张牌，令一名其他角色摸一张牌。";
					} else {
						str = "弃置一张牌，令一名其他角色弃置两张牌（不能包含你本阶段弃置过的花色），然后其使用弃置的【杀】。";
						if (list.length) {
							let text = "";
							const suits = list
								.reduce(function (list, card) {
									return (list.add(get.suit(card, false)), list);
								}, [])
								.sort((a, b) => lib.suit.indexOf(b) - lib.suit.indexOf(a));
							for (let i = 0; i < suits.length; i++) {
								text += get.translation(suits[i]);
							}
							str += "<br>本阶段已弃置过" + text + "花色的牌。";
						}
					}
					const result = await player
						.chooseCardTarget({
							prompt: get.prompt("olsaogu"),
							prompt2: str,
							filterTarget(card, player, target) {
								return player != target && target.countCards("he") > 1;
							},
							filterCard: lib.filter.cardDiscardable,
							position: "he",
							complexCard: true,
							complexSelect: true,
							ai1(card) {
								var player = _status.event.player;
								if (!player.storage.olsaogu && _status.event.list.some(cardx => get.suit(cardx, false) == get.suit(card, player))) {
									return 7 - get.value(card);
								}
								return 5 - get.value(card);
							},
							ai2(target) {
								var player = _status.event.player;
								var att = get.attitude(player, target);
								if (player.storage.olsaogu) {
									return att;
								}
								var list = _status.event.list.slice();
								if (ui.selected.cards.length) {
									list.addArray(ui.selected.cards);
								}
								var cards = target.getCards("he", card => {
									if (card.name != "sha" || list.some(cardx => get.suit(cardx, false) == get.suit(card, target))) {
										return false;
									}
									return (
										lib.filter.cardDiscardable(card, target) &&
										game.hasPlayer(function (current) {
											if (!current.canUse(card, target, false)) {
												return false;
											}
											return get.effect(current, card, target, target) > 0 && get.effect(current, card, target, player) > 0;
										})
									);
								});
								if (cards.length && att > 0) {
									return (
										Math.sqrt(Math.min(2, cards.length)) *
										cards.reduce(function (num, card) {
											var players = game.filterPlayer(current => target.canUse(card, current, false));
											players.sort((a, b) => get.effect(b, card, target, target) * get.effect(b, card, target, player) - get.effect(a, card, target, target) * get.effect(a, card, target, player));
											return (num = get.effect(players[0], card, target, target) * get.effect(players[0], card, target, player));
										}, 0)
									);
								}
								return (
									get.effect(target, { name: "guohe_copy2" }, player, player) *
									Math.sqrt(
										Math.min(
											2,
											target.getDiscardableCards(player, "he").filter(card => {
												return !list.some(cardx => get.suit(cardx, false) == get.suit(card, target));
											}).length
										)
									)
								);
							},
						})
						.set("list", list)
						.forResult();
					if (result.bool) {
						const cards = result.cards,
							target = result.targets[0];
						player.logSkill("olsaogu", target);
						const discardNext = player.discard(cards);
						if (player.storage.olsaogu) {
							await discardNext;
							await target.draw();
							event.finish();
							return;
						} else {
							event.target = target;
							const list = result.cards.slice();
							player.getHistory("lose", evt => {
								if (evt.type == "discard" && evt.getParent("phaseJieshu").name == "phaseJieshu") {
									list.addArray(evt.cards2);
								}
							});
							const cards = target.getCards("he", card => {
								return lib.filter.cardDiscardable(card, target) && !list.some(cardx => get.suit(cardx, false) == get.suit(card, target));
							});
							if (cards.length) {
								let text = "";
								const suits = list
									.reduce(function (list, card) {
										return (list.add(get.suit(card, false)), list);
									}, [])
									.sort((a, b) => lib.suit.indexOf(b) - lib.suit.indexOf(a));
								for (let i = 0; i < suits.length; i++) {
									text += get.translation(suits[i]);
								}
								const chooseNext = target
									.chooseToDiscard(
										"he",
										"扫谷：弃置两张牌（不能弃置" + text + "花色的牌），然后使用其中的【杀】",
										function (card, player) {
											var list = _status.event.list;
											return !list.some(cardx => get.suit(cardx, false) == get.suit(card, player));
										},
										Math.min(cards.length, 2),
										true
									)
									.set("ai", function (card) {
										var player = _status.event.player;
										if (card.name == "sha" && player.hasValueTarget(card)) {
											return 10;
										}
										return -get.value(card);
									})
									.set("list", list)
									.set("complexCard", true);
								await discardNext;
								const result2 = await chooseNext.forResult();
								if (result2.bool) {
									const cards = result2.cards.filter(card => card.name == "sha");
									if (cards.length) {
										const next = game.createEvent("olsaogu_chooseToUseSha");
										next.player = event.target;
										next.cards = cards;
										next.setContent(lib.skill.olsaogu.chooseToUseSha);
									}
								}
							} else {
								await discardNext;
								event.finish();
								return;
							}
						}
					} else {
						event.finish();
						return;
					}
				},
			},
		},
		async chooseToUseSha(event, trigger, player) {
			event.cards2 = event.cards.filter(i => get.position(i, true) == "d" && player.hasUseTarget(i));
			if (!event.cards2.length) {
				event.finish();
				return;
			}
			while (true) {
				let result;
				if (event.cards2.length == 1) {
					event._result = { bool: true, links: event.cards2 };
					result = event._result;
				} else {
					result = await player
						.chooseButton(["扫谷：请使用其中的【杀】", event.cards2], true)
						.set("filterButton", button => {
							return _status.event.player.hasUseTarget(button.link, false);
						})
						.set("ai", button => {
							return _status.event.player.getUseValue(button.link);
						})
						.forResult();
				}
				if (result.bool) {
					const card = result.links[0];
					event.cards2.remove(card);
					player.$gain2(card, false);
					await game.delayx();
					await player.chooseUseTarget(true, card, false);
				} else {
					event.finish();
					return;
				}
				if (!event.cards2.length) {
					break;
				}
			}
		},
	},
};

export const translate = {
	duanjiong: "段颎",
	olsaogu: "扫谷",
	olsaogu_info: "转换技。①出牌阶段，你可以。阳：弃置两张牌（不能包含你本阶段弃置过的花色），然后使用其中的【杀】；阴：摸一张牌。②结束阶段，你可以弃置一张牌，令一名其他角色执行你当前〖扫谷①〗的分支。",
	"#olsaogu1": "大汉铁骑，必昭卫霍遗风于当年。",
	"#olsaogu2": "笑驱百蛮，试问谁敢牧马于中原！",
	"#duanjiong:die": "秋霜落，天下寒……",
};

export const dynamicTranslate = {
	olsaogu(player) {
		const bool = player.storage.olsaogu;
		let yang = "弃置两张牌（不能包含你本阶段弃置过的花色），然后使用其中的【杀】",
			yin = "摸一张牌";
		if (bool) {
			yin = `<span class='bluetext'>${yin}</span>`;
		} else {
			yang = `<span class='firetext'>${yang}</span>`;
		}
		let start = "转换技。①出牌阶段，你可以：",
			end = "。②结束阶段，你可以弃置一张牌，令一名其他角色执行你当前〖扫谷①〗的分支。";
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
};

export const characterTitle = {
	duanjiong: "束马县锋",
};

export const characterIntro = {
	duanjiong: "段颎（？－179年），字纪明，武威姑臧（今甘肃省武威市）人。东汉名将，西域都护段会宗从曾孙，与皇甫规（字威明）、张奂（字然明）并称“凉州三明”。段颎少时学习骑射，有文武智略，最初被举为孝廉，为宪陵园丞、阳陵令，有治理之才。汉桓帝时入军旅，先破鲜卑，后讨平东郭窦、公孙举起事，以功封列侯。延熹二年（159年）起戍边征战十余年，百战羌人，至永康元年（167年）平定西羌，建宁二年（169年）平定东羌，前后斩东西羌六万余级。累功封新丰县侯。建宁三年（170年），段颎被征入朝，历任侍中、执金吾、河南尹、司隶校尉等职，他党附宦官、捕杀太学生，因而得保富贵，两度出任太尉。光和二年（179年），权宦王甫罪行被揭发，段颎受牵连下狱，其后在狱中饮鸩而死。",
};

export const rank = "b";

export const rarity = "rare";
