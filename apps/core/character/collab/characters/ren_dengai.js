import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ren_dengai: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["renneyan", "renqianyao"],
	},
};

export const skill = {
	renneyan: {
		audio: 2,
		trigger: {
			player: "useCard1",
		},
		filter(event, player) {
			return get.type(event.card) != "equip";
		},
		forced: true,
		zhuanhuanji: true,
		marktext: "☯",
		mark: true,
		intro: {
			content(storage, player) {
				return `你使用非装备牌时，${storage ? "此牌无次数限制" : "须弃置一张同类型牌并令此牌额外结算一次，否则此牌无效"}。`;
			},
		},
		async content(event, trigger, player) {
			const bool = player.getStorage(event.name, false);
			player.changeZhuanhuanji(event.name);
			if (bool) {
				if (trigger.addCount !== false) {
					trigger.addCount = false;
					const stat = player.getStat().card,
						name = trigger.card.name;
					if (typeof stat[name] == "number") {
						stat[name]--;
					}
				}
			} else {
				const prompt = `弃置一张${get.translation(get.type2(trigger.card, player))}牌令${get.translation(trigger.card)}额外结算一次，否则无效`;
				const result = await player
					.chooseToDiscard(prompt, "he", (card, player) => {
						return get.type2(card, player) == get.event().cardType;
					})
					.set("cardType", get.type2(trigger.card, player))
					.set("ai", card => {
						return 9 - get.value(card);
					})
					.forResult();
				if (result?.bool) {
					if (get.info("dcshixian")?.filterx(trigger)) {
						trigger.effectCount++;
						game.log(trigger.card, "额外结算一次");
					}
				} else {
					trigger.targets.length = 0;
					trigger.all_excluded = true;
					game.log(trigger.card, "被无效了");
				}
			}
		},
		mod: {
			aiOrder(player, card, order) {
				if (get.type(card) == "equip") {
					return order;
				}
				const bool = player.getStorage("renneyan", false);
				if (bool && card.name == "sha") {
					order += 7;
				}
				if (!bool) {
					if (
						player.countCards("he", cardx => {
							const type = get.type(card, player);
							return type == get.type(cardx, player) && cardx != card;
						})
					) {
						if (get.tag(card, "gain") || get.tag(card, "draw")) {
							order += 9;
						}
					} else {
						order = 0;
					}
				}
				return order;
			},
			cardUsable(card, player, num) {
				const bool = player.getStorage("renneyan", false),
					type = get.type2(card, player);
				if (bool && type != "equip") {
					return Infinity;
				}
			},
		},
	},
	renqianyao: {
		audio: 2,
		trigger: {
			player: "phaseBegin",
		},
		filter(event, player) {
			const num = game.roundNumber;
			if (typeof num != "number" || num <= 0) {
				return false;
			}
			return true;
		},
		check(event, player) {
			return game.roundNumber >= 3 || player.hp <= 2;
		},
		limited: true,
		skillAnimation: true,
		animationColor: "thunder",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const num = game.roundNumber,
				card = new lib.element.VCard({ name: "sha", isCard: true });
			await player.draw(num);
			if (!player.hasUseTarget(card)) {
				return;
			}
			const next = player.chooseUseTarget(card, true);
			if (num >= 1) {
				player
					.when({
						player: "useCard2",
					})
					.filter((evt, player) => {
						if (evt.card.name != "sha" || evt.getParent(event.name) != event) {
							return false;
						}
						return (
							evt.targets &&
							game.hasPlayer(current => {
								return !evt.targets.includes(current) && lib.filter.targetEnabled2(evt.card, player, current) && lib.filter.targetInRange(evt.card, player, current);
							})
						);
					})
					.step(async (event, trigger, player) => {
						const result = await player
							.chooseTarget(
								"潜曜：为此【杀】额外指定一个目标",
								(cardx, player, target) => {
									const { targets, card } = get.event();
									if (targets.includes(target)) {
										return false;
									}
									return lib.filter.targetEnabled2(card, player, target) && lib.filter.targetInRange(card, player, target);
								},
								true
							)
							.set("autodelay", true)
							.set("ai", target => {
								const event = get.event(),
									player = get.player(),
									trigger = event.getTrigger();
								return get.effect(target, trigger.card, player, player);
							})
							.set("targets", trigger.targets)
							.set("card", trigger.card)
							.forResult();
						if (result.bool && result.targets?.length) {
							player.line(result.targets, "green");
							game.log(result.targets, "成为了", trigger.card, "的目标");
							trigger.targets.addArray(result.targets);
						}
					});
			}
			if (num >= 2) {
				player
					.when({
						player: "useCard1",
					})
					.filter((evt, player) => {
						if (evt.card.name != "sha" || evt.getParent(event.name) != event) {
							return false;
						}
						return true;
					})
					.step(async (event, trigger, player) => {
						if (typeof trigger.baseDamage != "number") {
							trigger.baseDamage = 1;
						}
						trigger.baseDamage++;
						game.log(trigger.card, "伤害+1");
					});
			}
			if (num >= 3) {
				next.set("oncard", () => {
					const evt = get.event();
					evt.directHit.addArray(game.players);
					game.log(evt.card, "不可被响应");
				});
			}
			await next;
		},
	},
};

export const translate = {
	ren_dengai: "忍邓艾",
	ren_dengai_prefix: "忍",
	renneyan: "讷言",
	renneyan_info: "转换技，锁定技，你使用非装备牌时，阳：弃置一张牌并令此牌额外结算一次，否则此牌无效；阴：此牌无次数限制。",
	renqianyao: "潜曜",
	renqianyao_info: "限定技，回合开始时，你可以摸X张牌，视为使用一张【杀】并依次执行前X项：1.此【杀】额外指定一个目标；2.此【杀】伤害+1；3.此【杀】不可被响应。（X为游戏轮数）",
};

export const dynamicTranslate = {
	renneyan(player) {
		const bool = player.getStorage("renneyan", false);
		let yang = "弃置一张牌并令此牌额外结算一次，否则此牌无效",
			yin = "此牌无次数限制";
		if (bool) {
			yin = `<span class='bluetext'>${yin}</span>`;
		} else {
			yang = `<span class='firetext'>${yang}</span>`;
		}
		let start = "转换技，锁定技，你使用非装备牌时",
			end = "。";
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
};

export const characterTitle = {
	ren_dengai: "陇塞衔霜",
};

export const rank = "a";

export const rarity = "epic";
