import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_furong: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["olxiaosi"],
	},
};

export const skill = {
	//傅肜
	olxiaosi: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return target.countCards("h") > 0 && player != target;
		},
		filterCard(card, player, target) {
			return get.type(card) == "basic";
		},
		check(card) {
			var player = _status.event.player;
			if (player.hasValueTarget(card)) {
				return 10 - get.value(card);
			}
			return 0.1;
		},
		async content(event, trigger, player) {
			const { target, cards } = event;
			let result;
			if (
				target.countCards("h", card => {
					return get.type(card) == "basic" && lib.filter.cardDiscardable(card, target, "olxiaosi");
				}) == 0
			) {
				event.draw = true;
				result = event._result;
			} else {
				result = await target.chooseToDiscard("h", true, "效死：弃置一张基本牌", { type: "basic" }).forResult();
			}
			let cards2 = cards.slice(0);
			if (result.bool) {
				cards2 = cards2.addArray(result.cards);
			}
			event.cards2 = cards2;
			while (true) {
				const cardsx = event.cards2.filter(i => get.position(i, true) == "d" && player.hasUseTarget(i, false));
				if (!cardsx.length) {
					break;
				}
				const result2 = await player
					.chooseButton(["效死：是否使用其中的一张牌？", cardsx])
					.set("filterButton", button => {
						return _status.event.player.hasUseTarget(button.link, false);
					})
					.set("ai", button => {
						if (button.link.name == "jiu") {
							return 10;
						}
						return _status.event.player.getUseValue(button.link);
					})
					.forResult();
				if (result2.bool) {
					const card = result2.links[0];
					event.cards2.remove(card);
					player.$gain2(card, false);
					await game.delayx();
					await player.chooseUseTarget(true, card, false, "nodistance");
				} else {
					break;
				}
				if (!event.cards2.filter(i => get.position(i, true) == "d" && player.hasUseTarget(i, false)).length) {
					break;
				}
			}
			if (event.draw) {
				await player.draw();
			}
		},
		ai: {
			order: 4.5,
			result: {
				player: 1,
				target: -1,
			},
		},
	},
};

export const translate = {
	ol_furong: "傅肜",
	olxiaosi: "效死",
	olxiaosi_info: "出牌阶段限一次。你可以选择一名有手牌的其他角色并弃置一张基本牌。若其有可被弃置的基本牌，其弃置一张基本牌。然后你可以以任意顺序使用你与其以此法弃置的牌（无距离和次数限制）。最后若其未以此法弃置牌，你摸一张牌。",
	"#olxiaosi1": "既抱必死之心，焉存偷生之意。",
	"#olxiaosi2": "为国效死，死得其所。",
	"#ol_furong:die": "吴狗！何有汉将军降者！",
};

export const characterTitle = {
	ol_furong: "矢忠不二",
};

export const rank = "b";

export const rarity = "rare";
