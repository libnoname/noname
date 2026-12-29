import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_zhaoyun: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["jsrglonglin", "jsrgzhendan"],
	},
};

export const skill = {
	//赵云
	jsrglonglin: {
		audio: 2,
		trigger: {
			global: "useCardToPlayered",
		},
		usable: 1,
		filter(event, player) {
			if (event.player == player) {
				return false;
			}
			if (event.card.name != "sha") {
				return false;
			}
			return event.isFirstTarget && event.player.isPhaseUsing();
		},
		direct: true,
		async content(event, trigger, player) {
			const juedou = new lib.element.VCard({ name: "juedou", storage: { jsrglonglin: true }, isCard: true });
			const result = await player
				.chooseToDiscard(get.prompt2("jsrglonglin"), "he")
				.set("ai", card => {
					if (get.event().goon) {
						return 5 - get.value(card);
					}
					return 0;
				})
				.set(
					"goon",
					(trigger.player.canUse(juedou, player) ? Math.max(0, get.effect(player, juedou, trigger.player, trigger.player)) : 0) +
						trigger.targets
							.map(target => {
								return get.effect(target, trigger.card, trigger.player, player);
							})
							.reduce((p, c) => {
								return p + c;
							}, 0) <
						-4
				)
				.set("logSkill", ["jsrglonglin", trigger.player])
				.forResult();
			if (result.bool) {
				trigger.excluded.addArray(trigger.targets);
				await game.delayx();
				if (trigger.player.canUse(juedou, player)) {
					const result = await trigger.player
						.chooseBool(`是否视为对${get.translation(player)}使用一张【决斗】？`)
						.set("choice", get.effect(player, juedou, trigger.player, trigger.player) >= 0)
						.forResult();
					if (result.bool) {
						player.addTempSkill("jsrglonglin_source");
						trigger.player.useCard(juedou, player);
					}
				}
			}
		},
		subSkill: {
			source: {
				trigger: { source: "damageSource" },
				charlotte: true,
				forced: true,
				popup: false,
				filter(event, player) {
					return event.card && event.card.storage && event.card.storage.jsrglonglin;
				},
				async content(event, trigger, player) {
					player.line(trigger.player);
					trigger.player.addTempSkill("jsrglonglin_forbid", "phaseUseAfter");
				},
			},
			forbid: {
				mod: {
					cardEnabled(card, player) {
						if (!card.cards) {
							return;
						}
						if (card.cards.some(cardx => get.position(cardx) == "h")) {
							return false;
						}
					},
					cardSavable(card, player) {
						if (!card.cards) {
							return;
						}
						if (card.cards.some(cardx => get.position(cardx) == "h")) {
							return false;
						}
					},
				},
				charlotte: true,
				mark: true,
				intro: {
					content: "不能使用手牌",
				},
			},
		},
	},
	jsrgzhendan: {
		audio: 2,
		enable: ["chooseToUse", "chooseToRespond"],
		filter(event, player) {
			if (event.type == "wuxie") {
				return false;
			}
			if (
				!_status.connectMode &&
				!player.countCards("hs", card => {
					return get.type2(card) != "basic";
				})
			) {
				return false;
			}
			return get.inpileVCardList(info => {
				if (info[0] != "basic") {
					return false;
				}
				return event.filterCard(get.autoViewAs({ name: info[2], nature: info[3] }, "unsure"), player, event);
			}).length;
		},
		chooseButton: {
			dialog(event, player) {
				const vcards = get.inpileVCardList(info => {
					if (info[0] != "basic") {
						return false;
					}
					return event.filterCard(get.autoViewAs({ name: info[2], nature: info[3] }, "unsure"), player, event);
				});
				return ui.create.dialog("镇胆", [vcards, "vcard"]);
			},
			check(button) {
				if (get.event().getParent().type != "phase") {
					return 1;
				}
				return get.player().getUseValue({ name: button.link[2], nature: button.link[3] });
			},
			backup(links, player) {
				return {
					audio: "jsrgzhendan",
					popname: true,
					viewAs: { name: links[0][2], nature: links[0][3] },
					filterCard(card, player) {
						return get.type2(card) != "basic";
					},
					selectCard: 1,
					position: "hs",
				};
			},
			prompt(links, player) {
				return "将一张非基本手牌当" + (get.translation(links[0][3]) || "") + get.translation(links[0][2]) + "使用或打出";
			},
		},
		hiddenCard(player, name) {
			return get.type(name) == "basic" && player.countCards("hs") > 0;
		},
		ai: {
			respondSha: true,
			respondShan: true,
			skillTagFilter(player) {
				return player.countCards("hs") > 0;
			},
			order: 0.5,
			result: {
				player(player) {
					if (get.event().dying) {
						return get.attitude(player, get.event().dying);
					}
					return 1;
				},
			},
		},
		group: "jsrgzhendan_damage",
		subSkill: {
			backup: {},
			damage: {
				audio: "jsrgzhendan",
				trigger: {
					player: "damageEnd",
					global: "roundEnd",
				},
				filter(event, player) {
					if (event.name === "damage" && !player.isTempBanned("olzhendan")) {
						return true;
					}
					const history = _status.globalHistory;
					if (event.name !== "damage" || !history[history.length - 1].isRound) {
						for (let i = history.length - (event.name === "damage" ? 2 : 1); i >= 0; i--) {
							if (
								game.hasPlayer2(current => {
									const actionHistory = current.actionHistory[i];
									return actionHistory.isMe && !actionHistory.isSkipped;
								})
							) {
								return true;
							}
							if (history[i].isRound) {
								break;
							}
						}
					}
					return false;
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					const history = _status.globalHistory;
					let num = 0;
					if (trigger.name !== "damage" || !history[history.length - 1].isRound) {
						for (let i = history.length - (trigger.name === "damage" ? 2 : 1); i >= 0; i--) {
							game.hasPlayer2(current => {
								const actionHistory = current.actionHistory[i];
								return actionHistory.isMe && !actionHistory.isSkipped;
							}) && num++;
							if (num === 5 || history[i].isRound) {
								break;
							}
						}
					}
					num > 0 && (await player.draw(num));
					trigger.name === "damage" && player.tempBanSkill("jsrgzhendan", "roundStart");
				},
			},
		},
	},
};

export const translate = {
	jsrg_zhaoyun: "合赵云",
	jsrg_zhaoyun_prefix: "合",
	jsrglonglin: "龙临",
	jsrglonglin_info: "其他角色于其出牌阶段内首次使用【杀】指定第一个目标后，你可以弃置一张牌令此【杀】无效，然后其可以视为对你使用一张【决斗】，你以此法造成伤害后，其本阶段不能再使用手牌。",
	jsrgzhendan: "镇胆",
	jsrgzhendan_info: "①你可以将一张非基本手牌当任意基本牌使用或打出。②当你受到伤害后或每轮结束时，你摸X张牌并令该技能本轮失效（X为本轮所有角色执行过的回合数且至多为5）。",
	"#jsrglonglin1": "江山北望，熄天下烽火！",
	"#jsrglonglin2": "龙吟震九州，翼展蔽日月！",
	"#jsrgzhendan1": "匹马行南北，何暇问死生！",
	"#jsrgzhendan2": "纵千万人，吾往矣！",
	"#jsrg_zhaoyun:die": "北伐！北伐？北伐……",
};

export const characterTitle = {
	jsrg_zhaoyun: "北伐之柱",
};

export const rank = "d";

export const rarity = "rare";
