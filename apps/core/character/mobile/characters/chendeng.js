import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	chendeng: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["zhouxuan", "fengji"],
	},
};

export const skill = {
	fengji: {
		audio: 2,
		trigger: { player: "phaseBegin" },
		forced: true,
		filter(event, player) {
			return typeof player.storage.fengji == "number" && player.countCards("h") >= player.storage.fengji;
		},
		async content(event, trigger, player) {
			await player.draw(3);
			player.addTempSkill("fengji_effect");
		},
		group: "fengji_mark",
		intro: { content: "上回合结束时的手牌数：#" },
		subSkill: {
			mark: {
				trigger: { player: "phaseEnd" },
				silent: true,
				async content(event, trigger, player) {
					player.storage.fengji = player.countCards("h");
					if (player.hasSkill("fengji")) {
						player.markSkill("fengji");
					}
				},
			},
			effect: {
				charlotte: true,
				mark: { content: "本回合手牌上限为体力上限" },
				mod: {
					maxHandcardBase(player, num) {
						return player.maxHp;
					},
				},
			},
		},
	},
	zhouxuan: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return game.hasPlayer(current => get.info("zhouxuan").filterTarget(null, player, current));
		},
		filterTarget(card, player, target) {
			if (!["identity", "doudizhu"].includes(get.mode()) && target.isFriendOf(player)) {
				return false;
			}
			return target != player;
		},
		// filterCard: lib.filter.cardDiscardable,
		// position: "he",
		// check(card) {
		// 	return 6 - get.value(card);
		// },
		async content(event, trigger, player) {
			const { target } = event;
			const list = lib.inpile
				.filter(name => get.type2(name) !== "basic")
				.map(name => get.type2(name))
				.toUniqued();
			const basic = lib.inpile.filter(name => get.type(name) == "basic");
			if (!list.length && !basic.length) {
				return;
			}
			const result = await player
				.chooseButton([`###周旋：请选择一个牌名或类别###<div class='text center'>${get.translation(target)}使用或打出下一张牌时，若此牌的名称或类型和你选择的相同，则你观看并分配牌堆顶的三张牌</div>`, [basic, "vcard"], [list.map(type => [type, get.translation(type)]), "tdnodes"]], true)
				.set("ai", button => {
					const { player, target } = get.event();
					const link = button.link;
					const cards = target.getCards("h", card => target.hasUseTarget(card));
					const map = {};
					for (let i = 0; i < cards.length; i++) {
						const type = get.type2(cards[i]);
						map[type == "basic" ? get.name(cards[i]) : type] = true;
					}
					const list = player.getStorage("zhouxuan_effect").find(list => list[0] == target);
					if (
						list?.[1]?.some(([name, type]) => {
							if (Array.isArray(link) && get.name(name) == button.link[2]) {
								return true;
							}
							if (typeof link == "string" && get.type2(name) == link) {
								return true;
							}
							return false;
						})
					) {
						return 0;
					}
					const priorityMap = {
						sha: 7,
						shan: 6,
						tao: 7,
						trick: 11,
						equip: 8,
					};
					let key = typeof link == "string" ? link : link[2];
					if (map[key]) {
						return priorityMap[key];
					}
					return priorityMap[key] ? priorityMap[key] - 6 * Math.random() : 1.2 * Math.random();
				})
				.set("target", target)
				.forResult();
			if (result?.bool) {
				let name, type;
				if (typeof result.links[0] == "string") {
					type = result.links[0];
				} else {
					name = result.links[0][2];
				}
				target.addSkill(event.name + "_ai");
				const effect = event.name + "_effect";
				player.addSkill(effect);
				const list = player.getStorage(effect).find(list => list[0] == target);
				if (!list) {
					player.markAuto(effect, [[target, [[name, type]]]]);
				} else {
					player.storage[effect][player.getStorage(effect).indexOf(list)] = [target, list[1].concat([[name, type]])];
				}
			}
		},
		ai: {
			order: 10,
			result: {
				target(player, target) {
					if (get.attitude(player, target) > 0) {
						return Math.max(1, target.hp) * target.countCards("h", card => target.getUseValue(card) > 0);
					}
					return -1;
				},
			},
		},
		subSkill: {
			effect: {
				audio: "zhouxuan",
				charlotte: true,
				onremove: true,
				trigger: { global: ["useCard1", "respond"] },
				filter(event, player) {
					return player.getStorage("zhouxuan_effect").some(list => list[0] == event.player);
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const target = trigger.player;
					const { card } = trigger;
					const list = player.getStorage(event.name).find(list => list[0] == target);
					player.unmarkAuto(event.name, [list]);
					if (!player.getStorage(event.name).length) {
						player.removeSkill(event.name);
					}
					if (list[1].some(([name, type]) => get.name(card) == name || get.type2(card) == type)) {
						player.logSkill(event.name, target);
						const cards = get.cards(3);
						await game.cardsGotoOrdering(cards);
						if (_status.connectMode) {
							game.broadcastAll(function () {
								_status.noclearcountdown = true;
							});
						}
						const given_map = new Map();
						while (cards.length > 0) {
							const result =
								cards.length > 1
									? await player
											.chooseButtonTarget({
												createDialog: [`丰积：请选择要分配的牌`, cards],
												selectButton: [1, Infinity],
												forced: true,
												filterTarget: true,
												ai1(button) {
													return get.value(button.link);
												},
												canHidden: true,
												ai2(target) {
													const player = get.player();
													const card = ui.selected.buttons[0].link;
													if (card) {
														return get.value(card, target) * get.attitude(player, target);
													}
													return 1;
												},
											})
											.set("allowChooseAll", true)
											.forResult()
									: await player
											.chooseTarget(`丰积：令一名角色获得${get.translation(cards)}`, true)
											.set("ai", target => {
												const { player, enemy } = get.event();
												const att = get.attitude(player, target);
												if (enemy) {
													return -att;
												} else if (att > 0) {
													return att / (1 + target.countCards("h"));
												} else {
													return att / 100;
												}
											})
											.set("enemy", get.value(cards[0], player, "raw") < 0)
											.forResult();
							if (result?.bool) {
								let links;
								if (!result.links?.length) {
									links = cards.slice();
								} else {
									links = result.links;
								}
								cards.removeArray(links);
								const [target] = result.targets;
								if (!given_map.has(target)) {
									given_map.set(target, links);
								} else {
									given_map.get(target).addArray(links);
								}
							} else {
								break;
							}
						}
						if (_status.connectMode) {
							game.broadcastAll(() => {
								delete _status.noclearcountdown;
								game.stopCountChoose();
							});
						}
						if (given_map.size) {
							await game
								.loseAsync({
									gain_list: Array.from(given_map),
									giver: player,
									animate: "draw",
								})
								.setContent("gaincardMultiple");
						}
					}
				},
				marktext: "旋",
				intro: {
					content(storage = [], player) {
						if (!storage?.length) {
							return "";
						}
						let str = `${get.translation(player)}正在和${get.translation(storage.map(item => get.translation(item[0])))}周旋中`;
						if (player == game.me || player.isUnderControl()) {
							str = "记录的角色及条件";
							for (const [target, item] of storage) {
								const names = [];
								const types = [];
								for (const [name, type] of item) {
									if (name) {
										names.add(name);
									}
									if (type) {
										types.add(type);
									}
								}
								str += `<li>${get.translation(target)}：`;
								if (names.length) {
									str += `牌名：${names.map(name => get.translation(name)).join("、")}`;
								}
								if (types.length) {
									if (names.length) {
										str += "；";
									}
									str += `类型：${types.map(type => get.translation(type)).join("、")}`;
								}
							}
						}
						return str;
					},
				},
			},
			ai: {
				charlotte: true,
				mod: {
					aiOrder(player, card, num) {
						if (
							game.hasPlayer(current => {
								if (get.attitude(player, current) <= 0) {
									return false;
								}
								return current.getStorage("zhouxuan_effect").some(item => item[0] == player && item[1].some(([name, type]) => get.name(card) == name || get.type2(card) == type));
							})
						) {
							return num + 10;
						}
					},
				},
			},
		},
	},
};

