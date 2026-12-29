import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ns_jiaxu: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["nsyice", "luanwu"],
	},
};

export const skill = {
	//S贾诩
	nsyice: {
		trigger: {
			player: "loseAfter",
			global: ["cardsDiscardAfter", "loseAsyncAfter"],
		},
		filter(event, player) {
			if (event.name === "cardsDiscard") {
				const evt = event.getParent();
				if (evt.name !== "orderingDiscard" || !evt.relatedEvent || evt.relatedEvent.player !== player || !["useCard", "respond"].includes(evt.relatedEvent.name)) {
					return false;
				}
				return event.cards.filterInD("d").length > 0;
			}
			if (event.type !== "discard") {
				return false;
			}
			const evt = event.getl(player);
			return evt.cards2 && evt.cards2.filterInD("d").length > 0;
		},
		forced: true,
		async content(event, trigger, player) {
			const relatedEvent = trigger.getParent().relatedEvent;
			if ((trigger.name === "discard" && !trigger.delay) || (relatedEvent && relatedEvent.name === "respond")) {
				await game.delayx();
			}
			let discardedCards;
			if (trigger.getl) {
				discardedCards = trigger.getl(player).cards2.filterInD("d");
			} else {
				discardedCards = trigger.cards.filterInD("d");
			}
			let result;
			if (discardedCards.length === 1) {
				result = { bool: true, links: discardedCards };
			} else {
				const dialog = ["遗策：选择要放置的卡牌", '<div class="text center">（从左到右为从旧到新，后选择的后置入）</div>', discardedCards];
				const expansionCards = player.getExpansions("nsyice");
				expansionCards.reverse();
				if (expansionCards.length) {
					dialog.push('<div class="text center">原有“策”</div>');
					dialog.push(expansionCards);
				}
				result = await player
					.chooseButton(dialog, true, discardedCards.length)
					.set("filterButton", button => _status.event.cards.includes(button.link))
					.set("cards", discardedCards)
					.forResult();
			}
			const expansionEvent = player.addToExpansion(result.links, "gain2");
			expansionEvent.gaintag.add("nsyice");
			await expansionEvent;

			const storage = player.getExpansions("nsyice");
			let matchedCards;
			for (const [startIndex, startCard] of storage.entries()) {
				const followingCards = storage.slice(startIndex + 1).reverse();
				for (const [reverseIndex, endCard] of followingCards.entries()) {
					if (get.number(startCard) !== get.number(endCard)) {
						continue;
					}
					const endIndex = storage.length - 1 - reverseIndex;
					matchedCards = storage.splice(startIndex, endIndex - startIndex + 1);
					break;
				}
				if (matchedCards) {
					break;
				}
			}
			if (!matchedCards) {
				return;
			}

			const edgeCards = [matchedCards.shift(), matchedCards.pop()];
			if (matchedCards.length) {
				await player.gain(matchedCards, "gain2");
			}
			const arrangeResult = await player.chooseButton(["将一张牌置于牌堆顶，将另一张牌置于牌堆底", edgeCards], true).forResult();
			const loseEvent = player.lose(edgeCards, ui.cardPile).set("topper", arrangeResult.links[0]);
			loseEvent.insert_index = (event, card) => (card === event.topper ? ui.cardPile.firstChild : null);
			const canDamage = !_status.dying.length;
			await loseEvent;
			if (!canDamage) {
				return;
			}

			const targetResult = await player
				.chooseTarget("对一名角色造成1点伤害", true)
				.set("ai", target => get.damageEffect(target, _status.event.player, _status.event.player))
				.forResult();
			if (targetResult.bool) {
				const target = targetResult.targets[0];
				player.line(target);
				await target.damage("nocard");
			}
		},
		onremove(player, skill) {
			const cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile(cards);
			}
		},
		marktext: "策",
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
	},
};

export const translate = {
	ns_jiaxu: "★贾诩",
	ns_jiaxu_prefix: "★",
	nsyice: "遗策",
	nsyice_info: "锁定技，当你使用/打出/弃置的牌进入弃牌堆后，你将这些牌以任意顺序置于你的武将牌上，称为“策”。若这些“策”中有点数相同的牌，则你获得这两张牌中的所有牌，将这两张牌置于牌堆两端。若场上没有处于濒死状态的角色，则你对一名角色造成1点伤害。",
};

export const characterTitle = {
	ns_jiaxu: "乱武天下",
};

export const rank = "am";

export const rarity = "epic";
