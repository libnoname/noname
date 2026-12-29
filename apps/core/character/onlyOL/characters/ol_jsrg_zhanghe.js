import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_jsrg_zhanghe: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["olqiongtu", "olxianzhu"],
		doubleGroup: ["wei", "qun"],
		dieAudios: ["jsrg_zhanghe"],
	},
};

export const skill = {
	//闪张郃
	olqiongtu: {
		audio: "jsrgqiongtu",
		enable: "chooseToUse",
		groupSkill: "qun",
		viewAs: {
			name: "wuxie",
			isCard: true,
		},
		viewAsFilter(player) {
			return player.group == "qun";
		},
		filterCard: () => false,
		selectCard: 0,
		usable: 1,
		log: false,
		async precontent(event, trigger, player) {
			player.logSkill("olqiongtu");
			player.addTempSkill("olqiongtu_effect");
		},
		intro: {
			markcount: "expansion",
			content: "expansion",
		},
		subSkill: {
			effect: {
				charlotte: true,
				forced: true,
				popup: false,
				trigger: { player: ["useCard", "useCardAfter"] },
				filter(event, player) {
					return event.skill == "olqiongtu";
				},
				async content(event, trigger, player) {
					if (event.triggername == "useCard") {
						await player.draw();
					} else {
						const skill = "olqiongtu";
						let result;
						if (!player.hasCard(card => get.type(card) != "basic", "he")) {
							result = { bool: false };
						} else {
							result = await player
								.chooseCard({
									prompt: "穷途：将一张非基本牌置于武将牌上",
									forced: true,
									position: "he",
									filterCard(card) {
										return get.type(card) != "basic";
									},
									ai(card) {
										return -get.value(card);
									},
								})
								.forResult();
						}
						if (result.bool && result.cards?.length) {
							const { cards } = result;
							await player.addToExpansion({ cards, gaintag: [skill], animate: "give", source: player });
						} else {
							const cards = player.getExpansions(skill);
							if (cards.length) {
								await player.gain({ cards, animate: "give", source: player });
							}
							await player.changeGroup("wei");
						}
					}
				},
			},
		},
	},
	olxianzhu: {
		audio: "jsrgxianzhu",
		enable: "phaseUse",
		filter(event, player) {
			const types = ["equip", "trick"].removeArray(player.getStorage("olxianzhu_used"));
			return (
				player.group == "wei" &&
				types.length > 0 &&
				player.countDiscardableCards(player, "he", card => {
					const type = get.type2(card);
					return types.includes(type);
				}) > 0
			);
		},
		groupSkill: "wei",
		locked: false,
		viewAs: {
			name: "sha",
			isCard: true,
			cards: [],
			storage: {
				olxianzhu: true,
			},
		},
		ignoreMod: true,
		log: false,
		position: "he",
		filterCard(card, player) {
			const types = ["equip", "trick"].removeArray(player.getStorage("olxianzhu_used"));
			return types.includes(get.type2(card)) && lib.filter.cardDiscardable(card, player, "olxianzhu");
		},
		check(card) {
			const player = _status.event.player;
			const cardx = get.info("olxianzhu").viewAs;
			if (
				game.hasPlayer(current => {
					return player.canUse(cardx, current) && get.effect(current, card, player, player) > 0 && get.effect(current, cardx, player, player) > 0;
				})
			) {
				return 15 - get.value(card);
			}
			return 0;
		},
		async precontent(event, trigger, player) {
			const skill = "olxianzhu";
			const { cards } = event.result;
			player.logSkill(skill);
			player.addTempSkill(`${skill}_used`, "phaseChange");
			player.markAuto(`${skill}_used`, get.type2(cards?.[0]));
			await player.discard({ cards });
			event.result.cards = [];
			event.getParent().oncard = () => {
				const { card, player } = get.event();
				player
					.when("useCardAfter")
					.filter(evt => evt.card == card)
					.then(async (event, trigger, player) => {
						if (game.hasPlayer2(target => target.hasHistory("damage", evt => evt.card == trigger.card))) {
							await player.chooseUseTarget({ card: cards?.[0], addCount: false });
						}
					});
			};
			event.getParent().addCount = false;
		},
		mod: {
			cardUsable(card) {
				if (card.storage && card.storage.olxianzhu) {
					return Infinity;
				}
			},
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
				intro: {
					content: "已弃置过： $",
				},
			},
		},
	},
};

export const translate = {
	ol_jsrg_zhanghe: "闪张郃",
	ol_jsrg_zhanghe_prefix: "闪",
	olqiongtu: "穷途",
	olqiongtu_info: "群势力技，每回合限一次，你可视为使用一张【无懈可击】并摸一张牌，然后你须将一张非基本牌置于你的武将牌上。若你未因此放置牌，你获得武将牌上的所有牌，并变更势力为魏。",
	olxianzhu: "先著",
	olxianzhu_info: "魏势力技，出牌阶段各限一次，你可以弃置一张锦囊牌或装备牌，视为使用一张无次数限制的【杀】。若此【杀】造成伤害，你可使用本次弃置的牌。",
};

export const characterTitle = {
	ol_jsrg_zhanghe: "微子去殷",
};

export const rank = "b";

export const rarity = "epic";
