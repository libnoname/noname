import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	clan_yangbiao: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["clanjiannan", "clanyichi", "clanquhuo"],
		clans: ["弘农杨氏"],
	},
};

export const skill = {
	//族杨彪
	clanjiannan: {
		audio: 2,
		trigger: {
			player: "phaseUseBegin",
		},
		frequent: true,
		async content(event, trigger, player) {
			const next = player.draw(2);
			next.gaintag = [event.name];
			await next;
			player.addTempSkill("clanjiannan_effect", "phaseChange");
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
				sub: true,
			},
			effect: {
				audio: "clanjiannan",
				trigger: {
					global: ["loseAfter", "equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
				},
				onremove(player) {
					game.filterPlayer().forEach(target => target.removeGaintag("clanjiannan"));
				},
				charlotte: true,
				filter(event, player, triggername, target) {
					if (_status?.dying?.length || player.getStorage("clanjiannan_used").length > 3) {
						return false;
					}
					return true;
				},
				getIndex(event, player, triggername) {
					const targets = game.filterPlayer(target => {
						const evt = event.getl(target);
						if (!target.countCards("h") && evt?.hs?.length) {
							return true;
						}
						if (!evt?.cards2?.length || target.countCards("h", card => card.hasGaintag("clanjiannan"))) {
							return false;
						}
						if (event.name == "lose") {
							return Object.values(event.gaintag_map).flat().includes("clanjiannan");
						}
						return target.hasHistory("lose", evtx => {
							if (event != evtx.getParent()) {
								return false;
							}
							return Object.values(evtx.gaintag_map).flat().includes("clanjiannan");
						});
					});
					return targets.length;
				},
				async cost(event, trigger, player) {
					event.result = await player
						.chooseButtonTarget({
							createDialog: [
								"间难：令一名角色执行本回合未执行过的一项",
								[
									[
										["discard", "弃置两张牌"],
										["draw", "摸两张牌"],
										["recast", "重铸所有装备牌"],
										["put", "将一张锦囊牌置于牌堆顶或失去1点体力"],
									],
									"textbutton",
								],
							],
							forced: true,
							chooseds: player.getStorage("clanjiannan_used"),
							filterButton: button => {
								const link = button.link;
								return !get.event().chooseds.includes(link);
							},
							filterTarget: true,
							ai1: button => {
								const player = get.player();
								switch (button.link) {
									case "discard": {
										if (
											game.hasPlayer(target => {
												const att = get.attitude(player, target);
												return att < 0 && target.countCards("he");
											})
										) {
											return 2;
										}
										break;
									}
									case "draw": {
										return 4;
									}
									case "recast": {
										if (player.hasCard(card => get.type(card) == "equip", "he")) {
											return 3;
										}
										break;
									}
									case "put": {
										if (
											game.hasPlayer(target => {
												const att = get.attitude(player, target);
												return att < 0 && target.hp <= 1 && target.countCards("h") <= 3;
											})
										) {
											return 5;
										}
										break;
									}
								}
								return 1;
							},
							ai2: target => {
								const link = ui.selected.buttons[0]?.link,
									player = get.player(),
									att = get.attitude(player, target);
								if (!link) {
									return 0;
								}
								if (["draw", "recast"].includes(link)) {
									if (target == player) {
										return att * 3;
									}
									return att;
								}
								return -att;
							},
						})
						.forResult();
					if (event.result.bool) {
						event.result.cost_data = { link: event.result.links[0] };
					}
				},
				async content(event, trigger, player) {
					const target = event.targets[0];
					player.addTempSkill("clanjiannan_used");
					const link = event.cost_data.link;
					player.markAuto("clanjiannan_used", link);
					switch (link) {
						case "discard": {
							await target.chooseToDiscard("he", 2, true);
							break;
						}
						case "draw": {
							const next = target.draw(2);
							next.gaintag = ["clanjiannan"];
							await next;
							break;
						}
						case "recast": {
							await target.recast(
								target.getCards("he", card => target.canRecast(card) && get.type(card, player) == "equip"),
								null,
								(player, cards) => {
									let next = player.draw(cards.length);
									next.log = false;
									next.gaintag = ["clanjiannan"];
								}
							);
							break;
						}
						case "put": {
							const result2 = await target
								.chooseCard(
									"将一张锦囊牌置于牌堆顶，或失去1点体力",
									card => {
										return get.type2(card) == "trick";
									},
									"h"
								)
								.set("ai", function (card) {
									return 7 - get.value(card);
								})
								.forResult();
							if (result2.bool) {
								target.$throw(result2.cards.length);
								game.log(target, "将", result2.cards, "置于牌堆顶");
								await target.lose(result2.cards, ui.cardPile, "insert");
							} else {
								await target.loseHp();
							}
							break;
						}
					}
				},
			},
		},
	},
	clanyichi: {
		audio: 2,
		trigger: {
			player: "phaseJieshuBegin",
		},
		filter(event, player) {
			return game.hasPlayer(target => player.canCompare(target));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (card, player, target) => player.canCompare(target))
				.set("ai", target => {
					const player = get.player(),
						num = player.getHistory("useSkill", evt => ["clanjiannan", "clanjiannan_effect"].includes(evt.skill)).length;
					return num > 1 ? get.attitude(player, target) : -get.attitude(player, target);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0],
				{ bool } = await player.chooseToCompare(target).forResult(),
				num = player.getHistory("useSkill", evt => ["clanjiannan", "clanjiannan_effect"].includes(evt.skill)).length;
			if (bool && num > 0) {
				let count = 1;
				while (count < 5) {
					switch (count) {
						case 1: {
							if (target.countDiscardableCards(target, "he")) {
								await target.chooseToDiscard("he", 2, true);
							}
							break;
						}
						case 2: {
							await target.draw(2);
							break;
						}
						case 3: {
							await target.recast(target.getCards("he", card => target.canRecast(card) && get.type(card, player) == "equip"));
							break;
						}
						case 4: {
							const result2 = await target
								.chooseCard(
									"将一张锦囊牌置于牌堆顶，或失去1点体力",
									card => {
										return get.type2(card) == "trick";
									},
									"h"
								)
								.set("ai", function (card) {
									return 7 - get.value(card);
								})
								.forResult();
							if (result2.bool) {
								await target.lose(result2.cards, ui.cardPile, "insert");
								target.$throw(result2.cards.length);
								game.updateRoundNumber();
								game.log(target, "将", result2.cards, "置于牌堆顶");
							} else {
								await target.loseHp();
							}
							break;
						}
					}
					count++;
					if (count > num) {
						break;
					}
				}
			}
		},
	},
	clanquhuo: {
		audio: 2,
		clanSkill: true,
		audioname: ["clan_yangci", "clan_yangxiu", "clan_yangbiao", "clan_yangzhong"],
		trigger: {
			player: "loseAfter",
			global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		filter(event, player) {
			const evt = event.getl(player);
			if (!evt?.hs?.length) {
				return false;
			}
			const hs = evt.hs;
			if (!hs.some(card => get.type(card) == "equip" || get.name(card) == "jiu")) {
				return false;
			}
			//排除因使用、打出、弃置而失去牌的情况
			if (event.name.indexOf("lose") == 0) {
				if (event.type === "discard") {
					return false;
				}
				if (["useCard", "respond"].includes(event.getParent()?.name)) {
					return false;
				}
			}
			const history = player
				.getHistory("lose", evtx => {
					if (evtx.type == "discard") {
						return false;
					}
					const evt2 = evtx.relatedEvent || evtx.getParent();
					if (["useCard", "respond"].includes(evt2?.name)) {
						return false;
					}
					return evtx?.hs.some(card => get.type(card) == "equip" || get.name(card) == "jiu");
				})
				.map(evtx => (event.name == "lose" ? evtx : evtx.getParent()));
			return (
				history.indexOf(event) == 0 &&
				game.hasPlayer(target => {
					return target.isDamaged() && (target.hasClan("弘农杨氏") || target == player);
				})
			);
		},
		async cost(event, trigger, player) {
			const targets = game.filterPlayer(target => {
				return target.isDamaged() && (target.hasClan("弘农杨氏") || target == player);
			});
			if (!targets.length) {
				return;
			}
			if (targets.length == 1) {
				const result = await player
					.chooseBool(get.prompt2(event.skill, targets))
					.set("ai", () => {
						return get.attitude(get.player(), get.event().target) > 0;
					})
					.set("target", targets[0])
					.forResult();
				if (result.bool) {
					event.result = {
						bool: true,
						targets: targets,
					};
				}
			} else {
				event.result = await player
					.chooseTarget(get.prompt2(event.skill), (card, player, target) => {
						return target.isDamaged() && (target.hasClan("弘农杨氏") || target == player);
					})
					.set("ai", target => {
						return get.recoverEffect(target, get.player());
					})
					.forResult();
			}
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			await target.recover();
		},
	},
};

export const translate = {
	clanquhuo: "去惑",
	clanquhuo_info: "宗族技，你每回合不因使用、打出或弃置而首次失去手牌中的【酒】或装备牌后，你可以令你或一名弘农杨氏角色回复1点体力。",
	clan_yangbiao: "族杨彪",
	clan_yangbiao_prefix: "族",
	clanjiannan: "间难",
	clanjiannan_info: "出牌阶段开始时，你可以摸两张牌。若如此做，此阶段一名角色失去所有“间难”牌或最后的手牌后，若没有角色处于濒死状态，你令一名角色执行一项：1.弃置两张牌；2.摸两张牌；3.重铸所有装备牌；4.将一张锦囊牌置于牌堆顶或失去1点体力（每回合每项各限一次）。",
	clanyichi: "义叱",
	clanyichi_info: `结束阶段，你可以拼点。若你赢，没赢的角色依次执行${get.poptip("clanjiannan")}的前X个选项（X为你本回合发动${get.poptip("clanjiannan")}的次数）。`,
	"#clanjiannan1": "上既临危遘难，臣当尽节卫主。",
	"#clanjiannan2": "事君不避难，凛身危困间。",
	"#clanyichi1": "黎民重迁，动易安难，遑论宗庙社稷！",
	"#clanyichi2": "捐宗庙，弃园陵，岂是为国事者所为！",
	"#clan_yangbiao:die": "见华岳松枯，闻五色鸟啼。",
	"#clanquhuo_clan_yangbiao1": "君子曰，臣治烦去惑者，是以伏死而争。",
	"#clanquhuo_clan_yangbiao2": "杨氏累世清德，当守家风，去三惑。",
};

export const characterTitle = {
	//clan_xunshuang: "",
	clan_yangbiao: "负荷履崎岖",
};

export const rank = "b";

export const rarity = "rare";
