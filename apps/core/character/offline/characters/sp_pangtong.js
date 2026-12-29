import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_pangtong: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["xinmanjuan", "zuixiang"],
	},
};

export const skill = {
	xinmanjuan: {
		audio: "manjuan",
		forced: true,
		trigger: {
			player: "gainAfter",
			global: "loseAsyncAfter",
		},
		filter(event, player) {
			const hs = player.getCards("h");
			return event.type !== "xinmanjuan" && event.getg(player).some(card => hs.includes(card));
		},
		async content(event, trigger, player) {
			const hs = player.getCards("h");
			const cards = trigger.getg(player).filter(card => hs.includes(card));
			const rawCards = cards.slice();
			await player.loseToDiscardpile({ cards });
			if (_status.currentPhase !== player) {
				return;
			}
			for (const card of cards) {
				const cardsToGain = [];
				const number = get.number(card);
				for (const current of ui.discardPile.childNodes) {
					if (!rawCards.includes(current) && get.number(current) === number) {
						cardsToGain.push(current);
					}
				}
				if (!cardsToGain.length) {
					continue;
				}
				const result = await player
					.chooseButton({
						createDialog: ["是否获得其中的一张牌？", cardsToGain],
						ai: button => get.value(button.link),
					})
					.forResult();
				if (!result.bool) {
					continue;
				}
				await player.gain({ cards: [result.links[0]], animate: "gain2" }).set("type", "xinmanjuan");
			}
		},
		ai: {
			threaten: 4.2,
			nogain: 1,
			skillTagFilter(player) {
				return player !== _status.currentPhase;
			},
		},
	},
	manjuan: {
		audio: true,
		trigger: { global: "loseAfter" },
		filter(event, player) {
			if (event.type !== "discard") {
				return false;
			}
			if (event.player === player) {
				return false;
			}
			if (!player.countCards("he")) {
				return false;
			}
			return event.cards2.some(card => get.position(card, true) === "d");
		},
		direct: true,
		gainable: true,
		async content(event, trigger, player) {
			if (trigger.delay === false) {
				await game.delay();
			}
			const cards = [];
			const suits = ["club", "spade", "heart", "diamond"];
			for (const card of trigger.cards2) {
				if (get.position(card, true) === "d") {
					cards.push(card);
					suits.remove(get.suit(card));
				}
			}
			if (!cards.length) {
				return;
			}
			let maxValue = 0;
			for (const card of cards) {
				maxValue = Math.max(maxValue, get.value(card));
			}
			maxValue += cards.length - 1;
			const result = await player
				.chooseToDiscard({
					position: "he",
					filterCard: { suit: suits },
					ai: card => _status.event.maxval - get.value(card),
				})
				.set("maxval", maxValue)
				.set("dialog", [get.prompt(event.name), "hidden", cards])
				.set("logSkill", event.name)
				.forResult();
			if (!result.bool) {
				return;
			}
			await player.gain({ cards, animate: "gain2", log: true });
		},
		ai: {
			threaten: 1.3,
		},
	},
	zuixiang: {
		skillAnimation: true,
		animationColor: "gray",
		audio: true,
		limited: true,
		trigger: { player: "phaseZhunbeiBegin" },
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const cards = get.cards(3);
			const showEvent = player.showCards(cards);
			const expansionEvent = player.addToExpansion({
				cards,
				animate: "gain2",
				gaintag: ["zuixiang2"],
			});
			await showEvent;
			await expansionEvent;
			if (lib.skill.zuixiang.filterSame(cards)) {
				await player.gain({ cards, animate: "gain2" }).set("type", "xinmanjuan");
				return;
			}
			trigger._zuixiang = true;
			player.addSkill("zuixiang2");
		},
		filterSame(c) {
			const numbers = c.map(card => get.number(card));
			return new Set(numbers).size !== numbers.length;
		},
	},
	zuixiang2: {
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
		mod: {
			cardEnabled(card, player) {
				const type = get.type2(card);
				if (player.getExpansions("zuixiang2").some(card => get.type2(card, false) === type)) {
					return false;
				}
			},
			cardRespondable(card, player) {
				const type = get.type2(card);
				if (player.getExpansions("zuixiang2").some(card => get.type2(card, false) === type)) {
					return false;
				}
			},
			cardSavable(card, player) {
				const type = get.type2(card);
				if (player.getExpansions("zuixiang2").some(card => get.type2(card, false) === type)) {
					return false;
				}
			},
		},
		trigger: {
			player: "phaseZhunbeiBegin",
			target: "useCardToBefore",
		},
		forced: true,
		charlotte: true,
		sourceSkill: "zuixiang",
		filter(event, player) {
			if (event.name === "phaseZhunbei") {
				return !event._zuixiang;
			}
			const type = get.type2(event.card);
			return player.getExpansions("zuixiang2").some(card => get.type2(card) === type);
		},
		async content(event, trigger, player) {
			if (event.triggername === "useCardToBefore") {
				trigger.cancel();
				return;
			}
			const newCards = get.cards(3);
			await player.addToExpansion({
				cards: newCards,
				animate: "gain2",
				gaintag: ["zuixiang2"],
			});
			const cards = player.getExpansions("zuixiang2");
			const showEvent = player.showCards(cards);
			if (!lib.skill.zuixiang.filterSame(cards)) {
				await showEvent;
				return;
			}
			const gainEvent = player.gain({ cards, animate: "gain2", log: true }).set("type", "xinmanjuan");
			player.removeSkill("zuixiang2");
			await showEvent;
			await gainEvent;
		},
		ai: {
			effect: {
				target(card, player, target) {
					const type = get.type2(card);
					if (target.getExpansions("zuixiang2").some(card => get.type2(card) === type)) {
						return "zeroplayertarget";
					}
				},
			},
		},
	},
};

export const translate = {
	sp_pangtong: "☆SP庞统",
	sp_pangtong_prefix: "☆SP",
	manjuan: "漫卷",
	manjuan_info: "其他角色的牌因弃置而进入弃牌堆后，你可以弃置一张花色与之不同的牌，然后获得此牌。",
	xinmanjuan: "漫卷",
	xinmanjuan_info: `锁定技，当你不因${get.poptip("xinmanjuan")}或${get.poptip("zuixiang")}而得到牌时，你将此牌置入弃牌堆。然后若此时处于你的回合内，则你可以从弃牌堆中选择获得一张与此牌点数相同的其他牌。`,
	zuixiang: "醉乡",
	zuixiang2: "醉乡",
	zuixiang_info: "限定技，准备阶段开始时，你可以亮出牌堆顶的三张牌并置于你的武将牌上。你不能使用或打出与该些牌同类的牌，所有同类牌对你无效。之后的每个准备阶段，你须重复展示一次，直到这些牌中任意两张点数相同。然后，你获得这些牌。",
	"#manjuan": "漫卷纵酒，白首狂歌。",
	"#zuixiang": "懵懵醉乡中，天下心中藏。",
	"#sp_pangtong:die": "纵有治世才，难遇治世主……",
};

export const characterTitle = {
	sp_pangtong: "荆楚之高俊",
};

export const rank = "ap";

export const rarity = "legend";
