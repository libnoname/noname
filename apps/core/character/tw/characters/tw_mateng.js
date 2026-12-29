import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_mateng: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["mashu", "twxiongzheng", "twluannian"],
		isZhugong: true,
	},
};

export const skill = {
	//马腾
	twxiongzheng: {
		audio: 2,
		onremove: true,
		trigger: { global: "roundStart" },
		filter(event, player) {
			return game.hasPlayer(target => !player.getStorage("twxiongzheng").includes(target));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt(event.skill), "选择一名未选择过的角色，称为“雄争”角色", (card, player, target) => {
					return !player.getStorage("twxiongzheng").includes(target);
				})
				.set("ai", target => {
					var player = _status.event.player,
						att = get.attitude(player, target);
					if (game.roundNumber <= 1 && player.hasUnknown()) {
						return 0;
					}
					return -att;
				})
				.forResult();
		},
		async content(event, trigger, player) {
			var target = event.targets[0];
			player.markAuto("twxiongzheng", [target]);
			player.storage.twxiongzheng_target = target;
			player.addTempSkill("twxiongzheng_mark", "roundStart");
			target.addTempSkill("twxiongzheng_threaten", "roundStart");
			await game.delayx();
		},
		subSkill: {
			mark: {
				charlotte: true,
				onremove(player, skill) {
					delete player.storage[skill];
					delete player.storage.twxiongzheng_target;
				},
				intro: { content: "$参与了〖雄争〗的争斗" },
				trigger: { global: "damage" },
				filter(event, player) {
					return event.player == player.storage.twxiongzheng_target && get.itemtype(event.source) == "player";
				},
				direct: true,
				firstDo: true,
				async content(event, trigger, player) {
					player.markAuto("twxiongzheng_mark", [trigger.source]);
				},
				group: "twxiongzheng_effect",
			},
			threaten: {
				charlotte: true,
				mark: true,
				intro: { content: "本轮〖雄争〗目标" },
				ai: { threaten: 10 },
			},
			effect: {
				charlotte: true,
				audio: "twxiongzheng",
				trigger: { global: "roundEnd" },
				filter(event, player) {
					const sha = new lib.element.VCard({ name: "sha", isCard: true });
					return game.hasPlayer(target => player.getStorage("twxiongzheng_mark").includes(target) || player.canUse(sha, target, false));
				},
				async cost(event, trigger, player) {
					const target = player.storage.twxiongzheng_target;
					if (!target) {
						return;
					}
					const sha = new lib.element.VCard({ name: "sha", isCard: true });
					const list = game.filterPlayer(target => player.getStorage("twxiongzheng_mark").includes(target));
					const list2 = game.filterPlayer(target => !list.includes(target) && player.canUse(sha, target, false));
					let choiceList = [
						["sha", `视为对任意名本轮未对${get.translation(target)}造成过伤害的角色依次使用一张【杀】`],
						["draw", `令任意名本轮对${get.translation(target)}造成过伤害的角色摸两张牌`],
					];
					if (list2.length) {
						choiceList[0][1] += `（${get.translation(list2)}）`;
					}
					if (list.length) {
						choiceList[1][1] += `（${get.translation(list)}）`;
					}
					const result = await player
						.chooseButtonTarget({
							createDialog: ["雄争：你可以选择一项", [choiceList, "textbutton"]],
							list2,
							list,
							filterButton(button) {
								const link = button.link;
								const { list, list2 } = get.event();
								if (link == "sha") {
									return list2.length > 0;
								}
								return list.length > 0;
							},
							filterTarget(card, player, target) {
								if (!ui.selected.buttons.length) {
									return false;
								}
								const link = ui.selected.buttons[0].link;
								const { list, list2 } = get.event();
								if (link == "sha") {
									return list2.includes(target);
								}
								return list.includes(target);
							},
							selectTarget: [1, Infinity],
							complexSelect: true,
							ai1(button) {
								const { player, list, list2 } = get.event();
								const link = button.link;
								const eff1 = list2.reduce((acc, target) => {
										const eff = get.effect(target, { name: "sha" }, player, player);
										if (eff > 0) {
											return acc + eff;
										}
										return acc;
									}, 0),
									eff2 = list.reduce((acc, target) => {
										const eff = get.effect(target, { name: "draw" }, player, player);
										if (eff > 0) {
											return acc + eff;
										}
										return acc;
									}, 0);
								if (eff2 > eff1 && link == "draw") {
									return 2;
								}
								if (eff1 > 0 && link == "sha") {
									return 1;
								}
								return 0;
							},
							ai2(target) {
								const link = ui.selected.buttons[0]?.link,
									player = get.player(),
									att = get.attitude(player, target);
								if (!link) {
									return 0;
								}
								return get.effect(target, { name: link }, player, player);
							},
						})
						.forResult();
					event.result = {
						bool: result.bool,
						targets: result.targets,
						cost_data: result.links,
					};
				},
				async content(event, trigger, player) {
					const goon = event.cost_data[0] === "sha";
					const targets = event.targets.sortBySeat();
					player.line(targets);
					if (goon) {
						const sha = new lib.element.VCard({ name: "sha", isCard: true });
						for (const target of targets) {
							if (!target.isIn() || !player.canUse(sha, target, false)) {
								continue;
							}
							await player.useCard(sha, target, false);
						}
					} else {
						await game.asyncDraw(targets, 2);
						await game.delayx();
					}
				},
			},
		},
	},
	twluannian: {
		audio: 2,
		global: "twluannian_global",
		zhuSkill: true,
		subSkill: {
			global: {
				audio: "twluannian",
				enable: "phaseUse",
				usable: 1,
				forceaudio: true,
				onChooseToUse(event) {
					if (!game.online) {
						var num = 1;
						game.countPlayer2(current => {
							var history = current.actionHistory;
							for (var i = history.length - 1; i >= 0; i--) {
								for (var evt of history[i].useSkill) {
									if (evt.skill == "twluannian_global") {
										num++;
									}
								}
								if (history[i].isRound) {
									break;
								}
							}
						});
						event.set("twluannian_num", num);
					}
				},
				filter(event, player) {
					if (!event.twluannian_num) {
						return false;
					}
					return (
						player.group == "qun" &&
						player.countCards("he") >= event.twluannian_num &&
						game.hasPlayer(function (current) {
							var target = current.storage.twxiongzheng_target;
							return target && target.isIn() && current != player && current.hasZhuSkill("twluannian", player);
						})
					);
				},
				filterCard: true,
				position: "he",
				prompt() {
					var player = _status.event.player;
					var num = _status.event.twluannian_num;
					var list = game
						.filterPlayer(function (current) {
							return current.hasZhuSkill("twluannian", player);
						})
						.map(i => i.storage.twxiongzheng_target)
						.sortBySeat();
					return "弃置" + get.cnNumber(num) + "张牌，对" + get.translation(list) + (list.length > 1 ? "中的一人" : "") + "造成1点伤害";
				},
				selectCard() {
					return _status.event.twluannian_num;
				},
				complexSelect: true,
				complexCard: true,
				filterTarget(card, player, target) {
					return game
						.filterPlayer(function (current) {
							return current.hasZhuSkill("twluannian", player);
						})
						.map(i => i.storage.twxiongzheng_target)
						.includes(target);
				},
				selectTarget() {
					return game
						.filterPlayer(function (current) {
							return current.hasZhuSkill("twluannian", _status.event.player);
						})
						.map(i => i.storage.twxiongzheng_target)
						.filter(i => i && i.isIn()).length > 1
						? 1
						: -1;
				},
				check(card) {
					return 6 - get.value(card);
				},
				async content(event, trigger, player) {
					const { target } = event;
					target.damage();
				},
				ai: {
					order: 7,
					result: {
						target(player, target) {
							return get.damageEffect(target, player, target);
						},
					},
					expose: 0.25,
				},
			},
		},
		ai: {
			combo: "twxiongzheng",
		},
	},
};

export const translate = {
	tw_mateng: "TW马腾",
	tw_mateng_prefix: "TW",
	twxiongzheng: "雄争",
	twxiongzheng_info: "每轮开始时，你可以选择一名未以此法选择过的角色，称为“雄争”角色。若如此做，本轮结束时，你可以选择一项：1.视为对任意名本轮内未对“雄争”角色造成过伤害的角色依次使用一张【杀】；2.令任意名本轮对“雄争”角色造成过伤害的角色摸两张牌。",
	twluannian: "乱年",
	twluannian_info: `主公技，其他群势力角色的出牌阶段限一次。其可以弃置X张牌并对“雄争”角色造成1点伤害（X为所有角色于本轮发动${get.poptip("twluannian")}的次数+1）。`,
	"#twxiongzheng1": "凶年荒岁，当兴乱自保！",
	"#twxiongzheng2": "天下大势，分分合合。",
	"#twluannian1": "西凉男儿，怀天下之志！",
	"#twluannian2": "金戈铁马，争乱世之雄！",
	"#tw_mateng:die": "皇叔，剩下的就靠你了……",
};

export const characterTitle = {
	tw_mateng: "驰骋西陲",
};

export const rank = "ap";

export const rarity = "legend";
