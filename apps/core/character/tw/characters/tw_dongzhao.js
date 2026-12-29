import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_dongzhao: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["twmiaolve", "twyingjia"],
	},
};

export const skill = {
	dz_mantianguohai: {
		mod: {
			ignoredHandcard(card, player) {
				if (get.name(card) == "dz_mantianguohai") {
					return true;
				}
			},
			cardDiscardable(card, player, name) {
				if (name == "phaseDiscard" && get.name(card) == "dz_mantianguohai") {
					return false;
				}
			},
		},
	},
	twmiaolve: {
		audio: 2,
		trigger: {
			global: "phaseBefore",
			player: ["enterGame", "damageEnd"],
		},
		filter(event, player) {
			if (event.name == "damage") {
				return event.num > 0;
			}
			return event.name != "phase" || game.phaseNumber == 0;
		},
		getIndex(event, player) {
			return event.num || 1;
		},
		async cost(event, trigger, player) {
			if (trigger.name == "damage") {
				const list = ["dz_mantianguohai"];
				list.addArray(get.zhinangs());
				const result = await player
					.chooseButton([get.prompt(event.skill), [list, "vcard"]])
					.set("ai", button => {
						const player = get.player();
						if (button.link[2] == "dz_mantianguohai" && player.countCards("hs", "dz_mantianguohai") < 2) {
							return 10;
						} else if (player.countCards("hs", button.link[2]) == 1) {
							return 4 + get.value({ name: button.link[2] });
						}
						return get.value({ name: button.link[2] });
					})
					.forResult();
				event.result = {
					bool: result?.bool,
					cost_data: result?.links,
				};
			} else {
				event.result = { bool: true };
			}
		},
		async content(event, trigger, player) {
			if (trigger.name == "damage") {
				const name = event.cost_data[0][2];
				if (name == "dz_mantianguohai") {
					if (!lib.inpile.includes("dz_mantianguohai")) {
						lib.inpile.add("dz_mantianguohai");
					}
					if (!_status.dz_mantianguohai_suits) {
						_status.dz_mantianguohai_suits = lib.suit.slice(0);
					}
					if (_status.dz_mantianguohai_suits.length) {
						await player.gain(game.createCard2("dz_mantianguohai", _status.dz_mantianguohai_suits.randomRemove(), 5), "gain2");
					} else {
						const card = get.cardPile(card => card.name == name);
						if (card) {
							await player.gain(card, "gain2");
						}
					}
					await player.draw();
				} else {
					const card = get.cardPile(card => card.name == name);
					if (card) {
						await player.gain(card, "gain2");
					}
				}
			} else {
				if (!lib.inpile.includes("dz_mantianguohai")) {
					lib.inpile.add("dz_mantianguohai");
				}
				if (!_status.dz_mantianguohai_suits) {
					_status.dz_mantianguohai_suits = lib.suit.slice(0);
				}
				const list = _status.dz_mantianguohai_suits.randomRemove(2).map(i => game.createCard2("dz_mantianguohai", i, 5));
				if (list.length) {
					await player.gain(list, "gain2", "log");
				}
			}
		},
	},
	twyingjia: {
		audio: 2,
		trigger: { global: "phaseEnd" },
		skillAnimation: true,
		animationColor: "wood",
		init(player, skill) {
			player.addSkill(skill + "_mark");
		},
		onremove(player, skill) {
			player.removeSkill(skill + "_mark");
		},
		filter(event, player) {
			if (
				!player.countCards("h", card => {
					if (_status.connectMode) {
						return true;
					}
					return lib.filter.cardDiscardable(card, player);
				})
			) {
				return false;
			}
			let bool = false;
			const history = player.getHistory("useCard"),
				map = {};
			for (const evt of history) {
				if (get.type2(evt.card) == "trick") {
					if (!map[evt.card.name]) {
						map[evt.card.name] = true;
					} else {
						bool = true;
						break;
					}
				}
			}
			return bool;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCardTarget({
					prompt: get.prompt(event.skill),
					prompt2: "弃置一张手牌并令一名角色进行一个额外回合",
					filterCard: lib.filter.cardDiscardable,
					filterTarget: true,
					ai1(card) {
						if (card.name == "dz_mantianguohai") return 0.1;
						return 10 - get.value(card);
					},
					ai2(target) {
						if (target.hasJudge("lebu")) {
							return -1;
						}
						const player = get.player();
						if (get.attitude(player, target) > 4) {
							return get.threaten(target) / Math.sqrt(target.hp + 1) / Math.sqrt(target.countCards("h") + 1);
						}
						return -1;
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
				cards,
			} = event;
			await player.discard({ cards });
			target.insertPhase();
		},
		ai: {
			effect: {
				player(card, player, target) {
					let bool = false;
					const history = player.getHistory("useCard"),
						map = {};
					if (history.length) {
						for (const evt of history) {
							if (get.type2(evt.card) == "trick") {
								if (!map[evt.card.name]) {
									map[evt.card.name] = true;
								} else {
									bool = true;
									break;
								}
							}
						}
						if (bool && get.type(card) == "trick" && player == _status.currentPhase) {
							if (!player.needsToDiscard() || card.name == "dz_mantianguohai") {
								return "zeroplayertarget";
							}
						}
					}
				},
			},
		},
		subSkill: {
			mark: {
				charlotte: true,
				init(player, skill) {
					const history = player.getHistory("useCard"),
						map = {};
					if (!history.length) {
						return;
					}
					let num = 0;
					for (const i of history) {
						if (get.type2(i.card) == "trick") {
							if (!map[i.card.name]) {
								if (num == 0) {
									num = 1;
								}
								map[i.card.name] = true;
							} else {
								num = 2;
							}
						}
					}
					if (num > 0) {
						player.addTip(skill, `${get.translation(skill)} ${num}`, "phaseAfter");
					}
				},
				onremove(player, skill) {
					player.removeTip(skill);
				},
				silent: true,
				popup: false,
				firstDo: true,
				trigger: { player: "useCard" },
				filter(event, player) {
					return get.type2(event.card) == "trick";
				},
				async content(event, trigger, player) {
					const history = player.getHistory("useCard"),
						map = {};
					let num = 0;
					for (const i of history) {
						if (get.type2(i.card) == "trick") {
							if (!map[i.card.name]) {
								map[i.card.name] = true;
								if (num == 0) {
									num = 1;
								}
							} else {
								num = 2;
							}
						}
					}
					player.addTip(event.name, `${get.translation(event.name)} ${num}`, "phaseAfter");
				},
			},
		},
	},
};

export const translate = {
	tw_dongzhao: "TW董昭",
	tw_dongzhao_prefix: "TW",
	twmiaolve: "妙略",
	twmiaolve_info: `游戏开始时，你获得两张${get.poptip("dz_mantianguohai")}。当你受到1点伤害后，你可选择：①获得一张${get.poptip("dz_mantianguohai")}并摸一张牌。②获得一张${get.poptip("rule_zhinang")}。`,
	twyingjia: "迎驾",
	twyingjia_info: "一名角色的回合结束时，若你本回合内使用过两张或更多的同名锦囊牌，则你可弃置一张手牌并令一名角色进行一个额外回合。",
	dz_mantianguohai: "瞒天过海",
	dz_mantianguohai_info: "此牌不计入拥有者的手牌上限。出牌阶段，对一至两名区域内有牌的其他角色使用。你获得目标角色区域内的一张牌，然后依次交给每名目标角色各一张牌。",
	"#twmiaolve1": "智者通权达变，以解临近之难。",
	"#twmiaolve2": "依吾计而行，此患乃除耳。",
	"#twyingjia1": "行非常之事，乃有非常之功，愿将军三思。",
	"#twyingjia2": "将军今留匡弼，事势不便，惟移驾幸许耳。",
	"#tw_dongzhao:die": "为曹公助画方略，实昭之幸也……",
};

export const characterTitle = {
	tw_dongzhao: "陈筹定势",
};

export const rank = "s";

export const rarity = "legend";
