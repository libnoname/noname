import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xin_quancong: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["sbyaoming"],
	},
};

export const skill = {
	//全琮
	sbyaoming: {
		init(player, skill) {
			const history = game.getAllGlobalHistory("everything", evt => evt.name == "sbyaoming_backup" && evt.player == player);
			if (history.length) {
				const index = history.at(-1).index;
				player.addTip(skill, `${get.translation(skill)} ${index == 0 ? "弃牌" : "摸牌"}`);
			}
			const num = lib.skill[skill].beginMarkCount;
			player.addCharge(num, false);
		},
		onremove(player, skill) {
			player.removeTip(skill);
		},
		getNum(player, target) {
			let att = get.attitude(player, target),
				eff = [0, 0];
			const hs = player.countCards("h"),
				ht = target.countCards("h");
			if (hs >= ht) {
				eff[0] = get.effect(target, { name: "draw" }, player, player);
				if (player.storage.sbyaoming_status == 0) {
					eff[0] *= 1.2;
				}
			}
			if (hs <= ht && player != target && target.hasDiscardableCards(player, "he")) {
				eff[1] = get.effect(target, { name: "guohe_copy2" }, player, player);
				if (player.storage.sbyaoming_status == 1) {
					eff[1] *= 1.2;
				}
			}
			return eff;
		},
		audio: 2,
		beginMarkCount: 2,
		chargeSkill: 4,
		enable: "phaseUse",
		filter(event, player) {
			return player.countCharge() > 0;
		},
		chooseButton: {
			dialog(event, player) {
				const num = player.storage.sbyaoming_status;
				const list = [
					["discard", "弃置一名手牌数不小于你的其他角色的一张牌"],
					["draw", "令一名手牌数不大于你的角色摸一张牌"],
				];
				if (typeof num == "number") {
					list[1 - num][1] += "（选择此项可获得蓄力值）";
				}
				const dialog = ui.create.dialog(`邀名：你可以消耗1点蓄力值并…`, [list, "textbutton"], "hidden");
				return dialog;
			},
			filter(button, player) {
				if (button.link === "discard") {
					return game.hasPlayer(current => current != player && current.hasDiscardableCards(player, "he") && current.countCards("h") >= player.countCards("h"));
				}
				return true;
			},
			check(button) {
				const player = get.player();
				const link = button.link;
				const list = game.filterPlayer().map(current => [current, get.info("sbyaoming").getNum(player, current)]);
				const draw = Math.max(...list.map(item => item[1][0]));
				const discard = Math.max(...list.map(item => item[1][1]));
				const choice = draw >= discard ? "draw" : "discard";
				if (link == choice) {
					return 10;
				}
				return 0;
			},
			backup(links, player) {
				const backup = get.copy(lib.skill["sbyaoming_backup"]);
				backup.link = links[0];
				return backup;
			},
			prompt(links, player) {
				const link = links[0];
				return `###邀名###消耗1点蓄力值并${link == "discard" ? "弃置一名手牌数不小于你的其他角色的一张牌" : "令一名手牌数不大于你的角色摸一张牌"}`;
			},
		},
		ai: {
			order(item, player) {
				if (
					game.hasPlayer(current => {
						const num = Math.max.apply(Math, get.info("sbyaoming").getNum(player, current));
						return num > 0;
					})
				) {
					return 7.1;
				}
				return 0.1;
			},
			result: { player: 1 },
		},
		group: ["sbyaoming_damage"],
		subSkill: {
			backup: {
				audio: "sbyaoming",
				filterCard: () => false,
				selectCard: -1,
				filterTarget(card, player, target) {
					const link = lib.skill.sbyaoming_backup.link;
					if (link === "discard") {
						return target != player && target.hasDiscardableCards(player, "he") && target.countCards("h") >= player.countCards("h");
					}
					return target.countCards("h") <= player.countCards("h");
				},
				async content(event, trigger, player) {
					const link = lib.skill.sbyaoming_backup.link;
					const index = link === "discard" ? 0 : 1;
					event.index = index;
					player.addTip("sbyaoming", `${get.translation("sbyaoming")} ${index == 0 ? "弃牌" : "摸牌"}`);
					player.removeCharge();
					const { target } = event;
					if (link === "discard") {
						await player.discardPlayerCard(target, true, "he");
					} else if (link === "draw") {
						await target.draw();
					}
					if (typeof player.storage.sbyaoming_status == "number" && index != player.storage.sbyaoming_status && player.countCharge(true)) {
						player.addCharge();
						delete player.storage.sbyaoming_status;
					} else {
						player.storage.sbyaoming_status = index;
					}
					player.markSkill("sbyaoming");
				},
				ai: {
					result: {
						player(player, target) {
							switch (lib.skill.sbyaoming_backup.link) {
								case "discard": {
									let eff = get.effect(target, { name: "guohe_copy2" }, player, player);
									if (player.storage.sbyaoming_status == 1) {
										eff *= 1.2;
									}
									return eff;
								}
								case "draw": {
									let eff = get.effect(target, { name: "draw" }, player, player);
									if (player.storage.sbyaoming_status == 0) {
										eff *= 1.2;
									}
									return eff;
								}
							}
						},
					},
				},
			},
			damage: {
				audio: "sbyaoming",
				trigger: { player: "damageEnd" },
				direct: true,
				async content(event, trigger, player) {
					if (player.countCharge(true)) {
						// 手杀不记录发动
						// player.logSkill(event.name);
						player.addCharge(trigger.num);
						await game.delayx();
					}
					if (!player.countCharge()) {
						return;
					}
					const num = player.storage.sbyaoming_status;
					const list = [
						["discard", "弃置一名手牌数不小于你的其他角色的一张牌"],
						["draw", "令一名手牌数不大于你的角色摸一张牌"],
					];
					if (typeof num == "number") {
						list[1 - num][1] += "（选择此项可获得蓄力值）";
					}
					const result = await player
						.chooseButtonTarget({
							createDialog: ["邀名：你可以消耗1点蓄力值并…", [list, "textbutton"]],
							filterButton(button, player) {
								if (button.link === "discard") {
									return game.hasPlayer(current => current != player && current.hasDiscardableCards(player, "he") && current.countCards("h") >= player.countCards("h"));
								}
								return true;
							},
							filterTarget(card, player, target) {
								if (!ui.selected.buttons.length) {
									return false;
								}
								const link = ui.selected.buttons[0].link;
								if (link === "discard") {
									return target != player && target.hasDiscardableCards(player, "he") && target.countCards("h") >= player.countCards("h");
								}
								return target.countCards("h") <= player.countCards("h");
							},
							ai1(button) {
								const player = get.player();
								const link = button.link;
								const list = game.filterPlayer().map(current => [current, get.info("sbyaoming").getNum(player, current)]);
								const draw = Math.max(...list.map(item => item[1][0]));
								const discard = Math.max(...list.map(item => item[1][1]));
								const choice = draw >= discard ? "draw" : "discard";
								if (link == choice) {
									return 10;
								}
								return 0;
							},
							ai2(target) {
								const { player, numx } = get.event();
								const link = ui.selected.buttons[0].link;
								switch (link) {
									case "discard": {
										let eff = get.effect(target, { name: "guohe_copy2" }, player, player);
										if (player.storage.sbyaoming_status == 1) {
											eff *= 1.2;
										}
										return eff;
									}
									case "draw": {
										let eff = get.effect(target, { name: "draw" }, player, player);
										if (player.storage.sbyaoming_status == 0) {
											eff *= 1.2;
										}
										return eff;
									}
									default: {
										return 0;
									}
								}
							},
						})
						.forResult();
					if (result?.links?.length && result.targets?.length) {
						const link = result.links[0];
						game.broadcastAll(link => {
							lib.skill.sbyaoming_backup.link = link;
						}, link);
						await player.useSkill("sbyaoming_backup", result.targets);
					}
				},
			},
		},
	},
};

export const translate = {
	xin_quancong: "手杀界全琮",
	xin_quancong_prefix: "手杀界",
	sbyaoming: "邀名",
	sbyaoming_info: "蓄力技（2/4）。①当你受到1点伤害后，你获得1点蓄力值。②出牌阶段或当你受到伤害后，你可消耗1点蓄力值并选择一项：⒈弃置一名手牌数不小于你的其他角色的一张牌。⒉令一名手牌数不大于你的角色摸一张牌。若你上次发动〖邀名②〗时未获得过蓄力值且你选择的选项和上次不同，则你获得1点蓄力值。",
	"#sbyaoming1": "山不让纤介，而成其危；海不辞丰盈，而成其邃。",
	"#sbyaoming2": "取上方可得中，取下则无所得矣。",
	"#xin_quancong:die": "吾逐名如筑室道谋，而是用终不溃于成……",
};

export const characterTitle = {
	xin_quancong: "慕势耀族",
};

export const rank = "bm";

export const rarity = "rare";
