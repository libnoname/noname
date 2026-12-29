import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jiangziya: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["xingzhou", "lieshen"],
		names: "姜|尚",
	},
};

export const skill = {
	//姜子牙
	xingzhou: {
		usable: 1,
		trigger: {
			global: "damageEnd",
		},
		filter(event, player) {
			if (!event.source || !event.source.isIn()) {
				return false;
			}
			if (!player.canUse({ name: "sha" }, event.source, false)) {
				return false;
			}
			return player.countCards("h") > 1 && event.player.isMinHandcard();
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseToDiscard("h", 2, get.prompt2(event.skill, trigger.source))
				.set("chooseonly", true)
				.set("ai", card => {
					const player = get.player(),
						target = get.event().getTrigger().source;
					if (!player.canUse({ name: "sha" }, target, false)) {
						return 0;
					}
					if (get.effect(target, { name: "sha" }, player, player) <= 0) {
						return 0;
					}
					return 6 - get.value(card);
				})
				.forResult();
			event.result.targets = [trigger.source];
		},
		async content(event, trigger, player) {
			const { cards, targets } = event;
			await player.discard(cards);
			const card = { name: "sha", isCard: true };
			if (player.canUse(card, targets[0], false)) {
				await player.useCard(card, targets, false);
			}
			if (
				game.getGlobalHistory("everything", evt => {
					if (evt.name != "die" || evt.player != targets[0]) {
						return false;
					}
					return evt.reason?.getParent(event.name) == event;
				}).length > 0
			) {
				player.restoreSkill("lieshen");
			}
		},
	},
	lieshen: {
		init(player) {
			player.addSkill("lieshen_init");
		},
		onremove(player) {
			player.removeSkill("lieshen_init");
		},
		enable: "phaseUse",
		mark: true,
		skillAnimation: true,
		animationColor: "gray",
		limited: true,
		onChooseToUse(event) {
			if (game.online) {
				return;
			}
			let list = [];
			if (_status.lieshen_map) {
				let map = _status.lieshen_map;
				for (let key in map) {
					let target = game.findPlayer(current => current.playerid == key);
					if (target) {
						list.add([target, ...map[key]]);
					}
				}
			}
			event.set("lieshen_list", list);
		},
		filter(event, player) {
			const list = event.lieshen_list;
			if (!list || !list.length) {
				return false;
			}
			return list.some(map => {
				return map[0].hp != map[1] || map[0].countCards("h") != map[2];
			});
		},
		filterTarget(card, player, target) {
			const list = _status.event.lieshen_list;
			return list.some(map => {
				if (map[0] != target) {
					return false;
				}
				return map[0].hp != map[1] || map[0].countCards("h") != map[2];
			});
		},
		async content(event, trigger, player) {
			const target = event.target;
			player.awakenSkill(event.name);
			const map = _status.lieshen_map[target.playerid];
			if (map) {
				if (target.hp > map[0]) {
					await target.loseHp(target.hp - map[0]);
				} else if (target.hp < map[0]) {
					await target.recoverTo(map[0]);
				}
				const num = target.countCards("h");
				if (num > map[1]) {
					await target.chooseToDiscard("h", num - map[1], true);
				} else if (num < map[1]) {
					await target.drawTo(map[1]);
				}
			}
		},
		ai: {
			order: 2,
			result: {
				target(player, target) {
					const list = _status.event.lieshen_list;
					if (!list || !list.length) {
						return 0;
					}
					const map = list.find(key => key[0] == target);
					if (!map) {
						return 0;
					}
					let eff = 0,
						num1 = target.hp - map[1],
						num2 = target.countCards("h") - map[2];
					if (num1 > 0) {
						eff += get.effect(target, { name: "losehp" }, target, target) * num1;
					} else if (num1 < 0) {
						eff -= get.recoverEffect(target, target, target) * num1;
					}
					if (num2 > 0) {
						eff += get.effect(target, { name: "guohe_copy2" }, target, target) * num2;
					} else if (num2 < 0) {
						eff -= get.effect(target, { name: "draw" }, target, target) * num2;
					}
					if (Math.abs(eff) <= 5) {
						return 0;
					}
					return eff;
				},
			},
		},
		subSkill: {
			init: {
				trigger: {
					global: ["phaseBefore", "enterGame"],
				},
				filter(event, player) {
					return event.name != "phase" || game.phaseNumber == 0;
				},
				charlotte: true,
				lastDo: true,
				async cost(event, trigger, player) {
					let targets = game.players;
					if (trigger.name != "phase" && trigger.player != player) {
						targets = [trigger.player];
					}
					let bool = targets.some(target => {
						if (!_status.lieshen_map) {
							return true;
						}
						return !_status.lieshen_map[target.playerid];
					});
					event.result = {
						bool: bool,
						targets: targets,
						skill_popup: false,
					};
				},
				async content(event, trigger, player) {
					if (!_status.lieshen_map) {
						_status.lieshen_map = {};
					}
					for (let target of event.targets) {
						if (_status.lieshen_map[target.playerid]) {
							continue;
						}
						_status.lieshen_map[target.playerid] = [target.hp, target.countCards("h")];
					}
				},
			},
		},
	},
};

export const translate = {
	jiangziya: "姜子牙",
	xingzhou: "兴周",
	xingzhou_info: `每回合限一次，手牌数最少的角色受到伤害后，你可以弃置两张手牌，视为对伤害来源使用一张【杀】；若其因此死亡，你令${get.poptip("lieshen")}视为未发动过。`,
	lieshen: "列神",
	lieshen_info: "限定技，出牌阶段，你可以令一名角色将体力值和手牌数调整至游戏开始时。",
};

export const characterTitle = {
	jiangziya: "武庙主祭",
};

export const characterIntro = {
	jiangziya: "姜太公（？－前1015年或前1036年），姜姓，吕氏，名尚或望，字子牙（或单呼“牙”），后世称姜子牙、齐太公、师尚父、太公望、吕望、吕尚、姜尚等。籍贯有“东海上”（今山东日照）、河内汲县（今河南卫辉）等不同说法。中国商朝末年军事家、政治家、韬略家、思想家，西周开国元勋。",
};

export const rank = "bm";

export const rarity = "rare";
