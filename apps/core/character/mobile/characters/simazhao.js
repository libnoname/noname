import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	simazhao: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["xinfu_daigong", "xinfu_zhaoxin"],
		names: "司马|昭",
		groupBorder: "jin",
	},
};

export const skill = {
	xinfu_daigong: {
		usable: 1,
		audio: 2,
		frequent: true,
		trigger: {
			player: "damageBegin4",
		},
		filter(event, player) {
			return event.source != undefined && player.countCards("h") > 0;
		},
		async content(event, trigger, player) {
			player.showHandcards();
			const cards = player.getCards("h");
			const suits = [];
			for (var i = 0; i < cards.length; i++) {
				suits.add(get.suit(cards[i]));
			}
			const result = await trigger.source
				.chooseCard("he", "交给" + get.translation(player) + "一张满足条件的牌，否则防止此伤害。", function (card) {
					return !_status.event.suits.includes(get.suit(card));
				})
				.set("suits", suits)
				.set("ai", function (card) {
					var player = _status.event.player;
					var target = _status.event.getParent("xinfu_daigong").player;
					if (get.damageEffect(target, player, player) > 0) {
						return 6.5 - get.value(card);
					}
					return 0;
				})
				.forResult();
			if (result.bool) {
				await trigger.source.give(result.cards, player, true);
			} else {
				trigger.cancel();
			}
		},
	},
	xinfu_zhaoxin: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.hasCards("he") && player.countExpansions("xinfu_zhaoxin") < 3;
		},
		filterCard: true,
		selectCard() {
			const player = get.player();
			return [1, 3 - player.getExpansions("xinfu_zhaoxin").length];
		},
		position: "he",
		discard: false,
		lose: false,
		delay: false,
		allowChooseAll: true,
		async content(event, trigger, player) {
			const { cards } = event;
			const next = player.addToExpansion(player, "give", cards);
			next.gaintag.add(event.name);
			await next;
			await player.draw(cards.length);
		},
		check(card) {
			return 6 - get.value(card);
		},
		marktext: "望",
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
		onremove(player, skill) {
			const cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile(cards);
			}
		},
		ai: {
			order: 10,
			result: { player: 1 },
		},
		group: ["xinfu_zhaoxin_give"],
		subSkill: {
			give: {
				audio: "xinfu_zhaoxin",
				trigger: { global: "phaseDrawAfter" },
				filter(event, player) {
					if (!player.hasExpansions("xinfu_zhaoxin")) {
						return false;
					}
					return player == event.player || player.inRange(event.player);
				},
				async cost(event, trigger, player) {
					const target = trigger.player;
					const result = await target
						.chooseButton([`###昭然：你可以获得其中一张牌###<div class='text center'>然后${get.translation(player)}可以对你造成1点伤害</div>`, player.getExpansions("xinfu_zhaoxin")])
						.set("ai", button => {
							const { player, target } = get.event();
							const att = get.attitude(player, target);
							const eff = get.damageEffect(player, target, player);
							const card = button.link;
							if (att > 0 || eff > 0) {
								return get.value(card);
							}
							return 0;
						})
						.set("target", player)
						.forResult();
					event.result = {
						bool: result?.bool,
						cost_data: result?.links,
					};
				},
				logTarget: "player",
				async content(event, trigger, player) {
					const {
						targets: [target],
						cost_data: cards,
					} = event;
					await target.gain(cards, "give", player, "bySelf");
					const result = await player
						.chooseBool(`是否对${get.translation(target)}造成1点伤害？`)
						.set("choice", get.damageEffect(target, player, player) > 0)
						.forResult();
					if (result?.bool) {
						await target.damage("nocard");
					}
				},
			},
		},
	},
};

export const translate = {
	xinfu_daigong: "怠攻",
	xinfu_daigong_info: "每回合限一次。当你受到伤害时，你可以展示所有手牌，然后令伤害来源选择一项：交给你一张与你所有手牌花色均不相同的一张牌，或防止此伤害。",
	xinfu_zhaoxin: "昭心",
	xinfu_zhaoxin_info: "出牌阶段限一次，你可以将任意张牌置于武将牌上并摸等量的牌，称之为“望”（你至多拥有三张“望”）。你或你攻击范围内的角色的摸牌阶段结束后，其可以获得一张“望”，然后你可以对其造成1点伤害。",
	simazhao: "SP司马昭",
	simazhao_prefix: "SP",
	"#xinfu_daigong1": "不急，只等敌军士气渐殆。",
	"#xinfu_daigong2": "敌谋吾已尽料，可以长策縻之。",
	"#xinfu_zhaoxin1": "吾心昭昭，何惧天下之口！",
	"#xinfu_zhaoxin2": "公此行欲何为，吾自有量度。",
	"#simazhao:die": "安世，接下来，就看你的了……",
};

export const characterTitle = {
	simazhao: "四海威服",
};

export const rank = "bp";

export const rarity = "epic";
