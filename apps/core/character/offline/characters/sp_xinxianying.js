import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_xinxianying: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["spmingjian", "spyinzhi"],
	},
};

export const skill = {
	//桌游志贴纸
	spyinzhi: {
		trigger: { player: "damageEnd" },
		frequent: true,
		filter(event, player) {
			return event.num > 0;
		},
		getIndex: event => event.num,
		async content(event, trigger, player) {
			let cards = get.cards(2);
			await game.cardsGotoOrdering(cards);
			await player.showCards(cards);
			const { source } = trigger;
			let count = cards.filter(card => get.suit(card) === "spade").length;
			while (count-- && source?.isIn() && game.hasPlayer(current => current !== source && source.countGainableCards(current, "h"))) {
				const result = await player
					.chooseTarget(`令一名角色获得${get.translation(source)}的一张手牌`, (card, player, target) => {
						const source = get.event().source;
						return target !== source && source.countGainableCards(target, "h");
					})
					.set("source", source)
					.set("ai", target => {
						const { player, source } = get.event();
						return get.effect(target, { name: "shunshou_copy", position: "h" }, source, player);
					})
					.forResult();
				if (!result?.targets?.length) {
					continue;
				}
				const [target] = result.targets;
				player.line([source, target], "green");
				if (source.countGainableCards(target, "h")) {
					await target.gainPlayerCard(source, "h", true);
				}
			}
			cards = cards.filter(card => get.suit(card) !== "spade");
			if (cards.length) {
				await player.gain(cards, "gain2", "log");
			}
		},
	},
	spmingjian: {
		trigger: { global: "phaseBegin" },
		filter(event, player) {
			return player.hasCards("he");
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCard({
					prompt: get.prompt2("spmingjian", trigger.player),
					position: "he",
					ai: card => {
						if (get.attitude(player, trigger.player) > 0 && trigger.player.countCards("j") > 0) {
							return 5 - get.value(card);
						}
						return -1;
					},
					filterCard: (card, cardPlayer, chooseEvent) => get.position(card) !== "e" || lib.filter.cardDiscardable(card, cardPlayer, chooseEvent),
				})
				.forResult();
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const card = event.cards[0];
			let index;
			if (get.position(card) === "e") {
				index = 0;
			} else if (!lib.filter.cardDiscardable(card, player, event)) {
				index = 1;
			} else {
				const name = get.translation(trigger.player);
				const controlResult = await player
					.chooseControl({
						choiceList: [`令${name}跳过本回合的判定阶段`, `令${name}于本回合的判定中不触发「判定结果生效前」的时机`],
						ai: () => 0,
					})
					.forResult();
				index = controlResult.index;
			}
			if (index === 0) {
				const discardEvent = player.discard({ cards: [card] });
				trigger.player.skip("phaseJudge");
				await discardEvent;
				return;
			}
			const expansionEvent = trigger.player.addToExpansion({
				cards: [card],
				source: player,
				animate: "giveAuto",
				gaintag: ["spmingjian_charlotte"],
			});
			trigger.player.addSkill("spmingjian_charlotte");
			await expansionEvent;
		},
		ai: {
			expose: 0.25,
		},
	},
	spmingjian_charlotte: {
		trigger: { player: ["judgeBefore", "phaseAfter"] },
		forced: true,
		firstDo: true,
		silent: true,
		popup: false,
		charlotte: true,
		sourceSkill: "spmingjian",
		async content(event, trigger, player) {
			if (trigger.name === "phase") {
				player.removeSkill(event.name);
			} else {
				trigger.noJudgeTrigger = true;
			}
		},
		onremove(player, skill) {
			const cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile({ cards });
			}
		},
		marktext: "鉴",
		intro: {
			name: "明鉴",
			content: "expansion",
			markcount: "expansion",
		},
	},
};

export const translate = {
	sp_xinxianying: "SP辛宪英",
	sp_xinxianying_prefix: "SP",
	spmingjian: "明鉴",
	spmingjian_info: "一名角色的回合开始时，你可以选择一项：①弃置一张牌，然后其跳过本回合的判定阶段。②将一张手牌置于其武将牌上，然后其本回合内进行判定时不触发「判定结果生效前」的时机，且其回合结束时将此牌置入弃牌堆。",
	spyinzhi: "隐智",
	spyinzhi_info: "当你受到1点伤害后，你可以亮出牌堆顶的两张牌。若其中有黑桃牌，则你可以进行至多X次「令一名角色获得伤害来源的一张手牌」的步骤。然后获得其余的牌。（X为其中黑桃牌的数量）",
};

export const characterTitle = {
	sp_xinxianying: "明鉴业才",
};

export const rank = "bp";

export const rarity = "rare";
