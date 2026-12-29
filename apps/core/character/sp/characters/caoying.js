import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	caoying: {
		sex: "female",
		group: "wei",
		hp: 4,
		skills: ["ollingren", "olfujian"],
	},
};

export const skill = {
	//曹婴
	ollingren: {
		audio: "xinfu_lingren",
		//trigger: { player: "useCardToPlayered" },
		trigger: { player: "useCard" },
		filter(event, player) {
			/*if (event.getParent().triggeredTargets3.length > 1) {
				return false;
			}*/
			if (!["basic", "trick"].includes(get.type(event.card))) {
				return false;
			}
			return get.is.damageCard(event.card) && event.targets?.length > 0;
		},
		usable: 1,
		derivation: ["new_rejianxiong", "rexingshang"],
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt(event.skill), "选择一名目标角色并猜测其手牌构成", (card, player, target) => {
					return _status.event.targets.includes(target);
				})
				.set("ai", target => {
					return 2 - get.attitude(get.player(), target);
				})
				.set("targets", trigger.targets)
				.forResult();
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			const list = ["basic", "trick", "equip"].map(type => ["", "", "caoying_" + type]);
			const result = await player
				.chooseButton(["凌人：猜测其有哪些类别的手牌", [list, "vcard"]], [0, 3], true)
				.set("ai", button => {
					return get.event().choice.includes(button.link[2].slice(8));
				})
				.set(
					"choice",
					(() => {
						if (!target.countCards("h")) {
							return [];
						}
						let choice = [],
							known = target.getKnownCards(player),
							unknown = target.getCards("h", i => !known.includes(i));
						for (let i of known) {
							choice.add(get.type2(i, target));
						}
						if (!unknown.length || choice.length > 2) {
							return choice;
						}
						let rand = 0.05;
						if (!choice.includes("basic")) {
							if (unknown.some(i => get.type(i, null, target) === "basic")) {
								rand = 0.95;
							}
							if (Math.random() < rand) {
								choice.push("basic");
							}
						}
						if (!choice.includes("trick")) {
							if (unknown.some(i => get.type(i, "trick", target) === "trick")) {
								rand = 0.9;
							} else {
								rand = 0.1;
							}
							if (Math.random() < rand) {
								choice.push("trick");
							}
						}
						if (!choice.includes("equip")) {
							if (unknown.some(i => get.type(i, null, target) === "equip")) {
								rand = 0.75;
							} else {
								rand = 0.25;
							}
							if (Math.random() < rand) {
								choice.push("equip");
							}
						}
						return choice;
					})()
				)
				.forResult();
			if (!result?.bool) {
				return;
			}
			const choices = result.links.map(i => i[2].slice(8));
			if (!event.isMine() && !event.isOnline()) {
				await game.delayx();
			}
			let num = 0;
			["basic", "trick", "equip"].forEach(type => {
				if (choices.includes(type) == target.hasCard(card => get.type2(card, target) === type, "h")) {
					num++;
				}
			});
			player.popup("猜对" + get.cnNumber(num) + "项");
			game.log(player, "猜对了" + get.cnNumber(num) + "项");
			if (num > 0) {
				player.addTempSkill(`${event.name}_damage`);
				const map = player.getStorage(`${event.name}_damage`, {});
				map[target.playerid] ??= 0;
				map[target.playerid]++;
				player.setStorage(`${event.name}_damage`, map, true);
			}
			if (num > 1) {
				if (trigger.addCount != false) {
					trigger.addCount = false;
					const stat = player.getStat().card,
						name = trigger.card.name;
					if (typeof stat[name] == "number") {
						stat[name]--;
					}
					game.log(trigger.card, "不计入次数");
				}
				await player.draw(2);
			}
			if (num > 2) {
				await player.addTempSkills(get.info(event.name).derivation, { player: "phaseBegin" });
			}
		},
		ai: { threaten: 2.4 },
		subSkill: {
			damage: {
				audio: "ollingren",
				charlotte: true,
				onremove: true,
				init(player, skill) {
					player.storage[skill] = {};
				},
				intro: {
					name: "凌人（加伤）",
					markcount: () => 0,
					content(storage, player) {
						if (!storage) {
							return "无效果";
						}
						let str = "";
						for (const id in storage) {
							const target = _status.connectMode ? lib.playerOL[id] : game.playerMap[id];
							const num = storage[id];
							str += `<li>${get.translation(target)}：+${num}<br>`;
						}
						return str;
					},
				},
				trigger: {
					source: "damageBegin1",
				},
				filter(event, player) {
					return player.getStorage("ollingren_damage", {})[event.player.playerid] > 0;
				},
				forced: true,
				logTarget: "player",
				async content(event, trigger, player) {
					const {
						targets: [target],
					} = event;
					const storage = player.getStorage(event.name, {});
					const num = storage[target.playerid];
					delete storage[target.playerid];
					if (!Object.keys(storage).length) {
						player.removeSkill(event.name);
					} else {
						player.setStorage(event.name, storage, true);
					}
					trigger.num += num;
				},
			},
		},
	},
	xinfu_lingren: {
		audio: 2,
		trigger: { player: "useCardToPlayered" },
		usable: 1,
		filter(event, player) {
			if (!player.isPhaseUsing() || !event.isFirstTarget) {
				return false;
			}
			return event.card.name === "sha" && (get.type(event.card) === "trick" || get.tag(event.card, "damage"));
		},
		derivation: ["new_rejianxiong", "rexingshang"],
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt(event.name.slice(0, -5)), "选择一名目标角色并猜测其手牌构成", (card, player, target) => {
					return _status.event.targets.includes(target);
				})
				.set("ai", target => {
					return 2 - get.attitude(get.player(), target);
				})
				.set("targets", trigger.targets)
				.forResult();
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			const list = ["basic", "trick", "equip"].map(type => ["", "", "caoying_" + type]);
			const result = await player
				.chooseButton(["凌人：猜测其有哪些类别的手牌", [list, "vcard"]], [0, 3], true)
				.set("ai", button => {
					return get.event().choice.includes(button.link[2].slice(8));
				})
				.set(
					"choice",
					(() => {
						if (!target.countCards("h")) {
							return [];
						}
						let choice = [],
							known = target.getKnownCards(player),
							unknown = target.getCards("h", i => !known.includes(i));
						for (let i of known) {
							choice.add(get.type2(i, target));
						}
						if (!unknown.length || choice.length > 2) {
							return choice;
						}
						let rand = 0.05;
						if (!choice.includes("basic")) {
							if (unknown.some(i => get.type(i, null, target) === "basic")) {
								rand = 0.95;
							}
							if (Math.random() < rand) {
								choice.push("basic");
							}
						}
						if (!choice.includes("trick")) {
							if (unknown.some(i => get.type(i, "trick", target) === "trick")) {
								rand = 0.9;
							} else {
								rand = 0.1;
							}
							if (Math.random() < rand) {
								choice.push("trick");
							}
						}
						if (!choice.includes("equip")) {
							if (unknown.some(i => get.type(i, null, target) === "equip")) {
								rand = 0.75;
							} else {
								rand = 0.25;
							}
							if (Math.random() < rand) {
								choice.push("equip");
							}
						}
						return choice;
					})()
				)
				.forResult();
			if (!result?.bool) {
				return;
			}
			const choices = result.links.map(i => i[2].slice(8));
			if (!event.isMine() && !event.isOnline()) {
				await game.delayx();
			}
			let num = 0;
			["basic", "trick", "equip"].forEach(type => {
				if (choices.includes(type) == target.hasCard(card => get.type2(card, target) === type, "h")) {
					num++;
				}
			});
			player.popup("猜对" + get.cnNumber(num) + "项");
			game.log(player, "猜对了" + get.cnNumber(num) + "项");
			if (num > 0) {
				const map = trigger.customArgs;
				const id = target.playerid;
				map[id] ??= {};
				if (typeof map[id].extraDamage != "number") {
					map[id].extraDamage = 0;
				}
				map[id].extraDamage++;
			}
			if (num > 1) {
				await player.draw(2);
			}
			if (num > 2) {
				await player.addTempSkills(get.info(event.name).derivation, { player: "phaseBegin" });
			}
		},
		ai: { threaten: 2.4 },
	},
	lingren_jianxiong: { audio: 1 },
	lingren_xingshang: { audio: 1 },
	xinfu_fujian: {
		audio: 2,
		trigger: {
			player: "phaseJieshuBegin",
		},
		filter(event, player) {
			return !game.hasPlayer(function (current) {
				return current.countCards("h") == 0;
			});
		},
		forced: true,
		async content(event, trigger, player) {
			event.num = 0;
			const list = game.filterPlayer(target => {
				if (target.isMinHandcard()) {
					event.num = target.countCards("h");
				}
				return player !== target;
			});
			if (event.num < 1) {
				event.finish();
				return;
			}
			const target = list.randomGet();
			const cards = target.getCards("h").randomGets(event.num);
			player.line(target);
			const content = [`${get.translation(target)}的部分手牌`, cards];
			game.log(player, "观看了", target, "的部分手牌");
			player.chooseControl({ controls: ["ok"] }).set("dialog", content);
		},
	},
	olfujian: {
		audio: "xinfu_fujian",
		trigger: { player: ["phaseZhunbeiBegin", "phaseJieshuBegin"] },
		filter(event, player) {
			return game.hasPlayer(target => target != player && target.countCards("h"));
		},
		forced: true,
		async content(event, trigger, player) {
			const bool =
				game
					.filterPlayer(current => current != player)
					.map(current => current.countCards("h"))
					.toUniqued().length == 1;
			const targets = game.filterPlayer(target => {
				if (target == player || !target.countCards("h")) {
					return false;
				}
				return bool || !target.isMaxHandcard(null, current => current != player);
			});
			if (!targets?.length) {
				return;
			}
			const target = targets.randomGet();
			player.line(target);
			game.log(player, "观看了", target, "的手牌");
			await player.viewHandcards(target);
		},
	},
	xinfu_xionghuo: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return player.countMark("xinfu_xionghuo") > 0;
		},
		filterTarget(card, player, target) {
			return player != target && !target.hasMark("xinfu_xionghuo");
		},
		async content(event, trigger, player) {
			const { target } = event;
			player.removeMark("xinfu_xionghuo", 1);
			target.addMark("xinfu_xionghuo", 1);
		},
		ai: {
			order: 11,
			result: {
				target(player, target) {
					if (
						(player.countMark("xinfu_xionghuo") >= 2 ||
							!game.hasPlayer(function (current) {
								return current != player && get.attitude(player, current) < 0 && current.hasMark("xinfu_xionghuo");
							})) &&
						player.countCards("h", function (card) {
							return (
								get.tag(card, "damage") &&
								player.canUse(card, target, null, true) &&
								player.getUseValue(card) > 0 &&
								get.effect_use(target, card, player) > 0 &&
								target.hasSkillTag("filterDamage", null, {
									player: player,
									card: card,
								})
							);
						})
					) {
						return 3 / Math.max(1, target.hp);
					}
					if (
						(!player.hasUnknown() &&
							game.countPlayer(function (current) {
								return get.attitude(player, current) < 0;
							}) <= 1) ||
						player.countMark("xinfu_xionghuo") >= 2
					) {
						return -1;
					}
					return 0;
				},
			},
			effect: {
				player(card, player, target) {
					if (
						player != target &&
						get.tag(card, "damage") &&
						target &&
						target.hasMark("xinfu_xionghuo") &&
						!target.hasSkillTag("filterDamage", null, {
							player: player,
							card: card,
						})
					) {
						return [1, 0, 1, -2];
					}
				},
			},
			threaten: 1.6,
		},
		marktext: "戾",
		intro: {
			name: "暴戾",
			content: "mark",
		},
		group: ["xinfu_xionghuo_init", "xinfu_xionghuo_damage", "xinfu_xionghuo_effect"],
		subSkill: {
			init: {
				audio: "xinfu_xionghuo",
				trigger: {
					global: "phaseBefore",
					player: "enterGame",
				},
				filter(event, player) {
					if (player.countMark("xinfu_xionghuo") >= 3) {
						return false;
					}
					return event.name != "phase" || game.phaseNumber == 0;
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					player.addMark("xinfu_xionghuo", 3 - player.countMark("xinfu_xionghuo"));
				},
			},
			damage: {
				audio: "xinfu_xionghuo",
				trigger: { source: "damageBegin1" },
				filter(event, player) {
					return event.player.countMark("xinfu_xionghuo") > 0 && event.player != player;
				},
				forced: true,
				locked: false,
				logTarget: "player",
				async content(event, trigger, player) {
					trigger.num++;
				},
			},
			effect: {
				audio: "xinfu_xionghuo",
				trigger: { global: "phaseUseBegin" },
				filter(event, player) {
					return event.player.countMark("xinfu_xionghuo") > 0 && event.player != player;
				},
				line: false,
				forced: true,
				locked: false,
				logTarget: "player",
				async content(event, trigger, player) {
					trigger.player.removeMark("xinfu_xionghuo", trigger.player.countMark("xinfu_xionghuo"));
					const num = get.rand(0, 2);
					switch (num) {
						case 0: {
							player.line(trigger.player, "fire");
							await trigger.player.damage("fire");
							trigger.player.addTempSkill("xinfu_xionghuo_disable");
							trigger.player.markAuto("xinfu_xionghuo_disable", [player]);
							break;
						}
						case 1: {
							player.line(trigger.player, "water");
							await trigger.player.loseHp();
							trigger.player.addMark("xinfu_xionghuo_low", 1, false);
							trigger.player.addTempSkill("xinfu_xionghuo_low");
							break;
						}
						case 2: {
							player.line(trigger.player, "green");
							/*
							var card1=trigger.player.getCards('h').randomGet();
							var card2=trigger.player.getCards('e').randomGet();
							var list=[];
							if(card1) list.push(card1);
							if(card2) list.push(card2);
							if(list.length) player.gain(list,trigger.player,'giveAuto','bySelf');
							*/
							const cards = trigger.player.getGainableCards(player, "he");
							if (cards.length) {
								await player.gain(cards.randomGets(2), trigger.player, "giveAuto", "bySelf");
							}
							break;
						}
					}
					await game.delay();
				},
			},
			disable: {
				mod: {
					playerEnabled(card, player, target) {
						if (card.name == "sha" && player.getStorage("xinfu_xionghuo_disable").includes(target)) {
							return false;
						}
					},
				},
				charlotte: true,
				onremove: true,
				mark: true,
				marktext: "禁",
				intro: { content: "不能对$使用【杀】" },
			},
			low: {
				mod: {
					maxHandcard(player, num) {
						return num - player.countMark("xinfu_xionghuo_low");
					},
				},
				charlotte: true,
				onremove: true,
				mark: true,
				marktext: "减",
				intro: { content: "手牌上限-#" },
			},
		},
	},
	xinfu_shajue: {
		audio: 2,
		trigger: { global: "dying" },
		filter(event, player) {
			if (event.player == player) {
				return false;
			}
			const bool1 = !player.hasSkill("xinfu_xionghuo") || player.countMark("xinfu_xionghuo") < 3;
			const bool2 = event.player.hp < 0 && get.itemtype(event.parent.cards) == "cards" && event.parent.cards.some(card => get.position(card, true) == "o");
			return bool1 || bool2;
		},
		forced: true,
		async content(event, trigger, player) {
			if (!player.hasSkill("xinfu_xionghuo") || player.countMark("xinfu_xionghuo") < 3) {
				player.addMark("xinfu_xionghuo", 1);
			}
			if (trigger.player.hp < 0 && get.itemtype(trigger.parent.cards) === "cards" && trigger.parent.cards.some(card => get.position(card, true) === "o")) {
				player.gain({ cards: trigger.parent.cards.filter(card => get.position(card, true) === "o"), animate: "gain2" });
			}
		},
		ai: {
			combo: "xinfu_xionghuo",
		},
	},
};

