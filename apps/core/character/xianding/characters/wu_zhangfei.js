import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	wu_zhangfei: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["dczisheng", "dcxianlve", "dchaoxian"],
	},
};

export const skill = {
	//武废
	dczisheng: {
		getNumber(card) {
			if (get.is.convertedCard(card)) {
				return card.cards.reduce((num, card) => num + get.number(card, false), 0);
			}
			if (typeof get.number(card, false) === "number") {
				return get.number(card, false);
			}
			return null;
		},
		getNum(event, player, target) {
			if (event.type === "gain" || event.name === "gain") {
				const cards1 = event.getl?.(target)?.cards2 || [];
				const cards2 = event.getg?.(player) || [];
				const num1 = target.getHp();
				const num2 = cards2.filter(card => cards1.includes(card)).length;
				return Math.min(num1, num2);
			} else {
				const num1 = target.getHp();
				const num2 = event.getl?.(target)?.cards2?.length || 0;
				return Math.min(num1, num2);
			}
		},
		audio: 2,
		trigger: { player: "useCard" },
		filter(event, player) {
			const number = get.info("dczisheng").getNumber(event.card);
			return typeof number === "number" && number > 3 && number % 3 === 0;
		},
		prompt2: "从牌堆中随机三张点数为3的牌中选择一张获得",
		async content(event, trigger, player) {
			const cards = Array.from(ui.cardPile.childNodes)
				.filter(card => get.number(card) === 3)
				.randomGets(3);
			if (cards.length) {
				const result = await player
					.chooseButton({
						createDialog: ["恣胜：获得其中一张牌", cards],
						forced: true,
						ai(button) {
							return player.getUseValue(button.link);
						},
					})
					.forResult();
				if (result?.bool && result.links?.length) {
					await player.gain({ cards: result.links, animate: "draw" });
				}
			} else {
				player.popup("杯具");
			}
		},
		group: "dczisheng_dam",
		subSkill: {
			dam: {
				audio: "dczisheng",
				trigger: {
					player: "gainAfter",
					global: ["loseAfter", "loseAsyncAfter"],
				},
				getIndex(event, player) {
					if (event.type === "gain" || event.name === "gain") {
						return game
							.filterPlayer(current => {
								if (player === current) {
									return false;
								}
								const cards1 = event.getl?.(current)?.cards2;
								const cards2 = event.getg?.(player);
								return cards2?.containsSome(...cards1);
							})
							.sortBySeat();
					} else {
						if (event.type !== "discard") {
							return 0;
						}
						if ((event.discarder || event.getParent(2)?.player) !== player) {
							return false;
						}
						return game
							.filterPlayer(current => {
								if (player === current) {
									return false;
								}
								const cards = event.getl?.(current)?.cards2;
								return cards.length > 0;
							})
							.sortBySeat();
					}
				},
				filter(event, player, name, target) {
					return target?.getHp() > 0 && target.isIn();
				},
				logTarget(event, player, name, target) {
					return target;
				},
				prompt2(event, player, name, target) {
					const num = get.info("dczisheng").getNum(event, player, target);
					return `对其造成${num}点伤害`;
				},
				check(event, player, name, target) {
					return get.damageEffect(target, player, player) > 0;
				},
				async content(event, trigger, player) {
					const target = event.targets[0];
					const num = get.info("dczisheng").getNum(trigger, player, target);
					await target.damage({ num });
				},
			},
		},
	},
	dcxianlve: {
		onChooseToUse(event) {
			if (!game.online) {
				const { player } = event;
				const targets = game.filterPlayer(current => {
					if (player === current || player.getStorage("dcxianlve_used").includes(current) || !current.hasCards("h")) {
						return false;
					}
					return current.hasHistory("damage", evt => evt.num > 0) || current.hasHistory("lose", evt => evt.cards2?.length);
				});
				event.set("dcxianlve", targets);
			}
		},
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return event.dcxianlve?.length;
		},
		filterTarget(card, player, target) {
			return get.event().dcxianlve?.includes(target);
		},
		async content(event, trigger, player) {
			const { target } = event;
			player.addTempSkill(`${event.name}_used`);
			player.markAuto(`${event.name}_used`, [target]);
			const limit = `${event.name}_369`;
			player.storage[limit] ??= [3, 6, 9];
			const cards = target.getCards("h");
			await player.viewCards(`${get.translation(target)}的手牌`, cards);
			const numbers = cards.map(card => get.number(card, false));
			player.markAuto(event.name, numbers);
			player.storage[event.name].sort((a, b) => a - b);
			player.markSkill(event.name);
			while (true) {
				if (player.getStorage(limit).length && player.getStorage(event.name).length > player.getStorage(limit)[0]) {
					await player.draw(3);
					player.storage[limit].shift();
				} else {
					break;
				}
			}
			if (player.getStorage(event.name).length >= 13 - player.countMark(`${event.name}_dying`)) {
				player.setStorage(event.name, [], true);
				player.setStorage(limit, [3, 6, 9], true);
				player.clearMark(`${event.name}_dying`, false);
				if (player.hasSkill("dchaoxian", null, false, false) && player.awakenedSkills.includes("dchaoxian")) {
					player.restoreSkill("dchaoxian");
					game.log(player, "重置了", "#g【豪贤】");
				}
			}
		},
		mark: true,
		onremove: ["dcxianlve", "dcxianlve_dying", "dcxianlve_369"],
		intro: {
			content(storage = [], player) {
				if (!storage.length) {
					return "暂无记录";
				}
				return `已记录点数：${storage.join("、")}`;
			},
			markcount(storage = [], player, skill) {
				return `${storage.length}/${13 - player.countMark(`${skill}_dying`)}`;
			},
		},
		ai: {
			order: 10,
			result: {
				player(player, target) {
					return target.countCards("h");
				},
			},
		},
		derivation: "dchaoxian",
		group: ["dcxianlve_dying"],
		subSkill: {
			used: { charlotte: true, onremove: true },
			dying: {
				audio: "dcxianlve",
				trigger: { source: "dying" },
				filter(event, player) {
					if (event.player === player) {
						return false;
					}
					return event.reason?.name === "damage";
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					player.addMark(event.name, 3, false);
				},
				onremove: true,
			},
		},
	},
	dchaoxian: {
		audio: 2,
		limited: true,
		skillAnimation: true,
		animationColor: "fire",
		enable: "phaseUse",
		manualConfirm: true,
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const cards = Array.from(ui.discardPile.childNodes).filter(card => get.number(card) === 3);
			if (cards.length) {
				const next = game.cardsGotoPile(cards);
				next.set("insert_index", () => {
					return ui.cardPile.childNodes[get.rand(0, ui.cardPile.childNodes.length - 1)];
				});
				await next;
				game.log(player, `将${get.cnNumber(cards.length)}张牌洗入了牌堆`);
			}
			for (const target of game.filterPlayer(current => current !== player).sortBySeat()) {
				if (!target.isIn()) {
					continue;
				}
				const cards = target.getGainableCards(player, "h", card => get.number(card) === 3);
				if (cards.length > 0) {
					await player.gain({ cards, source: target, animate: "giveAuto" });
				}
			}
		},
		ai: {
			order: 1,
			result: {
				player: 1,
			},
		},
	},
};

