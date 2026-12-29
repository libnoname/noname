import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_sunshao: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["mbdingyi", "mbzuici", "mbfubi"],
	},
};

export const skill = {
	//孙邵重置
	mbdingyi: {
		audio: "mjdingyi",
		forced: true,
		trigger: {
			player: "enterGame",
			global: "phaseBefore",
		},
		filter(event, player) {
			return event.name != "phase" || game.phaseNumber == 0;
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseButtonTarget({
					createDialog: [
						"定仪：选择一项效果令任意名角色获得",
						[
							[
								["draw", "摸牌阶段摸牌数+1"],
								["maxhand", "手牌上限+2"],
								["attack", "攻击范围+1"],
								["dying", "脱离濒死状态时回复1点体力"],
							],
							"textbutton",
						],
					],
					forced: true,
					selectTarget: [1, Infinity],
					ai1(button) {
						return button.link == ["draw", "dying"].randomGet();
					},
					ai2(target) {
						return get.attitude(get.player(), target);
					},
				})
				.forResult();
			if (result?.bool && result.targets?.length && result.links?.length) {
				const targets = result.targets.sortBySeat();
				player.line(targets);
				const link = result.links[0];
				for (const target of targets) {
					lib.skill.mbdingyi.addEffect(player, target, link);
				}
			}
		},
		addEffect(source, target, effect) {
			const effects = target.getStorage("_mbdingyi_effects");
			effects.push({ source, effect });
			lib.skill.mbdingyi.setEffects(target, effects);
		},
		/**
		 * 撤销指定角色授予的效果，保留其他来源。
		 * @param {Player} source 授予者
		 * @param {boolean} [onlyDouble] 出牌阶段开始时仅撤销翻倍
		 * @returns {void}
		 */
		clearEffects(source, onlyDouble = false) {
			for (const target of game.players.concat(game.dead)) {
				const effects = target.getStorage("_mbdingyi_effects");
				const remaining = effects.filter(info => info.source !== source || (onlyDouble && info.effect !== "double"));
				if (remaining.length !== effects.length) {
					lib.skill.mbdingyi.setEffects(target, remaining);
				}
			}
			if (source.hasSkill("mbfubi_clear")) {
				source.removeSkill("mbfubi_clear");
			}
		},
		/**
		 * 按授予顺序重算标记，翻倍只作用于当时已有且仍然有效的加成。
		 * @param {Player} target 受益者
		 * @param {{ source: Player, effect: string }[]} effects 仍然有效的授予记录
		 * @returns {void}
		 */
		setEffects(target, effects) {
			const storage = [0, 0, 0, 0];
			for (const { effect } of effects) {
				if (effect === "double") {
					for (let i = 0; i < storage.length; ++i) {
						storage[i] *= 2;
					}
				} else {
					const index = ["draw", "maxhand", "attack", "dying"].indexOf(effect);
					storage[index] += effect === "maxhand" ? 2 : 1;
				}
			}
			if (!storage.some(Boolean)) {
				target.removeSkill("mbdingyi_buff");
				return;
			}
			target.addSkill("mbdingyi_buff");
			target.storage._mbdingyi_effects = effects;
			target.setStorage("mbdingyi_buff", storage, true);
		},
		restoreEffects(player) {
			// 〖音洄〗学会或失去〖定仪〗时会清空同名前缀的存储，受益记录须独立保留。
			if (player.storage._mbdingyi_effects && !player.storage.mbdingyi_buff) {
				lib.skill.mbdingyi.setEffects(player, player.storage._mbdingyi_effects);
			}
		},
		init(player) {
			player.addSkill("mbdingyi_die");
			lib.skill.mbdingyi.restoreEffects(player);
		},
		onremove(player) {
			if (!player.hasSkill("mbdingyi", null, false, false) && !player.hasSkill("mbfubi", null, false, false)) {
				player.removeSkill("mbdingyi_die");
				lib.skill.mbdingyi.clearEffects(player);
			}
			lib.skill.mbdingyi.restoreEffects(player);
		},
		subSkill: {
			die: {
				charlotte: true,
				silent: true,
				trigger: { player: "die" },
				forceDie: true,
				async content(event, trigger, player) {
					lib.skill.mbdingyi.clearEffects(player);
				},
			},
			buff: {
				charlotte: true,
				forced: true,
				init(player, skill) {
					if (!player.storage[skill]) {
						player.storage[skill] = [0, 0, 0, 0];
					}
				},
				onremove: ["mbdingyi_buff", "_mbdingyi_effects"],
				intro: {
					markcount: () => 0,
					content(storage, player) {
						storage ??= [0, 0, 0, 0];
						let str = "定仪已获得效果：";
						if (!storage.some(i => i > 0)) {
							return "当前无定仪效果";
						}
						if (storage[0] > 0) {
							str += `<li>摸牌阶段摸牌数+${storage[0]}`;
						}
						if (storage[1] > 0) {
							str += `<li>手牌上限+${storage[1]}`;
						}
						if (storage[2] > 0) {
							str += `<li>攻击范围+${storage[2]}`;
						}
						if (storage[3] > 0) {
							str += `<li>脱离濒死状态时回复+${storage[3]}点体力`;
						}
						return str;
					},
				},
				mod: {
					maxHandcard(player, num) {
						player.storage.mbdingyi_buff ??= [0, 0, 0, 0];
						return num + player.storage.mbdingyi_buff[1];
					},
					attackRange(player, num) {
						player.storage.mbdingyi_buff ??= [0, 0, 0, 0];
						return num + player.storage.mbdingyi_buff[2];
					},
				},
				trigger: { player: ["phaseDrawBegin2", "dyingAfter"] },
				filter(event, player) {
					player.storage.mbdingyi_buff ??= [0, 0, 0, 0];
					if (event.name == "phaseDraw") {
						return !event.numFixed && player.storage.mbdingyi_buff[0] > 0;
					}
					return player.storage.mbdingyi_buff[3] > 0 && player.isDamaged();
				},
				async content(event, trigger, player) {
					player.storage.mbdingyi ??= [0, 0, 0, 0];
					if (trigger.name == "phaseDraw") {
						trigger.num += player.storage.mbdingyi_buff[0];
					} else {
						await player.recover(player.storage.mbdingyi_buff[3]);
					}
				},
			},
		},
	},
	mbzuici: {
		audio: "zuici",
		usable: 1,
		trigger: { player: "damageEnd" },
		filter(event, player) {
			return game.hasPlayer(current => current.storage?.mbdingyi_buff?.some(i => i > 0));
		},
		async cost(event, trigger, player) {
			const list = get.zhinangs();
			const result = await player
				.chooseButtonTarget({
					createDialog: ["令一名有“定仪”效果的角色从牌堆中获得一张“智囊”牌然后移去其“定仪”效果", [list, "vcard"]],
					filterTarget(card, player, target) {
						return target.storage?.mbdingyi_buff?.some(i => i > 0);
					},
					ai1(button) {
						//先无脑不发动
						return 0;
					},
					ai2(target) {
						return get.attitude(get.player(), target);
					},
				})
				.forResult();
			if (result?.bool && result.targets?.length && result.links?.length) {
				event.result = {
					bool: true,
					targets: result.targets,
					cost_data: result.links,
				};
			}
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
				cost_data: links,
			} = event;
			const card = get.cardPile2(card => card.name == links[0][2]);
			if (card) {
				await target.gain({ cards: [card], animate: "gain2" });
			}
			target.removeSkill("mbdingyi_buff");
		},
		ai: { combo: ["mbdingyi", "mbfubi"] },
	},
	mbfubi: {
		audio: "fubi",
		enable: "phaseUse",
		usable: 1,
		filterTarget: true,
		init(player) {
			player.addSkill("mbdingyi_die");
		},
		onremove(player) {
			lib.skill.mbdingyi.onremove(player);
		},
		async content(event, trigger, player) {
			const { target } = event;
			const storage = target.storage.mbdingyi_buff ?? [0, 0, 0, 0];
			const result = await player
				.chooseButton({
					createDialog: [
						`辅弼：令${get.translation(target)}获得一个“定仪”效果或令其所有“定仪”效果翻倍`,
						[
							[
								["draw", "摸牌阶段摸牌数+1"],
								["maxhand", "手牌上限+2"],
								["attack", "攻击范围+1"],
								["dying", "脱离濒死状态时回复1点体力"],
								["double", `令${get.translation(target)}所有“定仪”效果翻倍`],
							],
							"textbutton",
						],
					],
					filterButton(button) {
						const { storage } = get.event();
						const link = button.link;
						switch (link) {
							case "draw":
								return storage[0] == 0;
							case "maxhand":
								return storage[1] == 0;
							case "attack":
								return storage[2] == 0;
							case "dying":
								return storage[3] == 0;
							default:
								return storage.some(i => i > 0);
						}
					},
					forced: true,
					ai(button) {
						const link = button.link;
						switch (link) {
							case "draw":
								return 10;
							case "maxhand":
								return 8;
							case "attack":
								return 3;
							case "dying":
								return 5;
							default:
								return 2;
						}
					},
				})
				.set("storage", storage)
				.forResult();
			if (result?.bool && result.links?.length) {
				const link = result.links[0];
				lib.skill.mbdingyi.addEffect(player, target, link);
				if (link == "double") {
					game.log(player, "令", target, "的“定仪”效果翻倍");
					player.addSkill(event.name + "_clear");
				}
			}
		},
		ai: {
			order: 5,
			result: {
				player: 1,
				target: 1,
			},
		},
		subSkill: {
			clear: {
				charlotte: true,
				silent: true,
				popup: false,
				trigger: { player: "phaseUseBegin" },
				async content(event, trigger, player) {
					lib.skill.mbdingyi.clearEffects(player, true);
				},
			},
		},
	},
	mjdingyi: {
		audio: 2,
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		forced: true,
		locked: false,
		filter(event, player) {
			return event.name !== "phase" || game.phaseNumber === 0;
		},
		logTarget() {
			return game.players;
		},
		async content(event, trigger, player) {
			const list = [];
			for (const i of [0, 1, 2, 3]) {
				list.push(lib.skill[`mjdingyi_${i}`].title);
			}
			const { index } = await player
				.chooseControl({
					prompt: "定仪：请选择一个全局效果",
					choiceList: list,
					ai() {
						const list1 = player.getEnemies().length;
						const list2 = game.players.length - list1;
						if (list2 - list1 > 1) {
							return 0;
						}
						if (game.players.length < 6) {
							return 2;
						}
						return 3;
					},
				})
				.forResult();
			if (typeof index !== "number") {
				return;
			}
			const skill = `mjdingyi_${index}`;
			game.log(player, "选择了", `#g${lib.skill[skill].title}`);
			for (const target of game.players) {
				target.addSkill(skill);
			}
			await game.delayx();
		},
		subSkill: {
			0: {
				title: "摸牌阶段的额定摸牌数+1",
				charlotte: true,
				mark: true,
				marktext: "仪",
				trigger: { player: "phaseDrawBegin" },
				forced: true,
				filter(event, player) {
					return !event.numFixed;
				},
				async content(event, trigger, player) {
					trigger.num += (player.storage.mjdingyi_plus || 0) + 1;
				},
				intro: {
					content(storage, player) {
						return `摸牌阶段的额定摸牌数+${1 * ((player.storage.mjdingyi_plus || 0) + 1)}`;
					},
				},
			},
			1: {
				title: "手牌上限+2",
				charlotte: true,
				mark: true,
				marktext: "仪",
				mod: {
					maxHandcard(player, num) {
						return num + 2 * ((player.storage.mjdingyi_plus || 0) + 1);
					},
				},
				intro: {
					content(storage, player) {
						return `手牌上限+${2 * ((player.storage.mjdingyi_plus || 0) + 1)}`;
					},
				},
			},
			2: {
				title: "攻击范围+1",
				charlotte: true,
				mark: true,
				marktext: "仪",
				mod: {
					attackRange(player, num) {
						return num + ((player.storage.mjdingyi_plus || 0) + 1);
					},
				},
				intro: {
					content(storage, player) {
						return `攻击范围+${(player.storage.mjdingyi_plus || 0) + 1}`;
					},
				},
			},
			3: {
				title: "脱离濒死状态后回复1点体力",
				charlotte: true,
				mark: true,
				marktext: "仪",
				trigger: { player: "dyingAfter" },
				forced: true,
				filter(event, player) {
					return player.isDamaged();
				},
				async content(event, trigger, player) {
					await player.recover((player.storage.mjdingyi_plus || 0) + 1);
				},
				intro: {
					content(storage, player) {
						return `脱离濒死状态后回复${(player.storage.mjdingyi_plus || 0) + 1}点体力`;
					},
				},
			},
		},
	},
	mjzuici: {
		audio: "zuici",
		trigger: { player: "damageEnd" },
		filter(event, player) {
			if (!event.source || !event.source.isIn()) {
				return false;
			}
			for (const i of [0, 1, 2, 3]) {
				if (event.source.hasSkill(`mjdingyi_${i}`)) {
					return true;
				}
			}
			return false;
		},
		logTarget: "source",
		check: () => false,
		async content(event, trigger, player) {
			const target = trigger.source;
			for (const i of [0, 1, 2, 3]) {
				if (target.hasSkill(`mjdingyi_${i}`)) {
					target.removeSkill(`mjdingyi_${i}`);
				}
			}
			const list = get.zhinangs();
			if (!list.length) {
				return;
			}
			const result = await player
				.chooseButton({
					createDialog: [`选择要令${get.translation(target)}获得的智囊`, [list, "vcard"]],
					forced: true,
				})
				.forResult();
			if (result.bool) {
				const card = get.cardPile2(card => card.name === result.links[0][2]);
				if (card) {
					await target.gain({
						cards: [card],
						animate: "gain2",
					});
				}
			}
		},
		ai: {
			combo: "mjdingyi",
		},
	},
	mjfubi: {
		audio: "fubi",
		enable: "phaseUse",
		filter(event, player) {
			if (player.hasSkill("mjfubi_round")) {
				return false;
			}
			return game.hasPlayer(current => {
				for (const i of [0, 1, 2, 3]) {
					if (current.hasSkill(`mjdingyi_${i}`)) {
						return true;
					}
				}
				return false;
			});
		},
		filterCard: true,
		selectCard: [0, 1],
		filterTarget(card, player, target) {
			if (ui.selected.cards.length) {
				for (const i of [0, 1, 2, 3]) {
					if (target.hasSkill(`mjdingyi_${i}`)) {
						return true;
					}
				}
			}
			const num = 0;
			for (const i of [0, 1, 2, 3]) {
				if (target.hasSkill(`mjdingyi_${i}`)) {
					return true;
				}
			}
			return num > 1 && num < 4;
		},
		check: () => false,
		position: "he",
		async content(event, trigger, player) {
			const cards = event.cards;
			const target = event.target;
			player.addTempSkill("mjfubi_round", "roundStart");
			if (cards.length) {
				player.addSkill("mjfubi_clear");
				player.markAuto("mjfubi_clear", [target]);
				target.addMark("mjdingyi_plus", 1, false);
				game.log(target, "的", "#g【定仪】", "效果增加一倍");
				return;
			}
			const list = [];
			const nums = [];
			for (const i of [0, 1, 2, 3]) {
				if (!target.hasSkill(`mjdingyi_${i}`)) {
					list.push(lib.skill[`mjdingyi_${i}`].title);
					nums.push(i);
				}
			}
			if (!list.length) {
				return;
			}
			const result = await player
				.chooseControl({
					prompt: `辅弼：请选择为${get.translation(target)}更换的〖定仪〗效果`,
					choiceList: list,
					ai() {
						const currentPlayer = _status.event.player;
						const currentTarget = _status.event.getParent()?.target;
						if (get.attitude(currentPlayer, currentTarget) > 0 && !currentTarget?.hasSkill("mjdingyi_0")) {
							return 0;
						}
						return nums.length - 1;
					},
				})
				.forResult();
			for (const i of [0, 1, 2, 3]) {
				if (target.hasSkill(`mjdingyi_${i}`)) {
					target.removeSkill(`mjdingyi_${i}`);
				}
			}
			const skill = `mjdingyi_${nums[result.index]}`;
			target.addSkill(skill);
			game.log(target, "的效果被改为", `#g${lib.skill[skill].title}`);
		},
		ai: {
			order: 10,
			expose: 0,
			result: {
				target(player, target) {
					if (target.hasSkill("mjdingyi_0")) {
						return -1;
					}
					return 2;
				},
			},
			combo: "mjdingyi",
		},
		subSkill: {
			round: {},
			clear: {
				trigger: { player: ["phaseBegin", "dieBegin"] },
				forced: true,
				popup: false,
				charlotte: true,
				async content(event, trigger, player) {
					for (const target of player.storage.mjfubi_clear || []) {
						if (target.hasMark("mjdingyi_plus")) {
							target.removeMark("mjdingyi_plus", 1, false);
						}
					}
					delete player.storage.mjfubi_clear;
					player.removeSkill("mjfubi_clear");
				},
			},
		},
	},
	fubi: {
		audio: 2,
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		skillAnimation: true,
		animationColor: "wood",
		filter(event, player) {
			return event.name !== "phase" || game.phaseNumber === 0;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2("fubi"),
					filterTarget: lib.filter.notMe,
					ai(target) {
						return get.attitude(_status.event.player, target);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			target.addSkill("fubi2");
			target.storage.fubi2.push(player);
		},
	},
	fubi2: {
		init(player, skill) {
			if (!player.storage[skill]) {
				player.storage[skill] = [];
			}
		},
		mod: {
			maxHandcard(player, num) {
				const list = player.getStorage("fubi2");
				for (const i of list) {
					if (i.isIn()) {
						num += 3;
					}
				}
				return num;
			},
		},
		mark: true,
		intro: { content: "若$存活，则手牌上限+3" },
	},
	zuici: {
		audio: 2,
		trigger: { player: "dying" },
		filter(event, player) {
			return player.hasCards("e");
		},
		async cost(event, trigger, player) {
			const types = player
				.getCards("e")
				.map(card => get.subtype(card))
				.toUniqued();
			types.push("cancel2");
			const result = await player
				.chooseControl({
					prompt: get.prompt2("zuici"),
					controls: types,
				})
				.forResult();
			event.result = {
				bool: result.control !== "cancel2",
				cost_data: {
					type: result.control,
				},
			};
		},
		async content(event, trigger, player) {
			const { type } = event.cost_data;
			await player.disableEquip(type);
			if (player.hp < 1) {
				await player.recover(1 - player.hp);
			}
		},
	},
	jianzhan: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return game.hasPlayer(current => lib.skill.jianzhan.filterTarget(null, player, current));
		},
		filterTarget(card, player, target) {
			if (target === player) {
				return false;
			}
			if (ui.selected.targets.length) {
				const targetx = ui.selected.targets[0];
				return targetx !== target && targetx.countCards("h") > target.countCards("h") && targetx.inRange(target);
			}
			const num = target.countCards("h");
			return game.hasPlayer(current => current !== target && current !== player && current.countCards("h") < num && target.inRange(current));
		},
		selectTarget: 2,
		complexTarget: true,
		targetprompt: ["出杀", "被出杀"],
		multitarget: true,
		async content(event, trigger, player) {
			const targets = event.targets;
			if (!targets[0].canUse("sha", targets[1])) {
				await player.draw();
				return;
			}
			const result = await targets[0]
				.chooseControl({
					choiceList: [`视为对${get.translation(targets[1])}使用一张【杀】`, `令${get.translation(player)}摸一张牌`],
					ai() {
						const effect = get.effect(targets[1], { name: "sha", isCard: true }, targets[0], targets[0]);
						if (effect > 0) {
							return 0;
						}
						if (effect < 0 || get.attitude(targets[0], player) > 1) {
							return 1;
						}
						return 0;
					},
				})
				.forResult();
			if (result.index === 0) {
				await targets[0].useCard({
					card: get.autoViewAs({ name: "sha", isCard: true }),
					targets: [targets[1]],
					addCount: false,
				});
				return;
			}
			await player.draw();
		},
		ai: {
			result: {
				target(player, target) {
					if (ui.selected.targets.length) {
						const from = ui.selected.targets[0];
						return get.effect(target, { name: "sha" }, from, target);
					}
					const effs = [0, 0];
					for (const current of game.filterPlayer()) {
						if (current !== target && target.canUse("sha", current)) {
							const effect = get.effect(current, { name: "sha" }, target, target);
							if (effect > effs[0]) {
								effs[0] = effect;
							}
							if (effect < effs[1]) {
								effs[1] = effect;
							}
						}
					}
					return effs[get.attitude(player, target) > 0 ? 0 : 1];
				},
			},
			order: 8.5,
			expose: 0.2,
		},
	},
	duoji: {
		audio: 2,
		enable: "phaseUse",
		limited: true,
		filter(event, player) {
			return player.countCards("h") > 1 && game.hasPlayer(current => current !== player && current.countGainableCards(player, "e") > 0);
		},
		filterCard: true,
		selectCard: 2,
		filterTarget(card, player, target) {
			return target !== player && target.countGainableCards(player, "e") > 0;
		},
		check(card) {
			return 8 - get.value(card);
		},
		position: "h",
		skillAnimation: true,
		animationColor: "metal",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const target = event.target;
			const cards = target.getGainableCards(player, "e");
			await player.gain(cards, target, "give", "bySelf");
		},
		ai: {
			order: 1,
			result: {
				target(player, target) {
					let num = 0;
					let es = target.getCards("e");
					let val = 0;
					for (const i of es) {
						num += get.value(i, target);
					}
					for (const i of ui.selected.cards) {
						val += get.value(i, player);
					}
					if (Math.abs(num) > val) {
						return -num;
					}
					return 0;
				},
			},
		},
	},
};

