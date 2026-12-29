import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	clan_xuncai: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["clanlieshi", "clandianzhan", "clanhuanyin", "clandaojie"],
		clans: ["颍川荀氏"],
	},
};

export const skill = {
	//族荀采
	clanlieshi: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return !player.isDisabledJudge() || player.countCards("h", card => ["sha", "shan"].includes(get.name(card))) > 0;
		},
		chooseButton: {
			dialog(event, player) {
				var dialog = ui.create.dialog("烈誓：选择一项", "hidden");
				dialog.add([lib.skill.clanlieshi.choices.slice(), "textbutton"]);
				return dialog;
			},
			filter(button, player) {
				var link = button.link;
				if (link == "damage") {
					return !player.isDisabledJudge();
				}
				var num = player.countCards("h", link);
				return num > 0 && num == player.getDiscardableCards(player, "h").filter(i => get.name(i) == link).length;
			},
			check(button) {
				var player = _status.event.player;
				switch (button.link) {
					case "damage":
						if (get.damageEffect(player, player, player, "fire") >= 0) {
							return 10;
						}
						if (player.hp >= Math.max(2, 3 - player.getFriends().length) && game.countPlayer(current => get.attitude(player, current) < 0 && current.countCards("h", card => ["sha", "shan"].includes(get.name(card))))) {
							return 0.8 + Math.random();
						}
						return 0;
					case "shan":
						if (player.countCards("h", "shan") == 1) {
							return 8 + Math.random();
						}
						return 1 + Math.random();
					case "sha":
						if (player.countCards("h", "sha") == 1) {
							return 8 + Math.random();
						}
						return 0.9 + Math.random();
				}
			},
			backup(links) {
				var next = get.copy(lib.skill["clanlieshi_backupx"]);
				next.choice = links[0];
				return next;
			},
			prompt(links) {
				if (links[0] == "damage") {
					return "废除判定区并受到1点火焰伤害";
				}
				return "弃置所有【" + get.translation(links[0]) + "】";
			},
		},
		choices: [
			["damage", "废除判定区并受到1点火焰伤害"],
			["shan", "弃置所有【闪】"],
			["sha", "弃置所有【杀】"],
		],
		ai: {
			order(item, player) {
				if (!player) {
					return;
				}
				var eff = get.damageEffect(player, player, player, "fire"),
					disabled = !player.isDisabledJudge();
				if ((player.countCards("h", "sha") == 1 || player.countCards("h", "shan") == 1) && eff < 0 && !disabled) {
					return 8;
				} else if (eff >= 0 && !disabled) {
					return 5.8;
				}
				if (!disabled && !player.countCards("h", card => ["sha", "shan"].includes(get.name(card)))) {
					if ((!player.hasSkill("clanhuanyin") || !player.canSave(player)) && player.hp <= 1) {
						return 0;
					}
					if (player.canSave(player) && player.hp == 1 && player.countCards("h") <= 1) {
						return 2.6;
					}
					if (player.hp < Math.max(2, 3 - player.getFriends().length) || !game.countPlayer(current => get.attitude(player, current) < 0 && current.countCards("h", card => ["sha", "shan"].includes(get.name(card))))) {
						return 0;
					}
				}
				return 2.5;
			},
			expose: 0.2,
			result: { player: 1 },
		},
		subSkill: {
			backup: {},
			backupx: {
				audio: "clanlieshi",
				selectCard: -1,
				selectTarget: -1,
				filterCard: () => false,
				filterTarget: () => false,
				multitarget: true,
				async content(event, trigger, player) {
					const choice = lib.skill.clanlieshi_backup.choice;
					if (choice == "damage") {
						await player.damage("fire");
						if (!player.isDisabledJudge()) {
							player.disableJudge();
						}
					} else {
						const cards = player.getCards("h", choice);
						if (cards.length) {
							await player.discard(cards);
						}
					}

					if (!player.isIn() || !game.hasPlayer(current => current != player)) {
						return;
					}

					let result = await player
						.chooseTarget("烈誓：令一名其他角色选择另一项", lib.filter.notMe, true)
						.set("ai", target => {
							const player = _status.event.player;
							const chosen = _status.event.getParent().choice;
							const att = get.attitude(player, target);
							if (chosen == "damage") {
								if (att > 0) {
									return 0;
								}
								return -att / 2 + target.countCards("h", card => ["sha", "shan"].includes(get.name(card)));
							}
							return get.damageEffect(target, player, player, "fire");
						})
						.set("choice", choice)
						.forResult();

					if (!result.bool) {
						return;
					}

					const target = result.targets[0];
					player.line(target, "fire");

					const list = [];
					let choiceList = lib.skill.clanlieshi.choices.slice();
					choiceList = choiceList.map((link, ind, arr) => {
						let text = link[1];
						let ok = true;
						if (arr[ind][0] == choice) {
							text += "（" + get.translation(player) + "已选）";
							ok = false;
						}
						if (ind == 0) {
							if (target.isDisabledJudge()) {
								ok = false;
							}
						} else if (ind > 0) {
							const name = ind == 1 ? "shan" : "sha";
							if (!target.countCards("h", name)) {
								ok = false;
							}
						}
						if (!ok) {
							text = '<span style="opacity:0.5">' + text + "</span>";
						} else {
							list.push("选项" + get.cnNumber(ind + 1, true));
						}
						return text;
					});

					if (!list.length) {
						game.log(target, "没有能执行的选项");
						return;
					}

					result = await target
						.chooseControl(list)
						.set("choiceList", choiceList)
						.set("ai", () => {
							const controls = _status.event.controls.slice();
							const player = _status.event.player;
							const user = _status.event.getParent().player;
							if (controls.length == 1) {
								return controls[0];
							}
							if (controls.includes("选项一") && get.damageEffect(player, user, player, "fire") >= 0) {
								return "选项一";
							}
							if (controls.includes("选项一") && player.hp <= 2 && player.countCards("h", card => ["sha", "shan"].includes(get.name(card))) <= 3) {
								controls.remove("选项一");
							}
							if (controls.length == 1) {
								return controls[0];
							}
							if (player.getCards("h", "sha").reduce((p, c) => p + get.value(c, player), 0) > player.getCards("h", "sha").reduce((p, c) => p + get.value(c, player), 0)) {
								if (controls.includes("选项三")) {
									return "选项三";
								}
							} else if (controls.includes("选项二")) {
								return "选项二";
							}
							return controls.randomGet();
						})
						.forResult();

					if (result.control == "选项一") {
						if (!target.isDisabledJudge()) {
							target.disableJudge();
						}
						await target.damage("fire");
					} else {
						const cards = target.getCards("h", result.control == "选项二" ? "shan" : "sha");
						if (cards.length) {
							await target.discard(cards);
						}
					}
				},
			},
		},
	},
	clandianzhan: {
		audio: 2,
		intro: {
			content: "已使用过的花色：$",
			onunmark: true,
		},
		trigger: { player: "useCardAfter" },
		forced: true,
		filter(event, player) {
			if (!lib.suit.includes(get.suit(event.card))) {
				return false;
			}
			const suit = get.suit(event.card);
			if (player.getRoundHistory("useCard", evt => get.suit(evt.card) == suit).indexOf(event) != 0) {
				return false;
			}
			return (event.targets && event.targets.length == 1 && !event.targets[0].isLinked()) || player.hasCard(card => get.suit(card) == get.suit(event.card) && player.canRecast(card), "h");
		},
		async content(event, trigger, player) {
			let linked = false;
			let recasted = false;

			if (trigger.targets && trigger.targets.length === 1 && !trigger.targets[0].isLinked()) {
				await trigger.targets[0].link(true);
				linked = true;
			}

			const cards = player.getCards("h", card => get.suit(card) === get.suit(trigger.card) && player.canRecast(card));
			if (cards.length > 0) {
				await player.recast(cards);
				recasted = true;
			}

			if (linked && recasted) {
				await player.draw();
			}
		},
		group: "clandianzhan_count",
		subSkill: {
			count: {
				charlotte: true,
				trigger: { player: "useCardAfter" },
				filter(event, player) {
					let suit = get.suit(event.card);
					return lib.suits.includes(suit) && !player.getStorage("clandianzhan").includes(suit);
				},
				forced: true,
				silent: true,
				async content(event, trigger, player) {
					const suits = player
						.getRoundHistory("useCard", evt => {
							return lib.suits.includes(get.suit(evt.card));
						})
						.reduce((list, evt) => {
							return list.add(get.suit(evt.card));
						}, [])
						.sort((a, b) => lib.suit.indexOf(b) - lib.suit.indexOf(a));
					if (!player.storage.clandianzhan) {
						player.when({ global: "roundStart" }).step(async () => {
							delete player.storage.clandianzhan;
							player.unmarkSkill("clandianzhan");
						});
					}
					player.storage.clandianzhan = suits;
					player.markSkill("clandianzhan");
				},
			},
		},
		init(player) {
			let suits = player
				.getRoundHistory("useCard", evt => {
					return lib.suits.includes(get.suit(evt.card));
				})
				.reduce((list, evt) => {
					return list.add(get.suit(evt.card));
				}, [])
				.sort((a, b) => lib.suit.indexOf(b) - lib.suit.indexOf(a));
			if (suits.length) {
				if (!player.storage.clandianzhan) {
					player.when({ global: "roundStart" }).step(async () => {
						delete player.storage.clandianzhan;
						player.unmarkSkill("clandianzhan");
					});
				}
				player.storage.clandianzhan = suits;
				player.markSkill("clandianzhan");
			}
		},
	},
	clanhuanyin: {
		audio: 2,
		trigger: { player: "dying" },
		forced: true,
		check: () => true,
		filter(event) {
			return event.player.countCards("h") < 4;
		},
		async content(event, trigger, player) {
			await player.drawTo(4);
		},
	},
};

