import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_sb_zhouyu: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["olsbguqu", "olsbzuifeng"],
	},
};

export const skill = {
	// OL谋周瑜
	olsbguqu: {
		audio: 2,
		forced: true,
		group: ["olsbguqu_show", "olsbguqu_draw"],
		global: "olsbguqu_nouse",
		subSkill: {
			show: {
				direct: true,
				charlotte: true,
				trigger: {
					global: ["showCardsEnd", "phaseAfter"],
				},
				filter(event, player) {
					if (event.name === "showCards") {
						return _status.currentPhase === player && get.itemtype(event.cards) === "cards";
					}
					return true;
				},
				async content(event, trigger, player) {
					if (trigger.name === "showCards") {
						game.broadcastAll(function (cards) {
							cards.forEach(card => card.addGaintag("olsbguqu_tag"));
						}, trigger.cards);
					} else {
						// 每回合结束删除标记
						game.players.forEach(current => current.removeGaintag("olsbguqu_tag"));
					}
				},
			},
			nouse: {
				mod: {
					cardEnabled(card, player) {
						const source = _status.currentPhase;
						if (!source?.hasSkill("olsbguqu") || source === player || !player.countCards("h", card2 => card2.hasGaintag("olsbguqu_tag"))) {
							return;
						}
						let cards = [];
						if (get.itemtype(card) === "card") {
							cards = [card];
						} else {
							cards = card.cards || [];
						}
						if (!cards.length) {
							return false;
						}
						if (cards.some(card => !card.hasGaintag("olsbguqu_tag"))) {
							return false;
						}
					},
					cardSavable(card, player) {
						const source = _status.currentPhase;
						if (!source?.hasSkill("olsbguqu") || source === player || !player.countCards("h", card2 => card2.hasGaintag("olsbguqu_tag"))) {
							return;
						}
						let cards = [];
						if (get.itemtype(card) === "card") {
							cards = [card];
						} else {
							cards = card.cards || [];
						}
						if (!cards.length) {
							return false;
						}
						if (cards.some(card => !card.hasGaintag("olsbguqu_tag"))) {
							return false;
						}
					},
				},
			},
			draw: {
				forced: true,
				trigger: {
					global: "useCardAfter",
				},
				filter(event, player) {
					return event.player.hasHistory("lose", evt => {
						const evtx = evt.relatedEvent || evt.getParent();
						if (event != evtx) {
							return false;
						}
						if (typeof evt.gaintag_map === "object" && Object.values(evt.gaintag_map).some?.(tags => tags.includes("olsbguqu_tag"))) {
							return true;
						}
					});
				},
				async content(event, trigger, player) {
					await player.draw(2);
				},
				mod: {
					aiOrder(player, card, num) {
						if (get.itemtype(card) === "card" && card.hasGaintag("olsbguqu_tag")) return 30;
					},
				},
			},
		},
	},
	olsbzuifeng: {
		audio: 2,
		enable: "phaseUse",
		selectCard: 1,
		selectTarget: 1,
		position: "h",
		locked: false,
		usable(skill, player) {
			return player.maxHp;
		},
		filterCard(card, player) {
			if (player.countCards("h", card2 => get.suit(card) === get.suit(card2)) !== 1) {
				return false;
			}
			return lib.filter.cardDiscardable(card, player, "olsbzuifeng");
		},
		filterTarget: () => true,
		filter(event, player) {
			return player.hasCard(card => player.countCards("h", card2 => get.suit(card) === get.suit(card2)) === 1 && lib.filter.cardDiscardable(card, player, "olsbzuifeng"), "h");
		},
		async content(event, trigger, player) {
			player.addTempSkill("olsbzuifeng_times", "phaseChange");
			player.addMark("olsbzuifeng_times", 1);
			const suit = get.suit(event.cards[0]);
			const target = event.targets[0];
			if (!target.countCards("h")) return;
			const att = get.attitude(player, target);
			const result = await player
				.choosePlayerCard({
					prompt: `醉锋：展示${get.translation(target)}的一张手牌`,
					target,
					position: "h",
					forced: true,
					visible: true,
					selectButton: 1,
					chooseonly: true,
					att,
					suit,
					ai(button) {
						const player = get.player();
						if (!player.hasSkill("olsbguqu")) return 0;
						const target = get.event().target;
						const card = button.link;
						if (target === player) {
							const val = player.getUseValue(card);
							if (val > 0 && player.hasUseTarget(card, true, true)) return val;
							return !lib.skill.olsbzuifeng.filterCard(card, player);
						}
						// 采用att调控收益正负，是同花色提高绝对值，是闪提高绝对值但更重要
						return get.value(card) * -get.event().att * (1 + 5 * (get.event().suit === get.suit(card)) + 10 * (card.name === "shan"));
					},
				})
				.forResult();
			if (result?.links?.length) {
				const card = result.links[0];
				await player.showCards(card);
				const discardedCard = event.cards[0];
				if (get.suit(card) === get.suit(discardedCard)) {
					await target.damage("fire");
				}
				if (!((player === target && player.canUse(get.autoViewAs({ name: "jiu" }, [card]), player, false, true)) || (player !== target && lib.filter.targetEnabled2(get.autoViewAs({ name: "jiu" }, [card]), target, player)))) {
					return;
				}
				const jiuResult = await target
					.chooseBool({
						prompt: `醉锋：是否将${get.translation(card)}当【酒】对${get.translation(player)}使用？`,
						source: player,
						card,
						ai() {
							const player = get.player();
							const card = get.event().card;
							if (player === get.event().source) {
								return !player.hasUseTarget(card, true, true);
							} else {
								const source = get.event().source;
								return get.attitude(player, source) > 0;
							}
						},
					})
					.forResult();
				if (jiuResult?.bool) {
					await target.useCard({
						card: { name: "jiu" },
						cards: [card],
						targets: [player],
						addCount: true,
					});
				}
				if (target === player) {
					return;
				}
				player.storage.olsbzuifeng = [
					target.name,
					target
						.getCards("h")
						.map(card => get.suit(card))
						.unique(),
				];
				player.when({ player: "phaseChange" }).then(() => delete player.storage.olsbzuifeng);
			}
		},
		ai: {
			order: 20,
			result: {
				player(player, target) {
					// 未看过/喂酒/最后一次看对面，其余看自己，牌少看队友/自己，小概率看对面
					const handcards = player.getCards("h");
					if (handcards.length === 1) return -666;
					const used = player.getHistory("useSkill", evt => {
						return evt.skill === "olsbzuifeng" && evt.event.getParent("phaseUse") == get.event().getParent("phaseUse");
					}).length;
					const left = player.maxHp - used - 1;
					const att = get.attitude(player, target);
					const info = player.storage.olsbzuifeng;
					if (left) {
						const enableCardsNum = handcards.filter(card => lib.skill.olsbzuifeng.filterCard(card, player)).length;
						if (handcards.length < 3) {
							const rand = enableCardsNum === 1 && !info ? Math.random() * get.damageEffect(target, player, player, "fire") : 0;
							if (att <= 0) {
								return -6 + rand;
							} else {
								if (handcards.length < 2 && player === target) return -666;
								return 1 + (player !== target) * (Math.random() - 0.2);
							}
						} else {
							if (info && !target.countCards("h", card => card.hasGaintag("olsbguqu_tag"))) {
								if (target !== player) return -666;
								return 10;
							}
							return 11 + get.damageEffect(target, player, player);
						}
					} else {
						if (!info) {
							return get.damageEffect(target, player, player);
						}
						if (att <= 0) {
							if (target.name === info[0] && info[1].includes(get.suit(ui.selected.cards[0]))) {
								return get.damageEffect(target, player, player, "fire");
							} else {
								return -666;
							}
						} else {
							return 1;
						}
					}
				},
			},
		},
		subSkill: {
			times: {
				charlotte: true,
				direct: true,
				mark: true,
				onremove: true,
				intro: {
					marktext: "醉",
					content(storage, player) {
						return `已发动次数：${player.countMark("olsbzuifeng_times")}/${player.maxHp}`;
					},
				},
			},
		},
	},
};

