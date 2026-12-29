import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	pe_jun_liubei: {
		sex: "male",
		group: "shu",
		hp: 4,
		isZhugong: true,
		skills: ["jun_renwang", "jijiang"],
		dieAudios: ["re_liubei"],
	},
};

export const skill = {
	//君霸天下
	//君刘备
	jun_renwang: {
		audio: "rerende",
		enable: "phaseUse",
		filterCard: true,
		selectCard: [2, Infinity],
		position: "he",
		discard: false,
		lose: false,
		delay: 0,
		filterTarget(card, player, target) {
			return player !== target;
		},
		check(card) {
			if (ui.selected.cards.length > 1) {
				return 0;
			}
			const bool = ui.selected.cards?.some(cardx => cardx.name === "du");
			if (bool && card.name === "du") {
				return 20;
			}
			return 10 - get.value(card);
		},
		allowChooseAll: true,
		async content(event, trigger, player) {
			await player.give(event.cards, event.target);
			await player.recover();
			player.addTempSkill("jun_renwang_effect");
			player.addMark("jun_renwang_effect", 1, false);
		},
		ai: {
			order(skill, player) {
				if (player.hp < player.maxHp && player.countCards("h") > 1) {
					return 10;
				}
				return 1;
			},
			result: {
				target(player, target) {
					if (target.hasSkillTag("nogain")) {
						return 0;
					}
					if (ui.selected.cards.length && ui.selected.cards[0].name === "du") {
						return target.hasSkillTag("nodu") ? 0 : -10;
					}
					if (target.hasJudge("lebu")) {
						return 0;
					}
					const nh = target.countCards("h");
					const np = player.countCards("h");
					if (player.hp === player.maxHp || player.countCards("h") <= 1) {
						if (nh >= np - 1 && np <= player.hp && !target.hasSkill("haoshi")) {
							return 0;
						}
					}
					return Math.max(1, 5 - nh);
				},
			},
			effect: {
				target_use(card, player, target) {
					if (player === target && get.type(card) === "equip") {
						if (player.countCards("e", { subtype: get.subtype(card) })) {
							const players = game.filterPlayer();
							for (const current of players) {
								if (current !== player && get.attitude(player, current) > 0) {
									return 0;
								}
							}
						}
					}
				},
			},
			threaten: 0.8,
		},
		subSkill: {
			effect: {
				onremove: true,
				charlotte: true,
				marktext: "武",
				intro: {
					content: "出杀次数+#",
				},
				mod: {
					cardUsable(card, player, num) {
						if (card.name === "sha") {
							return num + player.countMark("jun_renwang_effect");
						}
					},
				},
			},
		},
	},
};

export const translate = {
	pe_jun_liubei: "君刘备",
	pe_jun_liubei_prefix: "君",
	jun_renwang: "仁望",
	jun_renwang_info: "出牌阶段，你可以将至少两张牌交给一名其他角色，然后回复1点体力且本回合出【杀】次数+1。",
};

export const characterTitle = {
	pe_jun_liubei: "龙御天下",
};

export const rank = "a";

export const rarity = "epic";
