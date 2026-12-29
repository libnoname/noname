import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	drag_guanyu: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["dragchaojue", "dragjunshen"],
	},
};

export const skill = {
	//关羽
	//界界关羽
	dragchaojue: {
		trigger: { player: "phaseZhunbeiBegin" },
		frequent: true,
		/*filter(event, player) {
			if (!game.hasPlayer(target => target !== player)) return false;
			return player.countCards("h", card => _status.connectMode || lib.filter.cardDiscardable(card, player));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseToDiscard(get.prompt2(event.skill), "h")
				.set("ai", card => {
					const player = get.event().player;
					if (!game.hasPlayer(target => get.attitude(player, target) < 0)) return 0;
					if (get.suit(card, player) === "diamond") return 8 - get.value(card);
					return 7.5 - get.value(card);
				})
				.set("logSkill", event.skill)
				.forResult();
		},
		popup: false,*/
		async content(event, trigger, player) {
			await player.draw();
			if (!player.countCards("h")) {
				return;
			}
			const result = await player
				.chooseCard("超绝：展示一张手牌", "h", true)
				.set("ai", card => {
					const player = get.event().player;
					if (get.suit(card, player) === "diamond") {
						return 3;
					}
					return 1;
				})
				.forResult();
			if (!result.bool) {
				return;
			}
			await player.showCards(result.cards, `${get.translation(player)}发动了【超绝】`);
			const targets = game.filterPlayer(target => target !== player).sortBySeat();
			if (targets.length) {
				const suits = result.cards.reduce((list, card) => list.add(get.suit(card, player)), []).sort((a, b) => lib.suit.indexOf(b) - lib.suit.indexOf(a));
				player.line(targets);
				for (const i of targets) {
					i.addTempSkill("dragchaojue_buff");
					i.markAuto("dragchaojue_buff", suits);
				}
				for (const target of targets) {
					const { bool } = await target
						.chooseToGive(player, (card, player) => get.event().suits.includes(get.suit(card)), "h", "give")
						.set("suits", suits)
						.set("ai", card => {
							const player = get.event().player;
							const target = get.event().getParent().player;
							const att = get.attitude(player, target);
							if (att > 0) {
								return 7.5 - get.value(card);
							}
							if (att > -1) {
								return 0;
							}
							if (
								att < 0 &&
								get.attitude(target, player) < 0 &&
								player.getSkills(null, false, false).some(skill => {
									if (get.is.locked(skill, player)) {
										return false;
									}
									const info = get.info(skill);
									return info && info.ai && (info.ai.maixie || info.ai.maixie_hp || info.ai.maixie_defend);
								}) &&
								player.getHp() <= 2
							) {
								return 7.5 - get.value(card);
							}
							return 0;
						})
						.set("prompt", `超绝：交给${get.translation(player)}一张${get.translation(suits)}手牌，或本回合非锁定技失效`)
						.forResult();
					if (!bool) {
						target.addTempSkill("fengyin");
					}
				}
			}
		},
		subSkill: {
			buff: {
				onremove: true,
				charlotte: true,
				mod: {
					cardEnabled2(card, player) {
						if (player.getStorage("dragchaojue_buff").includes(get.suit(card))) {
							return false;
						}
					},
				},
				marktext: "绝",
				intro: { content: "本回合内不能使用或打出$牌" },
			},
		},
	},
	dragjunshen: {
		mod: {
			targetInRange(card, player) {
				if (get.suit(card) === "diamond" && card.name === "sha") {
					return true;
				}
			},
		},
		locked: false,
		enable: ["chooseToUse", "chooseToRespond"],
		filterCard(card, player) {
			return get.color(card) === "red";
		},
		viewAsFilter(player) {
			return player.countCards("hes", { color: "red" });
		},
		position: "hes",
		viewAs: { name: "sha" },
		prompt: "将一张红色牌当作【杀】使用或打出",
		check(card) {
			const val = get.value(card);
			if (_status.event.name === "chooseToRespond") {
				return 1 / Math.max(0.1, val);
			}
			return 5 - val;
		},
		ai: {
			order(item, player) {
				if (!player || !_status.event.type || _status.event.type !== "phase") {
					return 0.1;
				}
				return get.order({ name: "sha" }, player) + 0.3;
			},
			respondSha: true,
			skillTagFilter(player) {
				if (!player.countCards("hes", { color: "red" })) {
					return false;
				}
			},
		},
		group: ["dragjunshen_add", "dragjunshen_damage"],
		subSkill: {
			add: {
				trigger: { player: "useCard2" },
				filter(event, player) {
					if (event.card.name !== "sha" || get.suit(event.card) !== "heart") {
						return false;
					}
					return game.hasPlayer(target => target !== player && !event.targets.includes(target) && lib.filter.targetEnabled2(event.card, player, target) && lib.filter.targetInRange(event.card, player, target));
				},
				async cost(event, trigger, player) {
					event.result = await player
						.chooseTarget(get.prompt(event.skill), `为${get.translation(trigger.card)}额外指定一个目标`, (card, player, target) => {
							const evt = get.event().getTrigger();
							return target !== player && !evt.targets.includes(target) && lib.filter.targetEnabled2(evt.card, player, target) && lib.filter.targetInRange(evt.card, player, target);
						})
						.set("ai", target => get.effect(target, _status.event.getTrigger().card, _status.event.player))
						.forResult();
				},
				async content(event, trigger, player) {
					trigger.targets.addArray(event.targets);
				},
			},
			damage: {
				trigger: { source: "damageBegin1" },
				filter(event, player) {
					const evt = event.getParent(2);
					return evt.name === "useCard" && evt.skill === "dragjunshen";
				},
				logTarget: "player",
				prompt2(event, player) {
					const prompt = "弃置其一张手牌，或令此伤害+1";
					if (!event.player.countDiscardableCards(event.player, "e")) {
						return prompt;
					}
					return `令${get.translation(event.player)}弃置装备区所有牌，然后你选择等量次：${prompt}`;
				},
				async content(event, trigger, player) {
					const target = trigger.player;
					await target.discard(target.getDiscardableCards(target, "e"));
					const num = Math.max(
						1,
						target.getHistory("lose", evt => evt.type === "discard" && evt.getParent(2) === event).reduce((sum, evt) => (sum += evt.getl(target)?.cards2?.length), 0)
					);
					let count = 0;
					while (count < num) {
						count++;
						let result;
						if (!target.countDiscardableCards(player, "h")) {
							result = { index: 1 };
						} else {
							result = await player
								.chooseControl()
								.set("choiceList", [`弃置${get.translation(target)}一张手牌`, "令此伤害+1"])
								.set("ai", () => {
									const player = get.event().player;
									const trigger = get.event().getTrigger();
									const eff1 = get.effect(trigger.player, { name: "guohe_copy2" }, player, player);
									const eff2 = get.damageEffect(trigger.player, player, player);
									if (eff1 > eff2) {
										return 0;
									}
									return 1;
								})
								.forResult();
						}
						if (result.index === 0) {
							await player.discardPlayerCard(target, "h", true);
						} else {
							trigger.num++;
						}
					}
				},
			},
		},
	},
};

export const translate = {
	drag_guanyu: "龙关羽",
	drag_guanyu_prefix: "龙",
	dragchaojue: "超绝",
	dragchaojue_info: "准备阶段，你可以摸一张牌并展示一张手牌，然后令所有其他角色本回合不能使用或打出此花色的牌，然后这些角色依次选择一项：①正面朝上交给你一张与此牌花色相同的手牌；②本回合非锁定技失效。",
	dragjunshen: "军神",
	dragjunshen_info: "①你可以将一张红色牌当作【杀】使用或打出。②当你使用〖军神①〗转化的【杀】造成伤害时，你可以令受伤角色弃置装备区的所有牌，然后你选择X次（X为其因此弃置的装备牌数且至少为1）：1.弃置其一张手牌，2.令此伤害+1。③你使用方片【杀】无距离限制，使用红桃【杀】可以额外选择一个目标。",
};

export const characterTitle = {
	drag_guanyu: "国士无双",
};

export const rank = "am";

export const rarity = "epic";
