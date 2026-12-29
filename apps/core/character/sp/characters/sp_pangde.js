import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_pangde: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["mashu", "juesi"],
	},
};

export const skill = {
	juesi: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return player.hasCard(card => get.info("juesi").filterCard(card, player), "h") && game.hasPlayer(current => get.info("juesi").filterTarget(null, player, current));
		},
		filterTarget(card, player, target) {
			return target != player && target.countCards("he") > 0 && player.inRange(target);
		},
		filterCard(card, player) {
			return get.name(card) == "sha" && lib.filter.cardDiscardable(card, player, "juesi");
		},
		async content(event, trigger, player) {
			const { target } = event;
			const juedou = get.autoViewAs({ name: "juedou", isCard: true });
			if (!target.countDiscardableCards(target, "he")) {
				return;
			}
			const result = await target.chooseToDiscard("he", true).forResult();
			if (target.hp >= player.hp && result?.cards?.length && result.cards[0].name != "sha" && player.canUse(juedou, target)) {
				await player.useCard(juedou, target);
			}
		},
		ai: {
			order: 2,
			result: {
				target(player, target) {
					if (get.effect(target, { name: "juedou" }, player, player) <= 0) {
						return 0;
					}
					if (target.hp < player.hp) {
						if (player.countCards("h") > player.hp) {
							return -0.1;
						}
						return 0;
					}
					var hs1 = target.getCards("h", "sha");
					var hs2 = player.getCards("h", "sha");
					if (hs1.length > hs2.length) {
						return 0;
					}
					var hsx = target.getCards("h");
					if (hsx.length > 2 && hs2.length <= 1 && hsx[0].number < 6) {
						return 0;
					}
					if (hsx.length > 3 && hs2.length <= 1) {
						return 0;
					}
					if (hs1.length > hs2.length - 1 && hs1.length > 0 && (hs2.length <= 1 || hs1[0].number > hs2[0].number)) {
						return 0;
					}
					return -1;
				},
			},
		},
	},
};

export const translate = {
	sp_pangde: "SP庞德",
	sp_pangde_prefix: "SP",
	juesi: "决死",
	juesi_info: "出牌阶段，你可以弃置一张【杀】并选择攻击范围内的一名有牌的其他角色，该角色弃置一张牌，然后若弃置的牌不是【杀】且你的体力值不大于该角色，你视为对其使用【决斗】。",
	"#juesi1": "死都不怕，还能怕你！",
	"#juesi2": "抬棺而战，不死不休！",
	"#sp_pangde:die": "受魏王厚恩，唯以死报之……",
};

export const characterTitle = {
	sp_pangde: "抬榇之悟",
};

export const rank = "c";

export const rarity = "junk";
