import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zj_liuyin: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["zj_guguo"],
	},
};

export const skill = {
	//柳隐
	zj_guguo: {
		trigger: {
			target: "useCardToTargeted",
		},
		filter(event, player) {
			if (event.player === player) {
				return false;
			}
			return event.card?.name === "sha" || get.type2(event.card) === "trick";
		},
		frequent: true,
		async content(event, trigger, player) {
			await player.draw();
			player
				.when({
					global: "useCardAfter",
				})
				.filter(evt => evt === trigger.getParent())
				.step(async (event, trigger, player) => {
					if (game.hasPlayer2(current => current.hasHistory("sourceDamage", evt => evt.card === trigger.card), true)) {
						return;
					}
					if (!trigger.player.countDiscardableCards(player, "he")) {
						return;
					}
					await player.discardPlayerCard(trigger.player, "he", `###固国###是否弃置${get.translation(trigger.player)}一张牌？`);
				});
		},
		ai: {
			effect: {
				target(card, player, target) {
					if (player === target) {
						return;
					}
					const bool = get.attitude(target, player) <= 0 && !get.tag(card, "damage");
					return [1, 0.3, 1, bool ? -0.5 : 0];
				},
			},
		},
	},
};

export const translate = {
	zj_liuyin: "柳隐",
	zj_guguo: "固国",
	zj_guguo_info: "当你成为其他角色使用【杀】或锦囊牌的目标后，你可以摸一张牌；此牌结算完成后，若未造成伤害，你可弃置此牌使用者一张牌。",
};

export const characterTitle = {
	zj_liuyin: "御军定守",
};

export const rank = "am";

export const rarity = "epic";
