import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mb_gaoxiang: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["mbgxchiyuan", "mberdi"],
	},
};

export const skill = {
	//高翔
	mbgxchiyuan: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterCard: true,
		selectCard: 1,
		filterTarget(card, player, target) {
			return target != player && target.hp < player.hp;
		},
		selectTarget: 1,
		filter(event, player) {
			return game.hasPlayer(target => get.info("mbgxchiyuan")?.filterTarget?.(void 0, player, target));
		},
		lose: false,
		discard: false,
		delay: false,
		async content(event, trigger, player) {
			const { cards, target } = event;
			await player.give(cards, target);
			const virtualSha = get.autoViewAs({ name: "sha", isCard: true });
			const targets = game.filterPlayer(targetx => {
				return targetx.inRange(target) && player.canUse(virtualSha, targetx, false, false);
			});
			if (!targets.length) {
				return;
			}
			const result = await player
				.chooseTarget({
					prompt: `驰援：请选择攻击范围内包含${get.translation(target)}的一名角色，视为对其使用一张【杀】`,
					filterTarget(card, player, target) {
						return get.event().targets.includes(target);
					},
					forced: true,
				})
				.set("targets", targets)
				.forResult();
			if (!result?.targets?.length) {
				return;
			}
			const useEvent = player.useCard({ card: virtualSha, targets: result.targets, addCount: false });
			await useEvent;
			const damaged = game.hasPlayer2(target => target.hasHistory("damage", evt => evt.card === useEvent.card), true);
			if (damaged) {
				await target.recover();
			} else {
				await game.doAsyncInOrder(useEvent.targets, async shaUser => {
					if (shaUser.canUse(virtualSha, player, false, false)) {
						return shaUser.useCard({ card: virtualSha, targets: [player], addCount: false });
					}
				});
			}
		},
		ai: {
			order: 8,
			result: {
				target(player, target) {
					if (target.hp < player.hp) {
						const att = get.attitude(player, target);
						if (att > 0) {
							const shaTargets = game.filterPlayer(t => t != player && t.inRange(target) && get.effect(t, { name: "sha", isCard: true }, player, player) > 0);
							if (shaTargets.length) {
								return att;
							}
						}
					}
					return 0;
				},
			},
		},
	},
	mberdi: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			return game.hasPlayer(target => target != player && target.countCards("h") > player.countCards("h"));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					filterTarget(card, player, target) {
						return target != player && target.countCards("h") > player.countCards("h");
					},
					ai(target) {
						return -get.attitude(get.player(), target) * (114514 - target.countCards("h"));
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			await player.loseHp();
			if (!player.isIn()) {
				return;
			}
			await player.draw();
			const discardMap = await game.chooseAnyOL([player, target], get.info(event.name).chooseToDiscard, []).forResult();
			if (!discardMap) {
				return;
			}
			const playerResult = discardMap.get(player);
			const targetResult = discardMap.get(target);
			const playerCount = playerResult?.cards?.length || 0;
			const targetCount = targetResult?.cards?.length || 0;
			for (const targetx of [player, target]) {
				const result = discardMap.get(targetx);
				if (result?.bool && result.cards?.length) {
					await targetx.modedDiscard(result.cards);
				}
			}
			if (playerCount > targetCount) {
				await player.recover();
				await target.damage();
			} else if (playerCount < targetCount) {
				await player.draw(targetCount);
			}
		},
		/**
		 *
		 * @param { Player } player
		 * @param { number } eventId
		 * @returns { GameEvent }
		 */
		chooseToDiscard(player, eventId) {
			const next = player.chooseToDiscard({
				prompt: "饵敌：请弃置任意张手牌",
				selectCard: [1, player.countCards("h")],
				position: "h",
				chooseonly: true,
				forced: true,
			});
			next.set("id", eventId);
			next.set("_global_waiting", true);
			return next;
		},
	},
};

export const translate = {
	mb_gaoxiang: "手杀高翔",
	mb_gaoxiang_prefix: "手杀",
	mbgxchiyuan: "驰援",
	mbgxchiyuan_info: "出牌阶段限一次，你可以交给一名体力值小于你的角色一张牌，然后视为对攻击范围内包含其的一名角色使用一张【杀】。此【杀】结算后，若造成过伤害，其回复1点体力值；若未造成过伤害，目标角色依次视为对你使用一张【杀】。",
	mberdi: "饵敌",
	mberdi_info: "结束阶段，你可以指定一名手牌数大于你的角色，你失去1点体力值并摸一张牌，然后你与其同时弃置任意张手牌。此法弃置牌后，若你弃置的牌数：大于其，你回复1点体力值并对其造成1点伤害；小于其，你摸等同于其弃置的牌数。",
};

export const rank = "b";

export const rarity = "rare";
