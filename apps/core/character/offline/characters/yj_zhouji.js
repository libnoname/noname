import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yj_zhouji: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["psyanmou", "pszhanyan", "psyuhuo"],
		names: "周|null",
	},
};

export const skill = {
	//肘击
	psyanmou: {
		getCards(event, player) {
			const cards = [];
			if (event.name === "cardsDiscard") {
				const evt = event.getParent().relatedEvent;
				if (evt && evt.name === "judge" && evt.player !== player) {
					cards.addArray(event.cards.filter(i => get.position(i, true) === "d"));
				}
			} else {
				if (event.type === "discard" && event.getlx !== false) {
					for (const target of game.filterPlayer2()) {
						if (target === player) {
							continue;
						}
						const evt = event.getl(target);
						if (evt && (evt.cards2 || []).length) {
							cards.addArray((evt.cards2 || []).filter(i => i.original !== "j" && get.position(i, true) === "d"));
						}
					}
				}
			}
			return cards.filter(card => card.name === "huogong" || (card.name === "sha" && game.hasNature(card, "fire")));
		},
		trigger: { global: ["cardsDiscardAfter", "loseAfter", "loseAsyncAfter"] },
		filter(event, player) {
			return lib.skill.psyanmou.getCards(event, player).length;
		},
		prompt2(event, player) {
			return `获得${get.translation(lib.skill.psyanmou.getCards(event, player))}`;
		},
		frequent: true,
		async content(event, trigger, player) {
			player.gain(lib.skill.psyanmou.getCards(trigger, player), "gain2");
		},
		group: "psyanmou_chooseToUse",
		subSkill: {
			chooseToUse: {
				trigger: {
					player: "gainAfter",
					global: "loseAsyncAfter",
				},
				filter(event, player) {
					return event.getg && event.getg(player).length;
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					let cards = trigger.getg(player);
					await player.showCards(cards, `${get.translation(player)}发动了【炎谋】`);
					cards = cards.filter(card => {
						if (!player.hasUseTarget(card) || get.owner(card) !== player) {
							return false;
						}
						return get.name(card) === "huogong" || (get.name(card) === "sha" && game.hasNature(card, "fire"));
					});
					if (cards.length) {
						await player
							.chooseToUse((card, player, event, ...args) => {
								if (get.itemtype(card) !== "card" || !get.event().cards.includes(card)) {
									return false;
								}
								return lib.filter.filterCard(card, player, event, ...args);
							}, "炎谋：选择使用其中的一张【火攻】或火【杀】")
							.set("cards", cards)
							.set("filterTarget", (card, player, target, ...args) => lib.filter.filterTarget(card, player, target, ...args))
							.set("targetRequired", true)
							.set("complexSelect", true)
							.set("forced", true)
							.set("addCount", false);
					}
				},
			},
		},
	},
	pszhanyan: {
		enable: "phaseUse",
		filter(event, player) {
			return game.hasPlayer(target => player.inRange(target));
		},
		usable: 1,
		filterTarget(card, player, target) {
			return player.inRange(target);
		},
		selectTarget: -1,
		multitarget: true,
		multiline: true,
		delay: 0,
		async content(event, trigger, player) {
			const targets = event.targets.sortBySeat();
			let damages = 0;
			let puts = 0;
			player.line(targets);
			await game.delay();
			for (const target of targets) {
				const dialog = ["绽焰：将手牌中或弃牌堆中的一张【火攻】或火【杀】置于牌堆顶，或受到1点火焰伤害"];
				const Tcards = target.getCards("h", card => get.name(card) === "huogong" || (get.name(card) === "sha" && game.hasNature(card, "fire")));
				const Pcards = Array.from(ui.discardPile.childNodes).filter(card => card.name === "huogong" || (card.name === "sha" && game.hasNature(card, "fire")));
				if (Tcards.length) {
					dialog.push('<div class="text center">手牌区</div>');
					dialog.push(Tcards);
				}
				if (Pcards.length) {
					dialog.push('<div class="text center">弃牌堆</div>');
					dialog.push(Pcards);
				}
				let result;
				if (Tcards.length + Pcards.length === 0) {
					result = { bool: false };
				} else {
					result = await target
						.chooseButton(dialog)
						.set("ai", button => {
							const player = get.event().player;
							const source = get.event().getParent().player;
							if (get.damageEffect(source, player, player) <= 0 && get.attitude(player, source) <= 0) {
								return 0;
							}
							if (!get.owner(button.link)) {
								return 114514;
							}
							return 20 - get.value(button.link);
						})
						.forResult();
				}
				if (result.bool) {
					puts++;
					const card = result.links[0];
					target.$throw([card], 1000);
					if (get.owner(card)) {
						await get.owner(card).lose([card], ui.cardPile);
					} else {
						ui.discardPile.removeChild(card);
					}
					await game.cardsGotoPile(card, "insert");
					//ui.cardPile.insertBefore(card, ui.cardPile.firstChild);
					game.updateRoundNumber();
					game.log(target, `将${get.translation(card)}置于牌堆顶`);
				} else {
					damages++;
					await target.damage(1, "fire");
				}
				await game.delay(0.5);
			}
			const num = Math.min(damages, puts);
			if (num) {
				await player.draw(num);
			}
		},
		ai: {
			order: 9,
			result: { player: 1 },
		},
	},
	psyuhuo: {
		trigger: { player: "damageBegin4" },
		filter(event) {
			return event.hasNature("fire");
		},
		forced: true,
		async content(event, trigger, player) {
			trigger.cancel();
		},
		ai: {
			nofire: true,
			effect: {
				target(card, player, target, current) {
					if (get.tag(card, "fireDamage")) {
						return "zeroplayertarget";
					}
				},
			},
		},
		mod: {
			cardDiscardable(card, player, name) {
				if (name === "phaseDiscard" && (get.name(card) === "huogong" || (get.name(card) === "sha" && game.hasNature(card, "fire")))) {
					return false;
				}
			},
			ignoredHandcard(card, player) {
				if (get.name(card) === "huogong" || (get.name(card) === "sha" && game.hasNature(card, "fire"))) {
					return true;
				}
			},
		},
	},
};

export const translate = {
	yj_zhouji: "周姬",
	//肘击（bushi
	psyanmou: "炎谋",
	psyanmou_info: "①其他角色的【火攻】或火【杀】因弃置或判定进入弃牌堆后，你可以获得之。②当你得到牌后，你展示得到的牌，然后你使用其中的一张【火攻】或火【杀】。",
	pszhanyan: "绽焰",
	pszhanyan_info: "出牌阶段限一次，你可以令你攻击范围内的所有角色依次选择一项：①受到你对其造成的1点火属性伤害；②将手牌或弃牌堆中的一张【火攻】或火【杀】置于牌堆顶。然后你摸X张牌（X为本次选择次数较小的选项的被选择次数）。",
	psyuhuo: "驭火",
	psyuhuo_info: "锁定技。①防止你受到的火属性伤害。②你的【火攻】和火【杀】不计入手牌上限。",
};

export const characterTitle = {
	yj_zhouji: "江东的红莲",
};

export const rank = "b";

export const rarity = "rare";
