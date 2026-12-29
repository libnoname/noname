import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	hefei_lidian: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["hefeiduanjin", "hefeigaigong", "hefeiheyulidian"],
	},
};

export const skill = {
	hefeiduanjin: {
		audio: 2,
		trigger: {
			player: "useCardAfter",
		},
		filter(event, player) {
			if (get.type(event.card) != "basic") {
				return false;
			}
			return game.hasPlayer(current => {
				if (current == player) {
					return false;
				}
				return current.hasDiscardableCards(player, "he");
			});
		},
		async cost(event, trigger, player) {
			const targets = game.filterPlayer(current => {
				if (current == player) {
					return false;
				}
				return current.hasDiscardableCards(player, "he");
			});
			if (!targets.length) {
				return;
			}
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (card, player, target) => {
					return get.event().targetx.includes(target);
				})
				.set("targetx", targets)
				.set("ai", target => {
					const player = get.player();
					return get.effect(target, { name: "guohe_copy2" }, player, player);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			await player.discardPlayerCard(target, "he", true);
		},
	},
	hefeigaigong: {
		audio: 4,
		trigger: {
			source: "damageSource",
			player: "damageEnd",
		},
		filter(event, player) {
			if (event.player == event.source) {
				return false;
			}
			return [event.player, event.source].some(current => {
				if (!current?.isIn()) {
					return false;
				}
				return current.hasCards("h");
			});
		},
		usable: 1,
		async cost(event, trigger, player) {
			const targets = [trigger.player, trigger.source].filter(current => {
				if (!current?.isIn()) {
					return false;
				}
				return current.hasCards("h");
			});
			const target = player == trigger.player ? trigger.source : trigger.player;
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (card, player, target) => {
					return get.event().targetx.includes(target);
				})
				.set("targetx", targets)
				.set("ai", target => {
					const { player, bottomCards } = get.event();
					const cards = bottomCards.filter(card => card.isKnownBy(player));
					const suits = cards.map(card => get.suit(card)).toUniqued();
					const att = get.attitude(player, target);
					const hs = player.getCards("h");
					const ts = target.getCards("h");
					if (att < 0) {
						if (cards.length) {
							if (suits.length > 1) {
								return 10;
							}
						}
						if (player.hasSkillTag("viewHandcard", null, target, true)) {
							return 1.2 * Math.min(2, ts);
						}
						if (target.hasCards("h", card => get.is.shownCard(card))) {
							return 1.1 * Math.min(2, ts);
						}
						if (hs.length <= ts && get.value(hs) <= 7) {
							return 10;
						}
						return Math.max(0.1, 3 - ts);
					} else {
						if (cards.length) {
							if (get.value(cards) >= 7) {
								return 11;
							}
							if (suits.length > 1) {
								return 9;
							}
						}
						return Math.min(2, ts);
					}
				})
				.set("bottomCards", Array.from(ui.cardPile.childNodes).slice(-2))
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			if (!target.hasCards("h")) {
				return;
			}
			let result = await player
				.choosePlayerCard(target, [1, 2], true, "h", `展示${get.translation(target)}的至多两张手牌并令其与牌堆底的等量牌交换`)
				.set("ai", button => {
					const { player, target } = get.event();
					const card = button.link;
					const att = get.attitude(player, target);
					if (player == target) {
						if (!ui.selected.buttons.length) {
							if (player.hasCards("h", cardx => get.suit(card) !== get.suit(cardx))) {
								if (card.name == "sha") {
									return 10;
								}
								return 7 - get.value(card);
							}
							return 6 - get.value(card);
						} else {
							const card1 = ui.selected.buttons[0].link;
							if (get.suit(card) !== get.suit(card1) && [card1, card].some(cardx => player.hasValueTarget(cardx, false))) {
								return 10;
							}
							return -get.value(card);
						}
					} else {
						if (player.hasSkillTag("viewHandcard", null, target, true)) {
							if (!ui.selected.buttons.length) {
								if (target.hasCards("h", cardx => get.suit(card) !== get.suit(cardx))) {
									return att > 0 ? 6.5 - get.value(card) : get.value(card);
								}
								if (get.is.shownCard(card) && player.hasValueTarget(card, false)) {
									return 10;
								}
								return att > 0 ? 6 - get.value(card) : get.value(card);
							} else {
								const card1 = ui.selected.buttons[0].link;
								if (get.suit(card) !== get.suit(card1) && [card1, card].some(cardx => player.hasValueTarget(cardx, false))) {
									return 10;
								}
								return att > 0 ? 6 - get.value(card) : get.value(card);
							}
						}
					}
				})
				.forResult();
			if (!result?.bool || !result.links?.length) {
				return;
			}
			const puts = result.links;
			await player.showCards(puts, `${get.translation(player)}发动了【慨公】`);
			const gains = get.bottomCards(puts.length, true);
			if (puts.length && gains.length) {
				target.$throw(puts.length, 1000);
				await target.lose(puts, ui.cardPile);
				await target.gain(gains, "draw");
			}
			game.addCardKnower(puts, player);
			const allCards = [puts, gains].flat(),
				suits = allCards.map(card => get.suit(card)).toUniqued();
			if (suits.length < 2) {
				return;
			}
			result = await player
				.chooseButton([
					"慨公：你可以使用其中一张牌",
					[
						allCards.map(card => [
							card,
							(() => {
								return gains.includes(card) ? "手牌" : "牌堆底";
							})(),
						]),
						(item, type, position, noclick, node) => {
							node = ui.create.buttonPresets.card(item[0], type, position, noclick);
							game.createButtonCardsetion(item[1], node);
							return node;
						},
					],
				])
				.set("filterButton", button => {
					return get.player().hasUseTarget(button.link, false);
				})
				.set("ai", button => {
					const card = button.link;
					let eff = get.player().getUseValue(button.link, false);
					if (get.owner(card)) {
						const att = get.sgnAttitude(player, get.owner(card));
						eff += -1.5 * att;
					}
					return eff;
				})
				.forResult();
			if (!result?.bool || !result?.links?.length) {
				return;
			}
			const card = result.links[0];
			if (player.hasUseTarget(card, false)) {
				if (puts.includes(card)) {
					game.clearCardKnowers(card);
				}
				await player.chooseUseTarget(card, true, false, "nodistance");
			}
		},
	},
	hefeiheyulidian: {
		audio: 2,
		trigger: {
			player: "useCard",
			global: "discardAfter",
		},
		filter(event, player) {
			const name = event.name == "useCard" ? "hefei_zhangliao" : "hefei_yuejin";
			if (!get.info("friendgongli").isFriendOf(player, name)) {
				return false;
			}
			const evt = event.getParent(2);
			if (event.name == "useCard") {
				return evt?.name == "hefeigaigong";
			}
			return evt?.name == "hefeiduanjin" && evt.player == player && event.cards?.someInD("od");
		},
		forced: true,
		async content(event, trigger, player) {
			if (trigger.name == "useCard") {
				trigger.directHit.addArray(game.players);
				return;
			}
			const cards = trigger.cards?.filterInD("od");
			if (cards?.length) {
				await player.gain(cards, "gain2");
			}
		},
		ai: {
			combo: ["hefeiduanjin", "hefeigaigong"],
		},
	},
};

