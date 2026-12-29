import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_dengzhi: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["twjimeng", "shuaiyan"],
		dieAudios: ["dengzhi"],
	},
};

export const skill = {
	//邓芝
	twjimeng: {
		audio: "jimeng",
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return game.hasPlayer(current => current.hasGainableCards(player, "he"));
		},
		filterTarget(card, player, target) {
			return target !== player && target.hasGainableCards(player, "hej");
		},
		async content(event, trigger, player) {
			const target = event.target;
			await player.gainPlayerCard({ target, position: "hej", forced: true });
			let cards = player.getCards("he");
			if (!cards.length) {
				return;
			}
			if (cards.length > 1) {
				const result = await player
					.chooseCard({
						prompt: `交给${get.translation(target)}一张牌`,
						position: "he",
						forced: true,
					})
					.forResult();
				if (!result.bool) {
					return;
				}
				cards = result.cards;
			}
			await player.give(cards, target);
			if (target.hp < player.hp) {
				return;
			}
			await player.draw();
		},
		ai: {
			order: 8,
			result: {
				player(player, target) {
					return target.hp >= player.hp ? 1 : 0;
				},
				target(player, target) {
					return get.effect(target, { name: "shunshou" }, player, target) / 10;
				},
			},
		},
	},
};

export const translate = {
	tw_dengzhi: "TW邓芝",
	tw_dengzhi_prefix: "TW",
	twjimeng: "急盟",
	twjimeng_info: "出牌阶段限一次。你可以获得一名其他角色区域内的一张牌，然后交给其一张牌。若其体力值不小于你，你摸一张牌。",
};

export const characterTitle = {
	tw_dengzhi: "佯攻郿城",
};

export const rank = "bp";

export const rarity = "epic";
