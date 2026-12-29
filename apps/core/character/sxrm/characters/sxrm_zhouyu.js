import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	//嗔
	sxrm_zhouyu: {
		sex: "male",
		group: "devil",
		hp: 4,
		skills: ["sxrmjiehuo", "sxrmxianger", "sxrmmieguo"],
		groupInGuozhan: "wu",
	},
};

export const skill = {
	//嗔包
	//魔周瑜
	sxrmjiehuo: {
		audio: 2,
		dutySkill: true,
		trigger: { player: "phaseBegin" },
		check(event, player) {
			return player.hasCards("hs", card => get.is.damageCard(card) && player.getUseValue(card) > 0);
		},
		async content(event, trigger, player) {
			player.addTempSkill(`${event.name}_damage`, { player: "dieAfter" });
		},
		group: ["sxrmjiehuo_fail"],
		subSkill: {
			fail: {
				trigger: { player: "sxrmjiehuoFail" },
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					player.awakenSkill("sxrmjiehuo");
					game.log(player, "使命失败");
					await player.loseMaxHp();
				},
			},
			damage: {
				intro: { content: "本局下次伤害改为3点火焰伤害" },
				mark: true,
				charlotte: true,
				trigger: { global: "damageBegin1" },
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					player.removeSkill(event.name);
					game.setNature(trigger, "fire");
					trigger.num = 3;
					if (trigger.source !== player) {
						await event.trigger("sxrmjiehuoFail");
					}
				},
			},
		},
	},
	sxrmxianger: {
		audio: 2,
		dutySkill: true,
		enable: "phaseUse",
		usable: 1,
		filterTarget: true,
		async content(event, trigger, player) {
			const target = event.target;
			target.addTempSkill("sxrmxianger_limit", { player: "dieAfter" });
			target.addMark("sxrmxianger_limit", 2, false);
			const skill = event.name + "_mark";
			player.addSkill(skill);
			const map = player.getStorage(skill, new Map());
			if (map.has(target)) {
				map.set(target, map.get(target) + 1);
			} else {
				map.set(target, 0);
			}
			player.setStorage(skill, map, true);
		},
		group: ["sxrmxianger_fail"],
		subSkill: {
			fail: {
				trigger: { global: "sxrmxiangerFail" },
				filter(event, player) {
					const num = (event.sxrmxiangerMap ?? new Map()).get(player);
					return typeof num == "number" && num < 2;
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					player.awakenSkill("sxrmxianger");
					game.log(player, "使命失败");
					await player.loseMaxHp();
				},
			},
			mark: {
				intro: {
					content(storage = new Map(), player) {
						if (!storage?.size) {
							return "目前没有【香饵】目标";
						} else {
							let str = "【香饵】目标受伤情况：<br>";
							for (const [target, num] of storage) {
								str += `<li>${get.translation(target)}：${num}`;
							}
							return str;
						}
					},
				},
				charlotte: true,
				onremove: true,
			},
			limit: {
				charlotte: true,
				onremove(player, skill) {
					delete player.storage[skill];
					const targets = game.filterPlayer(target => target.getStorage("sxrmxianger_mark", new Map()).has(player));
					for (const target of targets) {
						const map = target.getStorage("sxrmxianger_mark", new Map());
						map.delete(player);
						target.setStorage("sxrmxianger_mark", map, true);
						if (!map.size) {
							target.removeSkill("sxrmxianger_mark");
						}
					}
				},
				intro: { content: "<li>不能使用点数大于6的牌<br><li>下个结束阶段回复#点体力" },
				mod: {
					cardEnabled(card, player) {
						const num = get.number(card);
						if (typeof num === "number" && num > 6) {
							return false;
						}
					},
					cardSavable(card, player) {
						const num = get.number(card);
						if (typeof num === "number" && num > 6) {
							return false;
						}
					},
				},
				trigger: { player: ["phaseJieshuBegin", "damageEnd"] },
				filter(event, player) {
					if (event.name === "damage") {
						return game.hasPlayer(target => target.getStorage("sxrmxianger_mark", new Map()).has(player));
					}
					return true;
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					if (trigger.name === "damage") {
						for (const target of game.filterPlayer(target => target.getStorage("sxrmxianger_mark", new Map()).has(player))) {
							const map = target.getStorage("sxrmxianger_mark", new Map());
							if (map.has(player)) {
								map.set(player, map.get(player) + trigger.num);
							} else {
								map.set(player, 0);
							}
							target.setStorage("sxrmxianger_mark", map, true);
						}
					} else {
						const num = player.countMark(event.name);
						const sxrmxiangerMap = new Map();
						for (const target of game.filterPlayer(target => target.getStorage("sxrmxianger_mark", new Map()).has(player)).sortBySeat()) {
							const num = target.getStorage("sxrmxianger_mark", new Map()).get(player) || 0;
							sxrmxiangerMap.set(target, num);
						}
						event.sxrmxiangerMap = sxrmxiangerMap;
						player.removeSkill(event.name);
						await player.recover({ num });
						await event.trigger("sxrmxiangerFail");
					}
				},
			},
		},
		ai: {
			effect: {
				target(card, player, target) {
					if (get.tag(card, "damage")) {
						const targets = game.filterPlayer(current => current.getStorage("sxrmxianger_mark", new Map()).has(target));
						if (targets.some(current => get.attitude(player, current) > 0)) {
							return [1, -2];
						}
					}
				},
			},
		},
	},
	sxrmmieguo: {
		audio: 2,
		dutySkill: true,
		trigger: { player: "phaseEnd" },
		filter(event, player) {
			return !event.skill && game.hasPlayer(current => current != player && current.hasCards("he"));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					filterTarget(card, player, target) {
						return target !== player && target.hasCards("he");
					},
					ai(target) {
						const player = get.player();
						if (get.attitude(player, target) > 0 && target.countCards("he") >= 4) {
							return 10;
						}
						if (get.attitude(player, target) < 0) {
							return 5;
						}
						return -1;
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			let result = await player
				.gainPlayerCard({
					target,
					prompt: `灭虢：请选择获得${get.translation(target)}至多三张牌`,
					selectButton: [1, 3],
					position: "he",
					forced: true,
					allowChooseAll: true,
					ai(button) {
						const { player, target } = get.event();
						if (ui.selected.buttons?.length) {
							return -1;
						}
						if (get.attitude(player, target) > 0) {
							if (get.position(button.link) === "h") {
								return 5;
							}
							return 1;
						} else {
							return 1;
						}
					},
				})
				.forResult();
			if (!result?.cards?.length) {
				return;
			}
			const num = result.cards.length;
			result =
				game.countPlayer() <= num
					? { bool: true, targets: game.filterPlayer() }
					: await target
							.chooseTarget({
								prompt: `${get.translation(player)}对你发动了【灭虢】`,
								prompt2: `请选择${get.cnNumber(num)}名角色，${get.translation(player)}的额外回合内无法对这些角色使用牌`,
								selectTarget: num,
								forced: true,
								ai(target) {
									if (target === get.player()) {
										return 5;
									}
									return 1;
								},
							})
							.forResult();
			if (!result?.targets?.length) {
				return;
			}
			target.line(result.targets);
			player.addSkill("sxrmmieguo_ban");
			player.markAuto("sxrmmieguo_ban", result.targets);
			player.insertPhase();
		},
		subSkill: {
			ban: {
				charlotte: true,
				onremove: true,
				intro: { content: "“灭虢”回合内不能对$使用牌" },
				mod: {
					playerEnabled(card, player, target) {
						if (player.getStorage("sxrmmieguo_ban").includes(target)) {
							return false;
						}
					},
				},
				trigger: { player: "phaseEnd" },
				filter(event, player) {
					return event.skill === "sxrmmieguo";
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					player.removeSkill(event.name);
					if (!player.hasHistory("useCard")) {
						game.log(player, "使命失败");
						player.awakenSkill("sxrmmieguo");
						await player.loseMaxHp();
					}
				},
			},
		},
	},
};

