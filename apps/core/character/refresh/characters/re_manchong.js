import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_manchong: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["rejunxing", "yuce"],
	},
};

export const skill = {
	rejunxing: {
		enable: "phaseUse",
		audio: 2,
		usable: 1,
		filterCard: lib.filter.cardDiscardable,
		selectCard: [1, Infinity],
		filter(event, player) {
			return player.countCards("h") > 0;
		},
		check(card) {
			if (ui.selected.cards.length) {
				return -1;
			}
			return 6 - get.value(card);
		},
		filterTarget(card, player, target) {
			return player != target;
		},
		allowChooseAll: true,
		async content(event, trigger, player) {
			const { target, cards } = event;
			// step 0
			const result = await target
				.chooseToDiscard(cards.length, "弃置" + get.cnNumber(cards.length) + "张牌并失去1点体力，或点取消将武将牌翻面并摸" + get.cnNumber(cards.length) + "张牌", "he")
				.set("ai", function (card) {
					const player = get.event().player;
					if (get.event().cardsx?.length > 3 || player.hasSkillTag("noturn") || player.isTurnedOver() || ((get.name(card) == "tao" || get.name(card) == "jiu") && lib.filter.cardSavable(card, player, player))) {
						return -1;
					}
					if (player.hp <= 1) {
						if (
							cards.length < player.getEnemies().length &&
							player.hasCard(cardx => {
								return (get.name(cardx) == "tao" || get.name(cardx) == "jiu") && lib.filter.cardSavable(cardx, player, player);
							}, "hs")
						) {
							return 7 - get.value(card);
						}
						return -1;
					}
					return 24 - 5 * cards.length - 2 * Math.min(4, player.hp) - get.value(card);
				})
				.set("cardsx", cards)
				.forResult();
			// step 1
			if (!result.bool) {
				await target.turnOver();
				await target.draw(cards.length);
			} else {
				await target.loseHp();
			}
		},
		ai: {
			order: 2,
			threaten: 1.8,
			result: {
				target(player, target) {
					if (target.hasSkillTag("noturn")) {
						return 0;
					}
					if (target.isTurnedOver()) {
						return 2;
					}
					return -1 / (target.countCards("h") + 1);
				},
			},
		},
	},
	rejuece: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		direct: true,
		filter(event, player) {
			return game.hasPlayer(function (current) {
				return (
					current != player &&
					current.getHistory("lose", function (evt) {
						return evt.cards2 && evt.cards2.length > 0;
					}).length > 0
				);
			});
		},
		async content(event, trigger, player) {
			// step 0
			const result = await player
				.chooseTarget(get.prompt("rejuece"), "对一名本回合失去过牌的其他角色造成1点伤害", function (card, player, target) {
					return _status.event.targets.includes(target);
				})
				.set(
					"targets",
					game.filterPlayer(function (current) {
						return (
							current != player &&
							current.getHistory("lose", function (evt) {
								return evt.cards2 && evt.cards2.length > 0;
							}).length > 0
						);
					})
				)
				.set("ai", function (target) {
					var player = _status.event.player;
					return get.damageEffect(target, player, player);
				})
				.forResult();
			// step 1
			if (result.bool) {
				var target = result.targets[0];
				player.logSkill("rejuece", target);
				await target.damage();
			}
		},
	},
	remieji: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.countCards("h", { type: ["trick", "delay"], color: "black" });
		},
		filterCard(card) {
			return get.color(card) == "black" && get.type(card, "trick") == "trick";
		},
		filterTarget(card, player, target) {
			return target != player && target.countCards("he") > 0;
		},
		discard: false,
		delay: false,
		loseTo: "cardPile",
		insert: true,
		visible: true,
		check(card) {
			return 8 - get.value(card);
		},
		async content(event, trigger, player) {
			const { target, cards } = event;
			await player.showCards(cards, `${get.translation(player)}对${get.translation(target)}发动了【${get.translation(event.name)}】`);
			if (
				!target.countCards("he", function (card) {
					if (get.type2(card) == "trick") {
						return true;
					}
					return lib.filter.cardDiscardable(card, target, "remieji");
				})
			) {
				return;
			} else {
				const result = await target
					.chooseCard("he", true, function (card, player) {
						if (get.type2(card) == "trick") {
							return true;
						}
						return lib.filter.cardDiscardable(card, player, "remieji");
					})
					.set("prompt", "选择交给" + get.translation(player) + "一张锦囊牌，或依次弃置两张非锦囊牌。")
					.forResult();
				if (result.cards?.length) {
					const {
						cards: [card],
					} = result;
					if (get.type2(card) == "trick") {
						await target.give(card, player);
					} else {
						await target.discard(card);
						await target.chooseToDiscard("he", true, function (card) {
							return get.type2(card) != "trick";
						});
					}
				}
			}
		},
		ai: {
			order: 9,
			result: {
				target: -1,
			},
		},
	},
	decadelihuo: {
		trigger: { player: "useCard1" },
		filter(event, player) {
			if (event.card.name == "sha" && !game.hasNature(event.card)) {
				return true;
			}
			return false;
		},
		audio: "lihuo",
		prompt2(event) {
			return "将" + get.translation(event.card) + "改为火属性";
		},
		audioname: ["re_chengpu"],
		check(event, player) {
			return (
				event.baseDamage > 1 &&
				game.hasPlayer(function (current) {
					return !event.targets.includes(current) && player.canUse(event.card, current) && get.attitude(player, current) < 0 && !current.hasShan() && get.effect(current, { name: "sha", nature: "fire" }, player, player) > 0;
				})
			);
		},
		async content(event, trigger, player) {
			game.setNature(trigger.card, "fire");
		},
		group: ["decadelihuo2", "decadelihuo3"],
		ai: {
			fireAttack: true,
		},
	},
	decadelihuo2: {
		trigger: { player: "useCard2" },
		sourceSkill: "decadelihuo",
		filter(event, player) {
			if (event.card.name != "sha" || !game.hasNature(event.card, "fire")) {
				return false;
			}
			return game.hasPlayer(function (current) {
				return !event.targets.includes(current) && player.canUse(event.card, current);
			});
		},
		direct: true,
		async content(event, trigger, player) {
			// step 0
			const result = await player
				.chooseTarget(get.prompt("decadelihuo"), "为" + get.translation(trigger.card) + "增加一个目标", function (card, player, target) {
					return !_status.event.sourcex.includes(target) && player.canUse(_status.event.card, target);
				})
				.set("sourcex", trigger.targets)
				.set("card", trigger.card)
				.set("ai", function (target) {
					var player = _status.event.player;
					return get.effect(target, _status.event.card, player, player);
				})
				.forResult();
			// step 1 & 2
			if (result.bool) {
				if (!event.isMine() && !_status.connectMode) {
					await game.delayx();
				}
				const target = result.targets[0];
				player.logSkill("decadelihuo", target);
				trigger.targets.push(target);
			}
		},
	},
	decadelihuo3: {
		trigger: { player: "useCardAfter" },
		sourceSkill: "decadelihuo",
		filter(event, player) {
			return (
				event.card.name == "sha" &&
				game.hasNature(event.card, "fire") &&
				event.targets.length > 1 &&
				player.getHistory("sourceDamage", function (evt) {
					return evt.card == event.card;
				}).length > 0
			);
		},
		forced: true,
		audio: "lihuo",
		audioname: ["re_chengpu"],
		async content(event, trigger, player) {
			await player.loseHp();
		},
	},
	decadechunlao: {
		audio: "chunlao",
		audioname: ["re_chengpu"],
		enable: "chooseToUse",
		viewAs: { name: "jiu", isCard: true },
		viewAsFilter(player) {
			return !player.isLinked();
		},
		filter(event, player) {
			return !player.isLinked();
		},
		filterCard: () => false,
		selectCard: -1,
		log: false,
		async precontent(event, trigger, player) {
			player.logSkill("decadechunlao");
			await player.link();
		},
		group: ["decadechunlao2", "decadechunlaox"],
		ai: { jiuOther: true },
	},
	decadechunlaox: {
		trigger: { player: "damageBegin2" },
		silent: true,
		lastDo: true,
		sourceSkill: "decadechunlao",
		filter(event, player) {
			return !player.isLinked();
		},
		async content(event, trigger, player) {
			trigger.decadechunlaox = true;
		},
	},
	decadechunlao2: {
		trigger: {
			source: "damageSource",
			player: "damageEnd",
		},
		prompt: "是否发动【醇醪】将武将牌重置？",
		sourceSkill: "decadechunlao",
		filter(event, player) {
			return player.isLinked() && event.num > 1 && !event.decadechunlaox;
		},
		async content(event, trigger, player) {
			await player.link();
		},
	},
};

