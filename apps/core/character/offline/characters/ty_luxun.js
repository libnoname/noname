import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ty_luxun: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["tyqianshou", "tytanlong", "tyxibei"],
		clans: ["吴郡陆氏"],
	},
};

export const skill = {
	//陆逊
	tyqianshou: {
		mark: true,
		zhuanhuanji: true,
		marktext: "☯",
		intro: {
			content(storage) {
				if (storage) {
					return "其他角色的回合开始时，若其体力值大于你，或其未处于横置状态，你可令其展示并交给你一张牌，若此牌不为黑色，你失去1点体力。";
				}
				return "其他角色的回合开始时，若其体力值大于你，或其未处于横置状态，你可展示并交给其一张红色牌，本回合你不能使用手牌且你与其不能成为牌的目标。";
			},
		},
		trigger: {
			global: "phaseBegin",
		},
		filter(event, player) {
			if (event.player === player) {
				return false;
			}
			if (event.player.hp <= player.hp && event.player.isLinked()) {
				return false;
			}
			if (player.storage.tyqianshou) {
				return event.player.countCards("he");
			}
			return player.countCards("he", { color: "red" });
		},
		async cost(event, trigger, player) {
			if (player.storage.tyqianshou) {
				event.result = await player
					.chooseBool(get.prompt2(event.skill, trigger.player))
					.set("choice", get.attitude(player, trigger.player) > 0 || player.hp > 1)
					.forResult();
			} else {
				event.result = await player
					.chooseCard(get.prompt2(event.skill, trigger.player), "he", card => get.color(card) === "red")
					.set(
						"canGive",
						(() => {
							const att = get.attitude(player, trigger.player) > 0;
							if (trigger.player.hp >= 3) {
								return att;
							}
							if (trigger.player.countCards("h") < 4) {
								return att;
							}
							return false;
						})()
					)
					.set("ai", card => {
						if (get.event().canGive) {
							return 6 - get.value(card);
						}
						return 0;
					})
					.forResult();
			}
			event.result.targets = [trigger.player];
		},
		async content(event, trigger, player) {
			player.changeZhuanhuanji(event.name);
			if (player.storage[event.name]) {
				await player.showCards(`${get.translation(player)}发动了【谦守】`, event.cards);
				await player.give(event.cards, event.targets[0]);
				player.addTempSkill("tyqianshou_use");
				for (const target of [player].concat(event.targets)) {
					target.addTempSkill("tyqianshou_target");
				}
			} else {
				const target = event.targets[0];
				const result = await target
					.chooseCard("he", true, `交给${get.translation(player)}一张牌，若不为黑色其失去1点体力`)
					.set("att", get.attitude(target, player))
					.set("ai", card => {
						const att = _status.event.att;
						let val = 7 - get.value(card);
						if (get.color(card) === "black") {
							val += att;
						}
						return val;
					})
					.forResult();
				await target.showCards(`${get.translation(player)}发动了【谦守】`, result.cards);
				await target.give(result.cards, player);
				if (!player.getHistory("gain", evt => evt?.cards?.includes(result.cards[0]) && evt.getParent(event.name) === event).length) {
					return;
				}
				if (get.color(result.cards[0]) !== "black") {
					await player.loseHp();
				}
			}
		},
		subSkill: {
			use: {
				mark: true,
				marktext: '<span style="text-decoration: line-through;">谦</span>',
				mod: {
					cardEnabled2(card) {
						if (get.position(card) === "h") {
							return false;
						}
					},
				},
				charlotte: true,
				intro: {
					content: "不能使用或打出手牌",
				},
			},
			target: {
				charlotte: true,
				mark: true,
				marktext: '<span style="text-decoration: line-through;">守</span>',
				intro: { content: "本回合无法成为牌的目标" },
				mod: { targetEnabled: () => false },
			},
		},
	},
	tytanlong: {
		enable: "phaseUse",
		usable(skill, player) {
			return 1 + game.countPlayer(current => current.isLinked());
		},
		filter(event, player) {
			return game.hasPlayer(current => player.canCompare(current));
		},
		filterTarget(event, player, target) {
			return player.canCompare(target);
		},
		async content(event, trigger, player) {
			const { target } = event;
			const next = player.chooseToCompare(target);
			if (get.attitude(player, target) > 0) {
				next.set("small", true);
			}
			const result = await next.forResult();
			if (result.tie) {
				return;
			}
			const winner = result.bool ? player : target;
			const card = result[result.bool ? "target" : "player"];
			if (winner?.isIn() && card && [card].filterInD("d")) {
				let bool = get.attitude(winner, player) > 0;
				if (winner.getUseValue(card) >= 4) {
					bool = true;
				}
				const result2 = await winner
					.chooseBool(`是否获得${get.translation(card)}并视为对自己使用一张【铁索连环】？`)
					.set("choice", bool)
					.forResult();
				if (!result2.bool) {
					return;
				}
				await winner.gain(card, "gain2");
				const cardx = { name: "tiesuo", isCard: true };
				if (winner.canUse(cardx, winner)) {
					await winner.useCard(cardx, winner);
				}
			}
		},
		ai: {
			order: 7,
			result: {
				target(player, target) {
					return get.effect(target, { name: "tiesuo" }, target, target);
				},
			},
		},
	},
	tyxibei: {
		trigger: {
			global: ["gainAfter", "loseAsyncAfter"],
		},
		getIndex(event, player) {
			if (!event.getg) {
				return [];
			}
			return game
				.filterPlayer(current => {
					if (current === player) {
						return false;
					}
					if (event.name === "gain") {
						return event.getg(current)?.length && event.notFromCardpile;
					}
					return event.getg(current)?.some(card => card.original !== "c");
				})
				.sortBySeat();
		},
		logTarget(event, player, name, target) {
			return target;
		},
		frequent: true,
		async content(event, trigger, player) {
			await player.draw("nodelay");
			if (!player.isPhaseUsing()) {
				return;
			}
			const result = await player
				.chooseCard("h", "是否展示一张锦囊牌，令此牌视为【火烧连营】？", card => get.type2(card) === "trick")
				.set("ai", card => {
					const player = get.player();
					if (player.getUseValue("huogong") > 0) {
						return 6 - get.value(card);
					}
					return 0;
				})
				.forResult();
			if (!result.bool) {
				return;
			}
			game.broadcastAll(cards => {
				cards.forEach(card => card.addGaintag("tyxibei"));
			}, result.cards);
			player.addTempSkill("tyxibei_viewAs");
		},
		group: "tyxibei_record",
		subSkill: {
			record: {
				trigger: { global: "gainBefore" },
				direct: true,
				filter(event, player) {
					if (player === event.player) {
						return false;
					}
					if (event.cards?.length) {
						if (event.getParent().name === "draw") {
							return false;
						}
						for (const card of event.cards) {
							if (get.position(card) !== "c" || (!get.position(card) && card.original !== "c")) {
								return true;
							}
						}
					}
					return false;
				},
				async content(event, trigger, player) {
					trigger.notFromCardpile = true;
				},
			},
			viewAs: {
				mod: {
					cardname(card, player) {
						if (card.hasGaintag("tyxibei")) {
							return "lx_huoshaolianying";
						}
					},
				},
				charlotte: true,
				onremove(player) {
					player.removeGaintag("tyxibei");
				},
			},
		},
	},
};

