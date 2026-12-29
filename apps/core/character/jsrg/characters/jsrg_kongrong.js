import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_kongrong: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["jsrg_new_lirang", "jsrg_new_zhengyi"],
		dieAudios: ["kongrong"],
	},
};

export const skill = {
	//孔融
	jsrglirang: {
		audio: "splirang",
		trigger: { global: "phaseDrawBegin" },
		filter(event, player) {
			return event.player != player && player.countCards("he") > 1;
		},
		async cost(event, trigger, player) {
			const { player: target } = trigger;
			event.result = await player
				.chooseCard(get.prompt(event.name.slice(0, -5), target), "你可以选择两张牌，将这些牌交给该角色。若如此做，你获得其本回合弃牌阶段弃置的所有牌。", 2, "he")
				.set("ai", card => {
					const { player, target, give } = get.event();
					if (!give) {
						return 0;
					}
					return target.getUseValue(card) - player.getUseValue(card) + 0.5;
				})
				.set("give", get.attitude(player, target) > 0)
				.set("target", target)
				.forResult();
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const { player: target } = trigger,
				{ cards, name } = event;
			player.tempBanSkill(name, "roundStart");
			await player.give(cards, target);
			player.addTempSkill("jsrglirang_record", "roundStart");
			player.addTempSkill("jsrglirang_given");
			player.markAuto("jsrglirang_record", [target]);
		},
		subSkill: {
			record: {
				charlotte: true,
				onremove: true,
				intro: { content: "本轮〖礼让〗目标：$" },
			},
			given: {
				audio: "splirang",
				getCards(event, player) {
					const cards = [];
					event.player.getHistory("lose", evt => {
						if (evt.type == "discard" && evt.getParent("phaseDiscard") == event) {
							cards.addArray(evt.cards2.filterInD("d"));
						}
					});
					return cards;
				},
				trigger: { global: "phaseDiscardEnd" },
				filter(event, player) {
					return get.info("jsrglirang_given").getCards(event, player).length;
				},
				charlotte: true,
				prompt2(event, player) {
					const cards = get.info("jsrglirang_given").getCards(event, player);
					return "获得" + get.translation(cards);
				},
				async content(event, trigger, player) {
					await player.gain({
						cards: get.info(event.name).getCards(trigger, player),
						animate: "gain2",
					});
				},
			},
		},
	},
	jsrgzhengyi: {
		trigger: { player: "damageBegin4" },
		filter(event, player) {
			const list = player.getStorage("jsrglirang_record");
			if (!list.length) {
				return false;
			}
			return (
				game
					.getGlobalHistory(
						"everything",
						evt => {
							return evt.name == "damage" && evt.player == player;
						},
						event
					)
					.indexOf(event) == 0 && list.some(i => i.isIn())
			);
		},
		direct: true,
		async content(event, trigger, player) {
			const targets = player.getStorage("jsrglirang_record").filter(i => i.isIn());
			let target2;
			while (targets.length) {
				const target = targets.shift();
				const { bool } = await target
					.chooseBool("是否对" + get.translation(player) + "发动【争义】？", "将此" + (trigger.source ? "来源为" + get.translation(trigger.source) : "无来源") + "的" + trigger.num + "点伤害转移给你")
					.set("ai", () => {
						return _status.event.bool;
					})
					.set("bool", get.damageEffect(player, trigger.source, target) > get.damageEffect(target, trigger.source, target))
					.forResult();
				if (bool) {
					target2 = target;
					break;
				}
			}
			if (!target2?.isIn()) {
				return;
			}
			target2.logSkill("jsrgzhengyi", player);
			trigger.cancel();
			await target2.damage(trigger.source, trigger.nature, trigger.num).set("card", trigger.card).set("cards", trigger.cards);
		},
		ai: { combo: "jsrglirang" },
	},
	jsrg_new_lirang: {
		audio: "jsrglirang",
		trigger: {
			global: "roundStart",
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), [1, 2], lib.filter.notMe)
				.set("ai", target => {
					return get.attitude(get.player(), target);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const { targets, name } = event;
			const cards = get.cards(4);
			await game.cardsGotoOrdering(cards);
			await player.showCards(cards, `${get.translation(player)}发动了【礼让】`, true);
			for (const target of targets) {
				const gains = cards.filterInD();
				if (!gains.length) {
					continue;
				}
				const result = await target
					.chooseButton(["礼让：获得任意张牌", gains], [1, Infinity])
					.set("ai", button => {
						if (!ui.selected.buttons.length) {
							return get.value(button.link);
						}
						const { player, gains } = get.event();
						if (gains.length <= ui.selected.buttons.length + 1) {
							return 0;
						}
						return get.value(button.link);
					})
					.set("complexSelect", true)
					.set("gains", gains)
					.forResult();
				if (result?.bool && result.links?.length) {
					await target.gain(result.links, "gain2");
				}
			}
			const gains = cards.filterInD();
			if (gains?.length) {
				await player.gain(gains, "gain2");
			}
			game.countPlayer2(current => current.removeTip(name), true);
			const [minChar, maxChar] = get.info("jsrg_new_zhengyi").getLirangList();
			if (minChar?.isIn()) {
				minChar.addTip(name, `${get.translation(name)} 唯一最少`);
				minChar.when({ global: "roundEnd" }).step(async (event, trigger, player) => {
					player.removeTip(name);
				});
			}
			if (maxChar?.isIn()) {
				maxChar.addTip(name, `${get.translation(name)} 唯一最多`);
				maxChar.when({ global: "roundEnd" }).step(async (event, trigger, player) => {
					player.removeTip(name);
				});
			}
		},
	},
	jsrg_new_zhengyi: {
		audio: "zhengyi",
		getLirangList() {
			let min = 114514,
				max = 0,
				minChar,
				maxChar;
			game.countPlayer2(current => {
				let num = 0;
				game.getRoundHistory("everything", evt => {
					if (evt.name != "gain" || evt.player != current || evt.getParent().name != "jsrg_new_lirang" || !evt?.cards?.length) {
						return false;
					}
					num += evt.cards.length;
				});
				if (num === 0) {
					return false;
				}
				if (num == max) {
					maxChar = null;
				}
				if (num > max) {
					maxChar = current;
					max = num;
				}
				if (num == min) {
					minChar = null;
				}
				if (num < min) {
					minChar = current;
					min = num;
				}
			}, true);
			return [minChar, maxChar];
		},
		global: "jsrg_new_zhengyi_global",
		subSkill: {
			global: {
				trigger: {
					global: "damageBegin3",
				},
				filter(event, player) {
					const [minChar, maxChar] = get.info("jsrg_new_zhengyi").getLirangList();
					if (event.player != minChar || player != maxChar) {
						return false;
					}
					return (
						game
							.getGlobalHistory(
								"everything",
								evt => {
									return evt.name == "damage" && evt.player == event.player;
								},
								event
							)
							.indexOf(event) == 0
					);
				},
				check(event, player) {
					return get.damageEffect(player, event.source, player, event.nature) > get.damageEffect(event.player, event.source, player, event.nature);
				},
				prompt2(event) {
					return `代替其承受即将受到的${event.num}点伤害`;
				},
				logTarget: "player",
				async content(event, trigger, player) {
					trigger.cancel();
					const next = player.damage(trigger.source, trigger.nature, trigger.num);
					next.set("card", trigger.card);
					next.set("cards", trigger.cards);
					await next;
				},
			},
		},
		ai: { combo: "jsrglirang" },
	},
};