export const translate = {
	mbdingyi: "定仪",
	mbdingyi_info: "锁定技，游戏开始时，你选择一项并令任意名角色获得对应效果：1.摸牌阶段摸牌数+1；2.手牌上限+2；3.攻击范围+1；4.脱离濒死状态时回复1点体力。",
	mbzuici: "罪辞",
	mbzuici_info: `每回合限一次，你受到伤害后，可令一名有“定仪”效果的角色从牌堆获得一个你指定的${get.poptip("rule_zhinang")}，然后移去其所有“定仪”效果。`,
	mbfubi: "辅弼",
	mbfubi_info: "出牌阶段限一次，你可选择一名角色并选择一项：1.令其获得一个其未拥有的“定仪”效果；2.令其全部“定仪”效果翻倍至你的下个出牌阶段开始。",
	sp_sunshao_prefix: "手杀",
	sp_sunshao: "手杀孙邵",
	fubi: "辅弼",
	fubi2: "辅弼",
	fubi_info: "游戏开始时，你可选择一名其他角色。该角色的手牌上限于你死亡前+3。",
	zuici: "罪辞",
	zuici_info: "当你进入濒死状态时，你可废除你的一个不为空的装备栏，然后将体力值回复至1点。",
	jianzhan: "谏战",
	jianzhan_info: "出牌阶段限一次，你可选择一名其他角色A和其攻击范围内的另一名手牌数小于其的角色B。A选择一项：①视为对B使用一张【杀】。②令你摸一张牌。",
	duoji: "夺冀",
	duoji_info: "限定技，出牌阶段，你可弃置两张手牌并选择一名装备区有牌的其他角色。你获得其装备区里的所有牌。",
	mjdingyi: "定仪",
	mjdingyi_info: "游戏开始时，你选择一个效果（相同效果不可叠加）并令全场角色获得之：①摸牌阶段额定摸牌数+1。②手牌上限+2。③攻击范围+1。④脱离濒死状态时回复1点体力。",
	mjzuici: "罪辞",
	mjzuici_info: `当你受到伤害后，你可令伤害来源失去${get.poptip("mjdingyi")}效果，然后令其从牌堆中获得一张由你选择的${get.poptip("rule_zhinang")}。`,
	mjfubi: "辅弼",
	mjfubi_info: `每轮限一次。出牌阶段，你可选择一项：①更换一名角色的${get.poptip("mjdingyi")}效果。②弃置一张牌并令一名角色的${get.poptip("mjdingyi")}效果翻倍直到你的下回合开始。`,
	"#mjdingyi1": "经国序民，还需制礼定仪。",
	"#mjdingyi2": "无礼而治世，欲使国泰，安可得哉？",
	"#zuici1": "既为朝堂宁定，吾请辞便是。",
	"#zuici2": "国事为先，何惧清名有损！",
	"#fubi1": "辅君弼主，士之所志也。",
	"#fubi2": "献策思计，佐定江山。",
	"#sp_sunshao:die": "江东将相各有所能，奈何心向不一……",
};

export const characterTitle = {
	sp_sunshao: "创基抉政",
};

export const rank = "b";

export const rarity = "rare";
