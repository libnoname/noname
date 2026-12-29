import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_zhugeguo: {
		sex: "female",
		group: "shu",
		hp: 3,
		skills: ["twqirang", "twyuhua"],
		names: "诸葛|果",
		dieAudios: ["zhugeguo"],
		clans: ["琅琊诸葛氏"],
	},
};

export const skill = {
	//诸葛果
	twqirang: {
		audio: "qirang",
		trigger: { player: "equipEnd" },
		frequent: true,
		async content(event, trigger, player) {
			const card = get.cardPile(card => get.type2(card) === "trick");
			if (card) {
				await player.gain({
					cards: [card],
					animate: "gain2",
					gaintag: ["twqirang"],
				});
				player.addTempSkill("twqirang_use");
				player.addTempSkill("twqirang_clear", ["phaseZhunbeiAfter", "phaseDrawAfter", "phaseUseAfter", "phaseDiscardAfter", "phaseJieshuAfter", "phaseAfter"]);
			}
		},
		ai: {
			effect: {
				target(card, player, target, current) {
					if (get.type(card) === "equip" && !get.cardtag(card, "gifts")) {
						return [1, 3];
					}
				},
			},
		},
		subSkill: {
			clear: {
				charlotte: true,
				onremove(player) {
					player.removeGaintag("twqirang");
				},
			},
			use: {
				audio: "qirang",
				trigger: { player: "useCard2" },
				forced: true,
				filter(event, player) {
					if (get.type2(event.card) !== "trick") {
						return false;
					}
					return player.hasHistory("lose", evt => {
						if ((evt.relatedEvent || evt.getParent()) !== event) {
							return false;
						}
						return Object.values(evt.gaintag_map).some(gaintags => gaintags.includes("twqirang"));
					});
				},
				async content(event, trigger, player) {
					game.log(trigger.card, "不可被响应");
					trigger.directHit.addArray(game.players);
					const info = get.info(trigger.card);
					if (info.allowMultiple === false || !trigger.targets) {
						return;
					}
					if (!info.multitarget && !game.hasPlayer(current => !trigger.targets.includes(current) && lib.filter.targetEnabled2(trigger.card, player, current))) {
						return;
					}
					const targetResult = await player
						.chooseTarget({
							prompt: get.prompt("twqirang"),
							prompt2: `为${get.translation(trigger.card)}增加或减少一个目标`,
							filterTarget: (card, player, target) => {
								if (trigger.targets.includes(target)) {
									return true;
								}
								return lib.filter.targetEnabled2(trigger.card, player, target);
							},
							ai: target => get.effect(target, trigger.card, player, player) * (trigger.targets.includes(target) ? -1 : 1),
						})
						.forResult();
					if (!targetResult.bool) {
						return;
					}
					if (!event.isMine() && !event.isOnline()) {
						await game.delayx();
					}
					event.targets = targetResult.targets;
					player.line(event.targets);
					if (trigger.targets.includes(event.targets[0])) {
						trigger.targets.removeArray(event.targets);
					} else {
						trigger.targets.addArray(event.targets);
					}
				},
				mod: {
					targetInRange(card, player, target) {
						if (!card.cards) {
							return;
						}
						for (const i of card.cards) {
							if (i.hasGaintag("twqirang")) {
								return true;
							}
						}
					},
				},
			},
		},
	},
	twyuhua: {
		audio: "yuhua",
		frequent: true,
		trigger: {
			player: "loseAfter",
			global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		filter(event, player) {
			if (player == _status.currentPhase) {
				return false;
			}
			if (event.name == "gain" && player == event.player) {
				return false;
			}
			var evt = event.getl(player);
			if (!evt || !evt.cards2 || !evt.cards2.length) {
				return false;
			}
			for (var i of evt.cards2) {
				if (get.type(i, null, player) != "basic") {
					return true;
				}
			}
			return false;
		},
		async content(event, trigger, player) {
			let num = 0,
				evt = trigger.getl(player);
			for (let i of evt.cards2) {
				if (get.type(i, null, player) != "basic" && num < 5) {
					num++;
				}
			}
			await player.chooseToGuanxing(num);
			const result = await player
				.chooseBool("羽化：是否摸" + get.cnNumber(num) + "张牌？")
				.set("frequentSkill", "twyuhua")
				.forResult();
			if (result.bool) {
				await player.draw(num);
			}
		},
		mod: {
			ignoredHandcard(card, player) {
				if (get.type(card) != "basic") {
					return true;
				}
			},
			cardDiscardable(card, player, name) {
				if (name == "phaseDiscard" && get.type(card) != "basic") {
					return false;
				}
			},
		},
	},
};

export const translate = {
	tw_zhugeguo: "TW诸葛果",
	tw_zhugeguo_prefix: "TW",
	twqirang: "祈禳",
	twqirang_info: "当有装备牌进入你的装备区时，你可以从牌堆中获得一张锦囊牌，你本阶段使用此牌无距离限制且不可被响应，且当你使用此牌时，你可以为这张牌增加或减少一个目标。",
	twyuhua: "羽化",
	twyuhua_info: "锁定技。①你的非基本牌不计入手牌上限。②当你于回合外失去牌后，若其中有非基本牌，你可以卜算X，然后你可以摸X张牌（X为其中非基本牌数且至多为5）。",
};

export const characterTitle = {
	tw_zhugeguo: "仙池起舞",
};

export const rank = "am";

export const rarity = "epic";
