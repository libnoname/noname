import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	awaken_shinin_zhenji: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["shinin_jinghong", "shinin_youlong", "shinin_haiyou"],
		isUnseen: true,
	},
};

export const skill = {
	shinin_jinghong: {
		trigger: {
			global: ["gainAfter", "loseAsyncAfter"],
		},
		getIndex(event, player) {
			return game.filterPlayer(current => event.getg?.(current)?.length);
		},
		filter(event, player, name, target) {
			if (event.getParent("shinin_jinghong", true)) {
				return false;
			}
			if (!player.countMark("zhenji_moli")) {
				return false;
			}
			const getTitles = current => {
				return get
					.nameList(current)
					.map(name => get.characterTitle(name))
					.filter(title => title.length)
					.toUniqued();
			};
			return getTitles(target).containsSome(...getTitles(player));
		},
		check(event, player, name, target) {
			return get.attitude(player, target) > 0;
		},
		locked: false,
		logTarget: (_1, _2, _3, target) => target,
		async content(event, trigger, player) {
			player.removeMark("zhenji_moli", 1, false);
			game.log(player, "消耗了1点", "<span style='color: #d69dc8ff'>魔力</span>");
			const target = event.targets[0];
			event.bool = true;
			while (event.bool) {
				await target
					.judge(card => {
						return get.color(card) == "black" ? 1.5 : -1.5;
					})
					.set("judge2", result => result.bool)
					.set("callback", async (event, trigger, player) => {
						if (event.judgeResult.color == "black" && get.position(event.card, true) == "o") {
							await player.gain(event.card, "gain2");
						}
						if (event.judgeResult.color !== "black") {
							event.getParent(2).bool = false;
						}
					});
			}
		},
		group: "shinin_jinghong_limit",
		subSkill: {
			limit: {
				trigger: { player: "useCard1" },
				filter(event, player) {
					return get.color(event.card) == "black" && event.addCount !== false;
				},
				firstDo: true,
				async cost(event, trigger, player) {
					trigger.addCount = false;
					const stat = player.getStat().card,
						name = trigger.card.name;
					if (typeof stat[name] == "number") {
						stat[name]--;
					}
				},
			},
		},
		mod: {
			cardUsable(card, player, num) {
				const color = get.color(card);
				if (color == "unsure" || color == "black") {
					return Infinity;
				}
			},
			ignoredHandcard(card, player) {
				if (get.color(card, player) == "black") {
					return true;
				}
			},
			cardDiscardable(card, player, name) {
				if (name == "phaseDiscard" && get.color(card, player) == "black") {
					return false;
				}
			},
		},
	},
	shinin_youlong: {
		trigger: {
			global: "damageEnd",
			source: "damageBegin",
		},
		filter(event, player, name) {
			if (name == "damageEnd") {
				return game.hasNature(event, "ice") && event.player?.isIn();
			}
			return event.nature !== "ice";
		},
		forced: true,
		logTarget(event, player, name) {
			if (name == "damageEnd") {
				return event.player;
			}
			return false;
		},
		async content(event, trigger, player) {
			if (event.triggername == "damageBegin") {
				game.setNature(trigger, "ice");
				return;
			}
			const map = player.getStorage(event.name, new Map()),
				target = event.targets[0];
			const count = (map.has(target) ? map.get(target) : 0) + 1;
			map.set(target, count);
			player.setStorage(event.name, map, true);
			target.markSkill("shinin_youlong_effect");
			player.markSkill("shinin_youlong_effect");
		},
		init(player, skill) {
			game.addGlobalSkill(`${skill}_effect`);
			player.addSkill(`${skill}_directHit`);
		},
		subSkill: {
			directHit: {
				trigger: {
					player: "useCard",
				},
				filter(event, player) {
					const targets = get.info("shinin_youlong_directHit").logTarget(event, player);
					return targets?.length;
				},
				logTarget(event, player) {
					const map = player?.getStorage("shinin_youlong", new Map());
					return game.filterPlayer(current => map.has(current));
				},
				forced: true,
				async content(event, trigger, player) {
					trigger.directHit.addArray(event.targets);
				},
			},
			effect: {
				trigger: {
					player: ["phaseDrawBegin2", "phaseEnd"],
				},
				filter(event, player) {
					if (event.name != "phase" && event.numFixed) {
						return false;
					}
					const playerMap = player.getStorage("shinin_youlong", new Map());
					return game.hasPlayer(current => {
						if (current == player) {
							return false;
						}
						const map = current.getStorage("shinin_youlong", new Map());
						return map.has(player) || (event.name != "phase" && playerMap.has(current));
					});
				},
				intro: {
					markcount(storage, player) {
						const playerMap = player.getStorage("shinin_youlong", new Map());
						let num = 0;
						game.countPlayer(current => {
							if (current == player) {
								return false;
							}
							const map = current.getStorage("shinin_youlong", new Map());
							if (map.has(player)) {
								num -= map.get(player);
							}
							if (playerMap.has(current)) {
								num += playerMap.get(current);
							}
						});
						return num;
					},
					content(storage, player) {
						const playerMap = player.getStorage("shinin_youlong", new Map());
						let num = 0;
						game.countPlayer(current => {
							if (current == player) {
								return false;
							}
							const map = current.getStorage("shinin_youlong", new Map());
							if (map.has(player)) {
								num -= map.get(player);
							}
							if (playerMap.has(current)) {
								num += playerMap.get(current);
							}
						});
						return `摸牌阶段摸牌数${num >= 0 ? "+" : ""}${num}，计算与其他角色距离${num <= 0 ? "+" : ""}${-num}`;
					},
				},
				locked: true,
				async cost(event, trigger, player) {
					const playerMap = player.getStorage("shinin_youlong", new Map());
					let num = 0;
					game.countPlayer(current => {
						if (current == player) {
							return false;
						}
						const map = current.getStorage("shinin_youlong", new Map());
						if (map.has(player)) {
							num -= map.get(player);
							if (trigger.name == "phase") {
								map.delete(player);
								current.markSkill(event.skill);
							}
						}
						if (playerMap.has(current)) {
							num += playerMap.get(current);
						}
					});
					event.result = {
						bool: trigger.name != "phase" && num != 0,
						cost_data: num,
					};
					if (trigger.name == "phase") {
						player.markSkill(event.skill);
						return;
					}
				},
				async content(event, trigger, player) {
					const { cost_data: num } = event;
					trigger.num = Math.max(0, trigger.num + num);
				},
				mod: {
					globalFrom(from, to, range) {
						const playerMap = from.getStorage("shinin_youlong", new Map());
						game.countPlayer(current => {
							if (current == from) {
								return false;
							}
							const map = current.getStorage("shinin_youlong", new Map());
							if (map.has(from)) {
								range += map.get(from);
							}
							if (playerMap.has(current)) {
								range -= playerMap.get(current);
							}
						});
						return range;
					},
				},
			},
		},
	},
	shinin_haiyou: {
		trigger: {
			global: "useCardToTarget",
		},
		filter(event, player) {
			if (!player.countMark("zhenji_moli")) {
				return false;
			}
			const getTitles = current => {
				return get
					.nameList(current)
					.map(name => get.characterTitle(name))
					.filter(title => title.length)
					.toUniqued();
			};
			return getTitles(event.target).containsSome(...getTitles(player));
		},
		logTarget: "target",
		check(event, player) {
			return get.effect(event.target, event.card, event.player, player) < 0;
		},
		async content(event, trigger, player) {
			player.removeMark("zhenji_moli", 1, false);
			game.log(player, "消耗了1点", "<span style='color: #d69dc8ff'>魔力</span>");
			trigger.getParent().excluded.add(trigger.target);
		},
	},
};

export const translate = {
	awaken_shinin_zhenji: "闪耀战姬甄宓",
	awaken_shinin_zhenji_prefix: "闪耀战姬",
	shinin_jinghong: "惊鸿",
	shinin_jinghong_info: "称号与你相同的角色不因此技能获得牌后，你可消耗1点魔力令其判定，若结果为黑色，其获得此牌并重复此流程。你的黑色牌不计入手牌上限且无次数限制。",
	shinin_youlong: "游龙",
	shinin_youlong_info: "锁定技，你造成的伤害改为冰属性伤害。一名角色受到冰属性伤害后，直到其下个回合结束：其摸牌阶段少摸一张牌，计算与其他角色的距离+1，你摸牌阶段多摸一张牌，计算与其他角色的距离-1，且其不能响应你使用的牌。",
	shinin_haiyou: "海佑",
	shinin_haiyou_info: "称号与你相同的角色成为牌的目标时，你可以消耗1点魔力令此牌对其无效。",
};

export const characterTitle = {
	awaken_shinin_zhenji: "闪耀战姬",
};

export const characterIntro = {
	awaken_shinin_zhenji: "甄姬化身为海的女儿，学会了冰霜魔法，最喜欢走下路打辅助，可以帮队友洛神和加盾。",
};