export const translate = {
	decadelihuo: "疠火",
	decadelihuo2: "疠火",
	decadelihuo3: "疠火",
	decadelihuo_info: "当你声明使用普【杀】后，你可以将此【杀】改为火【杀】。当你使用火【杀】选择目标时，可以选择一个额外目标。你使用的火【杀】结算完成后，若此【杀】的目标数大于1且你因此【杀】造成过伤害，则你失去1点体力。",
	decadechunlao: "醇醪",
	decadechunlao2: "醇醪",
	decadechunlao_info: "你可以对其他角色使用【酒（使用方法②）】。当你需要使用【酒】时，若你的武将牌未横置，则你可以将武将牌横置，然后视为使用【酒】。当你受到或造成伤害后，若伤害值大于1且你的武将牌横置，则你可以重置武将牌。",
	rejuece: "绝策",
	rejuece_info: "结束阶段，你可以对一名本回合内失去过牌的其他角色造成1点伤害。",
	remieji: "灭计",
	remieji_info: "出牌阶段限一次，你可以将一张黑色锦囊牌置于牌堆顶，然后令一名有牌的其他角色选择一项：交给你一张锦囊牌，或依次弃置两张非锦囊牌。",
	re_manchong: "界满宠",
	re_manchong_prefix: "界",
	rejunxing: "峻刑",
	rejunxing_info: "出牌阶段限一次，你可以弃置任意张手牌并选择一名其他角色。该角色选择一项：1.弃置X张牌并失去1点体力。2.翻面并摸X张牌。（X为你弃置的牌数）",
	"#rejunxing1": "严法尚公，岂分贵贱而异施？",
	"#rejunxing2": "情理可容之事，法未必能容！",
	"#re_manchong:die": "宠一生为公，无愧忠俭之节……",
	"#yuce_re_manchong1": "骄之以利，示之以慑！",
	"#yuce_re_manchong2": "虽举得于外，则福生于内矣。",
};

export const characterTitle = {
	re_manchong: "政法兵谋",
};

export const rank = "bp";

export const rarity = "rare";
