import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_simazhao: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["spzhaoxin", "splanggu"],
		names: "司马|昭",
		groupBorder: "jin",
	},
};

export const skill = {
	spzhaoxin: {
		trigger: { player: "phaseDrawEnd" },
		check(event, player) {
			return player.getUseValue({ name: "sha", isCard: true }) > 0;
		},
		filter(event, player) {
			return player.hasCards("h");
		},
		async content(event, trigger, player) {
			await player.showHandcards();
			await player.chooseUseTarget({
				card: get.autoViewAs({ name: "sha" }),
				addCount: false,
			});
		},
	},
	splanggu: {
		trigger: { player: "damageEnd" },
		filter(event, player) {
			return get.itemtype(event.source) === "player";
		},
		logTarget: "source",
		async content(event, trigger, player) {
			const result = await player.judge().forResult();
			if (!trigger.source.hasCards("h")) {
				return;
			}
			await player
				.discardPlayerCard({
					target: trigger.source,
					position: "h",
					selectButton: [1, Infinity],
					allowChooseAll: true,
					filterButton: button => get.suit(button.link) === get.event().suit,
					visible: true,
				})
				.set("suit", result.suit);
		},
		group: "splanggu_rewrite",
	},
	splanggu_rewrite: {
		trigger: { player: "judge" },
		sourceSkill: "splanggu",
		filter(event, player) {
			return player.hasCards("hs") && event.getParent()?.name === "splanggu";
		},
		direct: true,
		async content(event, trigger, player) {
			const cardResult = await player
				.chooseCard({
					prompt: `狼顾的判定结果为${get.translation(trigger.player.judging[0])}，是否打出一张手牌进行代替？`,
					position: "hs",
					filterCard(card, player) {
						const event = get.event();
						const mod2 = game.checkMod(card, player, event, "unchanged", "cardEnabled2", player);
						if (mod2 !== "unchanged") {
							return Boolean(mod2);
						}
						const mod = game.checkMod(card, player, "unchanged", "cardRespondable", player);
						if (mod !== "unchanged") {
							return Boolean(mod);
						}
						return true;
					},
					ai: () => -1,
				})
				.forResult();
			if (!cardResult.bool || !cardResult.cards?.length) {
				return;
			}
			await player.respond({
				cards: cardResult.cards,
				highlight: true,
				skill: "splanggu",
				noOrdering: true,
			});
			const judgedCard = trigger.player.judging[0];
			if (judgedCard.clone) {
				judgedCard.clone.classList.remove("thrownhighlight");
				game.broadcast(card => {
					if (card.clone) {
						card.clone.classList.remove("thrownhighlight");
					}
				}, judgedCard);
				game.addVideo("deletenode", player, get.cardsInfo([judgedCard.clone]));
			}
			const discardEvent = game.cardsDiscard(judgedCard);
			trigger.player.judging[0] = cardResult.cards[0];
			trigger.orderingCards.addArray(cardResult.cards);
			game.log(trigger.player, "的判定牌改为", cardResult.cards[0]);
			const delayEvent = game.delay(2);
			await discardEvent;
			await delayEvent;
		},
	},
};

export const translate = {
	sp_simazhao: "SP司马昭",
	sp_simazhao_prefix: "SP",
	spzhaoxin: "昭心",
	spzhaoxin_info: "摸牌阶段结束时，你可以展示所有手牌，然后视为使用一张【杀】。",
	splanggu: "狼顾",
	splanggu_rewrite: "狼顾",
	splanggu_info: "当你受到有来源的伤害后，你可以进行判定（此判定结果生效前，你可以打出一张手牌代替判定牌）。然后你可以观看伤害来源的手牌并弃置其中的任意张与判定结果花色相同的牌。",
};

export const characterTitle = {
	sp_simazhao: "狼子野心",
};

export const rank = "b";

export const rarity = "rare";