export const translate = {
	chendeng: "手杀陈登",
	chendeng_prefix: "手杀",
	zhouxuan: "周旋",
	zhouxuan_info: "出牌阶段限一次，你可以指定一名敌方角色，然后选择一个基本牌的名称或非基本牌的类型。其使用或打出下一张牌时，若此牌的名称或类型和你选择的相同，则你观看牌堆顶的三张，然后将这些牌分配给任意名角色。",
	zhouxuan_info_identity: "出牌阶段限一次，你可以指定一名其他角色，然后选择一个基本牌的名称或非基本牌的类型。其使用或打出下一张牌时，若此牌的名称或类型和你选择的相同，则你观看牌堆顶的三张牌，然后将这些牌分配给任意名角色。",
	zhouxuan_info_doudizhu: "出牌阶段限一次，你可以指定一名其他角色，然后选择一个基本牌的名称或非基本牌的类型。其使用或打出下一张牌时，若此牌的名称或类型和你选择的相同，则你观看牌堆顶的三张牌，然后将这些牌分配给任意名角色。",
	fengji: "丰积",
	fengji_info: "锁定技，回合结束时，你记录你的手牌数。回合开始时，若你的手牌数不小于你记录的手牌数，则你摸三张牌且本回合手牌上限为体力上限。",
	"#zhouxuan1": "孰为虎？孰为鹰？于吾都如棋子。",
	"#zhouxuan2": "群雄逐鹿之际，唯有洞明时势方有所成。",
	"#fengji1": "巡土田之宜，尽凿溉之利。",
	"#fengji2": "养耆育孤，视民如伤，以丰定徐州。",
	"#chendeng:die": "诸卿何患无令君乎？",
};

export const characterTitle = {
	chendeng: "雄气壮节",
};

export const characterIntro = {
	chendeng: "陈登（163—201），字元龙，下邳淮浦（今江苏涟水西）人。东汉末年将领、官员。沛相陈珪之子。为人爽朗，性格沈静，智谋过人，少年时有扶世济民之志，并且博览群书，学识渊博。二十五岁时，举孝廉，任东阳县长。虽然年轻，但他能够体察民情，抚弱育孤，深得百姓敬重。后来，徐州牧陶谦提拔他为典农校尉，主管一州农业生产。他亲自考察徐州的土壤状况，开发水利，发展农田灌溉，使汉末迭遭破坏的徐州农业得到一定程度的恢复，百姓们安居乐业，“秔稻丰积”。建安初奉使赴许，向曹操献灭吕布之策，被授广陵太守。以灭吕布有功，加伏波将军。又迁东城太守。年三十九卒。其子陈肃，魏文帝时追陈登之功，为郎中。",
};

export const rank = "a";

export const rarity = "epic";
