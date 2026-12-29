import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_lifeng: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["oljiyun", "olshuliang"],
	},
};

export const skill = {
	//OL李丰
	oljiyun: {
		audio: 2,
		trigger: {
			player: "phaseZhunbeiBegin",
			global: "useCardAfter",
		},
		filter(event, player) {
			if (event.name == "phaseZhunbei") {
				return true;
			}
			return (
				event.player.hasHistory("lose", evt => {
					const evtx = evt.relatedEvent || evt.getParent();
					if (evtx != event) {
						return false;
					}
					return Object.values(evt.gaintag_map).flat().includes("oljiyun_effect");
				}) && player.getExpansions("oljiyun")?.length < 3
			);
		},
		async cost(event, trigger, player) {
			if (trigger.name == "phaseZhunbei") {
				const max = Math.max(1, player.getExpansions(event.skill).length);
				event.result = await player
					.chooseTarget(`###${get.prompt(event.skill)}###令至多${get.cnNumber(max)}名角色各摸一张牌`, [1, max])
					.set("ai", target => {
						const player = get.player();
						return get.effect(target, { name: "draw" }, player, player);
					})
					.forResult();
			} else {
				let cards = [];
				trigger.player.checkHistory("lose", evt => {
					if ((evt.relatedEvent || evt.getParent()) != trigger) {
						return false;
					}
					//还原下OL神必结算
					cards.addArray(evt.cards.filter(card => evt.gaintag_map[card.cardid]?.includes("oljiyun_effect") && ["e", "o", "d"].includes(get.position(card))));
				});
				if (cards.length > 3 - player.getExpansions(event.skill).length) {
					const num = 3 - player.getExpansions(event.skill).length;
					const result = await player
						.chooseCardButton(`集运：请将${num}张牌作为「粮」置于武将牌上`, cards, num, true)
						.set("ai", button => {
							return get.buttonValue(button);
						})
						.forResult();
					cards = result.links;
				}
				if (!cards.length) {
					return;
				} else {
					event.result = {
						bool: true,
						cost_data: cards,
					};
				}
			}
		},
		async content(event, trigger, player) {
			if (trigger.name == "phaseZhunbei") {
				const targets = event.targets?.sortBySeat();
				for (const target of targets) {
					await target.draw("nodelay").set("gaintag", ["oljiyun_effect"]);
				}
				await game.delayx();
			} else {
				const cards = event.cost_data;
				await player.addToExpansion(cards, "gain2").set("gaintag", ["oljiyun"]);
			}
		},
		marktext: "粮",
		intro: {
			name: "粮（集运）",
			markcount: "expansion",
			content: "expansion",
		},
		onremove: true,
		group: ["oljiyun_init"],
		subSkill: {
			init: {
				audio: "oljiyun",
				trigger: {
					player: "enterGame",
					global: "phaseBefore",
				},
				filter(event, player) {
					return event.name != "phase" || game.phaseNumber == 0;
				},
				forced: true,
				async content(event, trigger, player) {
					const cards = [];
					for (const type of ["basic", "trick", "equip"]) {
						const card = get.cardPile2(cardx => get.type2(cardx) === type && !cards.includes(cardx));
						if (card) {
							cards.push(card);
						}
					}
					if (cards.length) {
						player.addToExpansion({ cards, animate: "gain2", gaintag: ["oljiyun"] });
					}
				},
			},
		},
	},
	olshuliang: {
		audio: 2,
		enable: ["chooseToUse", "chooseToRespond"],
		hiddenCard(player, name) {
			if (player.getExpansions("oljiyun").some(card => card.name == name)) {
				return true;
			}
		},
		filter(event, player) {
			if (event.responded || event.olshuliang) {
				return false;
			}
			return player.getExpansions("oljiyun").some(card => event.filterCard(card, player, event));
		},
		usable: 1,
		chooseButton: {
			dialog(event, player) {
				return ui.create.dialog("输粮", player.getExpansions("oljiyun"), "hidden");
			},
			filter(button, player) {
				const evt = _status.event.getParent();
				return evt.filterCard(button.link, player, evt);
			},
			check(button) {
				const card = button.link,
					player = get.player();
				if (get.event().getParent().type != "phase") {
					return 1;
				}
				return player.getUseValue(card);
			},
			backup(links, player) {
				return {
					audio: "olshuliang",
					filterCard(card) {
						return card === lib.skill.olshuliang_backup.card;
					},
					selectCard: -1,
					viewAs: links[0],
					card: links[0],
					position: "x",
				};
			},
			prompt(links, player) {
				return "输粮：请选择" + get.translation(links[0]) + "的目标";
			},
		},
		ai: {
			combo: "oljiyun",
			effect: {
				target(card, player, target, effect) {
					if (get.tag(card, "respondShan")) {
						return 0.7;
					}
					if (get.tag(card, "respondSha")) {
						return 0.7;
					}
				},
			},
			order: 9,
			respondShan: true,
			respondSha: true,
			result: {
				player(player) {
					if (_status.event.dying) {
						return get.attitude(player, _status.event.dying);
					}
					return 1;
				},
			},
		},
		group: ["olshuliang_allocate"],
		subSkill: {
			backup: { audio: "olshuliang" },
			allocate: {
				audio: "olshuliang",
				trigger: { player: "phaseJieshuBegin" },
				filter(event, player) {
					return player.getExpansions("oljiyun").length > 0;
				},
				async cost(event, trigger, player) {
					const cards = player.getExpansions("oljiyun");
					event.result = await player
						.chooseBool()
						.set("createDialog", [`###${get.prompt(event.skill)}###将任意张「集运」牌分配给至多等量角色`, cards])
						.set("ai", () => {
							return true;
						})
						.forResult();
				},
				async content(event, trigger, player) {
					if (_status.connectMode) {
						game.broadcastAll(() => (_status.noclearcountdown = true));
					}
					const cards = player.getExpansions("oljiyun"),
						map = {};
					while (cards.length) {
						const result = await player
							.chooseButtonTarget({
								createDialog: [`集运：请选择要分配的牌和目标`, cards],
								forced: Object.keys(map).length == 0,
								selectButton: [1, cards.length],
								cardsx: cards,
								map: map,
								filterTarget: true,
								ai1(button) {
									if (get.event().cardsx.length < 2) {
										return false;
									}
									const { player, map } = get.event();
									return Math.max(
										...game.filterPlayer().map(target => {
											return [...ui.selected.cards, button.link, ...(map[target.playerid] || [])].reduce((sum, card) => {
												return get.value(card, target) * get.attitude(player, target);
											}, 0);
										})
									);
								},
								ai2(target) {
									const player = get.player();
									const card = ui.selected.buttons[0].link;
									if (card) {
										return get.value(card, target) * get.attitude(player, target);
									}
									return 0;
								},
							})
							.forResult();
						if (result?.bool && result.targets?.length && result.links?.length) {
							cards.removeArray(result.links);
							const id = result.targets[0].playerid;
							if (!map[id]) {
								map[id] = [];
							}
							map[id].addArray(result.links);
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
					if (Object.keys(map).length) {
						const gain_list = [];
						for (const i in map) {
							const source = (_status.connectMode ? lib.playerOL : game.playerMap)[i];
							player.line(source, "green");
							gain_list.push([source, map[i]]);
							game.log(source, "获得了", map[i]);
						}
						await game
							.loseAsync({
								gain_list: gain_list,
								giver: player,
								animate: "gain2",
							})
							.setContent("gaincardMultiple");
					}
				},
			},
		},
	},
};

export const translate = {
	ol_lifeng: "OL李丰",
	ol_lifeng_prefix: "OL",
	oljiyun: "集运",
	oljiyun_effect: "集运",
	oljiyun_info: "①游戏开始时，你将牌堆中三张类别不同的牌称为「粮」置于你的武将牌上。②准备阶段，你可令至多X名角色各摸一张牌（X为你拥有的「粮」数且至少为1），这些角色使用其因此获得的牌结算完成后，若你拥有的「粮」数小于3，则你将此牌对应的实体牌称为「粮」置于你的武将牌上。",
	olshuliang: "输粮",
	olshuliang_info: "①每回合限一次，你可使用或打出一张「粮」。②结束阶段，你可将任意「粮」交给至多等量角色。",
	"#oljiyun1": "父督永安险，儿护粮秣安。",
	"#oljiyun2": "明修江州仓，暗筑剑阁道。",
	"#olshuliang1": "三军征伐在前，吾等勠力于后。",
	"#olshuliang2": "不求史册载吾名，但记此粮抵阴平。",
	"#ol_lifeng:die": "惟望否可复通，逝可复还。",
};

export const characterTitle = {
	ol_lifeng: "继责尽任",
};

export const rank = "b";

export const rarity = "rare";
