import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_sunyi: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["twzaoli"],
		dieAudios: ["sunyi"],
	},
};

export const skill = {
	//孙翊
	twzaoli: {
		audio: "zaoli",
		trigger: { player: "phaseUseBegin" },
		init(player) {
			if (player.isPhaseUsing()) {
				const hs = player.getCards("h");
				player.getHistory("gain", evt => {
					hs.removeArray(evt.cards);
				});
				if (hs.length) {
					player.addGaintag(hs, "twzaoli");
				}
			}
		},
		filter(event, player) {
			return player.hasCards("he");
		},
		forced: true,
		group: "twzaoli_mark",
		async content(event, trigger, player) {
			let chosenCards = [];
			if (player.hasCards("h", card => get.type(card) !== "equip")) {
				const result = await player
					.chooseCard({
						position: "h",
						selectCard: [1, Infinity],
						forced: true,
						prompt: "躁厉：请选择至少一张非装备手牌，你弃置这些牌和所有装备牌",
						filterCard: (card, player) => get.type(card) !== "equip" && lib.filter.cardDiscardable(card, player, "twzaoli"),
						allowChooseAll: true,
						ai: card => {
							if (!card.hasGaintag("twzaoli_temp")) {
								return 5 - get.value(card);
							}
							return 1;
						},
					})
					.forResult();
				chosenCards = result.cards || [];
			}
			const cards = player.getCards("he", { type: "equip" });
			const subtypes = [];
			event.subtype = subtypes.addArray(cards.map(card => get.subtype(card)));
			cards.addArray(chosenCards);
			if (cards.length) {
				await player.discard({ cards });
			}
			event.cards = cards;
			await player.draw(cards.length);
			let num = 0;
			for (const subtype of subtypes) {
				const card = get.cardPile2(card => get.type(card) === "equip" && get.subtype(card) === subtype);
				if (card) {
					num++;
					player.$gain2(card);
					await game.delayx();
					await player.equip(card);
				}
			}
			if (num <= 2) {
				return;
			}
			await player.loseHp();
		},
		onremove(player) {
			player.removeGaintag("twzaoli");
		},
		mod: {
			cardEnabled2(card, player) {
				if (player.isPhaseUsing() && get.itemtype(card) === "card" && card.hasGaintag("twzaoli")) {
					return false;
				}
			},
		},
		subSkill: {
			mark: {
				trigger: { player: ["phaseUseBegin", "phaseUseAfter", "phaseAfter"] },
				filter(event, player) {
					return player.hasCards("h");
				},
				direct: true,
				firstDo: true,
				async content(event, trigger, player) {
					if (event.triggername === "phaseUseBegin") {
						const hs = player.getCards("h");
						player.getHistory("gain", evt => {
							hs.removeArray(evt.cards);
						});
						if (hs.length) {
							player.addGaintag(hs, "twzaoli");
						}
					} else {
						player.removeGaintag("twzaoli");
					}
				},
			},
		},
	},
};

export const translate = {
	tw_sunyi: "TW孙翊",
	tw_sunyi_prefix: "TW",
	twzaoli: "躁厉",
	twzaoli_info: "锁定技。①出牌阶段，你只能使用或打出你本回合得到的手牌。②出牌阶段开始时，你须弃置你区域内的所有装备牌并弃置任意张非装备手牌，你摸等量的牌，从牌堆中将你此次弃置的装备牌对应副类别的装备牌置入装备区。若你以此法置入了超过两张装备牌，你失去1点体力。",
};

export const characterTitle = {
	tw_sunyi: "府中遇刺",
};
