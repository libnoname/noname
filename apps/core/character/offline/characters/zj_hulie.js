import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zj_hulie: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["zj_chengxi", "zj_zhaoe"],
	},
};

export const skill = {
	//胡烈
	zj_chengxi: {
		trigger: {
			player: "useCardToPlayer",
		},
		logTarget: "target",
		filter(event, player) {
			return event.targets?.length === 1 && event.target.countCards("h");
		},
		check(event, player) {
			return get.effect(event.target, event.card, event.player, player) * get.attitude(player, event.target) >= 0;
		},
		async content(event, trigger, player) {
			const target = trigger.target;
			const { cards } = await target.showHandcards(`${get.translation(player)}发动了【乘袭】`).forResult();
			if (!target.countCards("he")) {
				return;
			}
			const eff = lib.skill.dcshixian.filterx(trigger) ? get.effect(target, trigger.card, trigger.player, target) : 0;
			const result = await target
				.chooseCard([1, Infinity], "重铸至少一张牌", true, lib.filter.cardRecastable, "he", "allowChooseAll")
				.set("ai", card => {
					const { player, showCards: cards, eff } = get.event();
					const suit = get.suit(card);
					const selects = ui.selected.cards ?? [];
					if (eff >= 0 && selects.length) {
						return 0;
					}
					if (selects.some(cardx => get.suit(cardx) === suit) || cards.every(cardx => get.suit(cardx) !== suit)) {
						return 4 - get.value(card);
					}
					return 8 - get.value(card);
				})
				.set("complexCard", true)
				.set("showCards", cards)
				.set("eff", eff)
				.forResult();
			if (result.bool && result.cards?.length) {
				await target.recast(result.cards);
				const suits1 = cards.map(card => get.suit(card)).toUniqued();
				const suits2 = result.cards.map(card => get.suit(card)).toUniqued();
				const num = suits1.removeArray(suits2).length;
				if (num > 0 && lib.skill.dcshixian.filterx(trigger)) {
					trigger.getParent().effectCount += num;
					game.log(player, "令", trigger.card, `额外结算了${num}次`);
				}
			}
		},
	},
	zj_zhaoe: {
		trigger: { global: "phaseEnd" },
		filter(event, player) {
			if (!_status.currentPhase?.isIn() || !_status.currentPhase.countCards("h")) {
				return false;
			}
			return player.hasHistory("lose", evt => evt?.cards2?.length);
		},
		skillAnimation: true,
		animationColor: "thunder",
		limited: true,
		logTarget: () => _status.currentPhase,
		check(event, player) {
			if (!_status.currentPhase || get.attitude(player, _status.currentPhase) >= 0) {
				return false;
			}
			return _status.currentPhase.countCards("h") >= game.players.length / 2;
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			player.awakenSkill(event.name);
			const { cards } = await target.showHandcards(`${get.translation(player)}发动了【昭恶】`).forResult();
			const num = cards.filter(card => get.is.damageCard(card)).length;
			if (num <= 0) {
				return;
			}
			const result = await player
				.chooseTarget(`令至多${get.cnNumber(num)}名角色对其使用${get.cnNumber(num)}张杀`, [1, num], true)
				.set("ai", target => {
					const { player, targetx } = get.event();
					const card = get.autoViewAs({ name: "sha" }, "unsure");
					if (get.attitude(target, targetx) >= 0) {
						return 0.1;
					}
					let eff = get.effect(targetx, card, target, player);
					if (target.mayHaveSha(player, "use", null, "bool")) {
						eff *= 1.5;
					}
					return eff;
				})
				.set("targetx", target)
				.forResult();
			if (result?.bool && result.targets?.length) {
				player.line(result.targets);
				await game.delay(2);
				for (const current of result.targets.sortBySeat(target)) {
					let count = 0;
					while (count < num) {
						count++;
						const result = await current
							.chooseToUse(
								function (card, player, event) {
									if (get.name(card) !== "sha") {
										return false;
									}
									return lib.filter.filterCard.apply(this, arguments);
								},
								`昭恶：是否对${get.translation(target)}使用杀？（${count}/${num}）`
							)
							.set("targetRequired", true)
							.set("complexTarget", true)
							.set("filterTarget", function (card, player, target) {
								const { preTarget } = get.event();
								if (target !== preTarget && !ui.selected.targets?.includes(preTarget)) {
									return false;
								}
								return lib.filter.targetEnabled.apply(this, arguments);
							})
							.set("preTarget", target)
							.forResult();
						if (!result?.bool) {
							break;
						}
					}
				}
			}
		},
	},
};

export const translate = {
	zj_hulie: "智将胡烈",
	zj_hulie_prefix: "智将",
	zj_chengxi: "乘袭",
	zj_chengxi_info: "你使用牌指定唯一目标时，可以令其展示所有手牌，然后其重铸至少一张牌。若如此做，你令此牌额外结算X次（X为其展示牌中未重铸的花色数）。",
	zj_zhaoe: "昭恶",
	zj_zhaoe_info: "限定技，你失去过牌的回合结束时，可以展示当前回合角色所有手牌，令至多X名角色对其使用至多X张【杀】（X为其展示的伤害牌数）。",
};

export const characterTitle = {
	zj_hulie: "玄武定澜",
};

export const rank = "bp";

export const rarity = "rare";
