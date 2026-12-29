import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	wn_zhuling: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["wn_zhanyi"],
	},
};

export const skill = {
	wn_zhanyi: {
		audio: "zhanyi",
		enable: "phaseUse",
		usable: 1,
		filterCard(card, player) {
			return ["basic", "trick"].includes(get.type2(card)) && lib.filter.cardDiscardable(card, player, "wn_zhanyi");
		},
		lose: false,
		discard: false,
		check(card) {
			const player = get.player();
			return (
				2.5 *
					player.countCards("hs", cardx => {
						if (get.type2(cardx) !== get.type2(card) || cardx === card) {
							return false;
						}
						return player.hasValueTarget(cardx);
					}) -
				get.value(card)
			);
		},
		async content(event, trigger, player) {
			await player.loseHp();
			await player.modedDiscard(event.cards);
			player.addTempSkill("wn_zhanyi_effect");
		},
		subSkill: {
			effect: {
				trigger: {
					player: "useCard",
				},
				filter(event, player) {
					if (!event.targets?.length) {
						return false;
					}
					const type = get.type(event.card);
					if (type !== "basic" && type !== "trick") {
						return false;
					}
					return player.hasHistory("lose", evt => {
						if (evt.type !== "discard" || evt.getParent(2).name !== "wn_zhanyi") {
							return false;
						}
						return evt.cards.some(card => get.type2(card) === type);
					});
				},
				charlotte: true,
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					const num = player.getHistory("lose", evt => {
						if (evt.type !== "discard" || evt.getParent(2).name !== "wn_zhanyi") {
							return false;
						}
						return evt.cards.some(card => get.type2(card) === get.type(trigger.card));
					}).length;
					if (num > 0) {
						trigger.effectCount += num;
						game.log(player, "令", trigger.card, `额外结算了${num}次`);
					}
				},
			},
		},
		ai: {
			order: 8,
			result: {
				player(player) {
					const info = get.info("wn_zhanyi");
					if (
						player.countCards("h", card => {
							if (!info.filterCard(card, player)) {
								return false;
							}
							return info.check(card) > 0;
						})
					) {
						return 1;
					}
					return 0;
				},
			},
		},
	},
};

export const translate = {
	wn_zhuling: "渭南朱灵",
	wn_zhuling_prefix: "渭南",
	wn_zhanyi: "战意",
	wn_zhanyi_info: "出牌阶段限一次，你可以失去1点体力并弃置一张基本或锦囊牌，令你本回合使用此类型的牌额外结算一次。",
};

export const characterTitle = {
	wn_zhuling: "良将之亚",
};

export const rank = "bp";

export const rarity = "rare";
