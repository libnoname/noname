import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sm_chixia: {
		sex: "female",
		group: "qun",
		hp: 4,
		skills: ["sm_dayuan", "sm_tianwu", "chixia_jipao"],
		names: "null|null",
	},
};

export const skill = {
	//赛马娘
	sm_dayuan: {
		audio: 2,
		trigger: {
			player: "phaseUseBegin",
		},
		filter(event, player) {
			if (!player.countCards("h")) {
				return false;
			}
			return game.hasPlayer(current => current !== player);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCardTarget({
					filterCard: lib.filter.cardDiscardable,
					position: "h",
					filterTarget: lib.filter.notMe,
					prompt: get.prompt2(event.skill),
					ai1(card) {
						return 7 - get.value(card);
					},
					ai2(target) {
						const player = get.player();
						const getE = current => get.recoverEffect(current, player, player) + get.sgnAttitude(player, current);
						return getE(player) + getE(target);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const {
				cards,
				targets: [target],
			} = event;
			await player.modedDiscard(cards);
			const func = async target => {
				await target.draw();
				if (target.isDamaged()) {
					await target.recover();
				}
			};
			await game.doAsyncInOrder([player, target], func);
			const skill = `${event.name}_effect`;
			player.addTempSkill(skill, "roundStart");
			const map = player.getStorage(skill, new Map());
			if (map.has(target)) {
				map.set(target, map.get(target) + 1);
			} else {
				map.set(target, 1);
			}
			player.setStorage(skill, map, true);
		},
		subSkill: {
			effect: {
				mod: {
					globalFrom(from, to, distance) {
						const map = from.getStorage("sm_dayuan_effect", new Map());
						if (!map.has(to)) {
							return;
						}
						return distance - map.get(to);
					},
					globalTo(from, to, distance) {
						const map = to.getStorage("sm_dayuan_effect", new Map());
						if (!map.has(from)) {
							return;
						}
						return distance - map.get(from);
					},
				},
				charlotte: true,
				onremove: true,
				intro: {
					content(map) {
						if (!map?.size) {
							return "无效果";
						}
						return Array.from(map.keys())
							.map(current => `计算与${get.translation(current)}的距离互相-${map.get(current)}`)
							.join("<br>");
					},
				},
			},
		},
	},
	sm_tianwu: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return player.hasMark("chixia_jipao");
		},
		manualConfirm: true,
		async content(event, trigger, player) {
			player.removeMark("chixia_jipao", 1, false);
			game.log(player, "消耗了1点", "<span style='color: #42f0f6'>速度</span>");
			const skill = `${event.name}_effect`;
			player.addTempSkill(skill, { global: "phaseAnyAfter" });
		},
		ai: {
			order(item, player) {
				return get.order({ name: "sha" }, player) + 0.1;
			},
			result: {
				player(player) {
					if (player.hasSkill("sm_tianwu_effect")) {
						return 0;
					}
					return player.countCards("hs", card => {
						if (get.type(card) !== "basic") {
							return false;
						}
						const targets = game.filterPlayer(current => player.canUse(card, current, true, true));
						if (!targets?.length) {
							return false;
						}
						const getE = current => get.effect(current, card, player, player);
						const getAE = current => {
							let eff = 0;
							const list = [current, current.getNext(), current.getPrevious].toUniqued();
							for (const target of list) {
								if (player.canUse(card, current, current === target, current === target)) {
									eff += getE(current);
								}
							}
							return eff;
						};
						return getAE(targets.maxBy(getAE));
					});
				},
			},
		},
		subSkill: {
			effect: {
				trigger: {
					player: "useCard1",
				},
				mark: true,
				intro: {
					content: "本阶段使用的下一张基本牌额外指定目标角色的相邻角色为目标",
				},
				charlotte: true,
				onremove: true,
				filter(event, player) {
					return get.type(event.card) === "basic";
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					if (trigger.targets?.length) {
						const targets = game.filterPlayer(current => {
							if (!trigger.targets.containsSome(current.getNext(), current.getPrevious())) {
								return false;
							}
							return lib.filter.targetEnabled2(trigger.card, trigger.player, current);
						});
						if (targets?.length) {
							game.log(targets, "成为了", trigger.card, "的额外目标");
							trigger.targets.addArray(targets);
						}
					}
					player.removeSkill(event.name);
				},
				ai: {
					effect: {
						player_use(card, player, target) {
							if (get.type(card) !== "basic" || _status._inTianwu) {
								return;
							}
							_status._inTianwu = true;
							let eff = 0;
							const targets = [target.getNext(), target.getPrevious()].toUniqued();
							if (targets?.length) {
								for (const current of targets) {
									if (player.canUse(card, current, false)) {
										eff += get.effect(current, card, player, player);
									}
								}
							}
							delete _status._inTianwu;
							return [1, eff];
						},
					},
				},
			},
		},
	},
	chixia_jipao: {
		audio: 2,
		transformSkill: true,
		trigger: {
			player: ["damageEnd", "die"],
			source: "damageSource",
		},
		forceDie: true,
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			const { name } = event;
			if (trigger.name !== "die") {
				player.addMark(name, 1, false);
				game.log(player, "获得了1点", "<span style='color: #42f0f6'>速度</span>");
				return;
			}
			const card = game.createCard2("sm_mabian", "heart", 13);
			const targets = game.filterPlayer(current => {
				return current.canEquip(card, true);
			});
			if (!targets?.length) {
				return;
			}
			const result =
				targets.length > 1
					? await player
							.chooseTarget({
								prompt: `${get.translation(name)}：将${get.translation(card)}置入一名角色装备栏`,
								filterTarget: (card, player, target) => get.event().targetx.includes(target),
								forced: true,
								ai: target => {
									const player = get.player();
									if (target === player) {
										return 0;
									}
									return get.attitude(player, target);
								},
							})
							.set("targetx", targets)
							.forResult()
					: {
							bool: true,
							targets: targets,
						};
			if (result?.bool && result.targets?.length) {
				const target = result.targets[0];
				player.line(target);
				if (target.canEquip(card, true)) {
					await target.equip(card);
				}
			}
		},
		marktext: "⚡",
		intro: {
			name: "速度·赤霞",
			content(storage, player) {
				return `当前速度：${storage}/5`;
			},
		},
		filter(event, player) {
			const num = player.countMark("chixia_jipao");
			if (event.name === "die") {
				return num >= 3;
			}
			return player?.isIn() && num < 5;
		},
	},
};

