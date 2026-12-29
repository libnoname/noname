import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	awaken_shinin_wuguotai: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["shinin_fengshou", "shinin_susheng"],
		names: "丁|null",
		isUnseen: true,
	},
};

export const skill = {
	shinin_fengshou: {
		trigger: {
			player: "transformCharacter",
		},
		filter(event, player) {
			if (!get.character(event.targetName, 3).includes("shinin_fengshou")) {
				return false;
			}
			return game.countPlayer(current => get.distance(current, player) == 1) >= 2;
		},
		logTarget(event, player) {
			return game.filterPlayer(current => get.distance(current, player) == 1);
		},
		frequent: true,
		async content(event, trigger, player) {
			const toSortPlayers = game.filterPlayer2(current => true, null, true);
			toSortPlayers.sortBySeat(game.findPlayer2(current => current.getSeatNum() >= 1 + toSortPlayers.length / 2, true));
			const next = player.chooseToMove("凤守：是否分配与你距离为1的所有角色的座次？");
			next.set("list", [
				[
					"座次",
					[
						toSortPlayers.map(i => `${i.getSeatNum()}|${i.name}`),
						(item, type, position, noclick, node) => {
							node = get.info("tamo").$createButton(item, type, position, noclick, node);
							const seat = parseInt(item.split("|")),
								target = game.findPlayer(current => current.getSeatNum() == seat);
							if (!target || get.distance(target, get.player()) !== 1) {
								node.classList.add("unselectable");
							}
							return node;
						},
					],
				],
			]);
			next.set("toSortPlayers", toSortPlayers.slice(0));
			next.set("filterMove", (from, to, moved) => {
				if (typeof to == "number") {
					return false;
				}
				const player = get.player(),
					filter = info => {
						const seat = parseInt(info.link.split("|")[0]);
						const target = game.findPlayer2(current => current.getSeatNum() == seat, true);
						return target?.isIn() && get.distance(target, player) == 1;
					};
				return filter(from) && filter(to);
			});
			next.set("processAI", () => {
				const players = get.event().toSortPlayers,
					player = get.player();
				let sortedTargets = players.filter(current => current?.isIn() && get.distance(current, player) == 1),
					sortedIndex = sortedTargets.map(current => players.indexOf(current));
				sortedTargets.sort((a, b) => get.attitude(player, a) - get.attitude(player, b));
				sortedIndex.forEach(index => {
					players[index] = sortedTargets.shift();
				});
				return [players.map(i => `${i.getSeatNum()}|${i.name}`)];
			});
			const result = await next.forResult();
			const moved = result?.moved;
			const resultList = moved[0].map(info => {
				return parseInt(info.split("|")[0]);
			});
			const toSwapList = [];
			const cmp = (a, b) => {
				return resultList.indexOf(a) - resultList.indexOf(b);
			};
			for (let i = 0; i < toSortPlayers.length; i++) {
				for (let j = 0; j < toSortPlayers.length; j++) {
					if (cmp(toSortPlayers[i].getSeatNum(), toSortPlayers[j].getSeatNum()) < 0) {
						toSwapList.push([toSortPlayers[i], toSortPlayers[j]]);
						[toSortPlayers[i], toSortPlayers[j]] = [toSortPlayers[j], toSortPlayers[i]];
					}
				}
			}
			game.broadcastAll(toSwapList => {
				for (const list of toSwapList) {
					game.swapSeat(list[0], list[1], false);
				}
			}, toSwapList);
			if (!player.countMark("wuguotai_moli")) {
				return;
			}
			const result2 = await player
				.chooseTarget("消耗任意点魔力，令等量角色受到的火焰伤害+1", [1, player.countMark("wuguotai_moli")])
				.set("ai", target => {
					const player = get.player();
					return get.damageEffect(target, player, player, "fire") >= 3;
				})
				.forResult();
			if (!result2?.bool || !result2.targets?.length) {
				return;
			}
			const num = result2.targets.length;
			player.removeMark("wuguotai_moli", num, false);
			game.log(player, `消耗了${num}点`, "<span style='color: #d69dc8ff'>魔力</span>");
			player.line(result2.targets, "green");
			const func = async target => {
				target.addSkill("shinin_fengshou_fire");
				target.addMark("shinin_fengshou_fire", 1, false);
			};
			await game.doAsyncInOrder(result2.targets, func);
		},
		subSkill: {
			fire: {
				charlotte: true,
				onremove: true,
				intro: {
					content: "受到的火焰伤害+#",
				},
				trigger: {
					player: "damageBegin3",
				},
				filter(event, player) {
					return game.hasNature(event, "fire") && player.countMark("shinin_fengshou_fire");
				},
				forced: true,
				async content(event, trigger, player) {
					trigger.num += player.countMark(event.name);
				},
			},
		},
	},
	shinin_susheng: {
		trigger: {
			global: "dying",
		},
		filter(event, player) {
			if (!player.countMark("wuguotai_moli") || event.player.hp > 0) {
				return false;
			}
			const getTitles = current => {
				return get
					.nameList(current)
					.map(name => get.characterTitle(name))
					.filter(title => title.length)
					.toUniqued();
			};
			return getTitles(event.player).containsSome(...getTitles(player));
		},
		async cost(event, trigger, player) {
			const result = await player
				.chooseNumbers(get.prompt(event.skill, trigger.player), [
					{
						prompt: "消耗任意点魔力，令其恢复等量体力和等量魔力，然后你摸等量的牌",
						min: 1,
						max: player.countMark("wuguotai_moli"),
					},
				])
				.set("processAI", () => {
					const player = get.player(),
						target = get.event().getTrigger().player;
					if (get.attitude(player, target) <= 0) {
						return false;
					}
					if (player == target) {
						return [Math.min(player.maxHp - player.hp, player.countMark("wuguotai_moli") - 1)];
					}
					return [Math.min(1 - target.hp, player.countMark("wuguotai_moli"))];
				})
				.forResult();
			if (result.bool) {
				event.result = {
					bool: true,
					cost_data: result.numbers[0],
					targets: [trigger.player],
				};
			}
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
				cost_data: num,
			} = event;
			player.removeMark("wuguotai_moli", num, false);
			game.log(player, `消耗了${num}点`, "<span style='color: #d69dc8ff'>魔力</span>");
			await target.recover(num);
			const names = get.nameList(target).filter(name => {
				if (name.startsWith("awaken_shinin_")) {
					return get.info(`${name.slice(14)}_moli`)?.transformSkill;
				}
				return name.startsWith("shinin_") && get.character(name, 3)?.includes(`${name.slice(7)}_moli`);
			});
			if (names.length > 0) {
				const result =
					names.length > 1
						? await player
								.chooseButton(["选择回复魔力的武将牌", [names, "character"]], true)
								.set("ai", button => {
									if (button.link.endsWith("wuguotai")) {
										return 2;
									}
									return 1 + Math.random();
								})
								.forResult()
						: {
								bool: true,
								links: names,
							};
				if (result?.bool) {
					const name = result.links?.map(name => {
						if (name.startsWith("awaken_shinin_")) {
							return `${name.slice(14)}_moli`;
						}
						return `${name.slice(7)}_moli`;
					})[0];
					const numx = Math.min(5 - target.countMark(name), num);
					if (numx > 0) {
						player.addMark(name, numx, false);
						game.log(player, "获得了", numx, "点", "<span style='color: #d69dc8ff'>魔力</span>");
					}
				}
			}
			await player.draw(num);
		},
	},
};

export const translate = {
	awaken_shinin_wuguotai: "闪耀战姬吴国太",
	awaken_shinin_wuguotai_prefix: "闪耀战姬",
	shinin_fengshou: "凤守",
	shinin_fengshou_info: "你变身后，可以重新分配与你距离为1的角色的座次，然后消耗任意点魔力，令等量角色受到的火焰伤害+1。",
	shinin_susheng: "苏生",
	shinin_susheng_info: "称号与你相同的角色进入濒死时，你可以消耗任意点魔力，令其恢复等量体力和魔力，然后你摸等量张牌。",
};

export const characterTitle = {
	awaken_shinin_wuguotai: "闪耀战姬",
};

export const characterIntro = {
	awaken_shinin_wuguotai: "吴国太，被选中成为草元素勇者，拥有控制森林和风之呼吸的力量，可以通过融合草元素对敌人进行攻击，定位为辅助。",
};
