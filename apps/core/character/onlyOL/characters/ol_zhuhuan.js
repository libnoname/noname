import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_zhuhuan: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["ol_fenli", "ol_pingkou"],
	},
};

export const skill = {
	//OL界朱桓 by WeiqiaoCode
	ol_fenli: {
		group: ["ol_fenli_draw", "ol_fenli_use", "ol_fenli_discard"],
		subSkill: {
			draw: {
				trigger: { player: "phaseDrawBefore" },
				prompt: "是否发动【奋励】跳过摸牌阶段？",
				filter(event, player) {
					return player.isMaxHandcard();
				},
				check(event, player) {
					if (!player.hasSkill("ol_pingkou")) {
						return false;
					}
					return game.hasPlayer(current => get.attitude(player, current) < 0 && get.damageEffect(current, player, player) > 0);
				},
				async content(event, trigger, player) {
					trigger.cancel();
				},
			},
			use: {
				trigger: { player: "phaseUseBefore" },
				prompt: "是否发动【奋励】跳过出牌阶段？",
				filter(event, player) {
					return player.isMaxHp();
				},
				check(event, player) {
					if (!player.hasSkill("ol_pingkou")) {
						return false;
					}
					return player.needsToDiscard() || game.hasPlayer(current => get.attitude(player, current) < 0 && get.damageEffect(current, player, player) > 0);
				},
				async content(event, trigger, player) {
					trigger.cancel();
				},
			},
			discard: {
				trigger: { player: "phaseDiscardBefore" },
				prompt: "是否发动【奋励】跳过弃牌阶段？",
				frequent: true,
				filter(event, player) {
					return player.isMaxEquip();
				},
				async content(event, trigger, player) {
					trigger.cancel();
				},
			},
		},
		ai: {
			combo: "ol_pingkou",
		},
	},
	ol_pingkou: {
		trigger: { player: "phaseEnd" },
		direct: true,
		filter(event, player) {
			return player.getHistory("skipped").length > 0 && game.hasPlayer(current => current != player);
		},
		async content(event, trigger, player) {
			const num = player.getHistory("skipped").length;
			const result = await player
				.chooseTarget([1, num], get.prompt2("ol_pingkou"), `对至多${get.cnNumber(num)}名其他角色各造成1点伤害`, (card, player, target) => target != player)
				.set("ai", target => {
					const player = get.player();
					return get.damageEffect(target, player, player);
				})
				.forResult();
			if (!result.bool) {
				return;
			}
			const targets = result.targets.slice(0).sortBySeat();
			const drawnTargets = new Set();
			player.logSkill("ol_pingkou", targets);
			for (const target of targets) {
				if (!target.isIn()) {
					continue;
				}
				const damage = target.damage(player);
				await damage;
				const damaged = damage.player;
				if (damaged?.hasHistory("damage", evt => evt === damage && evt.num > 0) && !drawnTargets.has(damaged)) {
					drawnTargets.add(damaged);
					await player.draw();
				}
			}
		},
		ai: {
			effect: {
				target(card) {
					if (card.name == "lebu" || card.name == "bingliang") {
						return 0.5;
					}
				},
			},
			combo: "ol_fenli",
		},
	},
};

export const translate = {
	ol_zhuhuan: "OL界朱桓",
	ol_zhuhuan_prefix: "OL界",
	ol_fenli: "奋励",
	ol_fenli_info: "若你的手牌数/体力值/装备区里的牌数为全场最大，你可以跳过摸牌阶段/出牌阶段/弃牌阶段。",
	ol_pingkou: "平寇",
	ol_pingkou_info: "回合结束时，你可以对至多X名其他角色各造成1点伤害（X为你本回合跳过的阶段数）。你每以此法造成1次伤害，摸一张牌（每名角色限一次）。",
};

export const characterTitle = {
	ol_zhuhuan: "中洲拒天人",
};