export const translate = {
	caoying_basic: "基本",
	caoying_trick: "锦囊",
	caoying_equip: "装备",
	caoying_basic_bg: "基本",
	caoying_trick_bg: "锦囊",
	caoying_equip_bg: "装备",
	xinfu_lingren: "凌人",
	xinfu_lingren_info: `出牌阶段限一次，当你使用【杀】或伤害类普通锦囊牌指定目标后，你可以猜测其中的一个目标的手牌中是否有基本牌，锦囊牌或装备牌。若你猜中的项目数：≥1，此牌对该角色的伤害+1；≥2，你摸两张牌；≥3，你获得技能${get.poptip("new_rejianxiong")}${get.poptip("rexingshang")}直到你的下回合开始。`,
	xinfu_fujian: "伏间",
	xinfu_fujian_info: "锁定技，结束阶段，你观看一名随机的其他角色的随机X张手牌（X为场上手牌最少的角色的手牌数）。",
	xinfu_xionghuo: "凶镬",
	xinfu_xionghuo_info: "游戏开始时，你获得3个“暴戾”标记（标记上限为3）。出牌阶段，你可以交给一名其他角色一个“暴戾”标记。当你对有“暴戾”标记的其他角色造成伤害时，此伤害+1。有“暴戾”标记的其他角色的出牌阶段开始时，其移去所有“暴戾”标记并随机执行一项：1.受到1点火焰伤害且本回合不能对你使用【杀】；2.失去1点体力且本回合手牌上限-1；3.你随机获得其两张牌。",
	xinfu_shajue: "杀绝",
	xinfu_shajue_info: "锁定技，其他角色进入濒死状态时，你获得一个“暴戾”标记。然后若其体力值小于0，你获得使其进入濒死状态的牌。",
	caoying: "曹婴",
	ollingren: "凌人",
	ollingren_info: `每回合限一次，当你使用【杀】或伤害锦囊牌时，你可以猜测其中一个目标的手牌中是否有基本牌、锦囊牌或装备牌，若至少猜对：一项，本回合你下次对其伤害+1；两项，此牌不计入次数且你摸两张牌；三项，你获得${get.poptip("new_rejianxiong")}${get.poptip("rexingshang")}直到你下回合开始。`,
	olfujian: "伏间",
	olfujian_info: "锁定技，准备阶段和结束阶段，你随机观看一名手牌数不为唯一最多的其他角色的手牌。",
	"#xinfu_lingren1": "敌势已缓，休要走了老贼！",
	"#xinfu_lingren2": "精兵如炬，困龙难飞！",
	"#xinfu_fujian1": "兵者，诡道也。",
	"#xinfu_fujian2": "粮资军备，一览无遗。",
	"#caoying:die": "曹魏天下存，魂归故土安……",
	"#lingren_jianxiong1": "且收此弩箭，不日奉还。",
	"#lingren_xingshang1": "此刀枪军械，尽归我有。",
};

export const characterTitle = {
	caoying: "龙城凤鸣",
};

export const characterIntro = {
	caoying: "曹婴是在电影《三国志之见龙卸甲》中登场的虚拟人物，由李美琪饰演。曹婴是曹操的孙女，弓马娴熟，文武双全，深得曹操的用兵之道及心术。于凤鸣山一战中担任魏军大都督阻止诸葛亮北伐并因罗平安的告密而全歼关兴、张苞、赵云率领的蜀军部队。",
};

export const rank = "am";

export const rarity = "legend";