export const translate = {
	jsrg_kongrong: "起孔融",
	jsrg_kongrong_prefix: "起",
	jsrglirang: "礼让",
	jsrglirang_info: "每轮限一次。其他角色的摸牌阶段开始时，你可以交给其两张牌。然后此回合的弃牌阶段结束时，你可以获得所有其于此阶段因弃置进入弃牌堆的牌。",
	jsrgzhengyi: "争义",
	jsrgzhengyi_info: `当你每回合首次受到伤害时，本轮因${get.poptip("jsrglirang")}得到过牌的其他角色可以将此伤害转移给其。`,
	jsrg_new_lirang: "礼让",
	jsrg_new_lirang_info: "每轮开始时，你可选择至多两名其他角色并亮出牌堆顶四张牌，这些角色可以依次获得其中任意张牌，然后你获得剩余牌。",
	jsrg_new_zhengyi: "争义",
	jsrg_new_zhengyi_info: `本轮因${get.poptip("jsrg_new_lirang")}获得牌唯一最少的角色每回合首次受到伤害时，本轮因${get.poptip("jsrg_new_lirang")}获得牌唯一最多的角色可以将此伤害转移给其。`,
};

export const characterTitle = {
	jsrg_kongrong: "北海太守",
};

export const rank = "c";

export const rarity = "junk";
