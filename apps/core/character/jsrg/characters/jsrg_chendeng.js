import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_chendeng: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["jsrglunshi", "jsrgguitu"],
	},
};

export const skill = {
	//生鱼片
	jsrglunshi: {
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return game.hasPlayer(current => {
				return current.inRangeOf(target);
			});
		},
		async content(event, trigger, player) {
			const { target } = event;
			let num = game.countPlayer(current => current.inRangeOf(target));
			const len = target.countCards("h");
			num = Math.max(0, Math.min(len + num, 5) - len);
			if (num > 0) {
				await target.draw(num);
			}
			// step 1
			num = game.countPlayer(current => current.inRange(target));
			if (num > 0) {
				await target.chooseToDiscard({
					selectCard: num,
					position: "he",
					forced: true,
					prompt: get.translation(player) + "对你发动了【论势】",
					prompt2: "请弃置" + get.cnNumber(num) + "张牌",
				});
			}
		},
		ai: {
			order: 6,
			result: {
				target(player, target) {
					let num1 = game.countPlayer(current => {
							return current.inRangeOf(target);
						}),
						num2 = game.countPlayer(current => {
							return current.inRange(target);
						});
					let len = target.countCards("h");
					num1 = Math.max(0, Math.min(len + num1, 5) - len);
					return (num1 - num2 + 1) / 2;
				},
			},
		},
	},
	jsrgguitu: {
		trigger: {
			player: "phaseZhunbeiBegin",
		},
		filter(event, player) {
			return (
				game.countPlayer(current => {
					return current.getEquips(1).length;
				}) >= 2
			);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					filterTarget(card, player, target) {
						return target.getEquips(1).length;
					},
					selectTarget: [1, 2],
					prompt: get.prompt2("jsrgguitu"),
					ai(target) {
						let sign = -1;
						let val = 0;
						if (ui.selected.targets.length) {
							sign = 1;
							const targetx = ui.selected.targets[0];
							const cards = targetx.getEquips(1);
							const list = cards.map(card => {
								return [card, get.value(card, targetx)];
							});
							list.sort((a, b) => b[1] - a[1]);
							val = get.attitude(_status.event.player, targetx) * list[0][1];
						}
						const cards = target.getEquips(1);
						const list = cards.map(card => {
							return [card, get.value(card, target)];
						});
						list.sort((a, b) => b[1] - a[1]);
						return get.attitude(_status.event.player, target) * list[0][1] * sign - val;
					},
				})
				.set("filterOk", () => {
					let num = 0;
					for (const target of ui.selected.targets) {
						num += target.getEquips(1).length;
					}
					return num >= 2;
				})
				.forResult();
		},
		logTarget: "targets",
		async content(event, trigger, player) {
			const { targets } = event;
			targets.sortBySeat();
			const rangeList = targets.map(target => target.getAttackRange());
			const weapons = [];
			for (const target of targets) {
				weapons.addArray(target.getEquips(1));
			}
			/**
			 * @type {Partial<Result>}
			 */
			let result;
			if (weapons.length > 2) {
				const list = ["诡图：选择要交换的武器牌"];
				for (const target of targets) {
					list.addArray(['<div class="text center">' + get.translation(target) + "的武器牌</div>", target.getEquips(1)]);
				}
				result = await player
					.chooseButton({
						createDialog: list,
						filterButton(button) {
							const count = _status.event.count;
							if (count == 1) {
								return true;
							}
							for (const selectedButton of ui.selected.buttons) {
								if (get.owner(button.link) == get.owner(selectedButton.link)) {
									return false;
								}
							}
							return true;
						},
						selectButton: 2,
						forced: true,
						ai(button) {
							const currentPlayer = _status.event.player;
							const card = button.link;
							const owner = get.owner(card);
							const att = get.attitude(currentPlayer, owner);
							return -get.value(card) * att;
						},
					})
					.set("count", targets.length)
					.forResult();
			} else {
				result = { bool: true, links: weapons };
			}

			if (!result.bool) {
				return;
			}
			const links = result.links;
			const list = [];
			for (const target of targets) {
				const targetWeapons = target.getEquips(1).filter(i => links.includes(i));
				if (targetWeapons.length) {
					list.push([target, targetWeapons]);
				}
			}
			let players;
			let cards;
			if (list.length == 2) {
				players = list.map(i => i[0]);
				cards = list.map(i => i[1]);
			} else {
				players = [list[0][0], list[0][0]];
				cards = list[0][1];
			}
			await game
				.loseAsync({
					player: players[0],
					target: players[1],
					cards1: cards[0],
					cards2: cards[1],
				})
				.setContent("swapHandcardsx");

			if (Array.isArray(cards[1])) {
				for (const card of cards[1]) {
					if (get.position(card, true) == "o") {
						players[0].equip(card);
					}
				}
			}
			if (Array.isArray(cards[0])) {
				for (const card of cards[0]) {
					if (get.position(card, true) == "o") {
						players[1].equip(card);
					}
				}
			}

			const newRangeList = targets.map(target => target.getAttackRange());
			for (const [index, target] of targets.entries()) {
				if (newRangeList[index] < rangeList[index]) {
					await target.recover();
				}
			}
		},
	},
};

export const translate = {
	jsrg_chendeng: "承陈登",
	jsrg_chendeng_prefix: "承",
	jsrglunshi: "论势",
	jsrglunshi_info: "出牌阶段限一次。你可以令一名角色摸等同于其攻击范围内角色数的牌（至多摸至五张），然后其弃置等同于攻击范围内含有其的角色数的牌。",
	jsrgguitu: "诡图",
	jsrgguitu_info: "准备阶段，你可以交换场上的两张武器牌，然后攻击范围以此法减少的角色回复1点体力。",
};

export const characterTitle = {
	jsrg_chendeng: "惊涛弄潮",
};

export const rank = "d";

export const rarity = "rare";
