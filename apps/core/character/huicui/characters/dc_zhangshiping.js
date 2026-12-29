import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_zhangshiping: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["dcbinji", "dczangmao"],
	},
};

export const skill = {
	//张世平
	dcbinji: {
		audio: 2,
		trigger: { global: "roundStart" },
		filter(event, player) {
			return true;
		},
		check: () => true,
		async content(event, trigger, player) {
			await player.draw(3);
			if (!player.hasCards("he") || !game.hasPlayer(current => current != player)) {
				return;
			}
			const result = await player
				.chooseCardTarget({
					prompt: `镔济：交给至多三名其他角色各一张牌`,
					filterTarget: lib.filter.notMe,
					selectTarget: [1, 3],
					filterCard: true,
					forced: true,
					selectCard: [1, 3],
					position: "he",
					complexSelect: true,
					targetprompt() {
						const links = ui.selected.cards;
						return ["获得", get.translation(links[ui.selected.targets.length - 1])].join("<br>");
					},
					filterOk() {
						return ui.selected.cards.length == ui.selected.targets.length;
					},
					ai1(card) {
						const player = get.player();
						const num = game.countPlayer(current => current != player && get.attitude(player, current) > 0);
						if (ui.selected.cards.length >= num) {
							return 0;
						}
						return 1 / Math.max(0.1, get.value(card));
					},
					ai2(target) {
						const player = get.player();
						if (ui.selected.targets.length >= ui.selected.cards.length) {
							return 0;
						}
						let att = get.attitude(player, target);
						if (target.hasSkillTag("nogain")) {
							att /= 9;
						}
						return Math.max(4 + att, 1);
					},
				})
				.forResult();
			if (result?.bool) {
				const { cards, targets } = result;
				player.addSkill(`${event.name}_gain`);
				await game
					.loseAsync({
						gain_list: targets.map((target, i) => [target, cards[i]]),
						giver: player,
						player: player,
						cards: cards,
						gaintag: [event.name],
						animate: "giveAuto",
					})
					.setContent("gaincardMultiple");
			}
		},
		subSkill: {
			gain: {
				audio: "dcbinji",
				charlotte: true,
				forced: true,
				trigger: { global: ["loseAfter", "loseAsyncAfter", "addToExpansionAfter", "equipAfter", "addJudgeAfter", "gainAfter"] },
				getIndex(event, player) {
					return game
						.filterPlayer(target => {
							const evt = event.getl?.(target);
							return evt?.hs?.length > 0 && Object.values(evt.gaintag_map).flat().includes("dcbinji");
						})
						.sortBySeat();
				},
				filter(event, player, name, target) {
					return true;
				},
				logTarget(event, player, name, target) {
					return target;
				},
				async content(event, trigger, player) {
					const {
						targets: [target],
					} = event;
					const card = get.cardPile(card => get.subtype(card) == "equip1", void 0, "random");
					if (card) {
						await target.gain(card, "gain2");
					} else {
						target.chat("匹夫之勇，愚蠢之至！");
					}
					await player.draw();
				},
			},
		},
	},
	dczangmao: {
		audio: 2,
		enable: "phaseUse",
		usable: 3,
		map: {
			discard: ["弃置任意张方块牌，然后从牌堆或弃牌堆随机获得等量张坐骑牌", () => get.player().countDiscardableCards(get.player(), "he", { suit: "diamond" })],
			give: ["交给一名其他角色一张方块牌，然后获得其装备区一张坐骑牌", () => get.player().countCards("he", { suit: "diamond" })],
			equip: ["将一张坐骑牌置入一名其他角色装备区， 然后其交给你两张手牌", () => get.player().countCards("he", card => ["equip3", "equip4", "equip3_4"].includes(get.subtype(card)))],
		},
		chooseButton: {
			dialog(event, player) {
				const map = get.info("dczangmao").map;
				const keys = Object.keys(map);
				return ui.create.dialog("驵贸：请选择一项", [keys.map(key => [key, map[key][0]]), "textbutton"], "hidden");
			},
			filter(button) {
				const map = get.info("dczangmao").map;
				return map[button.link][1]();
			},
			check(button) {
				return Math.random();
			},
			backup(links, player) {
				return {
					audio: "dczangmao",
					position: "he",
					...(links[0] == "discard" ? {} : { lose: false, discard: false, delay: false }),
					check(card) {
						return 6 - get.value(card);
					},
					...{
						discard: {
							filterCard(card, player) {
								return get.suit(card) == "diamond" && lib.filter.cardDiscardable(card, player, "dczangmao");
							},
							selectCard: [1, Infinity],
							async content(event, trigger, player) {
								const { cards } = event;
								const gain = [];
								while (gain.length < cards.length) {
									const card = get.cardPile(card => ["equip3", "equip4", "equip3_4"].includes(get.subtype(card)) && !gain.includes(card), void 0, "random");
									if (card) {
										gain.push(card);
									} else {
										break;
									}
								}
								if (gain.length) {
									await player.gain(gain, "gain2");
								} else {
									player.chat("塞翁失马，焉知非福");
								}
							},
						},
						give: {
							filterCard: { suit: "diamond" },
							filterTarget: lib.filter.notMe,
							async content(event, trigger, player) {
								const { cards, target } = event;
								await player.give(cards, target);
								if (target.countGainableCards(player, "e", card => ["equip3", "equip4", "equip3_4"].includes(get.subtype(card)))) {
									await player.gainPlayerCard(target, "e", true).set("filterButton", button => ["equip3", "equip4", "equip3_4"].includes(get.subtype(button.link)));
								} else {
									player.chat("其真无马邪？");
								}
							},
							ai: {
								result: {
									target: 1,
								},
							},
						},
						equip: {
							filterCard(card, player) {
								return ["equip3", "equip4", "equip3_4"].includes(get.subtype(card));
							},
							filterTarget(card, player, target) {
								return target != player && target.canEquip(ui.selected.cards[0], true);
							},
							async content(event, trigger, player) {
								const { cards, target } = event;
								player.$giveAuto(cards, target, false);
								await target.equip(cards[0]);
								const cardsx = target.getGainableCards(player, "h");
								if (cardsx?.length) {
									await target.chooseToGive({
										target: player,
										position: "h",
										selectCard: 2,
										forced: true,
									});
								} else {
									player.chat("其真不知马也！");
								}
							},
							ai: {
								result: {
									target: -1,
								},
							},
						},
					}[links[0]],
				};
			},
			prompt(links, player) {
				return `驵贸：${get.info("dczangmao").map[links[0]][0]}`;
			},
		},
		subSkill: {
			backup: {},
		},
		ai: {
			order: 6,
			result: {
				player: 1,
			},
		},
	},
};

