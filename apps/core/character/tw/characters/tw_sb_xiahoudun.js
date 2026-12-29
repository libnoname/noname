import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_sb_xiahoudun: {
		sex: "male",
		group: "wei",
		hp: 4,
		maxHp: 4,
		hujia: 1,
		skills: ["twsbganglie", "twsbqingjian"],
		dieAudios: ["sb_xiahoudun"],
		names: "夏侯|惇",
	},
};

export const skill = {
	//tw谋夏侯惇
	twsbganglie: {
		audio: "sbganglie",
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			if (!event.twsbganglie_enabledTargets) {
				return false;
			}
			return game.hasPlayer(current => {
				return lib.skill.twsbganglie.filterTarget(null, player, current);
			});
		},
		onChooseToUse(event) {
			if (game.online || event.type !== "phase") {
				return;
			}
			const player = event.player;
			const chosen = player
				.getAllHistory("useSkill", evt => evt.skill === "twsbganglie")
				.reduce((list, evt) => {
					if (evt.targets) {
						return list.addArray(evt.targets);
					}
				}, []);
			let targets = player
				.getAllHistory("damage", evt => evt.source && evt.source.isIn())
				.map(evt => evt.source)
				.unique();
			targets.removeArray(chosen);
			event.set("twsbganglie_enabledTargets", targets);
		},
		filterTarget(card, player, target) {
			return get.event().twsbganglie_enabledTargets.includes(target);
		},
		selectTarget: [1, Infinity],
		async content(event, trigger, player) {
			await event.target.damage(2);
		},
		ai: {
			order: 6,
			result: {
				target: -2,
			},
		},
	},
	twsbqingjian: {
		audio: "sbqingjian",
		trigger: {
			global: ["loseAfter", "cardsDiscardAfter", "loseAsyncAfter", "equipAfter"],
		},
		forced: true,
		locked: false,
		filter(event, player) {
			if (player.getExpansions("twsbqingjian").length >= Math.max(1, player.getHp() + 1)) {
				return false;
			}
			if (event.name !== "cardsDiscard") {
				if (event.position !== ui.discardPile) {
					return false;
				}
				if (
					!game.hasPlayer(current => {
						const evt = event.getl(current);
						return evt.cards?.someInD("od");
					})
				) {
					return false;
				}
			} else {
				const evt = event.getParent();
				if (evt.relatedEvent && evt.relatedEvent.name === "useCard") {
					return false;
				}
			}
			return true;
		},
		group: "twsbqingjian_give",
		async content(event, trigger, player) {
			let cards = trigger.cards.filterInD("od").slice();
			const maxNum = Math.max(1, player.getHp() + 1);
			const myLen = player.getExpansions("twsbqingjian").length,
				cardsLen = trigger.cards.length;
			const num = Math.min(cardsLen, maxNum - myLen);
			if (num > 0) {
				cards = cards.randomGets(num);
			}
			const next = player.addToExpansion(cards, "gain2");
			next.gaintag.add("twsbqingjian");
			await next;
		},
		marktext: "俭",
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
		subSkill: {
			give: {
				audio: "sbqingjian",
				trigger: { player: "phaseUseEnd" },
				filter(event, player) {
					return player.getExpansions("twsbqingjian").length > 0;
				},
				async cost(event, trigger, player) {
					if (_status.connectMode) {
						game.broadcastAll(() => {
							_status.noclearcountdown = true;
						});
					}
					const given_map = {},
						targets = [],
						expansions = player.getExpansions("twsbqingjian");
					do {
						const result =
							expansions.length > 1
								? await player
										.chooseButtonTarget({
											createDialog: [`清俭：请选择要分配的牌`, expansions],
											selectButton: [1, Infinity],
											filterTarget: true,
											ai1(button) {
												return get.value(button.link);
											},
											canHidden: true,
											complexSelect: true,
											ai2(target) {
												const att = get.attitude(get.player(), target);
												if (get.value(ui.selected.buttons[0]?.link, player, "raw") < 0) {
													return Math.max(0.01, 100 - att);
												} else if (att > 0) {
													return Math.max(0.1, att / Math.sqrt(2 + target.countCards("h")));
												} else {
													return Math.max(0.01, (100 + att) / 200);
												}
											},
										})
										.forResult()
								: await player
										.chooseTarget(`清俭：是否令一名角色获得${get.translation(expansions)}？`)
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
										.set("enemy", get.value(expansions[0], player, "raw") < 0)
										.forResult();
						if (result?.bool) {
							if (!result.links?.length) {
								result.links = expansions.slice(0);
							}
							expansions.removeArray(result.links);
							let id = result.targets[0]?.playerid;
							if (!given_map[id]) {
								given_map[id] = [];
							}
							given_map[id].addArray(result.links);
							targets.addArray(result.targets);
						} else {
							break;
						}
					} while (expansions.length > 0);
					if (_status.connectMode) {
						game.broadcastAll(() => {
							delete _status.noclearcountdown;
							game.stopCountChoose();
						});
					}
					event.result = {
						bool: targets.length,
						targets: targets?.sortBySeat(),
						cost_data: given_map,
					};
				},
				async content(event, trigger, player) {
					const gain_list = [],
						given_map = event.cost_data;
					for (const i in given_map) {
						const source = (_status.connectMode ? lib.playerOL : game.playerMap)[i];
						gain_list.push([source, given_map[i]]);
						game.log(source, "获得了", given_map[i]);
					}
					await game
						.loseAsync({
							gain_list,
							giver: player,
							animate: "gain2",
						})
						.setContent("gaincardMultiple");
				},
			},
		},
	},
};

export const translate = {
	tw_sb_xiahoudun: "TW谋夏侯惇",
	tw_sb_xiahoudun_prefix: "TW谋",
	twsbganglie: "刚烈",
	twsbganglie_info: "出牌阶段限一次。你可以选择任意名本局游戏对你造成过伤害且你未以此法选择过的角色，你对其造成2点伤害。",
	twsbqingjian: "清俭",
	twsbqingjian_info: "锁定技。①当有一张牌不因使用而进入弃牌堆后，若你的“清俭”数小于X，你将此牌置于你的武将牌上，称为“清俭”（X为你的体力值+1，且至少为1）。②出牌阶段结束时，你将所有“清俭”分配给任意角色。",
};

export const characterTitle = {
	tw_sb_xiahoudun: "独眼的罗刹",
};

export const rank = "b";

export const rarity = "rare";
