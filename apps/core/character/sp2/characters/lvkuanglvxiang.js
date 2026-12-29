import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	lvkuanglvxiang: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["liehou", "qigong"],
		names: "吕|旷-吕|翔",
	},
};

export const skill = {
	liehou: {
		enable: "phaseUse",
		usable: 1,
		audio: 2,
		filterTarget(card, player, target) {
			return player.inRange(target) && target.countCards("h");
		},
		async content(event, trigger, player) {
			const { target } = event;
			const giveResult = await target
				.chooseCard({
					position: "h",
					forced: true,
					prompt: `交给${get.translation(player)}一张牌`,
				})
				.forResult();
			if (!giveResult.bool) {
				return;
			}
			await target.give(giveResult.cards, player);
			if (!player.countCards("h") || !game.hasPlayer(current => current !== target && player.inRange(current))) {
				return;
			}
			const result = await player
				.chooseCardTarget({
					position: "h",
					filterCard: true,
					filterTarget: (card, player, target) => target !== _status.event.getParent().target && player.inRange(target),
					forced: true,
					prompt: "将一张手牌交给一名攻击范围内的其他角色",
					ai1: card => {
						const current = _status.event.player;
						if (get.name(card) === "du") {
							return 20;
						}
						if (game.hasPlayer(target => target !== _status.event.getParent().target && current.inRange(target) && get.attitude(current, target) > 0 && target.getUseValue(card) > current.getUseValue(card))) {
							return 12;
						}
						if (game.hasPlayer(target => target !== current && get.attitude(current, target) > 0)) {
							if (card.name === "wuxie") {
								return 11;
							}
							if (card.name === "shan" && current.countCards("h", "shan") > 1) {
								return 9;
							}
						}
						return 6 / Math.max(1, get.value(card));
					},
					ai2: target => {
						const current = _status.event.player;
						const card = ui.selected.cards[0];
						const attitude = get.attitude(current, target);
						if (card.name === "du") {
							return -6 * attitude;
						}
						if (attitude > 0) {
							if (get.position(card) === "h" && target.getUseValue(card) > current.getUseValue(card)) {
								return 4 * attitude;
							}
							if (get.value(card, target) > get.value(card, current)) {
								return 2 * attitude;
							}
							return 1.2 * attitude;
						}
						return (-attitude * Math.min(4, target.countCards("he"))) / 6;
					},
				})
				.forResult();
			if (!result.bool) {
				return;
			}
			await player.give(result.cards, result.targets[0]);
		},
		ai: {
			order: 6,
			result: {
				target: -1,
			},
		},
	},
	qigong: {
		trigger: { player: "shaMiss" },
		audio: 2,
		filter(event, player) {
			return event.targets?.length === 1 && event.target?.isIn() && game.hasPlayer(current => current !== event.target && current.canUse("sha", event.target, false));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt(event.skill),
					prompt2: `令一名角色可再对${get.translation(trigger.target)}使用一张【杀】`,
					filterTarget: (card, player, target) => {
						const source = _status.event.getTrigger().target;
						return target !== source && target.canUse("sha", source, false);
					},
					ai: target => {
						const player = _status.event.player;
						const card = { name: "sha" };
						const source = _status.event.getTrigger().target;
						if (target.hasSha()) {
							const effect = get.effect(source, card, target, target);
							if (effect > 0) {
								return get.effect(source, card, target, player);
							}
						}
						return target !== player ? Math.random() * get.attitude(player, target) : 0;
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			target.addTempSkill("qigong_ai", "chooseToUseEnd");
			const next = target
				.chooseToUse({
					prompt: `是否再对${get.translation(trigger.target)}使用一张【杀】？`,
					filterCard: (card, player, event) => get.name(card) === "sha" && lib.filter.filterCard(card, player, event),
					filterTarget: (card, player, target) => target === trigger.target,
					selectTarget: -1,
				})
				.set("addCount", false)
				.set("oncard", () => {
					_status.event.directHit.addArray(game.players);
				});
			await next;
		},
		subSkill: {
			ai: {
				ai: {
					directHit_ai: true,
					skillTagFilter(player, tag, arg) {
						return arg.card && arg.card.name === "sha";
					},
				},
			},
		},
	},
};

export const translate = {
	lvkuanglvxiang: "OL吕旷吕翔",
	lvkuanglvxiang_prefix: "OL",
	liehou: "列侯",
	liehou_info: "出牌阶段限一次，你可以令一名攻击范围内的角色交给你一张手牌，然后你将一张手牌交给攻击范围内的另一名角色。",
	qigong: "齐攻",
	qigong_info: "当你使用的仅指定唯一目标的【杀】被【闪】抵消之后，你可以令一名角色再对目标角色使用一张【杀】（不可被响应）。",
	"#liehou1": "识时务者为俊杰。",
	"#liehou2": "兄弟齐心，其利断金！",
	"#qigong1": "打虎亲兄弟！",
	"#qigong2": "丞相有令，尔敢不从？",
	"#lvkuanglvxiang:die": "此处可是新野……",
};

export const characterTitle = {
	lvkuanglvxiang: "数合斩将",
};

export const rank = "b";

export const rarity = "rare";
