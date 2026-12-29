import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_limi: {
		sex: "male",
		group: "shu",
		groupBorder: "jin",
		hp: 3,
		skills: ["jsrgciyin", "jsrgchendu"],
	},
};

export const skill = {
	//李密
	jsrgciyin: {
		audio: 3,
		enable: ["chooseToUse", "chooseToRespond"],
		filter(event, player) {
			if (!player.countCards("hes") || player.hasSkill("jsrgciyin_used")) {
				return false;
			}
			if (!event.ciyin_suits || player.countCards("hes") < Math.max(4 - event.ciyin_suits.length, 1)) {
				return false;
			}
			for (let i of lib.inpile) {
				let type = get.type(i);
				if (type == "basic" && event.filterCard(get.autoViewAs({ name: i }, "unsure"), player, event)) {
					return true;
				}
			}
			return false;
		},
		onChooseToUse(event) {
			if (game.online) {
				return;
			}
			let suits = [];
			game.getGlobalHistory("cardMove", function (evt) {
				if (suits.length >= 3) {
					return;
				}
				if (evt.name == "lose") {
					if (evt.position == ui.discardPile) {
						for (let i of evt.cards) {
							suits.add(get.suit(i, false));
						}
					}
				} else {
					if (evt.name == "cardsDiscard") {
						for (let i of evt.cards) {
							suits.add(get.suit(i, false));
						}
					}
				}
			});
			event.set("ciyin_suits", suits);
		},
		onChooseToRespond(event) {
			if (game.online) {
				return;
			}
			let suits = [];
			game.getGlobalHistory("cardMove", function (evt) {
				if (suits.length >= 3) {
					return;
				}
				if (evt.name == "lose") {
					if (evt.position == ui.discardPile) {
						for (let i of evt.cards) {
							suits.add(get.suit(i, false));
						}
					}
				} else {
					if (evt.name == "cardsDiscard") {
						for (let i of evt.cards) {
							suits.add(get.suit(i, false));
						}
					}
				}
			});
			event.set("ciyin_suits", suits);
		},
		chooseButton: {
			dialog(event, player) {
				let list = [];
				for (let i = 0; i < lib.inpile.length; i++) {
					let name = lib.inpile[i];
					if (name == "sha") {
						if (event.filterCard(get.autoViewAs({ name }, "unsure"), player, event)) {
							list.push(["基本", "", "sha"]);
						}
						for (let nature of lib.inpile_nature) {
							if (event.filterCard(get.autoViewAs({ name, nature }, "unsure"), player, event)) {
								list.push(["基本", "", "sha", nature]);
							}
						}
					} else if (get.type(name) == "basic" && event.filterCard(get.autoViewAs({ name }, "unsure"), player, event)) {
						list.push(["基本", "", name]);
					}
				}
				return ui.create.dialog("辞应", [list, "vcard"]);
			},
			check(button) {
				if (_status.event.getParent().type != "phase") {
					return 1;
				}
				let player = _status.event.player;
				if (["wugu", "zhulu_card", "yiyi", "lulitongxin", "lianjunshengyan", "diaohulishan"].includes(button.link[2])) {
					return 0;
				}
				return (
					player.getUseValue({
						name: button.link[2],
						nature: button.link[3],
					}) - 3
				);
			},
			backup(links, player) {
				return {
					filterCard: true,
					selectCard() {
						const num = Math.max(4 - _status.event.ciyin_suits.length, 1);
						return [num, Infinity];
					},
					audio: ["jsrgciyin1.mp3", "jsrgciyin2.mp3"],
					ai1(card) {
						const suits = _status.event.ciyin_suits;
						if (!suits.includes(get.suit(card))) {
							return 15 - get.value(card);
						}
						return 4 - get.value(card);
					},
					position: "hes",
					viewAs: { name: links[0][2], nature: links[0][3] },
					allowChooseAll: true,
					async precontent(event, trigger, player) {
						player.addTempSkill("jsrgciyin_used");
					},
				};
			},
			prompt(links, player) {
				const num = Math.max(4 - _status.event.ciyin_suits.length, 1);
				return "将至少" + get.cnNumber(num) + "张牌当作" + (get.translation(links[0][3]) || "") + "【" + get.translation(links[0][2]) + "】使用或打出";
			},
		},
		hiddenCard(player, name) {
			if (!lib.inpile.includes(name)) {
				return false;
			}
			let type = get.type(name);
			return type == "basic" && player.countCards("seh") > 0 && !player.hasSkill("jsrgciyin_used");
		},
		ai: {
			fireAttack: true,
			respondSha: true,
			respondShan: true,
			skillTagFilter(player) {
				if (!player.countCards("hes") || player.hasSkill("jsrgciyin_used")) {
					return false;
				}
			},
			order: 1,
			result: {
				player(player) {
					if (_status.event.dying) {
						return get.attitude(player, _status.event.dying);
					}
					return 1;
				},
			},
		},
		group: "jsrgciyin_draw",
		subSkill: {
			draw: {
				audio: "jsrgciyin3.mp3",
				trigger: { global: ["cardsDiscardAfter"] },
				forced: true,
				filter(event, player) {
					const evt = event.getParent();
					if (evt.name != "orderingDiscard") {
						return false;
					}
					const evtx = evt.relatedEvent || evt.getParent();
					if (evtx.skill != "jsrgciyin_backup" || evtx.player != player) {
						return false;
					}
					let suits = [];
					game.getGlobalHistory("cardMove", function (evt) {
						if (suits.length >= 4) {
							return;
						}
						if (evt.name == "lose") {
							if (evt.position == ui.discardPile) {
								for (let i of evt.cards) {
									suits.add(get.suit(i, false));
								}
							}
						} else {
							if (evt.name == "cardsDiscard") {
								for (let i of evt.cards) {
									suits.add(get.suit(i, false));
								}
							}
						}
					});
					return suits.length >= 4 && player.countCards("h") < player.maxHp;
				},
				async content(event, trigger, player) {
					await player.drawTo(player.maxHp);
				},
			},
			backup: {},
			used: {
				charlotte: true,
			},
		},
	},
	jsrgchendu: {
		audio: 2,
		trigger: {
			global: ["loseAfter", "loseAsyncAfter", "cardsDiscardAfter"],
		},
		locked: true,
		filter(event, player, name) {
			if (name == "cardsDiscardAfter") {
				const evt = event.getParent();
				if (evt.name != "orderingDiscard") {
					return false;
				}
				const evtx = evt.relatedEvent || evt.getParent();
				if (!["useCard", "respond"].includes(evtx.name) || evtx.player != player) {
					return false;
				}
				return event.cards.filterInD("d").length > player.hp;
			}
			if (event.type != "discard" || event.getlx === false) {
				return false;
			}
			let evt = event.getl(player);
			if (!evt || !evt.cards2 || !evt.cards2.length) {
				return false;
			}
			return evt.cards2.length > player.hp;
		},
		async cost(event, trigger, player) {
			const cards = trigger.getd().filterInD("d");
			let map = {},
				targetx = [];
			if (_status.connectMode) {
				game.broadcastAll(function () {
					_status.noclearcountdown = true;
				});
			}
			do {
				const { bool, links } =
					cards.length == 1
						? { links: cards.slice(0), bool: true }
						: await player
								.chooseCardButton("陈笃：请选择要分配的牌", true, cards, [1, cards.length])
								.set("ai", button => {
									if (ui.selected.buttons.length == 0) {
										return 20 - get.value(button.link);
									}
									return 0;
								})
								.forResult();
				if (!bool) {
					return;
				}
				cards.removeArray(links);
				const togive = links.slice(0);
				const { targets } = await player
					.chooseTarget("选择一名角色获得" + get.translation(links), true)
					.set("filterTarget", (card, player, target) => {
						if (player != _status.currentPhase && !get.event().gived) {
							if (target != _status.currentPhase) {
								return false;
							}
						}
						return target != player;
					})
					.set("gived", targetx.length > 0)
					.set("ai", target => {
						const att = get.attitude(_status.event.player, target);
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
				if (targets.length) {
					targetx.addArray(targets);
					const playerid = targets[0].playerid;
					if (!map[playerid]) {
						map[playerid] = [];
					}
					map[playerid].addArray(togive);
				}
			} while (cards.length > 0);
			if (_status.connectMode) {
				game.broadcastAll(function () {
					delete _status.noclearcountdown;
					game.stopCountChoose();
				});
			}
			const list = [];
			for (const i in map) {
				const source = (_status.connectMode ? lib.playerOL : game.playerMap)[i];
				list.push([source, map[i]]);
			}
			event.result = {
				bool: true,
				targets: targetx,
				cost_data: list,
			};
		},
		async content(event, trigger, player) {
			const list = event.cost_data;
			await game
				.loseAsync({
					gain_list: list,
					player: player,
					cards: list.map(i => i[1]).flat(),
					giver: player,
					animate: "gain2",
				})
				.setContent("gaincardMultiple");
		},
	},
};

export const translate = {
	jsrg_limi: "兴李密",
	jsrg_limi_prefix: "兴",
	jsrgciyin: "辞应",
	jsrgciyin_info: "每回合限一次，你可以将至少X张牌当作任意基本牌使用或打出（X为此回合未进入过弃牌堆的花色数且至少为1）。此牌结算完成后，若本回合所有花色的牌均进入过弃牌堆，你将手牌摸至体力上限。",
	jsrgchendu: "陈笃",
	jsrgchendu_info: "锁定技，你的牌因使用、打出或弃置而进入弃牌堆时，若这些牌的数量大于你的体力值，你将这些牌交给至多等量名其他角色（若不为你的回合，选择的角色需包括当前回合角色）。",
	"#jsrgciyin1": "今蒙恩诏，寸心难表，然念祖母，诚难上道。",
	"#jsrgciyin2": "是臣尽节于陛下之日长，报养刘之日短也。",
	"#jsrgciyin3": "臣亡国贱俘，蒙陛下累征不弃，敢不陨首以报。",
	"#jsrgchendu1": "愿陛下矜悯愚诚，听臣微志，庶刘侥幸，保卒余年。",
	"#jsrgchendu2": "臣无祖母，无以至今日；祖母无臣，无以终余年。",
	"#jsrg_limi:die": "人亦有言，有因有缘。官无中人，不如归田。",
};

export const characterTitle = {
	jsrg_limi: "情切哺乌",
};

export const rank = "b";

export const rarity = "rare";
