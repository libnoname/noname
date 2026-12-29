import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_sundeng: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["rekuangbi"],
	},
};

export const skill = {
	//十周年孙登
	rekuangbi: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2("rekuangbi"), (card, player, target) => {
					return target.countCards("he") > 0 && target != player;
				})
				.set("ai", target => {
					var player = _status.event.player,
						att = get.attitude(player, target);
					if (_status.event.goon) {
						if (att > 0) {
							return att * Math.sqrt(target.countCards("he"));
						}
						return (1 - att) / (target.countCards("he") + 1);
					}
					return (-10 * att) / (target.countCards("he") + 1);
				})
				.set("goon", player.countCards("hs", card => player.hasValueTarget(card)) >= 2)
				.forResult();
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			const result = await target
				.chooseCard("匡弼：将至多三张牌置于" + get.translation(player) + "的武将牌上", "he", [1, 3], true)
				.set("ai", card => {
					if (get.attitude(_status.event.player, _status.event.getParent().player) > 0) {
						return 7 - get.value(card);
					}
					return -get.value(card);
				})
				.forResult();
			if (result?.bool) {
				await player.addToExpansion(result.cards, target, "give").set("gaintag", ["rekuangbi_effect"]);
				player.addTempSkill("rekuangbi_effect", "phaseUseEnd");
				player.markAuto("rekuangbi_effect", [target]);
			}
		},
		subSkill: {
			effect: {
				audio: "rekuangbi",
				mod: {
					aiOrder(player, card, num) {
						if (num <= 0 || !player.getExpansions("rekuangbi_effect").length) {
							return;
						}
						let suit = get.suit(card);
						if (player.getExpansions("rekuangbi_effect").some(i => get.suit(i) == suit)) {
							return num + 10;
						}
						return num / 4;
					},
				},
				trigger: { player: "useCard" },
				charlotte: true,
				forced: true,
				filter(event, player) {
					return player.getExpansions("rekuangbi_effect").length > 0;
				},
				async content(event, trigger, player) {
					const cards = player.getExpansions("rekuangbi_effect");
					const suit = get.suit(trigger.card),
						cardsx = cards.filter(card => get.suit(card) == suit);
					const len = cardsx.length;
					let result;
					if (len > 1) {
						result = await player
							.chooseButton(["匡弼：移去一张同花色的“匡弼”牌", cards], true)
							.set("filterButton", button => {
								return get.suit(button.link) == _status.event.suit;
							})
							.set("suit", suit)
							.forResult();
					} else if (len == 1) {
						result = { bool: true, links: cardsx };
					} else {
						result = { bool: false, links: [cards.randomGet()] };
					}
					if (result?.links?.length) {
						await player.loseToDiscardpile(result.links);
						await game.delayx();
					}
					if (result?.bool) {
						await player.draw("nodelay");
						const target = player.getStorage("rekuangbi_effect")[0];
						if (target?.isIn()) {
							await target.draw();
						}
					} else {
						await player.draw();
					}
				},
				intro: {
					content: "expansion",
					markcount: "expansion",
				},
				onremove(player, skill) {
					var cards = player.getExpansions(skill);
					if (cards.length) {
						player.loseToDiscardpile(cards);
					}
					delete player.storage[skill];
				},
			},
		},
	},
};

export const translate = {
	re_sundeng: "界孙登",
	re_sundeng_prefix: "界",
	rekuangbi: "匡弼",
	rekuangbi_info: "出牌阶段开始时，你可以令一名其他角色将至多三张牌置于你的武将牌上直到此阶段结束。然后当你使用牌时，若你：有与此牌花色相同的“匡弼”牌，你移去其中一张并与其各摸一张牌；没有与此牌花色相同的“匡弼”牌，你随机移去一张“匡弼”牌并摸一张牌。",
	"#rekuangbi1": "江东多娇，士当弼国以全方圆。",
	"#rekuangbi2": "吴垒锦绣，卿当匡佐使延万年。",
	"#re_sundeng:die": "此别无期，此恨绵绵……",
};

export const characterTitle = {
	re_sundeng: "才高德茂",
};

export const rank = "bm";

export const rarity = "rare";
