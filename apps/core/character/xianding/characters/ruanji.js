import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ruanji: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["dczhaowen", "dcjiudun"],
	},
};

export const skill = {
	//阮籍
	dczhaowen: {
		audio: 2,
		frequent: true,
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			return player.hasCards("h");
		},
		check(event, player) {
			return player.hasCard(card => get.color(card) === "black" || (get.color(card) === "red" && player.hasValueTarget(card)));
		},
		async content(event, trigger, player) {
			await player.showHandcards();
			player.addTempSkill("dczhaowen_effect");
			game.broadcastAll(cards => {
				cards.forEach(card => card.addGaintag("dczhaowen_tag"));
			}, player.getCards("h"));
		},
		ai: {
			threaten: 3,
		},
		subSkill: {
			effect: {
				audio: "dczhaowen",
				enable: "chooseToUse",
				charlotte: true,
				onremove(player) {
					player.removeGaintag("dczhaowen_tag");
				},
				hiddenCard(player, name) {
					return get.type(name) === "trick" && !player.getStorage("dczhaowen_viewed").includes(name) && player.hasCards("h", card => get.color(card) === "black" && card.hasGaintag("dczhaowen_tag"));
				},
				filter(event, player) {
					if (!player.hasCard(card => get.color(card) === "black" && card.hasGaintag("dczhaowen_tag"))) {
						return false;
					}
					const storage = player.getStorage("dczhaowen_viewed");
					for (const i of lib.inpile) {
						if (!storage.includes(i) && get.type(i) === "trick" && event.filterCard(get.autoViewAs({ name: i }, "unsure"), player, event)) {
							return true;
						}
					}
					return false;
				},
				chooseButton: {
					dialog(event, player) {
						const storage = player.getStorage("dczhaowen_viewed");
						const list = [];
						for (const i of lib.inpile) {
							if (!storage.includes(i) && get.type(i) === "trick" && event.filterCard(get.autoViewAs({ name: i }, "unsure"), player, event)) {
								list.push(["锦囊", "", i]);
							}
						}
						return ui.create.dialog("昭文", [list, "vcard"], "hidden");
					},
					check(button) {
						const player = _status.event.player;
						return player.getUseValue({ name: button.link[2] }) + 1;
					},
					backup(links, player) {
						return {
							audio: "dczhaowen",
							popname: true,
							filterCard(card, player) {
								return get.color(card) === "black" && card.hasGaintag("dczhaowen_tag");
							},
							selectCard: 1,
							position: "h",
							viewAs: {
								name: links[0][2],
							},
							onuse(links, player) {
								player.addTempSkill("dczhaowen_viewed");
								player.markAuto("dczhaowen_viewed", [links.card.name]);
							},
						};
					},
					prompt(links, player) {
						return `将一张展示过的黑色手牌当做${get.translation(links[0][2])}使用`;
					},
				},
				group: "dczhaowen_draw",
				mod: {
					aiOrder(player, card, num) {
						const cards = [];
						if (card.cards) {
							cards.addArray(cards);
						}
						if (get.itemtype(card) === "card") {
							cards.push(card);
						}
						for (const cardx of cards) {
							if (get.color(cardx) !== "red") {
								continue;
							}
							if (cardx.hasGaintag("dczhaowen_tag")) {
								return num + 0.2;
							}
						}
					},
				},
				ai: {
					order: 12,
					result: {
						player: 1,
					},
				},
			},
			draw: {
				audio: "dczhaowen",
				forced: true,
				charlotte: true,
				trigger: { player: "useCard" },
				filter(event, player) {
					const cards = event.cards.filter(card => get.color(card, player) === "red");
					return player.hasHistory("lose", evt => {
						if (event !== (evt.relatedEvent || evt.getParent())) {
							return false;
						}
						for (const i in evt.gaintag_map) {
							if (evt.gaintag_map[i].includes("dczhaowen_tag")) {
								if (cards.some(card => card.cardid === i)) {
									return true;
								}
							}
						}
					});
				},
				async content(event, trigger, player) {
					let num = 0;
					const cards = trigger.cards.filter(card => get.color(card, player) === "red");
					player.getHistory("lose", evt => {
						if (trigger !== (evt.relatedEvent || evt.getParent())) {
							return false;
						}
						for (const i in evt.gaintag_map) {
							if (evt.gaintag_map[i].includes("dczhaowen_tag")) {
								if (cards.some(card => card.cardid === i)) {
									num++;
								}
							}
						}
					});
					for (let i = 0; i < num; i++) {
						await player.draw();
					}
				},
				ai: {
					effect: {
						player_use(card, player, target) {
							if (get.itemtype(card) === "card" && card.hasGaintag("dczhaowen_tag") && get.color(card, player) === "red") {
								return [1, 1];
							}
						},
					},
				},
			},
			viewed: {
				onremove: true,
				charlotte: true,
			},
			effect_backup: {
				audio: "dczhaowen",
			},
		},
	},
	dcjiudun: {
		audio: 2,
		trigger: { target: "useCardToTargeted" },
		filter(event, player) {
			if (event.player === player || get.color(event.card) !== "black") {
				return false;
			}
			if (player.hasSkill("jiu")) {
				return player.hasDiscardableCards(player, "h", card => _status.connectMode || lib.filter.cardDiscardable(card, player, "dcjiudun"));
			}
			return true;
		},
		async cost(event, trigger, player) {
			if (player.hasSkill("jiu")) {
				const goon = get.effect(player, trigger.card, trigger.player, player) < -4 * Math.max(0, 5 - Math.sqrt(player.countCards("h")));
				const result = await player
					.chooseToDiscard({
						prompt: get.prompt(event.skill),
						prompt2: `<div class="text center">弃置一张手牌，令${get.translation(trigger.card)}对你无效</div>`,
						chooseonly: true,
						ai: card => (goon ? 4.5 + Math.max(0, 3 - player.hp) - get.value(card) : 0),
					})
					.set("goon", goon)
					.forResult();
				event.result = {
					...result,
					cost_data: "discard",
				};
				return;
			}
			const result = await player
				.chooseBool({
					prompt: get.prompt(event.skill),
					prompt2: "摸一张牌，然后视为使用一张【酒】",
					ai: () => true,
				})
				.forResult();
			event.result = {
				...result,
				cost_data: "use",
			};
		},
		async content(event, trigger, player) {
			if (event.cost_data === "discard") {
				await player.discard(event.cards);
				trigger.excluded.add(player);
				game.log(trigger.card, "对", player, "无效");
				return;
			}
			await player.draw();
			await player.chooseUseTarget({
				card: { name: "jiu", isCard: true },
				forced: true,
			});
		},
		ai: {
			jiuSustain: true,
			skillTagFilter(player, tag, name) {
				if (name !== "phase") {
					return false;
				}
			},
			effect: {
				target(card, player, target) {
					if (player === target || typeof card !== "object" || get.color(card) !== "black") {
						return;
					}
					if (target.hasSkill("jiu")) {
						if (card.name !== "huogong" && get.tag(card, "damage") && get.attitude(player, target) <= 0 && target.hasCard(card => _status.connectMode || lib.filter.cardDiscardable(card, player, "dcjiudun"), "h")) {
							return [0, -1];
						}
					} else {
						return [1, 1.2];
					}
				},
			},
		},
	},
};

