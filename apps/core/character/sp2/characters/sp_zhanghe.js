import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_zhanghe: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["yuanlve"],
	},
};

export const skill = {
	yuanlve: {
		enable: "phaseUse",
		usable: 1,
		audio: 2,
		filter(event, player) {
			return player.hasCards("h", card => get.type(card) !== "equip");
		},
		filterCard(card) {
			return get.type(card) !== "equip";
		},
		filterTarget: lib.filter.notMe,
		delay: false,
		discard: false,
		lose: false,
		check(card) {
			if (card.name === "du") {
				return 20;
			}
			const player = _status.event.player;
			const useValue = player.getUseValue(card);
			let maxValue = 0;
			game.countPlayer(current => {
				if (current !== player && !current.hasSkillTag("nogain") && get.attitude(player, current) > 0) {
					const currentValue = current.getUseValue(card);
					if (currentValue > maxValue) {
						maxValue = currentValue;
					}
				}
			});
			if (maxValue > useValue) {
				return 15;
			}
			if (maxValue > 0) {
				return 10;
			}
			if (player.needsToDiscard()) {
				return 1 / Math.max(0.1, get.value(card));
			}
			return -1;
		},
		async content(event, trigger, player) {
			const { cards, target } = event;
			await player.give(cards, target);
			const result = await target
				.chooseUseTarget({
					card: cards[0],
				})
				.forResult();
			if (!result.bool) {
				return;
			}
			await player.draw();
		},
		ai: {
			order: 10,
			result: {
				target(player, target) {
					if (!ui.selected.cards.length) {
						return 0;
					}
					const card = ui.selected.cards[0];
					if (card.name === "du") {
						return target.hasSkill("lucia_duqu") ? 1 : -1;
					}
					const targetValue = target.getUseValue(card);
					const playerValue = player.getUseValue(card);
					if (targetValue > playerValue) {
						return 2;
					}
					if (targetValue > 0) {
						return 1.5;
					}
					if (player.needsToDiscard()) {
						return 1;
					}
					return 0;
				},
			},
		},
	},
};

export const translate = {
	sp_zhanghe: "SP张郃",
	sp_zhanghe_prefix: "SP",
	yuanlve: "远略",
	yuanlve_info: "出牌阶段限一次，你可以将一张非装备牌交给一名角色，然后该角色可以使用该牌并令你摸一张牌。",
	"#yuanlve1": "若不引兵救乌巢，则主公危矣！",
	"#yuanlve2": "此番攻之不破，吾属尽成俘虏。",
	"#sp_zhanghe:die": "袁公不听吾之言，乃至今日……",
};

export const characterTitle = {
	sp_zhanghe: "名门的梁柱",
};

export const rank = "bm";

export const rarity = "rare";
