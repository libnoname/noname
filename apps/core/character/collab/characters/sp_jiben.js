import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_jiben: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["spduanzhi", "spduyi"],
	},
};

export const skill = {
	//铜雀台
	spduanzhi: {
		trigger: { target: "useCardToTargeted" },
		logTarget: "player",
		check(event, player) {
			var target = event.player;
			if (
				get.attitude(player, target) >= -2 ||
				target.countCards("he", function (card) {
					return get.value(card, target) > 5;
				}) < 2
			) {
				return false;
			}
			if (player.hp > 2) {
				return true;
			}
			if (player.hp == 1) {
				if (get.tag(event.card, "respondSha")) {
					if (player.countCards("h", { name: "sha" }) == 0) {
						return true;
					}
				} else if (get.tag(event.card, "respondShan")) {
					if (player.countCards("h", { name: "shan" }) == 0) {
						return true;
					}
				} else if (get.tag(event.card, "damage")) {
					if (event.card.name == "shuiyanqijunx") {
						return player.countCards("e") == 0;
					}
					return true;
				}
			}
			return false;
		},
		filter(event, player) {
			return player != event.player && event.player.hasDiscardableCards(player, "he");
		},
		async content(event, trigger, player) {
			await player.discardPlayerCard(trigger.player, true, "he", [1, 2]);
			await player.loseHp();
		},
	},
	spduyi: {
		enable: "phaseUse",
		usable: 1,
		async content(event, trigger, player) {
			const card = get.cards()[0];
			await game.cardsGotoOrdering(card);
			await player.showCards(card);
			const result = await player
				.chooseTarget("令一名角色获得" + get.translation(card), true)
				.set("ai", function (target) {
					var att = get.attitude(_status.event.player, target);
					if (_status.event.du) {
						if (target.hasSkillTag("nodu")) {
							return 0;
						}
						return -att;
					}
					if (att > 0) {
						if (target == player) {
							att *= 0.6;
						}
						return att + Math.sqrt(Math.max(0, 5 - target.countCards("h")));
					}
					return att;
				})
				.set("du", card.name == "du")
				.forResult();
			if (result.bool) {
				var target = result.targets[0];
				target.gain(card, "gain2");
				if (get.color(card, false) == "black") {
					target.addTempSkill("spduyi2");
				}
			}
		},
		ai: {
			order: 0.1,
			result: {
				player: 1,
			},
		},
	},
	spduyi2: {
		mod: {
			cardEnabled2(card) {
				if (get.position(card) == "h") {
					return false;
				}
			},
		},
		mark: true,
		intro: {
			content: "不能使用或打出手牌",
		},
	},
};

export const translate = {
	sp_jiben: "SP吉本",
	sp_jiben_prefix: "SP",
	spduanzhi: "断指",
	spduanzhi_info: "当你成为其他角色使用的牌的目标后，你可以弃置其至多两张牌，然后失去1点体力。",
	spduyi: "毒医",
	spduyi2: "毒医",
	spduyi_info: "出牌阶段限一次，你可以亮出牌堆顶的一张牌并交给一名角色，若此牌为黑色，该角色不能使用或打出手牌，直到本回合结束。",
};

export const characterTitle = {
	sp_jiben: "疴龙如鸩",
};

export const rank = "am";

export const rarity = "epic";
