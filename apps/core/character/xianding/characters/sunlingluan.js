import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sunlingluan: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["dclingyue", "dcpandi"],
	},
};

export const skill = {
	//孙翎鸾
	dclingyue: {
		audio: 2,
		trigger: { global: "damageSource" },
		forced: true,
		filter(event, player) {
			if (!event.source || !event.source.isIn()) {
				return false;
			}
			const history = event.source.actionHistory;
			for (let i = history.length - 1; i >= 0; i--) {
				if (i === history.length - 1) {
					if (history[i].sourceDamage.indexOf(event) > 0) {
						return false;
					}
				} else if (history[i].sourceDamage.some(evt => evt !== event)) {
					return false;
				}
				if (history[i].isRound) {
					break;
				}
			}
			return true;
		},
		async content(event, trigger, player) {
			let num = 1;
			const current = _status.currentPhase;
			if (current && trigger.source !== current) {
				num = 0;
				const players = game.players.slice(0).concat(game.dead);
				for (const target of players) {
					for (const evt of target.iterHistory("sourceDamage")) {
						num += evt.num;
					}
				}
			}
			await player.draw(num);
		},
	},
	dcpandi: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			const players = event.dcpandi;
			if (!players || !players.length) {
				return false;
			}
			const source = player.storage.dcpandi_effect;
			return get.itemtype(source) !== "player" || !source.isIn();
		},
		pandi_wrapKey() {
			let str = "";
			for (const arg of arguments) {
				if (arg === null || arg === undefined) {
					str += `${arg}-`;
					continue;
				}
				switch (get.itemtype(arg)) {
					case "player":
						str += `p:${arg.playerid}`;
						break;
					case "card":
						if (arg.cardid) {
							str += `c:${arg.cardid}`;
						} else {
							str += `c:${arg.name}`;
						}
						break;
					default:
						str += `n:${arg}`;
						break;
				}
				str += "-";
			}
			return str;
		},
		pandi_effect(target, card, player, viewer) {
			if (!_status.event) {
				return get.effect(target, card, player, viewer);
			}
			const key = lib.skill.dcpandi.pandi_wrapKey.apply(null, arguments);
			let effect = _status.event.getTempCache("effect", key);
			if (effect !== undefined) {
				return effect;
			}
			effect = get.effect(target, card, player, viewer);
			_status.event.putTempCache("effect", key, effect);
			return effect;
		},
		pandi_canUse(player, card, target, arg1, arg2) {
			if (!_status.event) {
				return player.canUse(card, target, arg1, arg2);
			}
			const key = lib.skill.dcpandi.pandi_wrapKey.apply(null, arguments);
			let effect = _status.event.getTempCache("canUse", key);
			if (effect !== undefined) {
				return effect;
			}
			effect = player.canUse(card, target, arg1, arg2);
			_status.event.putTempCache("canUse", key, effect);
			return effect;
		},
		pandi_effect_use(target, card, player, viewer) {
			if (!_status.event) {
				return get.effect_use(target, card, player, viewer);
			}
			const key = lib.skill.dcpandi.pandi_wrapKey.apply(null, arguments);
			let effect = _status.event.getTempCache("effect_use", key);
			if (effect !== undefined) {
				return effect;
			}
			effect = get.effect_use(target, card, player, viewer);
			_status.event.putTempCache("effect_use", key, effect);
			return effect;
		},
		onChooseToUse(event) {
			if (!game.online && event.type === "phase" && !event.dcpandi) {
				const players = game.filterPlayer(current => {
					return current !== event.player && current.getHistory("sourceDamage").length === 0;
				});
				event.set("dcpandi", players);
			}
		},
		filterTarget(card, player, target) {
			const players = _status.event.dcpandi;
			if (!players || !players.length) {
				return false;
			}
			return players.includes(target);
		},
		async content(event, trigger, player) {
			const target = event.target;
			if (target.isIn()) {
				player.storage.dcpandi_effect = target;
				player.addTempSkill("dcpandi_effect", "phaseUseAfter");
			}
		},
		ai: {
			threaten: 4,
			order: 12,
			result: {
				player(player, target) {
					return player.getCards("hs").reduce((eff, card) => {
						return Math.max(eff, lib.skill.dcpandi.getUseValue(card, target, player) - lib.skill.dcpandi.getUseValue(card, player, player));
					}, 0);
				},
			},
		},
		getUseValue(card, player, viewer) {
			if (typeof card === "string") {
				card = { name: card, isCard: true };
			}
			const key = lib.skill.dcpandi.pandi_wrapKey(card, player, viewer);
			if (_status.event) {
				const uv = _status.event.getTempCache("getUseValue", key);
				if (uv !== undefined) {
					return uv;
				}
			}
			const targets = game.filterPlayer();
			const value = [];
			let min = 0;
			const info = get.info(card);
			if (!info || info.notarget) {
				if (_status.event) {
					_status.event.putTempCache("getUseValue", key, 0);
				}
				return 0;
			}
			let range;
			const select = get.copy(info.selectTarget);
			if (select === undefined) {
				if (info.filterTarget === undefined) {
					if (_status.event) {
						_status.event.putTempCache("getUseValue", key, true);
					}
					return true;
				}
				range = [1, 1];
			} else if (typeof select === "number") {
				range = [select, select];
			} else if (get.itemtype(select) === "select") {
				range = select;
			} else if (typeof select === "function") {
				range = select(card, player);
				if (typeof range === "number") {
					range = [range, range];
				}
			}
			if (info.singleCard) {
				range = [1, 1];
			}
			game.checkMod(card, player, range, "selectTarget", player);
			if (!range) {
				if (_status.event) {
					_status.event.putTempCache("getUseValue", key, 0);
				}
				return 0;
			}
			for (let i = 0; i < targets.length; i++) {
				if (lib.skill.dcpandi.pandi_canUse(player, card, targets[i], null, true)) {
					const eff = lib.skill.dcpandi.pandi_effect(targets[i], card, player, viewer);
					value.push(eff);
				}
			}
			value.sort((a, b) => {
				return b - a;
			});
			for (let i = 0; i < value.length; i++) {
				if (i === range[1] || (range[1] !== -1 && value[i] <= 0)) {
					break;
				}
				min += value[i];
			}
			if (_status.event) {
				_status.event.putTempCache("getUseValue", key, min);
			}
			return min;
		},
		subSkill: {
			effect: {
				audio: "dcpandi",
				charlotte: true,
				priority: Infinity,
				onremove: true,
				mark: "character",
				intro: {
					content: "下一张牌视为由$使用",
				},
				trigger: { player: "useCardBefore" },
				forced: true,
				filter(event, player) {
					const source = player.storage.dcpandi_effect;
					return get.itemtype(source) === "player" && source.isIn();
				},
				logTarget: (event, player) => player.storage.dcpandi_effect,
				async content(event, trigger, player) {
					trigger.player = player.storage.dcpandi_effect;
					trigger.noai = true;
					player.removeSkill("dcpandi_effect");
					game.delay(0.5);
				},
				ai: {
					order(card, player, target, current) {
						if (typeof card !== "object") {
							return;
						}
						const source = player.storage.dcpandi_effect;
						if (!source.isIn() || get.itemtype(source) !== "player" || get.itemtype(source.storage.dcpandi_effect) === "player") {
							return;
						}
						return [0, lib.skill.dcpandi.pandi_effect_use(target, card, source, player), 0, lib.skill.dcpandi.pandi_effect(target, card, source, target)];
					},
				},
				mod: {
					selectTarget(card, player, range) {
						const source = player.storage.dcpandi_effect;
						if (!source.isIn() || get.itemtype(source) !== "player" || get.itemtype(source.storage.dcpandi_effect) === "player") {
							return;
						}
						const info = get.info(card);
						const select = get.copy(info.selectTarget);
						if (select === undefined) {
							if (info.filterTarget === undefined) {
								return [0, 0];
							}
							range = [1, 1];
						} else if (typeof select === "number") {
							range = [select, select];
						} else if (get.itemtype(select) === "select") {
							range = select;
						} else if (typeof select === "function") {
							range = select(card, source);
							if (typeof range === "number") {
								range = [range, range];
							}
						}
						game.checkMod(card, source, range, "selectTarget", source);
					},
					cardEnabled2(card, player, event) {
						const source = player.storage.dcpandi_effect;
						if (!source.isIn() || get.itemtype(source) !== "player" || get.itemtype(source.storage.dcpandi_effect) === "player") {
							return;
						}
						const check = game.checkMod(card, source, event, "unchanged", "cardEnabled2", source);
						return check;
					},
					cardEnabled(card, player, event) {
						const source = player.storage.dcpandi_effect;
						if (!source.isIn() || get.itemtype(source) !== "player" || get.itemtype(source.storage.dcpandi_effect) === "player") {
							return;
						}
						if (event === "forceEnable") {
							const mod = game.checkMod(card, source, event, "unchanged", "cardEnabled", source);
							if (mod !== "unchanged") {
								return mod;
							}
							return true;
						} else {
							const filter = get.info(card).enable;
							if (!filter) {
								return;
							}
							const mod = game.checkMod(card, player, source, "unchanged", "cardEnabled", source);
							if (mod !== "unchanged") {
								return mod;
							}
							if (typeof filter === "boolean") {
								return filter;
							}
							if (typeof filter === "function") {
								return filter(card, source, event);
							}
						}
					},
					cardUsable(card, player, num) {
						const source = player.storage.dcpandi_effect;
						if (!source.isIn() || get.itemtype(source) !== "player" || get.itemtype(source.storage.dcpandi_effect) === "player") {
							return;
						}
						let event = _status.event;
						if (event.type === "chooseToUse_button") {
							event = event.getParent();
						}
						if (source !== _status.event.player) {
							return true;
						}
						if (info.updateUsable === "phaseUse") {
							if (event.getParent().name !== "phaseUse") {
								return true;
							}
							if (event.getParent().player !== source) {
								return true;
							}
						}
						event.addCount_extra = true;
						let usable = info.usable;
						if (typeof usable === "function") {
							usable = usable(card, source);
						}
						usable = game.checkMod(card, source, usable, event, "cardUsable", source);
						if (typeof usable !== "number") {
							return true;
						}
						if (source.countUsed(card) < usable) {
							return true;
						}
						if (
							game.hasPlayer(current => {
								return game.checkMod(card, source, current, false, "cardUsableTarget", source);
							})
						) {
							return true;
						}
						return false;
					},
					playerEnabled(card, player, target) {
						const source = player.storage.dcpandi_effect;
						if (!source.isIn() || get.itemtype(source) !== "player" || get.itemtype(source.storage.dcpandi_effect) === "player") {
							return;
						}
						return lib.filter.targetEnabledx(card, source, target);
					},
					targetInRange(card, player, target) {
						const source = player.storage.dcpandi_effect;
						if (!source.isIn() || get.itemtype(source) !== "player" || get.itemtype(source.storage.dcpandi_effect) === "player") {
							return;
						}
						return lib.filter.targetInRange(card, source, target);
					},
				},
			},
		},
	},
};

