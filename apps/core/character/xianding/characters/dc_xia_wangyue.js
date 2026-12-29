import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_xia_wangyue: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["shifeng", "jiandao"],
	},
};

export const skill = {
	//王越
	shifeng: {
		audio: 2,
		group: ["shifeng_use", "shifeng_target"],
		subSkill: {
			use: {
				audio: "shifeng",
				usable: 1,
				trigger: {
					global: "useCardAfter",
				},
				filter(event, player) {
					return event.player !== player && event.targets?.includes(player) && get.is.damageCard(event.card) && event.player.isIn() && player.canUse(get.autoViewAs({ name: "juedou", isCard: true }), event.player, false, false);
				},
				logTarget: "player",
				prompt2: "其他角色对你使用伤害牌结算后，你可视为对其使用一张【决斗】",
				check(event, player) {
					return get.effect(event.player, { name: "juedou" }, player, player) > 0;
				},
				async content(event, trigger, player) {
					const {
						targets: [target],
					} = event;
					await player.useCard({
						card: get.autoViewAs({ name: "juedou", isCard: true }),
						addCount: false,
						targets: [target],
					});
				},
			},
			target: {
				audio: "shifeng",
				usable: 1,
				trigger: {
					global: "useCardToPlayered",
				},
				filter(event, player) {
					return event.player !== player && !event.targets?.includes(player) && get.name(event.card) === "juedou";
				},
				check(event, player) {
					return (
						get.effect(player, { name: "juedou" }, event.player, player) >
						event.targets?.reduce((sum, target) => {
							return sum + get.effect(target, { name: "juedou" }, event.player, player);
						}, 0)
					);
				},
				logTarget: "player",
				prompt2: (event, player) => `其他角色使用【决斗】指定目标后，若目标不为你，你可${event.cards?.length ? `获得${get.translation(event.cards)}并` : ""}将目标更改为你`,
				async content(event, trigger, player) {
					const evt = trigger.getParent();
					if (evt.cards?.someInD()) {
						await player.gain({ cards: evt.cards.filterInD(), animate: "gain2" });
					}
					evt.targets = [player];
					evt.triggeredTargets3.length = 0;
					game.log(trigger.card, "的目标改为", player);
				},
			},
		},
	},
	jiandao: {
		audio: 2,
		mod: {
			cardname(card, player) {
				const vcard = get.autoViewAs({ name: card.name });
				if (get.is.damageCard(vcard) && get.type(vcard) === "trick") {
					return "juedou";
				}
			},
		},
		trigger: {
			global: "useCardAfter",
			source: "damageSource",
		},
		forced: true,
		filter(event, player) {
			if (event.name === "useCard") {
				return (get.is.damageCard(event.card) && event.targets.includes(player)) || (event.player === player && event.card.name === "juedou");
			}
			return event.card?.name === "juedou" || (player.getAllHistory("sourceDamage").indexOf(event) + 1) % 2 === 0;
		},
		async content(event, trigger, player) {
			if (trigger.name === "useCard") {
				const card = get.cardPile(card => get.is.damageCard(card));
				if (card) {
					player.addSkill(`${event.name}_nocount`);
					await player.gain({
						cards: [card],
						animate: "draw",
						gaintag: [`${event.name}_nocount`],
					});
				}
			} else {
				if (trigger.card && get.name(trigger.card) === "juedou") {
					player.addTempSkill(`${event.name}_directHit`, { player: "dieAfter" });
				}
				if ((player.getAllHistory("sourceDamage").indexOf(trigger) + 1) % 2 === 0) {
					player.addSkill(`${event.name}_effect`);
					player.addMark(`${event.name}_effect`, 1, false);
					if (!player.hasDiscardableCards(player, "h", card => !get.is.damageCard(card))) {
						return;
					}
					const result = await player
						.chooseToDiscard({
							prompt: "剑道：你可以将一张非伤害手牌替换为伤害牌",
							filterCard(card) {
								return !get.is.damageCard(card);
							},
							position: "h",
							ai(card) {
								return 2 - get.player().getUseValue(card);
							},
						})
						.forResult();
					if (result?.bool && result?.cards?.length) {
						const cards = result.cards;
						const gain = [];
						while (gain.length < cards.length) {
							const card = get.cardPile(card => get.is.damageCard(card) && !gain.includes(card) && !cards.includes(card));
							if (card) {
								gain.push(card);
							} else {
								break;
							}
						}
						if (gain.length) {
							await player.gain({ cards: gain, animate: "gain2" });
						}
					}
				}
			}
		},
		subSkill: {
			nocount: {
				inherit: "nocount",
				mod: {
					cardUsable(card, player) {
						if (get.number(card) === "unsure" || card.cards?.some(card => card.hasGaintag("jiandao_nocount"))) {
							return Infinity;
						}
					},
				},
				filter(event, player) {
					return (
						event.addCount !== false &&
						player.hasHistory("lose", evt => {
							return (evt.relatedEvent || evt.getParent()) === event && Object.values(evt.gaintag_map).flat().includes("jiandao_nocount");
						})
					);
				},
			},
			directHit: {
				charlotte: true,
				forced: true,
				mark: true,
				priority: 9,
				intro: {
					content: "下次使用【杀】指定目标时，其需弃置一张基本牌否则此【杀】不可被响应",
				},
				trigger: {
					player: "useCardToPlayer",
				},
				filter(event, player) {
					return event.card.name === "sha";
				},
				logTarget: "target",
				async content(event, trigger, player) {
					player.removeSkill(event.name);
					const target = event.targets[0];
					const result = await target
						.chooseToDiscard({
							prompt: "弃置一张基本牌否则不可响应此【杀】",
							filterCard(card) {
								return get.type(card) === "basic";
							},
							ai(card) {
								const player = get.player();
								if (player.hasCards("hs", "shan")) {
									return 6 - get.value(card);
								}
								return 0;
							},
						})
						.forResult();
					if (!result?.bool || !result.cards?.length) {
						trigger.getParent().directHit.add(target);
						game.log(target, "不可响应", trigger.card);
					}
				},
			},
			effect: {
				charlotte: true,
				onremove: true,
				forced: true,
				inherit: "zf_cardDamage",
				filter(event, player) {
					return event.card.name === "sha" && player.hasMark("jiandao_effect");
				},
				priority: 10,
				num(event, trigger, player) {
					return player.countMark(event.name);
				},
				intro: {
					content: "使用【杀】的伤害+#",
				},
			},
		},
	},
};