export const translate = {
	sm_chixia: "菲尔瓦娜·赤霞",
	sm_dayuan: "妲媛",
	sm_dayuan_info: "出牌阶段开始时，你可选择一名其他角色并弃置一张手牌，然后你与其各摸一张牌并回复1点体力，且本轮计算与彼此距离-1。",
	sm_tianwu: "天舞",
	sm_tianwu_info: "出牌阶段，你可消耗1点速度，令你本阶段使用的下一张基本牌额外指定目标角色的相邻角色为目标。",
	chixia_jipao: "疾跑",
	chixia_jipao_info: `${get.poptip("rule_bianshenji")}（0/5），你造成或受到伤害后，获得1点速度；你死亡时，若有至少3点速度，你从游戏外获得一件${get.poptip("sm_mabian")}并令一名角色装备之。`,
	chixia_jipao_append: "<span style='font-family: yuanli'>好好看着吧，这来自西域的———天之舞步！</span>",
};

export const characterTitle = {
	sm_chixia: "赛马娘",
};

export const characterIntro = {
	sm_chixia: "传承自异世界的光辉姓名与竞跑能力，自久以来与人类共存。她们继承名留青史的异世界灵魂，身上长着“尾巴和耳朵”，拥有超越人类的奔跑能力，以奔跑为命运。",
};

export const rank = "bp";

export const rarity = "rare";
