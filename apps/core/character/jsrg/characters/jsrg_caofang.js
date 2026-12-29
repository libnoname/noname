import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_caofang: {
		sex: "male",
		group: "wei",
		hp: 3,
		maxHp: 4,
		skills: ["jsrgzhaotu", "jsrgjingju", "jsrgweizhui"],
		isZhugong: true,
	},
};

export const skill = {
	//曹芳
	jsrgzhaotu: {
		enable: "chooseToUse",
		viewAs: { name: "lebu" },
		position: "hes",
		round: 1,
		viewAsFilter(player) {
			return player.countCards("hes");
		},
		filterCard(card, player) {
			return get.color(card) == "red" && get.type2(card) != "trick";
		},
		onuse(result, player) {
			player.tempBanSkill("jsrgzhaotu", null, false);
			const next = result.targets[0].insertPhase();
			next.skill = "jsrgzhaotu";
			result.targets[0]
				.when({
					player: "phaseBegin",
				})
				.filter(evt => evt.skill == "jsrgzhaotu")
				.step(async (event, trigger, player) => {
					player.addTempSkill("jsrgzhaotu_handcard");
					player.addMark("jsrgzhaotu_handcard", 2, false);
				});
		},
		subSkill: {
			handcard: {
				intro: {
					content(storage, player) {
						return "手牌上限-" + storage;
					},
				},
				charlotte: true,
				onremove: true,
				mod: {
					maxHandcard(player, num) {
						return num - player.countMark("jsrgzhaotu_handcard");
					},
				},
			},
		},
		ai: {
			order: 5,
			result: {
				target(player, target) {
					let dis = 0.5 - 0.75 * target.needsToDiscard(2, null, true);
					if (dis > 0) {
						return dis;
					}
					if (player.hasSkill("jsrgjingju") && player.hasZhuSkill("jsrgweizhui") && get.attitude(player, target) > 0) {
						return game.countPlayer(current => {
							if (current === player || current === target || current.group !== "wei") {
								return false;
							}
							return player.hasZhuSkill("jsrgweizhui", current) && get.attitude(player, current) > 0;
						});
					}
					return dis;
				},
			},
		},
	},
	jsrgjingju: {
		enable: "chooseToUse",
		filter(event, player) {
			if (event.type == "wuxie" || event.jsrgjingju) {
				return false;
			}
			if (
				!player.canMoveCard(
					null,
					false,
					game.filterPlayer(i => i != player),
					player,
					card => {
						if (card.cards) {
							return get.position(card.cards[0]) == "j";
						}
						return get.position(card) == "j";
					}
				)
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
				return ui.create.dialog("惊惧", [vcards, "vcard"], "hidden");
			},
			check(button) {
				let player = _status.event.player;
				if (get.event().getParent().type != "phase") {
					return 1;
				}
				return (
					get.player().getUseValue({ name: button.link[2], nature: button.link[3] }) +
					game.countPlayer(current => {
						if (current === player || current.group !== "wei") {
							return false;
						}
						return player.hasZhuSkill("jsrgweizhui", current) && get.attitude(player, current) > 0;
					})
				);
			},
			backup(links, player) {
				return {
					filterCard: () => false,
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
						isCard: true,
					},
					log: false,
					selectCard: -1,
					async precontent(event, trigger, player) {
						const result = await player
							.moveCard({
								prompt: "惊惧：将其他角色判定区里的牌移动至你的判定区",
								sourceTargets: game.filterPlayer(current => current !== player),
								aimTargets: [player],
								filter(card) {
									if ("cards" in card) {
										return get.position(card.cards[0]) === "j";
									}
									return get.position(card) === "j";
								},
							})
							.set("logSkill", "jsrgjingju")
							.forResult();

						if (!result.bool) {
							const parent = event.getParent();
							if (parent != null) {
								parent.jsrgjingju = true;
								parent.goto(0);
								delete parent.openskilldialog;
							}
							return;
						}

						await game.delayx();
					},
				};
			},
			prompt(links, player) {
				return "选择" + get.translation(links[0][3] || "") + "【" + get.translation(links[0][2]) + "】的目标";
			},
		},
		ai: {
			order() {
				const player = get.player(),
					event = _status.event;
				if (
					player.canMoveCard(null, false, game.filterPlayer(), player, card => {
						return get.position(card) == "j";
					})
				) {
					if (event.type == "dying") {
						if (event.filterCard({ name: "tao" }, player, event)) {
							return 0.5;
						}
					} else {
						if (event.filterCard({ name: "tao" }, player, event) || event.filterCard({ name: "shan" }, player, event)) {
							return 4;
						}
						if (event.filterCard({ name: "sha" }, player, event)) {
							return 2.9;
						}
					}
				}
				return 0;
			},
			save: true,
			respondSha: true,
			respondShan: true,
			skillTagFilter(player, tag, arg) {
				return player.canMoveCard(null, false, game.filterPlayer(), player, card => {
					return get.position(card) == "j";
				});
			},
			result: {
				player(player) {
					if (get.event().type == "dying") {
						return get.attitude(player, get.event().dying);
					}
					return 1;
				},
			},
		},
	},
	jsrgweizhui: {
		trigger: { global: "phaseJieshuBegin" },
		zhuSkill: true,
		direct: true,
		filter(event, player) {
			return player != event.player && event.player.group == "wei" && event.player.isIn() && player.hasZhuSkill("jsrgweizhui", event.player);
		},
		async content(event, trigger, player) {
			const { bool, cards } = await trigger.player
				.chooseCard(`是否响应${get.translation(player)}的主公技【危坠】？`, "将一张黑色手牌当【过河拆桥】对其使用", (card, player) => {
					if (get.color(card) != "black") {
						return false;
					}
					return player.canUse(get.autoViewAs({ name: "guohe" }, [card]), get.event().target);
				})
				.set("target", player)
				.set("ai", card => {
					if (get.effect(get.event().target, get.autoViewAs({ name: "guohe" }, [card]), player) <= 0) {
						return 0;
					}
					return 7 - get.value(card);
				})
				.forResult();
			if (bool) {
				trigger.player.logSkill("jsrgweizhui", player);
				trigger.player.useCard(get.autoViewAs({ name: "guohe" }, cards), cards, player);
			}
		},
	},
};

export const translate = {
	jsrg_caofang: "合曹芳",
	jsrg_caofang_prefix: "合",
	jsrgzhaotu: "诏图",
	jsrgzhaotu_info: "每轮限一次。你可以将一张红色非锦囊牌当【乐不思蜀】使用，然后当前回合结束后，目标执行一个手牌上限-2的额外回合。",
	jsrgjingju: "惊惧",
	jsrgjingju_info: "当你需要使用任意一种基本牌时，你可以将其他角色判定区里的一张牌移动至你的判定区，视为你使用之。",
	jsrgweizhui: "危坠",
	jsrgweizhui_info: "主公技，其他魏势力角色的结束阶段，其可以将一张黑色手牌当【过河拆桥】对你使用。",
};

export const characterTitle = {
	jsrg_caofang: "引狼入庙",
};

export const rank = "d";

export const rarity = "rare";