export const translate = {
	wu_zhangfei: "武张飞",
	wu_zhangfei_prefix: "武",
	dczisheng: "恣胜",
	dczisheng_info: "①当你使用牌时，若此牌点数大于3且为3的倍数（转化牌点数视为每张牌的点数之和），你可以从牌堆中随机三张点数为3的牌中选择一张获得。②当你弃置或获得其他角色的牌后，你可以对其造成等量伤害（至多为其体力值）。",
	dcxianlve: "显略",
	dcxianlve_info: `①出牌阶段每名角色限一次，你可以观看本回合受到过伤害或失去过牌的一名其他角色的手牌并记录其中所有牌的点数。②当本次〖显略①〗记录点数的数量首次超过3、6、9个时，你摸三张牌。若因此记录至本次清除〖显略①〗需要的记录数，则清除〖显略①〗记录且${get.poptip("dchaoxian")}视为未发动过。③当你因造成伤害令其他角色进入濒死状态时，本次清除〖显略①〗需要的记录数-3。`,
	dchaoxian: "豪贤",
	dchaoxian_info: "限定技，出牌阶段，你可以将弃牌堆中所有点数为3的牌洗入牌堆，然后依次获得其他角色手牌中所有点数为3的牌。",
	"#dczisheng1": "当阳立马，江州裂枷，擒崖前弃驹，敌万众者何人！",
	"#dczisheng2": "目极八荒，无一合之将，苍生仰面，谁！视我锋芒！",
	"#dcxianlve1": "酒入肝肠，计上心来，阵前诈醉，帐后藏兵！",
	"#dcxianlve2": "恃勇力，识天时，胸中甲兵不逊丈八蛇矛。",
	"#dchaoxian1": "某敬的是天下好汉，护的是黎民苍生！",
	"#dchaoxian2": "天下事，有理无理，先打过再说！",
	"#wu_zhangfei:die": "恨同生之誓未践，祈同死之言作休。",
};

export const characterTitle = {
	wu_zhangfei: "烈武桓威",
};

export const rank = "b";

export const rarity = "rare";
