import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	star_zhugejin: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["starzunjian", "starhongya"],
		names: "诸葛|瑾",
		clans: ["琅琊诸葛氏"],
	},
};

export const skill = {
	//星诸葛瑾
	starzunjian: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return player.hasDiscardableCards(player, "h", card => !player.getStorage("starzunjian_used").includes(get.suit(card)));
		},
		filterCard(card, player) {
			if (player.getStorage("starzunjian_used").includes(get.suit(card))) {
				return false;
			}
			if (!lib.filter.cardDiscardable(card, player, "starzunjian")) {
				return false;
			}
			if (ui.selected.cards.length) {
				return get.suit(card) === get.suit(ui.selected.cards[0]);
			}
			return true;
		},
		selectCard() {
			if (ui.selected.cards?.length) {
				return -1;
			}
			return 1;
		},
		position: "h",
		filterTarget: true,
		check(card) {
			return 8 - get.value(card);
		},
		async content(event, trigger, player) {
			const cards = event.cards;
			const target = event.target;
			player.addTempSkill(event.name + "_used");
			player.markAuto(event.name + "_used", [get.suit(cards[0])]);
			const num = lib.suit.slice().removeArray(player.getCards("h").map(card => get.suit(card))).length;
			if (num > 0) {
				await target.draw({ num });
			}
			if (target.isMaxHandcard(true)) {
				player.tempBanSkill(event.name);
				if (target != player) {
					await target.chooseToGive({ target: player, selectCard: [1, 2], position: "h", prompt: `尊谏：你可以交给${get.translation(player)}至多两张手牌` });
				}
			}
		},
		ai: {
			order: 0.01,
			result: {
				player: 1,
				target(player, target) {
					if (target.hasSkillTag("nogain")) {
						return 0;
					}
					if (get.attitude(player, target) < 0) {
						return 0;
					}
					return target.countCards("h") * Math.max(1, target.getDamagedHp());
				},
			},
		},
		subSkill: { used: { charlotte: true, onremove: true, intro: { content: "本回合已弃置花色：$" } } },
	},
	starhongya: {
		audio: 2,
		trigger: { target: "useCardToTarget" },
		filter(event, player) {
			return player.hasCards("h") && player != event.player && typeof get.number(event.card) == "number";
		},
		usable: 1,
		async cost(event, trigger, player) {
			const num = get.number(trigger.card);
			event.result = await player
				.chooseCard({
					prompt: get.prompt(event.skill),
					prompt2: `重铸一张点数比${num}更大的手牌令${get.translation(trigger.card)}对你无效`,
					filterCard(card, player) {
						if (!lib.filter.cardRecastable(card, player)) {
							return false;
						}
						return get.number(card) > get.event().num;
					},
					ai(card) {
						const { player, target, cardx } = get.event();
						if (get.effect(player, cardx, target, player) <= 0) {
							return 114514 - get.value(card);
						}
						return 0;
					},
				})
				.set("num", num)
				.set("target", trigger.player)
				.set("cardx", trigger.card)
				.forResult();
		},
		async content(event, trigger, player) {
			const { cards } = event;
			trigger.getParent().excluded.add(player);
			const num = lib.suit.slice().removeArray(player.getCards("h").map(card => get.suit(card))).length;
			const num1 = get.number(cards[0]),
				num2 = Math.max(0, ...player.getCards("h").map(card => get.number(card)));
			await player.recast(cards);
			if (num1 >= num2 && num > 0) {
				await player.draw({ num });
			}
		},
	},
};

export const translate = {
	star_zhugejin: "星诸葛瑾",
	star_zhugejin_prefix: "星",
	starzunjian: "尊谏",
	starzunjian_info: "出牌阶段每种花色限一次，你可以弃置一种花色的所有手牌并令一名角色摸X张牌（X为你手牌中缺少的花色数），然后若其手牌数为全场唯一最多，此技能本回合失效且其可以交给你至多两张手牌。",
	starhongya: "弘雅",
	starhongya_info: "每回合限一次，当你成为其他角色使用牌的目标时，你可以重铸一张比其使用的牌点数更大的手牌令其使用的牌对你无效；若你重铸的牌点数为你手牌中点数最大的牌，则你摸X张牌（X为你手牌中缺少的花色数）。",
	"#starzunjian1": "为长者讳，不亦不愠不知之士乎？",
	"#starzunjian2": "为尊者谏，不亦远朋来谒之乐乎？",
	"#starhongya1": "以德化人者，德立而人心归。",
	"#starhongya2": "以力服人者，力竭而人不服。",
	"#star_zhugejin:die": "吾忽忆，琅琊旧园。",
};

export const characterTitle = {
	star_zhugejin: "怀玉之臣",
};

export const rank = "bp";

export const rarity = "epic";
