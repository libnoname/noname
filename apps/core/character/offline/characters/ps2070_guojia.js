import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ps2070_guojia: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["yiji", "psquanmou"],
	},
};

export const skill = {
	//官盗S系列郭嘉·二版
	psquanmou: {
		trigger: {
			global: "useCardAfter",
		},
		direct: true,
		filter(event, player) {
			return get.type2(event.card) === "trick" && event.player !== player && event.targets?.includes(player) && event.cards.filterInD("odj").length > 0 && player.hasCards("h");
		},
		async content(event, trigger, player) {
			const discardResult = await player
				.chooseToDiscard(get.prompt("psquanmou"), `弃置一张${get.translation(get.color(trigger.card))}手牌，获得${get.translation(trigger.cards)}`, "h", card => get.color(card) === _status.event.color)
				.set("ai", card => _status.event.value - get.value(card))
				.set("logSkill", "psquanmou")
				.set("value", get.value(trigger.cards, player))
				.set("color", get.color(trigger.card))
				.forResult();
			if (!discardResult.bool) {
				return;
			}
			const cards = trigger.cards.filterInD("odj");
			if (cards.filterInD("od").length) {
				await player.gain(cards.filterInD("od"), "gain2");
			}
			if (cards.filterInD("j").length) {
				await player.gain(cards.filterInD("j"), get.owner(cards.filterInD("j")[0]), "give");
			}
		},
	},
};

export const translate = {
	ps2070_guojia: "★郭嘉",
	ps2070_guojia_prefix: "★",
	psquanmou: "全谋",
	psquanmou_info: "当其他角色使用锦囊牌结算结束后，若你是此牌目标，你可以弃置一张与此牌颜色相同的手牌并获得之。",
};

export const characterTitle = {
	ps2070_guojia: "谋定天下",
};

export const rank = "bp";

export const rarity = "epic";
