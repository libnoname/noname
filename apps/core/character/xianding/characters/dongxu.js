import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dongxu: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["dcqingleng", "dczhendu"],
	},
};

export const skill = {
	//董絮
	dcqingleng: {
		audio: 2,
		trigger: { target: "useCardToTargeted" },
		filter(event, player) {
			return event.card.color === "black" && !get.is.convertedCard(event.card);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (card, player, target) => {
					return target.hasCards("he");
				})
				.set("ai", target => {
					const trigger = get.event().getTrigger();
					//防止无效自己上的装备或濒死喝酒完杀自己
					if (get.effect(trigger.target, trigger.card, trigger.player, trigger.target) > 0) return 0;
					return get.effect(target, { name: "guohe_copy2" }, get.player(), get.player());
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const [target] = event.targets;
			const result = await player.discardPlayerCard(target, "he", true).forResult();
			if (result?.cards?.length) {
				const [card] = result.cards;
				if (get.type(card) === "equip") {
					trigger.getParent().excluded.add(player);
					//trigger.triggeredTargets4.remove(player);
				} else if (["basic", "trick"].includes(get.type(trigger.card))) {
					const resultx = await player
						.chooseBool({
							prompt: `清冷：是否令你下次〖酖毒〗使用牌可以视为使用${get.translation(trigger.card)}`,
							choice: player.hasValueTarget(trigger.card, false, false),
						})
						.forResult();
					if (resultx?.bool) {
						player.markAuto("dczhendu_effect", get.autoViewAs(trigger.card));
					}
				}
			}
		},
	},
	dczhendu: {
		audio: 2,
		trigger: { player: "phaseUseEnd" },
		filter(event, player) {
			return player.hasCards("he", card => ["basic", "trick"].includes(get.type(card, player)));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCard(get.prompt2(event.skill), [1, 5], (card, player) => {
					return ["basic", "trick"].includes(get.type(card, player));
				})
				.set("allowChooseAll", true)
				.set("ai", card => {
					return get.player().hasValueTarget(card, false, false);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const { cards } = event;
			await player.showCards(cards, `${get.translation(player)}发动了【酖毒】`);
			player.addSkill(`${event.name}_effect`);
			player.markAuto(
				`${event.name}_effect`,
				cards.map(card => get.autoViewAs(card))
			);
		},
		subSkill: {
			effect: {
				audio: "dczhendu",
				trigger: { player: "phaseBegin" },
				onremove: true,
				forced: true,
				charlotte: true,
				filter(event, player) {
					return player.getStorage("dczhendu_effect").length > 0;
				},
				async content(event, trigger, player) {
					const cards = player.getStorage(event.name).slice();
					player.removeSkill(event.name);
					player.addTempSkill("dczhendu_draw");
					while (
						cards.some(card => {
							if (!["basic", "trick"].includes(get.type(card))) {
								return false;
							}
							const cardx = {
								name: card.name,
								nature: card.nature,
								suit: card.suit,
								number: card.number,
								isCard: true,
							};
							return player.hasUseTarget(cardx, false, false);
						})
					) {
						const result = await player
							.chooseButton({
								createDialog: [`酖毒：你可以视为使用其中一张牌`, [cards, "vcard"]],
								ai(button) {
									const player = get.player();
									const card = button.link;
									const cardx = {
										name: card.name,
										nature: card.nature,
										suit: card.suit,
										number: card.number,
										isCard: true,
									};
									return player.getUseValue(cardx);
								},
								filterButton(button) {
									const player = get.player();
									const card = button.link;
									const cardx = {
										name: card.name,
										nature: card.nature,
										suit: card.suit,
										number: card.number,
										isCard: true,
									};
									return ["basic", "trick"].includes(get.type(card)) && player.hasUseTarget(cardx, false, false);
								},
							})
							.forResult();
						if (result?.links?.length) {
							const [card] = result.links;
							cards.remove(card);
							const VCard = {
								name: card.name,
								nature: card.nature,
								suit: card.suit,
								number: card.number,
								isCard: true,
							};
							await player.chooseUseTarget(VCard, true, false, "nodistance");
						} else {
							break;
						}
					}
					player.removeSkill("dczhendu_draw");
				},
				intro: {
					mark(dialog, storage, player) {
						dialog.add([storage, "vcard"]);
					},
				},
			},
			draw: {
				audio: "dczhendu",
				forced: true,
				charlotte: true,
				trigger: { global: ["recoverEnd", "damageEnd"] },
				async content(event, trigger, player) {
					const next = player.draw();
					next.gaintag.add("dczhendu_handcard");
					player.addTempSkill("dczhendu_handcard");
					await next;
				},
			},
			handcard: {
				charlotte: true,
				onremove(player, skill) {
					player.removeGaintag(skill);
				},
				mod: {
					ignoredHandcard(card, player) {
						if (card.hasGaintag("dczhendu_handcard")) {
							return true;
						}
					},
					cardDiscardable(card, player, name) {
						if (name === "phaseDiscard" && card.hasGaintag("dczhendu_handcard")) {
							return false;
						}
					},
				},
			},
		},
	},
};

export const translate = {
	dongxu: "董絮",
	dcqingleng: "清冷",
	dcqingleng_info: `你成为黑色非转化牌的目标后，你可以弃置一名角色一张牌。若弃置的牌：为装备牌，该黑色牌对你无效；不为装备牌，你可令你下次${get.poptip("dczhendu")}使用牌可视为使用此黑色牌。`,
	dczhendu: "酖毒",
	dczhendu_info: "出牌阶段结束时，你可以展示至多五张基本或普通锦囊牌，然后你的下个回合开始时可以视为使用任意张这些牌中的基本牌或普通锦囊牌（无距离限制）。你使用这些牌期间有角色回复体力或受到伤害后，你摸一张牌（因此获得的牌不计入本回合手牌上限）。",
	"#dcqingleng1": "冰心映冷月，独守一江清秋。",
	"#dcqingleng2": "水之遇寒，故成冰尔。",
	"#dczhendu1": "恶贼，杀我儿之时，可曾想过今日！",
	"#dczhendu2": "杜鹃泣血成鸩，孤母泪如是。",
	"#dongxu:die": "乱世人如草芥，女子更戚三分。",
};

export const characterTitle = {
	dongxu: "琼芳坠枝",
};

export const characterIntro = {
	dongxu: "东汉末年马超庶妻董氏。马超入蜀时董絮与子马秋滞留汉中依附张鲁，曹操攻占汉中后，其子被张鲁所杀，董絮则被赐予阎圃。董絮后事不详，有传闻称董絮忍辱负重，多年后毒杀张鲁，报得杀子之仇。",
};
