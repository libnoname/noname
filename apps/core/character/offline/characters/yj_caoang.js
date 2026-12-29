import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yj_caoang: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["yjxuepin"],
	},
};

export const skill = {
	//用间篇
	yjxuepin: {
		enable: "phaseUse",
		usable: 1,
		filterTarget(event, player, target) {
			return player.inRange(target) && target.hasDiscardableCards(player, "he");
		},
		async content(event, trigger, player) {
			const target = event.target;
			await player.loseHp();
			if (!target.hasDiscardableCards(player, "he")) {
				return;
			}
			const result = await player
				.discardPlayerCard({
					target,
					selectButton: 2,
					position: "he",
					forced: true,
				})
				.forResult();
			if (!result.bool || result.cards?.length !== 2) {
				return;
			}
			const firstCard = result.cards[0];
			const secondCard = result.cards[1];
			const firstType = get.type2(firstCard, firstCard.original === "h" ? target : false);
			const secondType = get.type2(secondCard, secondCard.original === "h" ? target : false);
			if (firstType !== secondType) {
				return;
			}
			await player.recover();
		},
		ai: {
			order: 4,
			result: {
				player(player, target) {
					if (player.hp === 1) {
						return -8;
					}
					if (target.countCards("e") > 1) {
						return 0;
					}
					if (player.hp > 2 || target.countCards("h") > 1) {
						return -0.5;
					}
					return -2;
				},
				target(player, target) {
					if (target.countDiscardableCards(player, "he") < 2) {
						return 0;
					}
					return -2;
				},
			},
		},
	},
};

export const translate = {
	yj_caoang: "用间曹昂",
	yj_caoang_prefix: "用间",
	yjxuepin: "血拼",
	yjxuepin_info: "出牌阶段限一次，你可以选择攻击范围内的一名角色并失去1点体力。你弃置其两张牌。若这两张牌类型相同，你回复1点体力。",
};

export const characterTitle = {
	yj_caoang: "捍不畏死",
};

export const rank = "b";

export const rarity = "rare";