export const translate = {
	clan_xuncai_prefix: "族",
	clan_xuncai: "族荀采",
	clanlieshi: "烈誓",
	clanlieshi_info: "出牌阶段，你可以选择一项：1.废除判定区并受到你造成的1点火焰伤害；2.弃置所有【闪】；3.弃置所有【杀】。然后令一名其他角色从你未选择的选项中选择一项。",
	clandianzhan: "点盏",
	clandianzhan_info: "锁定技，当你每轮第一次使用一种花色的牌后：若此牌的目标数为1且目标未横置，你横置此牌目标；若你有此花色的手牌，你重铸这些牌。均执行后你摸一张牌。",
	clanhuanyin: "还阴",
	clanhuanyin_info: "锁定技，当你进入濒死状态时，将手牌补至四张。",
	"#clanlieshi1": "拭刃为誓，女无二夫。",
	"#clanlieshi2": "霜刃证言，宁死不贰。",
	"#clandianzhan1": "此灯如我，独向光明。",
	"#clandianzhan2": "此间皆暗，唯灯瞩明。",
	"#clanhuanyin1": "且将此身，还于阴氏。",
	"#clanhuanyin2": "生不得同户，死可葬同穴乎？",
	"#clan_xuncai:die": "苦难已过，世间大好……",
	"#clandaojie_clan_xuncai1": "女子有节，宁死蹈之。",
	"#clandaojie_clan_xuncai2": "荀氏三纲，死不贰嫁。",
};

export const characterTitle = {
	clan_xuncai: "怀刃自誓",
};

export const rank = "ap";

export const rarity = "legend";
