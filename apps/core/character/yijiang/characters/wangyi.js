import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	wangyi: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["zhenlie", "miji"],
	},
};

export const skill = {
	miji: {
		audio: 2,
		audioname: ["re_wangyi"],
		trigger: {
			player: "phaseJieshuBegin",
		},
		locked: false,
		frequent: true,
		filter(event, player) {
			return player.hp < player.maxHp;
		},
		async content(event, trigger, player) {
			const num = player.getDamagedHp();
			await player.draw(num);
			if (_status.connectMode) {
				game.broadcastAll(() => {
					_status.noclearcountdown = true;
				});
			}

			const check = () => {
				const result = {
					bool: true,
					cards: [],
				};
				const cards = player.getCards("he");
				const targets = game.filterPlayer(current => player !== current);

				for (const card of cards) {
					const val = get.value(card, player);
					let max = val;
					let target = null;
					for (const targetx of targets) {
						const otherVal = get.value(card, targetx);
						if (otherVal > max) {
							max = otherVal;
							target = targetx;
						}
					}
					if (target != null) {
						result.cards.push([card, target, max - val]);
					}
				}
				if (result.cards.length < num) {
					result.bool = false;
				} else if (result.cards.length > num) {
					result.cards
						.sort((a, b) => {
							return b[2] - a[2];
						})
						.slice(0, num);
				}
				return result;
			};

			let given = 0;
			let forced = false;
			const givenMap = new Map();
			const aiCheck = check();
			while (given < num) {
				const result = await player
					.chooseCardTarget({
						filterTarget: lib.filter.notMe,
						filterCard(card) {
							return get.itemtype(card) === "card" && !card.hasGaintag("miji_tag");
						},
						selectCard: [1, num - given],
						prompt: "请选择要分配的卡牌和目标",
						forced,
						ai1(card) {
							const event = get.event();
							if (!event.res.bool || ui.selected.cards.length) {
								return 0;
							}
							for (const arr of event.res.cards) {
								if (arr[0] === card) {
									return arr[2];
								}
							}
							return 0;
						},
						ai2(target) {
							const event = get.event();
							const card = ui.selected.cards[0];
							for (const arr of event.res.cards) {
								if (arr[0] === card) {
									return get.attitude(player, target);
								}
							}
							const val = target.getUseValue(card);
							if (val > 0) {
								return val * get.attitude(player, target) * 2;
							}
							return get.value(card, target) * get.attitude(player, target);
						},
					})
					.set("res", aiCheck)
					.forResult();

				if (!result.bool || !result.cards?.length || !result.targets?.length) {
					break;
				}

				forced = true;
				const cards = result.cards;
				const target = result.targets[0].playerid;
				player.addGaintag(cards, "miji_tag");
				given += cards.length;
				if (!givenMap.has(target)) {
					givenMap.set(target, []);
				}
				givenMap.get(target).addArray(cards);
			}

			if (_status.connectMode) {
				game.broadcastAll(() => {
					delete _status.noclearcountdown;
					game.stopCountChoose();
				});
			}

			if (!givenMap.size) {
				return;
			}

			const map = [];
			const cards = [];
			for (const [name, cardxs] of givenMap) {
				const source = (_status.connectMode ? lib.playerOL : game.playerMap)[name];
				player.line(source, "green");
				if (player !== source && (get.mode() !== "identity" || player.identity !== "nei")) {
					player.addExpose(0.18);
				}
				map.push([source, cardxs]);
				cards.addArray(cardxs);
			}

			const loseAsyncEvent = game.loseAsync({
				gain_list: map,
				player: player,
				cards,
				giver: player,
				animate: "giveAuto",
			});
			loseAsyncEvent.setContent("gaincardMultiple");
			await loseAsyncEvent;
		},
		mod: {
			aiOrder(player, card, num) {
				if (num > 0 && _status.event && _status.event.type === "phase" && get.tag(card, "recover")) {
					if (player.needsToDiscard()) {
						return num / 3;
					}
					return 0;
				}
			},
		},
		ai: {
			threaten(player, target) {
				return 0.6 + 0.7 * target.getDamagedHp();
			},
			effect: {
				target(card, player, target) {
					if (target.hp <= 2 && get.tag(card, "damage")) {
						let num = 1;
						if (
							get.itemtype(player) === "player" &&
							player.hasSkillTag("damageBonus", false, {
								target: target,
								card: card,
							}) &&
							!target.hasSkillTag("filterDamage", null, {
								player: player,
								card: card,
							})
						) {
							num = 2;
						}
						if (target.hp > num) {
							return [1, 1];
						}
					}
				},
			},
		},
	},
	zhenlie: {
		audio: 2,
		audioname: ["re_wangyi"],
		filter(event, player) {
			return event.player != player && event.card && (event.card.name == "sha" || get.type(event.card) == "trick");
		},
		logTarget: "player",
		check(event, player) {
			if (event.getParent().excluded.includes(player)) {
				return false;
			}
			if (get.attitude(player, event.player) > 0 || (player.hp < 2 && !get.tag(event.card, "damage"))) {
				return false;
			}
			let evt = event.getParent(),
				directHit = (evt.nowuxie && get.type(event.card, "trick") === "trick") || (evt.directHit && evt.directHit.includes(player)) || (evt.customArgs && evt.customArgs.default && evt.customArgs.default.directHit2);
			if (get.tag(event.card, "respondSha")) {
				if (directHit || player.countCards("h", { name: "sha" }) === 0) {
					return true;
				}
			} else if (get.tag(event.card, "respondShan")) {
				if (directHit || player.countCards("h", { name: "shan" }) === 0) {
					return true;
				}
			} else if (get.tag(event.card, "damage")) {
				if (event.card.name === "huogong") {
					return event.player.countCards("h") > 4 - player.hp - player.hujia;
				}
				if (event.card.name === "shuiyanqijunx") {
					return player.countCards("e") === 0;
				}
				return true;
			} else if (player.hp > 2) {
				if (event.card.name === "shunshou" || (event.card.name === "zhujinqiyuan" && (event.card.yingbian || get.distance(event.player, player) < 0))) {
					return true;
				}
			}
			return false;
		},
		trigger: { target: "useCardToTargeted" },
		async content(event, trigger, player) {
			if (get.attitude(player, trigger.player) < 0 && trigger.player.countDiscardableCards(player, "he")) {
				player.addTempSkill("zhenlie_lose");
			}
			await player.loseHp();
			player.removeSkill("zhenlie_lose");
			trigger.getParent().excluded.add(player);
			if (trigger.player.countCards("he")) {
				if (get.mode() !== "identity" || player.identity !== "nei") {
					player.addExpose(0.12);
				}
				await player.discardPlayerCard({
					target: trigger.player,
					position: "he",
					forced: true,
				});
			}
		},
		subSkill: {
			lose: {
				charlotte: true,
			},
		},
		ai: {
			filterDamage: true,
			skillTagFilter: (player, tag, arg) => {
				return arg && arg.jiu == true;
			},
			effect: {
				target(card, player, target) {
					if (target.hp <= 0 && target.hasSkill("zhenlie_lose") && get.tag(card, "recover")) {
						return [1, 1.2];
					}
				},
			},
		},
	},
	//吾彦...
	wuyan: { audio: 2 },
	xswuyan: {
		audio: "wuyan",
		trigger: { target: "useCardToBefore", player: "useCardToBefore" },
		forced: true,
		check(event, player) {
			return get.effect(event.target, event.card, event.player, player) < 0;
		},
		filter(event, player) {
			if (!event.target) {
				return false;
			}
			if (event.player == player && event.target == player) {
				return false;
			}
			return get.type(event.card) == "trick";
		},
		async content(event, trigger, player) {
			trigger.cancel();
		},
		ai: {
			effect: {
				target(card, player, target, current) {
					if (get.type(card) == "trick" && player != target) {
						return "zeroplayertarget";
					}
				},
				player(card, player, target, current) {
					if (get.type(card) == "trick" && player != target) {
						return "zeroplayertarget";
					}
				},
			},
		},
	},
};

