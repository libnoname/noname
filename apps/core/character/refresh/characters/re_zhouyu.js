import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_zhouyu: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["reyingzi", "refanjian"],
	},
};

export const skill = {
	reyingzi: {
		audio: 2,
		audioname: ["sunce", "re_sunben", "re_sunce"],
		audioname2: {
			gexuan: "reyingzi_gexuan",
			re_sunyi: "reyingzi_re_sunyi",
			heqi: "reyingzi_heqi",
			re_heqi: "reyingzi_heqi",
			boss_sunce: "reyingzi_sunce",
		},
		trigger: { player: "phaseDrawBegin2" },
		forced: true,
		preHidden: true,
		filter(event, player) {
			return !event.numFixed;
		},
		async content(event, trigger, player) {
			trigger.num++;
		},
		ai: {
			threaten: 1.5,
		},
		mod: {
			maxHandcardBase(player, num) {
				return player.maxHp;
			},
		},
	},
	refanjian: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.countCards("h") > 0;
		},
		filterTarget(card, player, target) {
			return player != target;
		},
		filterCard: true,
		check(card) {
			return 8 - get.value(card);
		},
		discard: false,
		lose: false,
		delay: false,
		async content(event, trigger, player) {
			const { cards, target } = event;
			let result;

			// step 0
			target.storage.refanjian = cards[0];
			await player.give(cards[0], target);

			// step 1
			if (!target.countCards("h")) {
				result = { control: "refanjian_hp" };
			} else {
				result = await target
					.chooseControl("refanjian_card", "refanjian_hp")
					.set("ai", function (event, player) {
						var cards = player.getCards("he", { suit: get.suit(player.storage.refanjian) });
						if (cards.length == 1) {
							return 0;
						}
						if (cards.length >= 2) {
							for (var i = 0; i < cards.length; i++) {
								if (get.tag(cards[i], "save")) {
									return 1;
								}
							}
						}
						if (player.hp == 1) {
							return 0;
						}
						for (var i = 0; i < cards.length; i++) {
							if (get.value(cards[i]) >= 8) {
								return 1;
							}
						}
						if (cards.length > 2 && player.hp > 2) {
							return 1;
						}
						if (cards.length > 3) {
							return 1;
						}
						return 0;
					})
					.forResult();
			}

			// step 2
			if (result.control == "refanjian_card") {
				await target.showHandcards();
			} else {
				await target.loseHp();
				return;
			}

			// step 3
			const suit = get.suit(target.storage.refanjian);
			await target.discard(
				target.getCards("he", function (i) {
					return get.suit(i) == suit && lib.filter.cardDiscardable(i, target, "refanjian");
				})
			);
			delete target.storage.refanjian;
		},
		ai: {
			order: 9,
			result: {
				target(player, target) {
					return -target.countCards("he") - (player.countCards("h", "du") ? 1 : 0);
				},
			},
			threaten: 2,
		},
	},
};

export const translate = {
	re_zhouyu: "界周瑜",
	re_zhouyu_prefix: "界",
	reyingzi: "英姿",
	refanjian: "反间",
	refanjian_card: "弃牌",
	refanjian_hp: "失去体力",
	reyingzi_info: "锁定技，摸牌阶段摸牌时，你额外摸一张牌；你的手牌上限为你的体力上限。",
	refanjian_info: "出牌阶段限一次，你可以展示一张手牌并将此牌交给一名其他角色。然后该角色选择一项：展示其手牌并弃置所有与此牌花色相同的牌，或失去1点体力。",
	"#reyingzi1": "哈哈哈哈哈哈哈哈……！",
	"#reyingzi2": "伯符，且看我这一手！",
	"#refanjian1": "与我为敌，就当这般生不如死！",
	"#refanjian2": "抉择吧！在苦与痛的地狱中！",
	"#re_zhouyu:die": "既生瑜，何生亮！……既生瑜，何生亮……！",
};

export const characterTitle = {
	re_zhouyu: "平虏伯",
};

export const rank = "bm";

export const rarity = "rare";