export const translate = {
	sunlingluan: "孙翎鸾",
	dclingyue: "聆乐",
	dclingyue_info: "锁定技，一名角色于一轮内首次造成伤害后，你摸一张牌。若此时是该角色回合外，则改为摸X张牌（X为本回合全场造成的伤害值）。",
	dcpandi: "盻睇",
	dcpandi_info: "出牌阶段，你可以选择一名本回合内未造成过伤害的其他角色。你本阶段内使用的下一张牌改为以该角色为基准判断使用目标合法性，且使用者改为该角色。",
	"#dclingyue1": "宫商催角羽，仙乐自可聆。",
	"#dclingyue2": "玉琶奏折柳，天地尽箫声。",
	"#dcpandi1": "待君归时，共泛轻舟于湖海。",
	"#dcpandi2": "妾有一曲，可壮卿之峥嵘。",
	"#sunlingluan:die": "良人当归，苦酒何妨……",
};

export const characterTitle = {
	sunlingluan: "弦凤栖梧",
};

export const characterIntro = {
	sunlingluan: "孙翎鸾，孙坚与妾室丁氏的女儿，孙策的妹妹，孙权、孙尚香的姐姐。孙翎鸾年幼时曾得杜夔点化，窥得音律玄妙，丝竹八音，擅长琵琶，每次弹奏琵琶时，经常引来百鸟，称为奇观。早年孙翎鸾出游，山林巧遇葛玄，葛玄观其面相为吉，特传授修行辟谷之法，可令其身心洗涤，容颜久存。孙翎鸾有恋人名张奋，两人情投意合，可惜造化弄人，张奋病死外域，孙翎鸾倚楼盼归，日复一日、年复一年。后有五彩孔雀自东南而来，绕楼而鸣，其声如慕，孙翎鸾泪染笑靥，与孔雀耳语几句后乘翎而去。",
};

export const rank = "bp";

export const rarity = "epic";