export const translate = {
	dc_xia_wangyue: "王越",
	shifeng: "试锋",
	shifeng_info: "每回合每项限一次：1.其他角色对你使用伤害牌结算后，你可以视为对其使用一张【决斗】；2.其他角色使用【决斗】指定目标后，若目标不为你，你可获得此牌并将目标更改为你。",
	jiandao: "剑道",
	jiandao_info: "锁定技。①你的伤害锦囊牌视为【决斗】。②你使用【决斗】或目标含有你的伤害牌结算后你摸一张伤害牌（不计次数）。③你造成渠道为【决斗】的伤害后你下次使用【杀】指定目标时，其需弃置一张基本牌否则此【杀】不可被响应。④你每造成两次伤害，本局游戏你的【杀】伤害+1并可选择手牌中一张非伤害牌替换为伤害牌。",
	"#shifeng1": "阁下鞘藏山河，可否借某一观？",
	"#shifeng2": "少年学剑，中年仗剑，而今白发，只求一败。",
	"#jiandao1": "剑招有尽，剑意无穷。",
	"#jiandao2": "剑之极境，在力、在速、在巧。",
	"#dc_xia_wangyue:die": "余生无所求，唯赊一壶酒。",
};

export const characterTitle = {
	dc_xia_wangyue: "锐通玄极",
};

export const rank = "bp";

export const rarity = "epic";