export const translate = {
	ruanji: "阮籍",
	dczhaowen: "昭文",
	dczhaowen_tag: "昭文",
	dczhaowen_info: "出牌阶段开始时，你可以展示所有手牌。然后你于本回合获得如下效果：1.你可以将其中一张黑色牌当做任意一张普通锦囊牌使用（每回合每种牌名限一次）；2.当你使用其中的一张红色牌时，你摸一张牌。",
	dcjiudun: "酒遁",
	dcjiudun_info: "①以你为目标的【酒】（使用方法①）的作用效果改为“目标对应的角色使用的下一张【杀】的伤害基数+1”。②当你成为其他角色使用黑色牌的目标后，若你：未处于【酒】状态，你可以摸一张牌并视为使用一张【酒】；处于【酒】状态，你可以弃置一张手牌令此牌对你无效。",
	"#dczhaowen1": "我辈昭昭，正始之音浩荡。",
	"#dczhaowen2": "正文之昭，微言之绪，绝而复续。",
	"#dcjiudun1": "籍不胜酒力，恐失言失仪。",
	"#dcjiudun2": "秋月春风正好，不如大醉归去。",
	"#ruanji:die": "诸君，欲与我同醉否？",
};

export const characterTitle = {
	ruanji: "命世大贤",
};

export const characterIntro = {
	ruanji: "阮籍（公元210年～263年），字嗣宗，陈留尉氏（今河南省开封市）人，三国时期魏国诗人、竹林七贤之一。阮瑀之子，门荫入仕，累迁步兵校尉，世称阮步兵。崇奉老庄之学，政治上则采取谨慎避祸的态度。景元四年（公元263年），阮籍去世，享年五十三岁。作为“正始之音”的代表，著有《咏怀八十二首》、《大人先生传》等，其著作收录在《阮籍集》中。",
};

export const rank = "bp";

export const rarity = "epic";
