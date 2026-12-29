import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	wujing: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["heji", "liubing"],
	},
};

export const skill = {
	//吴景流兵
	liubing: {
		audio: 2,
		trigger: { player: "useCard1" },
		forced: true,
		filter(event, player) {
			if (event.card.name !== "sha" || !event.cards || !event.cards.length) {
				return false;
			}
			let evt = event.getParent("phaseUse");
			return evt && evt.player === player && player.getHistory("useCard", evt2 => evt2.card.name === "sha" && evt2.cards && evt2.cards.length && evt2.getParent("phaseUse") === evt).indexOf(event) === 0;
		},
		async content(event, trigger, player) {
			game.log(player, "将", trigger.card, "的花色改为", "#y♦");
			trigger.card.suit = "diamond";
			trigger.card.color = "red";
		},
		group: "liubing_gain",
		subSkill: {
			gain: {
				trigger: { global: "useCardAfter" },
				forced: true,
				audio: "liubing",
				filter(event, player) {
					return event.player !== player && event.card.isCard && event.card.name === "sha" && get.color(event.card) === "black" && event.cards.filterInD().length > 0 && event.player.isPhaseUsing() && !event.player.hasHistory("sourceDamage", evt => evt.card === event.card);
				},
				logTarget: "player",
				async content(event, trigger, player) {
					await player.gain(trigger.cards.filterInD(), "gain2");
				},
			},
		},
	},
	//那个男人的舅舅
	heji: {
		audio: 2,
		trigger: { global: "useCardAfter" },
		direct: true,
		locked: false,
		filter(event, player) {
			if (event.targets.length !== 1 || event.targets[0] === player || event.targets[0].isDead()) {
				return false;
			}
			if (event.card.name !== "juedou" && (event.card.name !== "sha" || get.color(event.card) !== "red")) {
				return false;
			}
			if (_status.connectMode && player.countCards("h") > 0) {
				return true;
			}
			return player.hasSha() || player.hasUsableCard("juedou");
		},
		clearTime: true,
		async content(event, trigger, player) {
			await player
				.chooseToUse(
					(card, player, event, ...args) => {
						let name = get.name(card);
						if (name !== "sha" && name !== "juedou") {
							return false;
						}
						return lib.filter.cardEnabled(card, player, event, ...args);
					},
					`合击：是否对${get.translation(trigger.targets[0])}使用一张【杀】或【决斗】？`
				)
				.set("logSkill", "heji")
				.set("complexSelect", true)
				.set("filterTarget", (card, player, target, ...args) => {
					if (target !== _status.event.sourcex && !ui.selected.targets.includes(_status.event.sourcex)) {
						return false;
					}
					return lib.filter.targetEnabled(card, player, target, ...args);
				})
				.set("sourcex", trigger.targets[0])
				.set("addCount", false);
		},
		group: "heji_gain",
		subSkill: {
			gain: {
				trigger: { player: "useCard" },
				forced: true,
				popup: false,
				filter(event, player) {
					return event.card.isCard && event.getParent(2).name === "heji";
				},
				async content(event, trigger, player) {
					const card = get.cardPile2(card => get.color(card, false) === "red", "random");
					if (card) {
						await player.gain(card, "gain2");
					}
				},
			},
		},
		mod: {
			aiOrder(player, card, num) {
				if (get.name(card, player) === "sha" && get.color(card, player) === "red") {
					return num + 0.6 * (_status.event.name === "chooseToUse" && player.hasHistory("useCard", evt => evt.card.name === "sha" && evt.cards.length === 1) ? 1 : -1);
				}
			},
		},
	},
	//始计篇·智
	refubi: {
		audio: "fubi",
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		filter(event, player) {
			return event.name !== "phase" || game.phaseNumber === 0;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2("refubi"),
					filterTarget: lib.filter.notMe,
					ai(target) {
						return 1 + get.attitude(_status.event.player, target);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			target.addMark("refubi", 1);
		},
		intro: {
			content(info, player) {
				let str = "已获得“辅弼”标记";
				if (player.storage.refubi_effect0) {
					str = `${str}；本回合使用【杀】的次数上限+${player.storage.refubi_effect0}`;
				}
				if (player.storage.refubi_effect1) {
					str = `${str}；本回合的0手牌上限+${player.storage.refubi_effect1 * 3}`;
				}
				return str;
			},
		},
		marktext: "弼",
		group: "refubi_buff",
		subSkill: {
			buff: {
				trigger: { global: "phaseZhunbeiBegin" },
				filter(event, player) {
					return event.player !== player && event.player.hasMark("refubi");
				},
				async cost(event, trigger, player) {
					const target = trigger.player;
					const name = get.translation(target);
					const result = await player
						.chooseControl({
							controls: ["cancel2"],
							choiceList: [`令${name}本回合使用【杀】的次数上限+1`, `令${name}本回合的手牌上限+3`],
							ai() {
								const player = _status.event.player;
								const target = _status.event.getTrigger().player;
								if (get.attitude(player, target) <= 0) {
									return "cancel2";
								}
								if (!target.hasJudge("lebu") && target.countCards("h", card => get.name(card, target) === "sha" && target.hasValueTarget(card)) > target.getCardUsable("sha")) {
									return 0;
								}
								return 1;
							},
						})
						.forResult();
					event.result = {
						bool: result.control !== "cancel2",
						targets: [target],
						cost_data: {
							skill: `refubi_effect${result.index}`,
						},
					};
				},
				async content(event, trigger, player) {
					const target = trigger.player;
					const { skill } = event.cost_data;
					target.addTempSkill(skill);
					target.addMark(skill, 1, false);
					game.log(target, ["本回合使用【杀】的次数上限+1", "本回合的手牌上限+3"][result.index]);
				},
			},
			effect0: {
				onremove: true,
				mod: {
					cardUsable(card, player, num) {
						if (card.name === "sha") {
							return num + player.countMark("refubi_effect0");
						}
					},
				},
			},
			effect1: {
				onremove: true,
				mod: {
					maxHandcard(player, num) {
						return num + 3 * player.countMark("refubi_effect1");
					},
				},
			},
		},
	},
	rezuici: {
		audio: "zuici",
		enable: "chooseToUse",
		filter(event, player) {
			if (event.type === "phase" || (event.type === "dying" && player === event.dying)) {
				return player.isDamaged() && player.hasCards("e");
			}
			return false;
		},
		chooseButton: {
			dialog(event, player) {
				return ui.create.dialog("###罪辞###选择废除一个有牌的装备栏，然后回复2点体力，并可移动“辅弼”标记。");
			},
			chooseControl(event, player) {
				const list = [];
				for (let i = 1; i < 6; i++) {
					if (player.getEquips(i).length > 0) {
						list.push(`equip${i}`);
					}
				}
				list.push("cancel2");
				return list;
			},
			check(event, player) {
				if (player.hp > 1 && player.getDamagedHp() < 2) {
					return "cancel2";
				}
				const cards = player.getCards("e").sort((a, b) => get.value(a) - get.value(b));
				const sub = get.subtype(cards[0], false);
				if (player.hp < 1) {
					return sub;
				}
				const val = get.value(cards[0]);
				if (val < 0) {
					return sub;
				}
				return val < 4 ? sub : "cancel2";
			},
			backup(result) {
				const next = get.copy(lib.skill.rezuicix);
				next.position = result.control;
				return next;
			},
		},
		ai: {
			order: 2.7,
			result: {
				player: 1,
			},
			save: true,
			skillTagFilter(player, tag, arg) {
				return player === arg;
			},
		},
	},
	rezuicix: {
		audio: "zuici",
		sourceSkill: "rezuici",
		async content(event, trigger, player) {
			await player.disableEquip(lib.skill.rezuici_backup.position);
			await player.recover(2);
			let hasRefubi = false;
			let hasTarget = false;
			for (const current of game.players) {
				if (current.hasMark("refubi")) {
					hasRefubi = true;
				} else if (current !== player) {
					hasTarget = true;
				}
				if (hasRefubi && hasTarget) {
					break;
				}
			}
			if (!hasRefubi || !hasTarget) {
				return;
			}
			const result = await player
				.chooseTarget({
					prompt: "是否转移“辅弼”标记？",
					filterTarget(card, player, target) {
						return target !== player && !target.hasMark("refubi");
					},
					ai(target) {
						const player = get.player();
						const attitude = get.attitude(player, target);
						return Math.min(attitude, attitude - get.event().preatt);
					},
				})
				.set(
					"preatt",
					get.attitude(
						player,
						game.findPlayer(current => current.hasMark("refubi"))
					)
				)
				.forResult();
			if (!result.bool) {
				return;
			}
			const target = result.targets[0];
			player.line(target, "group");
			for (const current of game.filterPlayer()) {
				const num = current.countMark("refubi");
				if (num) {
					current.removeMark("refubi", 1, false);
				}
			}
			target.addMark("refubi", 1);
		},
		ai: {
			result: {
				player: 1,
			},
		},
	},
	reshengxi: {
		audio: "shengxi",
		audioname: ["feiyi"],
		trigger: { player: "phaseJieshuBegin" },
		frequent: true,
		preHidden: true,
		filter(event, player) {
			return !player.getHistory("sourceDamage").length;
		},
		async content(event, trigger, player) {
			await player.draw(2);
		},
	},
};

export const translate = {
	reshengxi: "生息",
	reshengxi_info: "结束阶段，若你于本回合内未造成过伤害，则你可摸两张牌。",
	refubi: "辅弼",
	refubi_info: "游戏开始时，你可令一名其他角色获得“辅弼”标记。有“辅弼”标记的角色的准备阶段开始时，你可选择一项：①令其本回合使用【杀】的次数上限+1。②令其本回合的手牌上限+3。",
	rezuici: "罪辞",
	rezuici_backup: "罪辞",
	rezuici_info: "出牌阶段，或当你处于濒死状态时，你可以废除一个有牌的装备栏并回复2点体力，然后可以移动“辅弼”标记。",
	wujing: "吴景",
	heji: "合击",
	heji_info: "当有角色使用的【决斗】或红色【杀】结算完成后，若此牌对应的目标数为1，则你可以对相同的目标使用一张【杀】或【决斗】（无距离和次数限制）。若你以此法使用的牌不为转化牌，则你从牌堆中随机获得一张红色牌。",
	liubing: "流兵",
	liubing_info: "锁定技。①你于出牌阶段使用的第一张非虚拟【杀】的花色视为♦。②其他角色于其出牌阶段内使用的非转化黑色【杀】结算结束后，若此【杀】未造成伤害，则你获得之。",
	"#heji1": "你我合势而击之，区区贼寇岂会费力？",
	"#heji2": "伯符！今日之战，务必全力攻之！",
	"#liubing1": "尔等流寇，亦可展吾军之勇。",
	"#liubing2": "流寇不堪大用，勤加操练可为精兵。",
	"#wujing:die": "贼寇未除，奈何吾身先丧……",
};

export const characterTitle = {
	wujing: "助吴征战",
};

export const characterIntro = {
	wujing: "吴景，本吴郡吴县（今江苏苏州）人，后迁居吴郡钱塘（今浙江杭州），孙坚妻子吴夫人（武烈皇后）之弟，孙策和孙权的舅舅，东汉末年将领。吴景因追随孙坚征伐有功，被任命为骑都尉。袁术上表举荐吴景兼任丹杨太守，讨伐前任太守周昕，占据丹杨。后遭扬州刺史刘繇逼迫，再度依附袁术，袁术任用他为督军中郎将，与孙贲共同进击樊能等人。又在秣陵攻打笮融、薛礼。袁术与刘备争夺徐州时，任吴景为广陵太守。建安二年（197年），吴景放弃广陵东归孙策，孙策任他为丹杨太守。朝廷使者吴景为扬武将军，郡守之职照旧。建安八年（203年），吴景死于任上。",
};

export const rank = "bp";

export const rarity = "rare";
