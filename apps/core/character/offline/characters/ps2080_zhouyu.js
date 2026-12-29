import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ps2080_zhouyu: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["psshiyin", "psquwu", "psliaozou"],
	},
};

export const skill = {
	//官盗S周瑜·二版
	psshiyin: {
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		locked: false,
		group: "psshiyin_change",
		filter(event, player) {
			return event.name !== "phase" || game.phaseNumber === 0;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCard({
					prompt: get.prompt("psshiyin"),
					prompt2: "将一张手牌置于武将牌上，称为“杂音”牌",
					ai: card => 20 - get.value(card),
				})
				.forResult();
		},
		async content(event, trigger, player) {
			await player.addToExpansion({
				cards: event.cards,
				source: player,
				animate: "give",
				gaintag: ["psshiyin"],
			});
		},
		marktext: "音",
		intro: {
			name: "杂音",
			name2: "杂音",
			content: "expansion",
			markcount: "expansion",
		},
		subSkill: {
			change: {
				trigger: { player: "phaseUseBegin" },
				direct: true,
				filter(event, player) {
					return player.hasExpansions("psshiyin") && player.hasCards("h");
				},
				async content(event, trigger, player) {
					const card = player.getExpansions("psshiyin")[0];
					const suits = lib.suit
						.slice()
						.map(suit => [suit, (get.suit(card) === suit ? 1 : 0) + player.countCards("h", { suit })])
						.filter(item => item[1] > 0);
					suits.sort((a, b) => a[1] - b[1]);
					const suit = suits.length > 0 ? suits[0][0] : null;
					const result = await player
						.chooseCard({
							prompt: get.prompt("psshiyin"),
							prompt2: `用一张手牌替换“杂音”牌（${get.translation(card)}）`,
							ai: card => (_status.event.suit && get.suit(card) === _status.event.suit ? 8 - get.value(card) : 0),
						})
						.set("suit", suit)
						.forResult();
					if (!result.bool) {
						return;
					}
					player.logSkill("psshiyin");
					const cardToGain = player.getExpansions("psshiyin")[0];
					await player.addToExpansion({
						cards: [result.cards[0]],
						source: player,
						animate: "give",
						gaintag: ["psshiyin"],
					});
					if (!cardToGain) {
						return;
					}
					await player.gain({
						cards: [cardToGain],
						animate: "gain2",
					});
				},
			},
		},
		ai: {
			combo: "psliaozou",
		},
	},
	psquwu: {
		forced: true,
		trigger: { target: "useCardToBefore" },
		filter(event, player) {
			return player.hasExpansions("psshiyin") && get.suit(player.getExpansions("psshiyin")[0]) === get.suit(event.card);
		},
		async content(event, trigger, player) {
			trigger.cancel();
		},
		ai: {
			threaten: 1.1,
			combo: "psshiyin",
			effect: {
				target(card, player, target, current) {
					const list = target.getExpansions("psshiyin");
					for (const cardx of list) {
						if (get.suit(cardx) === get.suit(card)) {
							return "zeroplayertarget";
						}
					}
				},
			},
		},
		mod: {
			cardEnabled2(card, player) {
				const list = player.getExpansions("psshiyin");
				for (const cardx of list) {
					if (get.suit(cardx) === get.suit(card)) {
						return false;
					}
				}
			},
			cardRespondable(card, player) {
				const list = player.getExpansions("psshiyin");
				for (const cardx of list) {
					if (get.suit(cardx) === get.suit(card)) {
						return false;
					}
				}
			},
			cardSavable(card, player) {
				const list = player.getExpansions("psshiyin");
				for (const cardx of list) {
					if (get.suit(cardx) === get.suit(card)) {
						return false;
					}
				}
			},
		},
	},
	psliaozou: {
		enable: "phaseUse",
		locked: false,
		filter(event, player) {
			return !player.hasSkill("psliaozou_blocker", null, null, false) && player.hasExpansions("psshiyin");
		},
		async content(event, trigger, player) {
			await player.showHandcards(`${get.translation(player)}发动了【聊奏】`);
			const cards = player.getExpansions("psshiyin");
			const hasMatchingSuit = cards.some(card => {
				const suit = get.suit(card);
				return player.hasCard(cardx => get.suit(cardx) === suit);
			});
			if (hasMatchingSuit) {
				player.addTempSkill("psliaozou_blocker", {
					player: ["useCard1", "useSkillBegin", "phaseUseEnd"],
				});
				return;
			}
			await player.draw();
		},
		subSkill: {
			blocker: { charlotte: true },
		},
		mod: {
			aiValue(player, card, num) {
				const suit = get.suit(card);
				if (player.isPhaseUsing() && player.getExpansions("psshiyin").some(i => get.suit(i) === suit)) {
					return num / 5;
				}
			},
			aiUseful() {
				return lib.skill.psliaozou.mod.aiValue.apply(this, arguments);
			},
		},
		ai: {
			combo: "psshiyin",
			order: 9.9,
			result: {
				player(player) {
					const cards = player.getExpansions("psshiyin");
					for (const card of cards) {
						const suit = get.suit(card);
						if (player.hasCard(cardx => get.suit(cardx) === suit)) {
							return 0;
						}
					}
					return 1;
				},
			},
		},
	},
};

export const translate = {
	ps2080_zhouyu: "★周瑜",
	ps2080_zhouyu_prefix: "★",
	psshiyin: "识音",
	psshiyin_info: "①游戏开始时，你可以将一张手牌置于武将牌上，称为“杂音”牌。②出牌阶段开始时，你可以用一张手牌替换“杂音”牌。",
	psquwu: "曲误",
	psquwu_info: "锁定技，你不能使用或打出与“杂音”牌花色相同的牌，且这些牌对你无效。",
	psliaozou: "聊奏",
	psliaozou_info: "出牌阶段，你可以展示所有手牌，若其中没有与“杂音”牌花色相同的牌，你摸一张牌。",
};

export const characterTitle = {
	ps2080_zhouyu: "舞剑助兴",
};

export const rank = "b";

export const rarity = "rare";
