import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_liuqi: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["rewenji", "sptunjiang"],
	},
};

export const skill = {
	rewenji: {
		audio: "spwenji",
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			return game.hasPlayer(current => current !== player && current.hasCards("he"));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					filterTarget: (_card, player, target) => target !== player && target.hasCards("he"),
					ai: target => {
						const att = get.attitude(_status.event.player, target);
						if (att > 0) {
							return Math.sqrt(att) / 10;
						}
						return 5 - att;
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const cardResult = await target
				.chooseCard({
					position: "he",
					forced: true,
					prompt: `问计：将一张牌交给${get.translation(player)}`,
				})
				.forResult();
			if (!cardResult.bool) {
				return;
			}

			player.addTempSkill("rewenji_respond");
			player.storage.rewenji_respond = get.type2(cardResult.cards[0], target);
			await target.give(cardResult.cards, player, true);
		},
		subSkill: {
			respond: {
				onremove: true,
				trigger: { player: "useCard" },
				forced: true,
				charlotte: true,
				audio: "spwenji",
				filter(event, player) {
					return get.type2(event.card) === player.storage.rewenji_respond;
				},
				async content(event, trigger, player) {
					trigger.directHit.addArray(game.filterPlayer(current => current !== player));
				},
				ai: {
					directHit_ai: true,
					skillTagFilter(player, tag, arg) {
						return get.type2(arg.card) === player.storage.rewenji_respond;
					},
				},
			},
		},
	},
	spwenji: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			return game.hasPlayer(current => current !== player && current.countCards("he"));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					filterTarget: (_card, player, target) => target !== player && target.countCards("he") > 0,
					ai: target => {
						const att = get.attitude(_status.event.player, target);
						if (att > 0) {
							return Math.sqrt(att) / 10;
						}
						return 5 - att;
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const cardResult = await target
				.chooseCard({
					position: "he",
					forced: true,
					prompt: `问计：将一张牌交给${get.translation(player)}`,
				})
				.forResult();
			if (!cardResult.bool) {
				return;
			}

			player.addTempSkill("spwenji_respond");
			player.storage.spwenji_respond = cardResult.cards[0].name;
			await target.give(cardResult.cards, player, true);
		},
		subSkill: {
			respond: {
				onremove: true,
				trigger: { player: "useCard" },
				forced: true,
				charlotte: true,
				audio: "spwenji",
				filter(event, player) {
					return event.card.name === player.storage.spwenji_respond;
				},
				async content(event, trigger, player) {
					trigger.directHit.addArray(game.filterPlayer(current => current !== player));
				},
				ai: {
					directHit_ai: true,
					skillTagFilter(player, tag, arg) {
						return arg.card.name === player.storage.spwenji_respond;
					},
				},
			},
		},
	},
	sptunjiang: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		frequent: true,
		filter(event, player) {
			return (
				player.getHistory("useCard", evt => {
					if (evt.targets && evt.targets.length && evt.isPhaseUsing()) {
						const targets = evt.targets.slice(0);
						while (targets.includes(player)) {
							targets.remove(player);
						}
						return targets.length > 0;
					}
					return false;
				}).length === 0
			);
		},
		async content(event, trigger, player) {
			await player.draw(game.countGroup());
		},
	},
};

export const translate = {
	sp_liuqi: "刘琦",
	spwenji: "问计",
	spwenji_info: "出牌阶段开始时，你可以令一名其他角色交给你一张牌。你于本回合内使用与该牌名称相同的牌时不能被其他角色响应。",
	rewenji: "问计",
	rewenji_info: "出牌阶段开始时，你可以令一名其他角色交给你一张牌。你于本回合内使用与该牌类型相同的牌时不能被其他角色响应。",
	sptunjiang: "屯江",
	sptunjiang_info: "结束阶段，若你未于本回合的出牌阶段内使用牌指定过其他角色为目标，则你可以摸X张牌（X为全场势力数）。",
	"#spwenji1": "还望先生救我！",
	"#spwenji2": "言出子口，入于吾耳，可以言未？",
	"#sptunjiang1": "江夏冲要之地，孩儿愿往守之。",
	"#sptunjiang2": "皇叔勿惊，吾与关将军已到。",
	"#sp_liuqi:die": "父亲，孩儿来，见你了……",
};

export const characterTitle = {
	sp_liuqi: "居外而安",
};

export const rank = "b";

export const rarity = "rare";
