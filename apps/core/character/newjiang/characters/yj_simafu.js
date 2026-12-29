import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yj_simafu: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["beiyu", "duchi"],
		names: "司马|孚",
		groupBorder: "jin",
	},
};

export const skill = {
	//司马孚
	beiyu: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		manualConfirm: true,
		async content(event, trigger, player) {
			await player.drawTo(player.maxHp);
			if (!player.countCards("h")) {
				return;
			}
			const list = get.addNewRowList(player.getCards("h"), "suit", player);
			const result = await player
				.chooseButton(
					[
						[
							[[`备预：将一种花色的手牌置于牌堆底`], "addNewRow"],
							[
								dialog => {
									dialog.classList.add("fullheight");
									dialog.forcebutton = false;
									dialog._scrollset = false;
								},
								"handle",
							],
							list.map(item => [Array.isArray(item) ? item : [item], "addNewRow"]),
						],
					],
					true
				)
				.set("filterButton", button => {
					return button.links.length > 0;
				})
				.set("ai", button => {
					const player = get.player();
					const { links } = button;
					return Math.max(1, 5 - links.length);
				})
				.forResult();
			if (result?.links?.length) {
				const [suit] = result.links,
					cards = player.getCards("h", card => get.suit(card, player) == suit).randomSort();
				if (cards.length) {
					game.log(player, "将", cards, "置于牌堆底");
					await player.lose(cards, ui.cardPile);
				}
			}
		},
		ai: {
			order(item, player) {
				if (player.maxHp - player.countCards("h") >= 2 && player.countCards("h") <= 2) {
					return 10;
				}
				return 1;
			},
			result: { player: 1 },
		},
	},
	duchi: {
		audio: 2,
		trigger: { target: "useCardToTargeted" },
		filter(event, player) {
			return event.player != player;
		},
		usable: 1,
		logTarget: "player",
		check(event, player) {
			return get.effect(player, event.card, event.player, player) <= 0;
		},
		async content(event, trigger, player) {
			await player.draw().set("bottom", true);
			if (player.countCards("h")) {
				await player.showHandcards(get.translation(player) + "发动了【督持】");
				const colors = player.getCards("h").reduce((list, card) => list.add(get.color(card)), []);
				if (colors.length == 1) {
					player.popup("洗具");
					trigger.getParent().excluded.add(player);
					return;
				}
			}
			player.popup("杯具");
		},
		ai: { threaten: 0.8 },
	},
};

export const translate = {
	yj_simafu: "司马孚",
	beiyu: "备预",
	beiyu_info: "出牌阶段限一次，你可将手牌摸至体力上限并将一种花色的所有手牌置于牌堆底。",
	duchi: "督持",
	duchi_info: "每回合限一次，当你成为其他角色使用牌的目标后，你可从牌堆底摸一张牌并展示所有手牌，若颜色均相同，则此牌对你无效。",
	"#beiyu1": "备预不虞，善之大者也。",
	"#beiyu2": "宜选步骑二万，为讨贼之备。",
	"#duchi1": "今督众将临战，当使敌入寇无功。",
	"#duchi2": "吴军远道而来，彼疲军也。",
	"#yj_simafu:die": "臣死之日，固大魏之纯臣也。",
};

export const characterTitle = {
	yj_simafu: "仁孝忠德",
};

export const rank = "b";

export const rarity = "rare";
