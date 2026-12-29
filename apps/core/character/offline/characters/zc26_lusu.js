import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zc26_lusu: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["zc26_haoshi", "zc26_dimeng"],
	},
};

export const skill = {
	//26版线下
	zc26_haoshi: {
		trigger: { player: "phaseDrawBegin2" },
		filter(event, player) {
			return !event.numFixed;
		},
		check(event, player) {
			const maxList = game.filterPlayer().map(current => {
				let num = current.countCards("h");
				if (current === player) {
					num += event.num + 2;
				}
				return num;
			});
			const minList = game.filterPlayer(current => current.isMinHandcard());
			let max = Math.max(...maxList);
			if (maxList.filter(i => i === max).length > 1) {
				max = null;
			}
			if (!max) {
				return true;
			}
			if (minList.some(min => get.attitude(player, min) > 0)) {
				return true;
			}
			return false;
		},
		async content(event, trigger, player) {
			trigger.num += 2;
			player
				.when({ player: "phaseDrawEnd" })
				.filter(evt => evt === trigger)
				.step(async (event, trigger, player) => {
					const max = game.findPlayer(current => current.isMaxHandcard(true));
					const minList = game.filterPlayer(current => current.isMinHandcard());
					if (!max) {
						return;
					}
					let targets;
					if (minList.length === 1) {
						targets = minList;
					} else {
						targets = (
							await player
								.chooseTarget(true, `好施：选择一名手牌最少的角色获得${get.translation(max)}的一半手牌（向下取整）`)
								.set("filterTarget", (_, player, target) => target.isMinHandcard())
								.set("ai", target => get.attitude(get.player(), target) * (target.getDamagedHp() + 1))
								.forResult()
						).targets;
					}
					if (!targets?.length) {
						return;
					}
					const min = targets[0];
					if (!max.countGainableCards(min, "h") || !Math.floor(max.countCards("h") / 2)) {
						return;
					}
					await max.chooseToGive(true, min, Math.floor(max.countCards("h") / 2));
				});
		},
	},
	zc26_dimeng: {
		usable: 1,
		enable: "phaseUse",
		filter(event, player) {
			return game.hasPlayer(current => {
				if (current === player) {
					return false;
				}
				const num = current.countCards("h");
				return game.hasPlayer(current2 => {
					if (current2 === current || current2 === player) {
						return false;
					}
					return Math.abs(num - current2.countCards("h")) < 3;
				});
			});
		},
		selectTarget: 2,
		complexTarget: true,
		filterTarget(_, player, target) {
			if (target === player) {
				return false;
			}
			if (!ui.selected.targets.length) {
				return true;
			}
			return Math.abs(ui.selected.targets[0].countCards("h") - target.countCards("h")) < 3;
		},
		multitarget: true,
		multiline: true,
		async content(event, trigger, player) {
			const targets = event.targets.slice().sortBySeat(_status.currentPhase);
			while (targets.length) {
				let num = 3;
				const target = targets.shift();
				while (num > 0) {
					num--;
					if (!target.isIn()) {
						break;
					}
					const result = await target
						.chooseToUse()
						.set("filterCard", (card, player, event) => {
							if (get.position(card) !== "h") {
								return false;
							}
							return lib.filter.filterCard.apply(this, [card, player, event]);
						})
						.forResult();
					if (!result?.bool) {
						break;
					}
				}
			}
			if (!event.targets.every(target => target.isIn())) {
				return;
			}
			await event.targets[0].swapHandcards(event.targets[1]);
		},
		ai: {
			order: 10,
			threaten: 3,
			expose: 0.9,
			result: {
				target(player, target) {
					//只考虑队内流通牌
					if (get.attitude(player, target) < 0) {
						return 0;
					}
					return (target.countCards("h") + 1) * get.sgnAttitude(player, target);
				},
			},
		},
	},
};

export const translate = {
	zc26_lusu: "26界鲁肃",
	zc26_lusu_prefix: "26|界",
	zc26_haoshi: "好施",
	zc26_haoshi_info: "摸牌阶段，你可以多摸两张牌，然后手牌数唯一最多的角色将其一半手牌（向下取整）交给一名由你指定的手牌数最少的角色。",
	zc26_dimeng: "缔盟",
	zc26_dimeng_info: "出牌阶段限一次，你可以选择两名手牌数之差小于3的其他角色，这些角色依次可以使用至多三张手牌，然后双方交换手牌。",
};

export const characterTitle = {
	zc26_lusu: "荷檐吐奇",
};

export const rank = "a";

export const rarity = "epic";
