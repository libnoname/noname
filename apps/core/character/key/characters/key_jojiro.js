import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_jojiro: {
		sex: "male",
		group: "key",
		hp: 4,
		skills: ["jojiro_shensu", "jojiro_shunying"],
		names: "高城|丈士朗",
	},
};

export const skill = {
	//高城丈士朗
	jojiro_shensu: {
		group: ["jojiro_shensu1", "jojiro_shensu2", "jojiro_shensu4"],
		charlotte: true,
	},
	jojiro_shensu1: {
		trigger: { player: "phaseJudgeBefore" },
		async cost(event, trigger, player) {
			const check = player.countCards("h") > 2;
			event.result = await player
				.chooseTarget(get.prompt("jojiro_shensu"), "跳过判定阶段和摸牌阶段，视为对一名其他角色使用一张【杀】", function (card, player, target) {
					if (player == target) {
						return false;
					}
					return player.canUse({ name: "sha" }, target, false);
				})
				.set("check", check)
				.set("ai", target => {
					if (!_status.event.check) {
						return 0;
					}
					return get.effect(target, { name: "sha" }, _status.event.player);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			trigger.cancel();
			player.skip("phaseDraw");
			await player.useCard({ name: "sha", isCard: true }, event.targets[0], false);
		},
	},
	jojiro_shensu2: {
		trigger: { player: "phaseUseBefore" },
		filter(event, player) {
			return player.countCards("he", { type: "equip" }) > 0;
		},
		async cost(event, trigger, player) {
			const check = player.needsToDiscard();
			event.result = await player
				.chooseCardTarget({
					prompt: get.prompt("jojiro_shensu"),
					prompt2: "弃置一张装备牌并跳过出牌阶段，视为对一名其他角色使用一张【杀】",
					filterCard(card, player) {
						return get.type(card) == "equip" && lib.filter.cardDiscardable(card, player);
					},
					position: "he",
					filterTarget(card, player, target) {
						if (player == target) {
							return false;
						}
						return player.canUse({ name: "sha" }, target, false);
					},
					ai1(card) {
						if (_status.event.check) {
							return 0;
						}
						return 6 - get.value(card);
					},
					ai2(target) {
						if (_status.event.check) {
							return 0;
						}
						return get.effect(target, { name: "sha" }, _status.event.player);
					},
					check: check,
				})
				.forResult();
		},
		async content(event, trigger, player) {
			trigger.cancel();
			await player.discard(event.cards[0]);
			await player.useCard({ name: "sha", isCard: true }, event.targets[0]);
		},
	},
	jojiro_shensu4: {
		trigger: { player: "phaseDiscardBefore" },
		async cost(event, trigger, player) {
			let check = player.needsToDiscard() || player.isTurnedOver() || (player.hasSkill("shebian") && player.canMoveCard(true, true));
			event.result = await player
				.chooseTarget(get.prompt("jojiro_shensu"), "跳过弃牌阶段并将武将牌翻面，视为对一名其他角色使用一张【杀】", function (card, player, target) {
					if (player == target) {
						return false;
					}
					return player.canUse({ name: "sha" }, target, false);
				})
				.set("check", check)
				.set("ai", target => {
					if (!_status.event.check) {
						return 0;
					}
					return get.effect(target, { name: "sha" }, _status.event.player, _status.event.player);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			trigger.cancel();
			await player.turnOver();
			await player.useCard({ name: "sha", isCard: true }, event.targets[0], false);
		},
	},
	jojiro_shunying: {
		trigger: { player: "phaseEnd" },
		forced: true,
		charlotte: true,
		filter(event, player) {
			return player.getHistory("skipped").length > 0;
		},
		async content(event, trigger, player) {
			const num = player.getHistory("skipped").length;
			const result = await player.chooseToMoveChess(num, "瞬影：移动至多" + get.cnNumber(num) + "格或失去1点体力").forResult();
			if (!result.bool) {
				await player.loseHp();
			} else {
				await player.draw(num);
			}
		},
	},
};

export const translate = {
	key_jojiro: "高城丈士朗",
	jojiro_shensu: "神速",
	jojiro_shensu_info: "你可以选择一至三项：1. 跳过判定阶段和摸牌阶段；2. 跳过出牌阶段并弃置一张装备牌；3. 跳过弃牌阶段并将你的武将牌翻面。你每选择一项，视为你对一名其他角色使用一张没有距离限制的【杀】。",
	jojiro_shensu1: "神速",
	jojiro_shensu2: "神速",
	jojiro_shensu4: "神速",
	jojiro_shunying: "瞬影",
	jojiro_shunying_info: "锁定技，回合结束时，若你本回合内跳过了阶段，则你选择一项：1.失去1点体力。2.移动至多X格并摸X张牌（X为你本回合内跳过的阶段数）。",
};

export const rank = "a";

export const rarity = "rare";
