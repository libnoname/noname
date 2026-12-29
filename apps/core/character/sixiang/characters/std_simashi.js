import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_simashi: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["stdjinglve"],
		names: "司马|师",
		groupBorder: "jin",
	},
};

export const skill = {
	//司马师
	stdjinglve: {
		audio: "jinglve",
		trigger: { global: "phaseDiscardBegin" },
		filter(event, player) {
			return player.countCards("h") > 1 && event.player != player;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCard(get.prompt2(event.skill), 2)
				.set("ai", card => {
					if (!_status.event.bool) {
						return 0;
					}
					return 5 - get.value(card);
				})
				.set(
					"bool",
					(() => {
						if (get.attitude(player, trigger.player) >= 0) {
							return false;
						}
						const hs = trigger.player.countCards("h"),
							dis = trigger.player.needsToDiscard(0, true, true);
						return hs && dis > 0;
					})()
				)
				.forResult();
			event.result.targets = [trigger.player];
		},
		async content(event, trigger, player) {
			const cards = event.cards,
				target = event.targets[0];
			await player.showCards(cards, get.translation(player) + "发动了【景略】");
			const next = player.give(cards, target);
			next.gaintag.add("stdjinglve");
			await next;
			trigger.player.addTempSkill("stdjinglve_discard");
			player
				.when({ global: "phaseDiscardEnd" })
				.filter(evt => evt == trigger)
				.step(async (event, trigger, player) => {
					trigger.player.removeSkill("stdjinglve_discard");
					const cards = [];
					game.getGlobalHistory("cardMove", function (evt) {
						if (evt.name == "cardsDiscard") {
							if (evt.getParent("phaseDiscard") == trigger) {
								const moves = evt.cards.filterInD("d");
								cards.addArray(moves);
							}
						}
						if (evt.name == "lose") {
							if (evt.type != "discard" || evt.position != ui.discardPile || evt.getParent("phaseDiscard") != trigger) {
								return;
							}
							const moves = evt.cards.filterInD("d");
							cards.addArray(moves);
						}
					});
					if (cards.length) {
						const { bool, links } = await player.chooseButton(["景略：是否获得本阶段弃置的一张牌？", cards]).forResult();
						if (bool) {
							await player.gain(links, "gain2");
						}
					}
				});
		},
		subSkill: {
			discard: {
				charlotte: true,
				mod: {
					cardDiscardable(card, player, name) {
						if (name == "phaseDiscard" && card.hasGaintag("stdjinglve")) {
							return false;
						}
					},
				},
				onremove(player) {
					player.removeGaintag("stdjinglve");
				},
			},
		},
	},
};

export const translate = {
	std_simashi: "标司马师",
	std_simashi_prefix: "标",
	stdjinglve: "景略",
	stdjinglve_info: "其他角色的弃牌阶段开始时，你可以展示并交给其两张牌，令其本阶段不能弃置这些牌，然后你可以于本阶段结束时获得本阶段弃置的一张牌。",
};

export const characterTitle = {
	std_simashi: "晋景王",
};

export const rank = "bm";

export const rarity = "rare";