export const translate = {
	ol_sb_zhouyu: "OL谋周瑜",
	ol_sb_zhouyu_prefix: "OL谋",
	olsbguqu: "顾曲",
	olsbguqu_info: "锁定技，你的回合内：被展示过的手牌本回合称为“阙”；有“阙”的其他角色只能使用“阙”；“阙”被使用后，你摸两张牌。",
	olsbguqu_tag: "阙",
	olsbzuifeng: "醉锋",
	olsbzuifeng_info: "出牌阶段限体力上限次，你可弃置一个花色的唯一手牌并选择一名角色，你观看其的手牌并展示其中一张。若弃置牌与展示牌花色相同，你对其造成1点火焰伤害。其可将此牌当【酒】对你使用。",
	"#olsbguqu1": "大江洪流，皆激荡曲中。",
	"#olsbguqu2": "琴之不调，愧天下之音。",
	"#olsbzuifeng1": "慰平生兮吾将醉，吾将醉兮发狂吟！",
	"#olsbzuifeng2": "这江东连天旌旗，能否为子翼佐酒？",
	"#ol_sb_zhouyu:die": "大丈夫，或为知己死，或为平生志死！",
};

export const characterTitle = {
	ol_sb_zhouyu: "雅量之魁英",
};

export const rank = "am";

export const rarity = "epic";
