import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_yujin: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["rejieyue"],
		dieAudios: ["yujin_yujin.mp3"],
	},
};

export const skill = {
	rejieyue: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		direct: true,
		filter(event, player) {
			return player.countCards("he") > 0;
		},
		async content(event, trigger, player) {
			const result1 = await player
				.chooseCardTarget({
					prompt: get.prompt2("rejieyue"),
					filterCard: true,
					position: "he",
					filterTarget: lib.filter.notMe,
					ai1(card) {
						var player = _status.event.player;
						if (get.name(card) == "du") {
							return 20;
						}
						if (get.position(card) == "e" && get.value(card) <= 0) {
							return 14;
						}
						if (
							get.position(card) == "h" &&
							game.hasPlayer(function (current) {
								return current != player && get.attitude(player, current) > 0 && current.getUseValue(card) > player.getUseValue(card) && current.getUseValue(card) > player.getUseValue(card);
							})
						) {
							return 12;
						}
						if (
							game.hasPlayer(function (current) {
								return current != player && get.attitude(player, current) > 0;
							})
						) {
							if (card.name == "wuxie") {
								return 11;
							}
							if (card.name == "shan" && player.countCards("h", "shan") > 1) {
								return 9;
							}
						}
						return 6 / Math.max(1, get.value(card));
					},
					ai2(target) {
						var player = _status.event.player;
						var card = ui.selected.cards[0];
						var att = get.attitude(player, target);
						if (card.name == "du") {
							return -6 * att;
						}
						if (att > 0) {
							if (get.position(card) == "h" && target.getUseValue(card) > player.getUseValue(card)) {
								return 4 * att;
							}
							if (get.value(card, target) > get.value(card, player)) {
								return 2 * att;
							}
							return 1.2 * att;
						}
						return (-att * Math.min(4, target.countCards("he"))) / 4;
					},
				})
				.forResult();
			if (!result1.bool) {
				return;
			}
			const target = result1.targets[0];
			player.logSkill("rejieyue", target);
			await player.give(result1.cards, target);
			let num = 0;
			if (target.countCards("h")) {
				num++;
			}
			if (target.countCards("e")) {
				num++;
			}
			let result2 = { bool: false };
			if (num > 0) {
				const next = target.chooseCard("he", num, "选择保留每个区域的各一张牌，然后弃置其余的牌。或点取消，令" + get.translation(player) + "摸三张牌", function (card) {
					for (var i = 0; i < ui.selected.cards.length; i++) {
						if (get.position(ui.selected.cards[i]) == get.position(card)) {
							return false;
						}
					}
					return true;
				});
				next.set("complexCard", true);
				next.set("goon", get.attitude(target, player) >= 0);
				next.set("maxNum", num);
				next.set("ai", function (card) {
					if (_status.event.goon) {
						return -1;
					}
					var num = _status.event.maxNum;
					if (ui.selected.cards.length >= num - 1) {
						var cards = player.getCards("he", function (cardx) {
							return cardx != card && !ui.selected.cards.includes(cardx);
						});
						var val = 0;
						for (var cardx of cards) {
							val += get.value(cardx);
						}
						if (val >= 14) {
							return 0;
						}
					}
					return get.value(card);
				});
				result2 = await next.forResult();
			}
			if (!result2.bool) {
				await player.draw(3);
			} else {
				const cards = target.getCards("he");
				cards.removeArray(result2.cards);
				if (cards.length) {
					await target.discard(cards);
				}
			}
		},
		ai: {
			threaten: 1.3,
			expose: 0.2,
		},
	},
};

export const translate = {
	ol_yujin: "手杀界于禁",
	ol_yujin_prefix: "手杀界",
	rejieyue: "节钺",
	rejieyue_info: "结束阶段开始时，你可以将一张牌交给一名其他角色。然后其选择一项：令你摸三张牌：或其保留一张手牌和装备区的牌，然后弃置其余的牌。",
	"#rejieyue1": "按丞相之命，此部今由余统摄。",
	"#rejieyue2": "奉法行令，事上之节，岂有宽宥之理？",
	"#ol_yujin:die": "忍辱偷生，无颜以面丞相厚恩！",
};

export const characterTitle = {
	ol_yujin: "讨暴坚垒",
};

export const rank = "b";

export const rarity = "rare";
