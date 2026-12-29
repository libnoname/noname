import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	huan_dingshangwan: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["twshiyi", "twchunhui"],
	},
};

export const skill = {
	//幻丁尚涴
	twshiyi: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			if (player == target) {
				return false;
			}
			return target.countCards("h") > 0;
		},
		async content({ target }, trigger, player) {
			const result1 = await player.choosePlayerCard("h", target).set("forced", true).set("visible", true).forResult();
			const result2 = await target.choosePlayerCard("h", player).set("forced", true).set("visible", true).forResult();
			if (result1?.bool) {
				await player.showCards(result1.links);
			}
			if (result2?.bool) {
				await target.showCards(result2.links);
			}
			if (result1?.bool) {
				await player.gain(
					get.cardPile(function (card) {
						return get.type(card) === get.type(result1.links[0]);
					}),
					"gain2"
				);
			}
			if (result2?.bool) {
				await target.gain(
					get.cardPile(function (card) {
						return get.type(card) === get.type(result2.links[0]);
					}),
					"gain2"
				);
			}
			if (!result1?.bool || !result2?.bool) {
				return;
			}
			if (get.type(result1.links[0]) === get.type(result2.links[0])) {
				await game.asyncDraw([player, target], 2);
			} else {
				await player.gain(
					get.cardPile(function (card) {
						return get.type(card) === get.type(result1.links[0]);
					}),
					"gain2"
				);
				await target.gain(
					get.cardPile(function (card) {
						return get.type(card) === get.type(result2.links[0]);
					}),
					"gain2"
				);
			}
		},
		ai: {
			order: 7,
			result: {
				player: 1,
				target: 1,
			},
		},
	},
	twchunhui: {
		audio: 2,
		trigger: { global: "useCardToTargeted" },
		usable: 1,
		filter(event, player) {
			if (player.hp < event.target.hp || get.distance(player, event.target) > 1 || !player.countCards("h")) {
				return false;
			}
			return get.tag(event.card, "damage") && get.type(event.card) == "trick";
		},
		check(event, player) {
			return get.attitude(player, event.target) >= 0;
		},
		logTarget: "target",
		async content(event, trigger, player) {
			const { target } = trigger;
			if (player.countCards("h") && player != target) {
				await target.gainPlayerCard(player, "h", true, "visible");
			}
			player
				.when({ global: "useCardAfter" })
				.filter(evt => evt == trigger.getParent())
				.step(async () => {
					if (!target.hasHistory("damage", evt => evt.card == trigger.card)) {
						await player.draw();
					}
				});
		},
	},
};

export const translate = {
	huan_dingshangwan: "幻丁尚涴",
	huan_dingshangwan_prefix: "幻",
	twshiyi: "拾忆",
	twshiyi_info: "出牌阶段限一次， 你可与一名其他角色观看对方手牌，然后各自展示其中一张牌并从牌堆或弃牌堆中获得一张与此牌相同类型的牌。若你与其展示的牌：类型相同，你与其摸两张牌；类型不同，你与其从牌堆或弃牌堆中额外获得一张与展示牌相同类型的牌。",
	twchunhui: "春晖",
	twchunhui_info: "每回合限一次，当你距离1以内且体力不大于你的角色成为伤害类普通锦囊的目标后，你可令其观看你的手牌并获得其中一张牌。 此牌结算结束后，若其未受到渠道为此牌的伤害，你摸一张牌。",
	"#twshiyi1": "断玨凭引，溯念前尘。",
	"#twshiyi2": "淯水涛声，亦如当年。",
	"#twchunhui1": "凯风自南，吹彼棘心。",
	"#twchunhui2": "寸草春晖，熏蒿雨怆。",
	"#huan_dingshangwan:die": "今生之缘未断，还盼来生……",
};

export const characterTitle = {
	huan_dingshangwan: "懿德广扬",
};

export const rank = "bm";

export const rarity = "epic";