export const translate = {
	//蚀心入魔·嗔
	sxrm_zhouyu: "魔周瑜",
	sxrm_zhouyu_prefix: "魔",
	sxrmjiehuo: "劫火",
	sxrmjiehuo_info: "使命技，回合开始时，你可以令场上下次出现的伤害改为3点火焰伤害。失败：若造成此伤害的角色不为你：你减1点体力上限。",
	sxrmxianger: "香饵",
	sxrmxianger_info: "使命技，出牌阶段限一次，你可以令一名角色于其下个结束阶段回复2点体力，期间其不能使用点数大于6的牌。失败：期间其受到的伤害值小于2：你减1点体力上限。",
	sxrmmieguo: "灭虢",
	sxrmmieguo_info: "使命技，额定回合结束后，你可以获得一名其他角色至多三张牌并令其指定等量角色，然后你执行一个不能对其指定角色使用牌的额外回合。失败：此回合你未使用过牌：你减1点体力上限。",
};

export const characterTitle = {
	sxrm_zhouyu: "哀弦万耳惊",
};

export const characterIntro = {
	sxrm_zhouyu: "&ensp;“恨其诈，恨其黠，恨其狡，恨其奸，”&ensp;<br>“恨其...不为吾所用。”",
};

export const rank = "ap";

export const rarity = "legend";
