import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ns_yanliang: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["nsduijue", "nsshuangxiong", "dualside"],
		dualSideCharacter: "ns_wenchou",
	},
};

export const skill = {
	nsduijue: {
		trigger: { player: "phaseUseBegin" },
		direct: true,
		filter(event, player) {
			return player.countCards("h");
		},
		async content(event, trigger, player) {
			const color = {
				black: player.countCards("h", card => {
					return get.color(card) == "red" && get.value(card) < 8;
				}),
				red: player.countCards("h", card => {
					return get.color(card) == "black" && get.value(card) < 8;
				}),
			};
			let result;
			result = await player
				.chooseToDiscard(get.prompt2("nsduijue"))
				.set("ai", function (card) {
					const num = _status.event.color[get.color(card)];
					if (_status.event.goon && num >= 1) {
						return 7 + num - get.value(card);
					}
				})
				.set(
					"goon",
					game.hasPlayer(current => {
						return get.effect(current, { name: "juedou" }, player, player) > 0;
					})
				)
				.set("color", color)
				.set("logSkill", "nsduijue")
				.forResult();
			if (result.bool) {
				player.addTempSkill("nsduijue_use", "phaseUseAfter");
				player.storage.nsduijue_use = get.color(result.cards[0]);
			}
		},
		subSkill: {
			use: {
				enable: "phaseUse",
				viewAs: { name: "juedou" },
				usable: 2,
				filter(event, player) {
					return player.hasCard(function (card) {
						return get.color(card) != player.storage.nsduijue_use;
					}, "hs");
				},
				position: "hs",
				filterCard(card, player) {
					return get.color(card) != player.storage.nsduijue_use;
				},
				check(card) {
					return 8 - get.value(card);
				},
				ai: {
					basic: {
						order: 10,
					},
				},
			},
		},
	},
	nsshuangxiong: {
		trigger: { player: "juedouBegin", target: "juedouBegin" },
		check(event, player) {
			return player.isTurnedOver();
		},
		async content(event, trigger, player) {
			await player.turnOver();
		},
		ai: { combo: "nsduijue" },
	},
};

export const translate = {
	ns_yanliang: "颜良",
	nsduijue: "对决",
	nsduijue_info: "出牌阶段开始时，你可以弃置一张手牌，若如此做，此阶段你可以将一张与此牌颜色不同的手牌当作【决斗】使用（限2次）。",
	nsshuangxiong: "双雄",
	nsshuangxiong_info: "当你使用【决斗】或被使用【决斗】时，你可以将武将牌翻面。",
	nsshuangxiong_append: "背面武将：文丑，2体力，你可以将一张牌当【杀】打出。",
};

export const characterTitle = {
	ns_yanliang: "#r丶橙续缘",
};

export const rank = "bm";

export const rarity = "rare";
