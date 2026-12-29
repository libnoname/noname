import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	shibao: {
		sex: "male",
		group: "jin",
		hp: 4,
		skills: ["zhuosheng"],
	},
};

export const skill = {
	zhuosheng: {
		audio: 2,
		trigger: { player: "useCard2" },
		locked: false,
		init(player) {
			player.addSkill("zhuosheng_count");
			if (game.phaseNumber > 0) {
				const handCards = player.getCards("h");
				const allHistory = player.getAllHistory();
				let cards = [];
				for (let i = allHistory.length - 1; i >= 0; i--) {
					for (const gainEvent of allHistory[i].gain) {
						cards.addArray(gainEvent.cards);
					}
					if (allHistory[i].isRound) {
						break;
					}
				}
				cards = cards.filter(card => handCards.includes(card));
				if (cards.length) {
					player.addGaintag(cards, "zhuosheng");
				}
			}
		},
		onremove(player) {
			player.removeSkill("zhuosheng_count");
			player.removeGaintag("zhuosheng");
		},
		mod: {
			targetInRange(card, player) {
				if (get.type(card) !== "basic") {
					return;
				}
				if (!(game.online ? player === _status.currentPhase : player.isPhaseUsing())) {
					return;
				}
				if (get.number(card) === "unsure" || card.cards?.every(card => card.hasGaintag("zhuosheng"))) {
					return true;
				}
			},
			cardUsable(card, player) {
				if (get.mode() === "guozhan" || get.type(card) !== "basic") {
					return;
				}
				if (!(game.online ? player === _status.currentPhase : player.isPhaseUsing())) {
					return;
				}
				if (get.number(card) === "unsure" || card.cards?.every(card => card.hasGaintag("zhuosheng"))) {
					return Infinity;
				}
			},
			aiOrder(player, card, num) {
				if (get.itemtype(card) === "card" && card.hasGaintag("zhuosheng") && get.type(card) === "basic") {
					return num - 0.1;
				}
			},
		},
		filter(event, player) {
			if (!lib.skill.zhuosheng.filterx(event, player)) {
				return false;
			}
			if (get.type(event.card) !== "trick") {
				return false;
			}
			if (event.targets && event.targets.length > 0) {
				return true;
			}
			const info = get.info(event.card);
			if (info.allowMultiple === false) {
				return false;
			}
			if (event.targets && !info.multitarget) {
				if (game.hasPlayer(current => !event.targets.includes(current) && lib.filter.targetEnabled2(event.card, player, current) && lib.filter.targetInRange(event.card, player, current))) {
					return true;
				}
			}
			return false;
		},
		filterx(event, player) {
			if (!player.isPhaseUsing()) {
				return false;
			}
			return player.hasHistory("lose", evt => {
				if ((evt.relatedEvent || evt.getParent()) !== event) {
					return false;
				}
				return Object.values(evt.gaintag_map).flat().includes("zhuosheng");
			});
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt("zhuosheng"),
					prompt2: `为${get.translation(trigger.card)}增加或减少一个目标`,
					filterTarget(_card, _player, target) {
						const { player, card, targets } = get.event();
						if (targets.includes(target) && targets.length > 1) {
							return true;
						}
						return !targets.includes(target) && lib.filter.targetEnabled2(card, player, target);
					},
					ai(target) {
						const event = get.event();
						const { player, card, targets } = event;
						return get.effect(target, card, player, player) * (targets.includes(target) ? -1 : 1);
					},
				})
				.set("card", trigger.card)
				.set("targets", trigger.targets)
				.forResult();
		},
		logTarget: "targets",
		async content(event, trigger, player) {
			if (!event.isMine() && !event.isOnline()) {
				await game.delayx();
			}
			if (trigger.targets.includes(event.targets[0])) {
				trigger.targets.removeArray(event.targets);
			} else {
				trigger.targets.addArray(event.targets);
			}
		},
		group: ["zhuosheng_equip", "zhuosheng_silent"],
		subfrequent: ["equip"],
		subSkill: {
			equip: {
				audio: "zhuosheng",
				trigger: { player: "useCard" },
				filter(event, player) {
					return get.type(event.card) === "equip" && lib.skill.zhuosheng.filterx(event, player);
				},
				frequent: true,
				prompt2: "你可以摸一张牌",
				async content(event, trigger, player) {
					await player.draw();
				},
			},
			silent: {
				trigger: { player: "useCard1" },
				silent: true,
				firstDo: true,
				filter(event, player) {
					return get.mode() !== "guozhan" && get.type(event.card) === "basic" && lib.skill.zhuosheng.filterx(event, player) && event.addCount !== false;
				},
				async content(event, trigger, player) {
					if (trigger.addCount !== false) {
						trigger.addCount = false;
						const stat = trigger.player.getStat().card;
						const name = trigger.card.name;
						if (typeof stat[name] === "number") {
							stat[name]--;
						}
					}
				},
			},
			count: {
				trigger: {
					player: "gainBegin",
					global: "roundStart",
				},
				silent: true,
				filter(event, player) {
					if (event.name === "gain") {
						return event.getParent(2).name !== "zhuosheng_equip";
					}
					return game.roundNumber > 1;
				},
				async content(event, trigger, player) {
					if (trigger.name == "gain") {
						trigger.gaintag.add("zhuosheng");
					} else {
						player.removeGaintag("zhuosheng");
					}
				},
			},
		},
	},
};

export const translate = {
	shibao: "石苞",
	zhuosheng: "擢升",
	zhuosheng_info: `出牌阶段内：①你使用本轮内得到的基本牌时无次数和距离限制。②你使用本轮内获得的普通锦囊牌选择目标后，可令此牌的目标数+1或-1。③你使用本轮内得到的装备牌时可以摸一张牌（以此法得到的牌不能触发此技能）。`,
	zhuosheng_info_guozhan: `出牌阶段内：①你使用本轮内得到的基本牌时无距离限制。②你使用本轮内获得的普通锦囊牌选择目标后，可令此牌的目标数+1或-1。③你使用本轮内得到的装备牌时可以摸一张牌（以此法得到的牌不能触发此技能）。`,
	"#zhuosheng1": "才经世务，干用之绩。",
	"#zhuosheng2": "器量之远，当至公辅。",
	"#shibao:die": "寒门出身，难以擢升……",
};

export const characterTitle = {
	shibao: "乐陵郡公",
};

export const characterIntro = {
	shibao: "石苞（？～273年），字仲容，渤海南皮（今河北省南皮县）人。三国时曹魏至西晋重要将领，西晋开国功臣。西晋建立后，历任大司马、侍中、司徒等职，封乐陵郡公，卒后谥号为“武”。",
};

export const rank = "b";

export const rarity = "rare";