export const translate = {
	hefei_lidian: "骥李典",
	hefei_lidian_prefix: "骥",
	hefeiduanjin: "断津",
	hefeiduanjin_info: "你使用基本牌结算结束后，可以弃置一名其他角色一张牌。",
	hefeigaigong: "慨公",
	hefeigaigong_info: "每回合限一次，你对其他角色造成伤害后，或受到其他角色造成的伤害后，你可以展示你或其的至多两张手牌，然后交换这些牌与牌堆底等量张牌。若此交换流程中的牌包含至少两种花色，你可使用其中一张牌（无次数与距离限制）。",
	hefeiheyulidian: "合御",
	hefeiheyulidian_info: `锁定技，①若${get.poptip("characterx_hefei_yuejin")}在场且与你阵营相同，你获得因${get.poptip("hefeiduanjin")}弃置的牌。②若${get.poptip({
		id: "characterx_hefei_zhangliao",
		name: "骥张辽",
		type: "character",
		dialog: "characterDialog",
	})}在场且与你阵营相同，令${get.poptip("hefeigaigong")}使用的牌不可被响应。`,
	"#hefeiduanjin1": "此桥乃吴军退路要害，断之则已握胜机。",
	"#hefeiduanjin2": "分兵毁桥，阻援绝路，必可全胜而归。",
	"#hefeigaigong1": "往昔仇怨，今日尽消。",
	"#hefeigaigong2": "同为国家，岂存私念？",
	"#hefeigaigong3": "明公军令在此，典自当以大局为重。",
	"#hefeigaigong4": "此国家大事，吾可以私憾而忘公义乎？",
	"#hefei_lidian:die": "大丈夫死则死矣，唯声名不容有污！",
};

export const characterTitle = {
	hefei_lidian: "义忘私隙",
};

export const rank = "a";

export const rarity = "rare";
