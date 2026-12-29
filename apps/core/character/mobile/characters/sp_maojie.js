import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_maojie: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["bingqing", "yingfeng"],
	},
};

export const skill = {
	//毛玠
	bingqing: {
		init(player, skill) {
			player.addSkill(skill + "_mark");
		},
		onremove(player, skill) {
			player.removeSkill(skill + "_mark");
		},
		audio: 2,
		trigger: { player: "useCardAfter" },
		filter(event, player) {
			const evt = event.getParent("phaseUse");
			if (!evt?.player || evt.player != player) {
				return false;
			}
			const suit = get.suit(event.card);
			if (!lib.suit.includes(suit)) {
				return false;
			}
			if (
				player
					.getHistory("useCard", evtx => {
						return evtx.getParent("phaseUse") == evt && get.suit(evtx.card) == suit;
					})
					.indexOf(event) != 0
			) {
				return false;
			}
			return Array.from({ length: 3 })
				.map((_, i) => i + 2)
				.includes(
					player
						.getHistory(
							"useCard",
							evtx => {
								return evtx.getParent("phaseUse") == evt && lib.suit.includes(get.suit(evtx.card));
							},
							event
						)
						.reduce((list, evtx) => list.add(get.suit(evtx.card)), []).length
				);
		},
		async cost(event, trigger, player) {
			const evt = trigger.getParent("phaseUse");
			const num = player
				.getHistory(
					"useCard",
					evtx => {
						return evtx.getParent("phaseUse") == evt && lib.suit.includes(get.suit(evtx.card));
					},
					trigger
				)
				.reduce((list, evtx) => list.add(get.suit(evtx.card)), []).length;
			let prompt, filterTarget, ai;
			switch (num) {
				case 2:
					prompt = "令一名角色摸两张牌";
					filterTarget = function (card, player, target) {
						return true;
					};
					ai = function (target) {
						const player = get.player();
						let att = get.attitude(player, target);
						if (target.hasSkill("nogain")) {
							att /= 10;
						}
						return att / Math.sqrt(Math.min(5, 1 + target.countCards("h")));
					};
					break;
				case 3:
					prompt = "弃置一名角色区域内的一张牌";
					filterTarget = function (card, player, target) {
						return target.hasCard(function (card) {
							return lib.filter.canBeDiscarded(card, player, target);
						}, "hej");
					};
					ai = function (target) {
						const player = get.player();
						return get.effect(target, { name: "guohe_copy" }, player, player);
					};
					break;
				case 4:
					prompt = "对一名其他角色造成1点伤害";
					filterTarget = function (card, player, target) {
						return target != player;
					};
					ai = function (target) {
						const player = get.player();
						return get.damageEffect(target, player, player);
					};
					break;
				default:
					event.result = { bool: false };
					return;
			}
			let result = await player.chooseTarget(get.prompt(event.skill), prompt, filterTarget).set("ai", ai).forResult();
			result.cost_data = num;
			event.result = result;
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			switch (event.cost_data) {
				case 2:
					await target.draw(2);
					break;
				case 3:
					await player.discardPlayerCard(target, true, "hej");
					break;
				case 4:
					await target.damage();
					break;
			}
		},
		subSkill: {
			mark: {
				init(player, skill) {
					const evt = get.event().getParent("phaseUse");
					if (!evt?.player || evt.player != player) {
						return;
					}
					const suits = player
						.getHistory("useCard", evtx => evtx.getParent("phaseUse") == evt && lib.suit.includes(get.suit(evtx.card)))
						.map(evtx => get.suit(evtx.card))
						.toUniqued();
					if (suits.length) {
						player.markAuto(skill, suits);
						player.addTip(
							skill,
							`${get.translation(skill)} ${player
								.getStorage(skill)
								.sort((a, b) => lib.suit.indexOf(b) - lib.suit.indexOf(a))
								.reduce((str, suit) => str + get.translation(suit), "")}`
						);
					}
				},
				charlotte: true,
				onremove(player, skill) {
					delete player.storage[skill];
					player.removeTip(skill);
				},
				trigger: { player: ["useCard1", "phaseUseAfter"] },
				filter(event, player) {
					if (event.name == "phaseUse") {
						return true;
					}
					const evt = event.getParent("phaseUse");
					if (!evt?.player || evt.player != player) {
						return false;
					}
					const suit = get.suit(event.card);
					if (!lib.suit.includes(suit)) {
						return false;
					}
					return true;
				},
				forced: true,
				popup: false,
				firstDo: true,
				async content(event, trigger, player) {
					if (trigger.name == "phaseUse") {
						delete player.storage[event.name];
						player.removeTip(event.name);
						player.unmarkSkill(event.name);
					} else {
						player.markAuto(event.name, [get.suit(trigger.card)]);
						player.addTip(
							event.name,
							`${get.translation(event.name)} ${player
								.getStorage(event.name)
								.sort((a, b) => lib.suit.indexOf(b) - lib.suit.indexOf(a))
								.reduce((str, suit) => str + get.translation(suit), "")}`
						);
					}
				},
				intro: { content: "本阶段已使用$花色" },
			},
		},
	},
	yingfeng: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (card, player, target) => {
					return !target.hasSkill("yingfeng_mark");
				})
				.set("ai", target => {
					const player = get.player();
					let att = get.attitude(player, target);
					if (att <= 0) {
						return 0;
					}
					let eff = 0.1;
					const preTarget = game.findPlayer(current => {
						return current != target && current.hasSkill("yingfeng_mark");
					});
					if (preTarget) {
						if (get.attitude(player, preTarget) < 0) {
							eff += 4;
						} else if (preTarget.hasValueTarget({ name: "sha" }, false) && !preTarget.hasValueTarget({ name: "sha" })) {
							eff -= 3;
						}
					}
					if (target.hasValueTarget({ name: "sha" }, false) && !target.hasValueTarget({ name: "sha" })) {
						eff += 3;
					}
					if (player == target) {
						att *= 1.2;
					}
					return 0.01 + att * eff;
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			target.addAdditionalSkill("yingfeng_" + player.playerid, "yingfeng_mark");
			game.countPlayer(current => {
				if (current != target && current.hasSkill("yingfeng_mark")) {
					current.removeSkill("yingfeng_mark");
					current.removeAdditionalSkill("yingfeng_" + player.playerid);
				}
			});
		},
		subSkill: {
			mark: {
				charlotte: true,
				mark: true,
				marktext: "奉",
				mod: {
					targetInRange: () => true,
				},
				intro: { content: "使用牌无距离限制" },
			},
		},
	},
};

export const translate = {
	sp_maojie: "毛玠",
	bingqing: "秉清",
	bingqing_info: "当你于出牌阶段内使用的牌结算完毕后，若你于本阶段内此前使用的所有牌的花色与此牌花色均不相同，则你可根据X的值执行对应效果：为2，你令一名角色摸两张牌；为3，你弃置一名角色区域内的一张牌；为4，你对一名其他角色造成1点伤害。（X为你于本阶段内此前使用的所有牌包含的花色数+1）",
	yingfeng: "迎奉",
	yingfeng_info: "准备阶段，你可以令一名角色获得“奉”标记并移除场上所有其他的“奉”标记。有“奉”标记的角色使用牌没有距离限制。",
	"#bingqing1": "常怀圣言，以是自励。",
	"#bingqing2": "身受贵宠，不忘初心。",
	"#yingfeng1": "公内奉天子，外令诸侯，则天下可定。",
	"#yingfeng2": "公怀奉君之心，则民有安固之志。",
	"#sp_maojie:die": "废立大事，公不可不慎……",
};

export const characterTitle = {
	sp_maojie: "清公素履",
};

export const rank = "a";

export const rarity = "legend";
