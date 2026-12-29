import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	junk_liubei: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["junkrende", "jijiang"],
		isZhugong: true,
	},
};

export const skill = {
	junkrende: {
		audio: "rende",
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.countCards("h") > 0;
		},
		filterTarget: lib.filter.notMe,
		filterCard: true,
		selectCard: [1, Infinity],
		allowChooseAll: true,
		position: "h",
		discard: false,
		lose: false,
		delay: false,
		async content(event, trigger, player) {
			const { cards, target, targets } = event;
			const assignedTargets = targets.slice(0);
			let result;

			event.num = cards.length;
			event.targets = assignedTargets;

			await player.give(cards, target);
			if (event.num > 1) {
				await player.recover();
			}

			while (player.countCards("h") > 0 && game.hasPlayer(current => current != player && !assignedTargets.includes(current))) {
				result = await player
					.chooseCardTarget({
						prompt: "是否继续分配剩余的手牌",
						prompt2: "操作提示：请先选择要分配的手牌，然后再选择一名角色，该角色将获得你选择的所有手牌。",
						filterCard: true,
						selectCard: [1, Infinity],
						filterTarget(card, player, target) {
							return target != player && !assignedTargets.includes(target);
						},
					})
					.forResult();

				if (!result.bool) {
					break;
				}

				const currentTarget = result.targets[0];
				const selectedCards = result.cards;

				player.line(currentTarget, "green");
				await player.give(selectedCards, currentTarget);
				assignedTargets.push(currentTarget);

				const prevNum = event.num;
				event.num += selectedCards.length;

				if (prevNum < 2 && event.num > 1) {
					await player.recover();
				}
			}
		},
	},
};

export const translate = {
	junkrende: "仁德",
	junkrende_info: "出牌阶段限一次，你可以将任意张手牌交给其他角色。若你给出的牌多于一张，则你回复1点体力。",
	junk_liubei: "旧界刘备",
	junk_liubei_prefix: "旧界",
};

export const rank = "d";

export const rarity = "junk";
