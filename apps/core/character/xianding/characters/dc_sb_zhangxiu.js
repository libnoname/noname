import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_sb_zhangxiu: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["dcsbfuxi", "dcsbhaoyi"],
	},
};

export const skill = {
	//张绣
	dcsbfuxi: {
		audio: 2,
		trigger: { global: "phaseUseBegin" },
		filter(event, player) {
			const target = event.player;
			if (!player.countCards("he") && !target.countCards("he") && !player.canUse(new lib.element.VCard({ name: "sha", isCard: true }), target, false)) {
				return false;
			}
			return event.player !== player && event.player.isMaxHandcard();
		},
		async cost(event, trigger, player) {
			const target = trigger.player;
			const str = get.translation(target);
			let result;
			if (!player.countCards("he")) {
				result = await player
					.chooseBool(get.prompt(event.skill, target), `弃置${str}的一张牌，然后视为对其使用一张【杀】`)
					.set("choice", get.effect(target, { name: "guohe_copy2" }, player, player) + get.effect(target, new lib.element.VCard({ name: "sha", isCard: true }), player, player) > 0)
					.forResult();
				result.index = 1;
			} else if (!target.countCards("he") && !player.canUse(new lib.element.VCard({ name: "sha", isCard: true }), target, false)) {
				result = await player
					.chooseBool(get.prompt(event.skill, target), `交给${str}一张牌，然后摸两张牌`)
					.set("choice", get.attitude(player, target) > 0 || player.hasCard(card => card.name === "du", "h"))
					.forResult();
				result.index = 0;
			} else {
				result = await player
					.chooseControl("给牌", "出杀", "cancel2")
					.set("choiceList", [`交给${str}一张牌，然后摸两张牌`, `弃置${str}的一张牌，然后视为对其使用一张【杀】`])
					.set("ai", () => {
						const player = get.event().player;
						const target = get.event().target;
						const num = get.effect(target, { name: "guohe_copy2" }, player, player) + get.effect(target, new lib.element.VCard({ name: "sha", isCard: true }), player, player);
						if (num <= 0 && get.attitude(player, target) < 0) {
							return "cancel2";
						}
						return get.attitude(player, target) >= 0 ? 0 : 1;
					})
					.set("target", target)
					.forResult();
				result.bool = result.control !== "cancel2";
			}
			if (result.bool) {
				result.targets = [target];
				result.cost_data = result.index;
			}
			event.result = result;
		},
		async content(event, trigger, player) {
			const target = trigger.player;
			if (event.cost_data === 0) {
				await player.chooseToGive(target, "he", true);
				await player.draw(2);
			} else {
				await player.discardPlayerCard(target, "he", true);
				const sha = new lib.element.VCard({ name: "sha", isCard: true });
				if (player.canUse(sha, target, false)) {
					await player.useCard(sha, target, false);
				}
			}
		},
	},
	dcsbhaoyi: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			return lib.skill.dcsbhaoyi.getCards().length;
		},
		frequent: true,
		prompt(event, player) {
			return `${get.prompt("dcsbhaoyi")}（可获得${get.translation(lib.skill.dcsbhaoyi.getCards())}）`;
		},
		async content(event, trigger, player) {
			let cardx = lib.skill.dcsbhaoyi.getCards();
			await player.gain(cardx, "gain2");
			cardx = cardx.filter(i => get.owner(i) === player && get.position(i) === "h");
			if (!cardx.length) {
				return;
			}
			if (_status.connectMode) {
				game.broadcastAll(() => (_status.noclearcountdown = true));
			}
			const given_map = [];
			while (player.hasCard(card => cardx.includes(card) && !card.hasGaintag("olsujian_given"), "h") && game.hasPlayer(current => player !== current)) {
				const { bool, cards, targets } = await player
					.chooseCardTarget({
						filterCard(card, player) {
							return get.event().cards.includes(card) && !card.hasGaintag("olsujian_given");
						},
						selectCard: [1, Infinity],
						position: "h",
						filterTarget: lib.filter.notMe,
						prompt: "豪义：请选择要分配的卡牌和目标",
						allowChooseAll: true,
						ai1(card) {
							return !ui.selected.cards.length && card.name === "du" ? 1 : 0;
						},
						ai2(target) {
							const player = get.event().player;
							const card = ui.selected.cards[0];
							if (card) {
								return get.value(card, target) * get.attitude(player, target);
							}
							return 0;
						},
					})
					.set("cards", cardx)
					.forResult();
				if (bool) {
					const target = targets[0];
					if (given_map.some(i => i[0] === target)) {
						given_map[given_map.indexOf(given_map.find(i => i[0] === target))][1].addArray(cards);
					} else {
						given_map.push([target, cards]);
					}
					player.addGaintag(cards, "olsujian_given");
				} else {
					break;
				}
			}
			if (_status.connectMode) {
				game.broadcastAll(() => {
					delete _status.noclearcountdown;
					game.stopCountChoose();
				});
			}
			if (given_map.length) {
				await game
					.loseAsync({
						gain_list: given_map,
						player: player,
						cards: given_map.slice().flatMap(list => list[1]),
						giver: player,
						animate: "giveAuto",
					})
					.setContent("gaincardMultiple");
			}
		},
		getCards() {
			const cards = [];
			const targets = game.players.slice().concat(game.dead.slice());
			for (const target of targets) {
				const history = target.getHistory("lose", evt => evt.position === ui.discardPile);
				if (history.length) {
					for (const evt of history) {
						cards.addArray(evt.cards2.filterInD("d"));
					}
				}
			}
			const historyx = game.getGlobalHistory("cardMove", evt => evt.name === "cardsDiscard");
			if (historyx.length) {
				for (const evtx of historyx) {
					cards.addArray(evtx.cards.filterInD("d"));
				}
			}
			for (const target of targets) {
				const history = target.getHistory(
					"useCard",
					evt =>
						(evt.cards || []).length &&
						target.getHistory("sourceDamage", evtx => {
							return evtx.card && evtx.card === evt.card;
						}).length
				);
				if (history.length) {
					for (const evt of history) {
						cards.removeArray(evt.cards.filterInD("d"));
					}
				}
			}
			return cards.filter(card => get.is.damageCard(card));
		},
	},
};

export const translate = {
	dc_sb_zhangxiu: "新杀谋张绣",
	dc_sb_zhangxiu_prefix: "新杀谋",
	dcsbfuxi: "附袭",
	dcsbfuxi_info: "其他角色的出牌阶段开始时，若其手牌数为全场最多，则你可以选择一项：①交给其一张牌，然后摸两张牌；②弃置其一张牌，然后视为对其使用一张【杀】。",
	dcsbhaoyi: "豪义",
	dcsbhaoyi_info: "结束阶段，你可以获得本回合进入弃牌堆的所有未造成过伤害的伤害牌，然后你可以将这些牌任意分配给其他角色。",
	"#dcsbfuxi1": "可因势而附，亦可因势而袭。",
	"#dcsbfuxi2": "仗剑在手，或亮之，或藏之。",
	"#dcsbhaoyi1": "今缴丧敌之炙，且宴麾下袍泽。",
	"#dcsbhaoyi2": "龙骧枯荣一体，岂曰同袍无衣。",
	"#dc_sb_zhangxiu:die": "曹贼欺我太甚！",
};

export const characterTitle = {
	dc_sb_zhangxiu: "凌枪破宛",
};

export const rank = "b";

export const rarity = "rare";