export const translate = {
	dc_zhangshiping: "新杀张世平",
	dc_zhangshiping_prefix: "新杀",
	dcbinji: "镔济",
	dcbinji_info: "每轮开始时，你可以摸三张牌，然后交给至多三名其他角色各一张牌。当这些角色失去这些牌后，其从牌堆或弃牌堆中随机获得一张武器牌，然后你摸一张牌。",
	dczangmao: "驵贸",
	dczangmao_info: "出牌阶段限三次，你可以：1.弃置任意张方块牌，然后从牌堆或弃牌堆随机获得等量张坐骑牌；2、交给一名其他角色一张方块牌，然后获得其装备区一张坐骑牌；3、将一张坐骑牌置入一名其他角色装备区， 然后其交给你两张手牌。",
	"#dcbinji1": "好铁锻成好兵器，保准能捅贼将一万个窟隆！",
	"#dcbinji2": "这铁好啊，硬的像虎骨，韧的像龙筋！",
	"#dczangmao1": "不才走南闯北，做得些贩马生意。",
	"#dczangmao2": "幽州驹、冀州马，铜钱换马，童叟无欺！",
	"#dc_zhangshiping:die": "什么？玄德奔南走了？",
};

export const characterTitle = {
	dc_zhangshiping: "慷赀桃园",
};

export const rank = "bp";

export const rarity = "rare";