export const translate = {
	ty_luxun: "桃陆逊",
	ty_luxun_prefix: "桃",
	tyqianshou: "谦守",
	tyqianshou_info: "转换技，其他角色的回合开始时，若其体力值大于你，或其未处于横置状态，阳：你可展示并交给其一张红色牌，本回合你不能使用手牌且你与其不能成为牌的目标；阴：你可令其展示并交给你一张牌，若此牌不为黑色，你失去1点体力。",
	tytanlong: "探龙",
	tytanlong_info: "出牌阶段限X次，你可以与一名角色进行拼点。若如此做，拼点赢的角色可以获得另一名拼点角色的拼点牌，然后其视为对自己使用一张【铁索连环】（X为横置角色数+1）。",
	tyxibei: "袭惫",
	tyxibei_info: "当其他角色从牌堆外获得牌后，你可以摸一张牌；若此时为你的出牌阶段，你可展示一张锦囊牌并令此牌本回合视为【火烧连营】直到离开你的手牌区。",
};

export const dynamicTranslate = {
	tyqianshou(player) {
		const bool = player.storage.tyqianshou;
		let yang = "你可展示并交给其一张红色牌，本回合你不能使用手牌且你与其不能成为牌的目标",
			yin = "你可令其展示并交给你一张牌，若此牌不为黑色，你失去1点体力";
		if (bool) {
			yin = `<span class='bluetext'>${yin}</span>`;
		} else {
			yang = `<span class='firetext'>${yang}</span>`;
		}
		let start = "转换技，其他角色的回合开始时，若其体力值大于你，或其未处于横置状态，",
			end = "。";
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
};

export const characterTitle = {
	ty_luxun: "社稷心膂",
};

export const rank = "bp";

export const rarity = "epic";
