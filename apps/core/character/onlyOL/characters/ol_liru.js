import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_liru: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["oljuece", "olmieji", "dcfencheng"],
	},
};

export const skill = {
	//OL界李儒
	oljuece: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			return game.hasPlayer(target => target !== player && player.countCards("h") >= target.countCards("h"));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), function (card, player, target) {
					return target !== player && player.countCards("h") >= target.countCards("h");
				})
				.set("ai", target => {
					const player = get.player();
					return get.damageEffect(target, player, player);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			await event.targets[0].damage();
		},
	},
	olmieji: {
		audio: 2,
		inherit: "xinmieji",
		filter(event, player) {
			return player.countCards("h", { type: ["trick", "delay"] });
		},
		filterCard(card) {
			return get.type2(card) == "trick";
		},
		async content(event, trigger, player) {
			const { target, cards } = event;
			player.$throw(cards.length, 1000);
			if (!target.countCards("he", card => lib.filter.cardDiscardable(card, target))) {
				return;
			}
			const result = await target.chooseToDiscard("he", true).set("prompt", "请弃置一张锦囊牌，或依次弃置两张牌。").forResult();
			if ((!result.cards || get.type(result.cards[0], "trick", result.cards[0].original == "h" ? target : false) != "trick") && target.countCards("he", card => lib.filter.cardDiscardable(card, target))) {
				await target.chooseToDiscard("he", true).set("prompt", "请弃置第二张牌");
			}
		},
	},
};

export const translate = {
	ol_liru: "OL界李儒",
	ol_liru_prefix: "OL界",
	oljuece: "绝策",
	oljuece_info: "结束阶段，你可以对一名手牌数不大于你的其他角色造成1点伤害。",
	olmieji: "灭计",
	olmieji_info: "出牌阶段限一次，你可以将一张锦囊牌置于牌堆顶，然后令一名有手牌的其他角色弃置一张锦囊牌或依次弃置两张牌。",
	"#oljuece1": "汝为孤家寡人，生死自当由我。",
	"#oljuece2": "我以拳殴帝，帝可有还手之力？",
	"#olmieji1": "喝了这杯酒，别再理这世间事！",
	"#olmieji2": "我欲借陛下性命一用。",
	"#ol_liru:die": "火熄人亡，都结束了。",
	"#dcfencheng_ol_liru1": "愿这火光，照亮董公西行之路！",
	"#dcfencheng_ol_liru2": "诸公且看，此火可戏天下诸侯否？",
};

export const characterTitle = {
	ol_liru: "魔仕",
};

export const rank = "a";

export const rarity = "legend";
