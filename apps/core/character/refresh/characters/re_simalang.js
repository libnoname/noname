import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_simalang: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["requji", "rejunbing"],
		names: "司马|朗",
	},
};

export const skill = {
	//界司马朗
	requji: {
		inherit: "quji",
		async content(event, trigger, player) {
			const { target, targets, cards } = event;
			await target.recover();
			if (target.isDamaged()) {
				await target.draw();
			}
			if (target == targets[targets.length - 1] && cards.some(card => get.color(card, player) == "black")) {
				await player.loseHp();
			}
		},
	},
	rejunbing: {
		audio: 2,
		trigger: { global: "phaseJieshuBegin" },
		filter(event, player) {
			return event.player.countCards("h") < event.player.getHp();
		},
		async cost(event, trigger, player) {
			event.result = await trigger.player
				.chooseBool({
					prompt: player === trigger.player ? get.prompt(event.skill) : `是否响应${get.translation(player)}的【郡兵】？`,
					prompt2: "摸一张牌" + (player === trigger.player ? "" : "，将所有手牌交给" + get.translation(player) + "，然后其可以交给你等量张牌"),
					ai() {
						return get.event().choice;
					},
				})
				.set("choice", get.attitude(trigger.player, player) > 0)
				.forResult();
		},
		async content(event, trigger, player) {
			const target = trigger.player;
			if (target != player) {
				game.log(target, "响应了", player, "的", "#g【郡兵】");
			}
			await target.draw();
			let cards = target.getCards("h");
			if (target == player || !cards.length) {
				return;
			}
			await target.give(cards, player);
			const num = cards.length;
			if (player.countCards("he") >= num) {
				const result = await player
					.chooseCard({
						prompt: "郡兵：是否还给" + get.translation(target) + get.translation(num) + "张牌？",
						selectCard: num,
						position: "he",
						ai(card) {
							const player = _status.event.player;
							const target = get.event().target;
							if (get.attitude(player, target) <= 0) {
								if (card.name === "du") {
									return 114514_1919810;
								}
								return -get.value(card);
							}
							return 8 - Math.sqrt(target.hp) - get.value(card);
						},
					})
					.set("target", target)
					.forResult();
				if (result.bool && result.cards?.length) {
					await player.give(result.cards, target);
				}
			}
		},
	},
};

export const translate = {
	re_simalang: "界司马朗",
	re_simalang_prefix: "界",
	requji: "去疾",
	requji_info: "出牌阶段限一次，你可以弃置X张牌（X为你已损失的体力值）并令至多X名角色回复1点体力，然后仍处于受伤状态的目标角色摸一张牌。若你以此法弃置了黑色牌，你失去1点体力。",
	rejunbing: "郡兵",
	rejunbing_info: "一名角色的结束阶段，若其手牌数小于其体力值，其可以摸一张牌并将所有手牌交给你，然后你可以交给其等量的牌。",
};

export const characterTitle = {
	re_simalang: "再世神农",
};

export const rank = "bp";

export const rarity = "rare";