export const translate = {
	xswuyan: "无言",
	zhenlie: "贞烈",
	miji: "秘计",
	miji_tag: "已分配",
	miji_info: "结束阶段，若你已受伤，则可以摸X张牌，然后可以将等量的手牌交给其他角色（X为你已损失的体力值）。",
	zhenlie_info: "当你成为其他角色使用【杀】或普通锦囊牌的目标后，你可以失去1点体力并令此牌对你无效，然后弃置对方一张牌。",
	xswuyan_info: "锁定技，你使用的普通锦囊牌对其他角色无效；其他角色使用的普通锦囊牌对你无效。",
	wangyi: "王异",
	"#zhenlie1": "虽是妇人，亦当奋身一搏！",
	"#zhenlie2": "为雪前耻，不惜吾身！",
	"#miji1": "此计，可歼敌精锐！",
	"#miji2": "此举，可破敌之围！",
	"#wangyi:die": "月儿，不要责怪你爹爹……",
};

export const characterTitle = {
	wangyi: "决意的巾帼",
};

export const characterIntro = {
	wangyi: "益州刺史赵昂之妻，赵英、赵月之母。马超作乱凉州时，王异协助丈夫守城，多有功勋，自马超攻冀城至祁山坚守，赵昂曾出奇计九条，王异皆有参与。",
};

export const rank = "bm";

export const rarity = "rare";
