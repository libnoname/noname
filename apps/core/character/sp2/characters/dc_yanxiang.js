import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_yanxiang: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["dcyuzheng", "dcyxsuishi"],
	},
};

export const skill = {
	//阎象
	dcyuzheng: {
		audio: 2,
		enable: "phaseUse",
		filterTarget(card, player, target) {
			if (!player.getStorage("dcyuzheng_used").includes(1)) {
				return target.maxHp > 0;
			}
			return !target.isMinHandcard();
		},
		filter(event, player) {
			return player.getStorage("dcyuzheng_used").length < 2 && game.hasPlayer(current => get.info("dcyuzheng").filterTarget(null, player, current));
		},
		async content(event, trigger, player) {
			const { target } = event;
			const list = [`将手牌数调整至与全场最少角色相同，本轮下X次使用或打出牌后摸两张牌（X为以此法弃置的牌数）`, `摸等同于体力上限张牌（至多为5），本轮增加等量手牌上限，且本轮至多可以再使用等量张牌`];
			const storage = player.getStorage(`${event.name}_used`);
			let result;
			if (storage.length == 1) {
				result = { index: storage[0] == 0 ? 1 : 0 };
			} else if (target.isMinHandcard()) {
				result = { index: 1 };
			} else {
				result = await target.chooseControl({ choiceList: list, choice: 1 }).forResult();
			}
			if (typeof result?.index == "number") {
				const { index } = result;
				player.addTempSkill(`${event.name}_used`, "phaseChange");
				player.markAuto(`${event.name}_used`, index);
				if (index == 0) {
					const num = game.findPlayer(i => i.isMinHandcard())?.countCards("h");
					if (num == null) {
						return;
					}
					const numx = num - target.countCards("h");
					if (numx > 0) {
						await target.draw({ num: numx });
					} else if (numx < 0) {
						const count = Math.max(1, -numx);
						if (numx < 0) {
							await target.chooseToDiscard({
								position: "h",
								selectCard: -numx,
								forced: true,
								allowChooseAll: true,
							});
						}
						target.addTempSkill(`${event.name}_effect1`, "roundStart");
						target.addMark(`${event.name}_effect1`, count, false);
					}
				} else if (index == 1) {
					const num = Math.min(target.maxHp, 5);
					await target.draw({ num });
					target.addTempSkill(`${event.name}_debuff`, "roundStart");
					target.setMark(`${event.name}_debuff`, num, false);
					target.addTempSkill(`${event.name}_effect2`, "roundStart");
					target.addMark(`${event.name}_effect2`, num, false);
				}
			}
		},
		ai: {
			order: 7,
			result: {
				target(player, target) {
					if (!player.getStorage("dcyuzheng_used").length) {
						return 114514 - target.countCards("h");
					}
					return -target.countCards("h");
				},
			},
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
			},
			effect1: {
				charlotte: true,
				onremove: true,
				forced: true,
				trigger: { player: ["useCardAfter", "respondAfter"] },
				filter(event, player) {
					return player.hasMark("dcyuzheng_effect1");
				},
				async content(event, trigger, player) {
					player.removeMark(event.name, 1, false);
					if (!player.hasMark(event.name)) {
						player.removeSkill(event.name);
					}
					await player.draw({ num: 2 });
				},
				intro: {
					content: "下#次使用或打出牌后摸两张牌",
				},
			},
			effect2: {
				charlotte: true,
				onremove: true,
				mod: {
					maxHandcard(player, num) {
						return num + player.countMark("dcyuzheng_effect2");
					},
				},
				markimage: "image/card/handcard.png",
				intro: {
					content: "本轮手牌上限+#",
				},
			},
			debuff: {
				charlotte: true,
				onremove: true,
				mod: {
					cardEnabled(card, player) {
						if (!player.hasMark("dcyuzheng_debuff")) {
							return false;
						}
					},
					cardSavable(card, player) {
						if (!player.hasMark("dcyuzheng_debuff")) {
							return false;
						}
					},
				},
				trigger: { player: "useCard1" },
				firstDo: true,
				forced: true,
				popup: false,
				filter(event, player) {
					return player.hasMark("dcyuzheng_debuff");
				},
				async content(event, trigger, player) {
					player.removeMark(event.name, 1, false);
				},
				intro: {
					content: "还能再使用#张牌",
				},
			},
		},
	},
	dcyxsuishi: {
		audio: 2,
		trigger: { global: "phaseJieshuBegin" },
		filter(event, player) {
			return event.player.countCards("h") >= event.player.getHp();
		},
		async cost(event, trigger, player) {
			const list = get.inpileVCardList(info => {
				if (info[3] || info[0] == "delay") {
					return false;
				}
				return get.tag({ name: info[2] }, "damage");
			});
			if (list.length) {
				const result = await player
					.chooseButton([get.prompt2(event.skill, trigger.player), [list, "vcard"]])
					.set("goon", get.attitude(player, trigger.player) > 0)
					.set("target", trigger.player)
					.set("ai", button => {
						if (!get.event().goon) {
							return 0;
						}
						const { target } = get.event();
						const card = get.autoViewAs({ name: button.link[2] }, "unsure");
						return target.getUseValue(card);
					})
					.forResult();
				if (result?.bool && result.links?.length) {
					event.result = {
						bool: true,
						cost_data: { name: result.links[0][2] },
					};
				}
			}
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const {
				cost_data: card,
				targets: [target],
			} = event;
			game.broadcastAll(function (card) {
				lib.skill.dcyxsuishi_backup.viewAs = card;
			}, card);
			const next = target.chooseToUse();
			next.set("openskilldialog", `###${get.translation(event.name)}###是否将一张牌当做【${get.translation(card.name)}】使用？`);
			next.set("norestore", true);
			next.set("addCount", false);
			next.set("_backupevent", `${event.name}_backup`);
			next.set("custom", {
				add: {},
				replace: { window() {} },
			});
			next.backup(`${event.name}_backup`);
			await next;
		},
		subSkill: {
			backup: {
				audio: "dcyxsuishi",
				filterCard(card) {
					return get.itemtype(card) == "card";
				},
				position: "hes",
				selectCard: 1,
				check: card => 6 - get.value(card),
				popname: true,
				async precontent(event, trigger, player) {
					event.getParent().oncard = function () {
						const { card } = get.event();
						player
							.when("useCardAfter")
							.filter(evt => evt.card == card)
							.step(async (event, trigger, player) => {
								const targets = game.filterPlayer(target => target.hasHistory("damage", evt => evt.card == trigger.card));
								player.line(targets, "yellow");
								targets.forEach(target => {
									target.addTempSkill("dcyxsuishi_debuff", { player: "phaseAfter" });
									target.markAuto("dcyxsuishi_debuff", get.color(trigger.card));
								});
							});
					};
				},
			},
			debuff: {
				charlotte: true,
				onremove: true,
				mod: {
					cardEnabled(card, player) {
						if (player.getStorage("dcyxsuishi_debuff").includes(get.color(card))) {
							return false;
						}
					},
					cardSavable(card, player) {
						if (player.getStorage("dcyxsuishi_debuff").includes(get.color(card))) {
							return false;
						}
					},
				},
				intro: {
					content: "不能使用$的牌直到你回合结束",
				},
			},
		},
	},
};

export const translate = {
	dc_yanxiang: "新杀阎象",
	dc_yanxiang_prefix: "新杀",
	dcyuzheng: "谕诤",
	dcyuzheng_info: "出牌阶段每项各限一次，你可以令一名角色选择一项：1.将手牌数调整至与全场最少角色相同，本轮下X次使用或打出牌后摸两张牌（X为以此法弃置的牌数）；2.摸等同于体力上限张牌（至多为5），本轮增加等量手牌上限，且本轮至多可以再使用等量张牌。",
	dcyxsuishi: "邃识",
	dcyxsuishi_info: "一名角色的结束阶段，若其手牌数不小于体力值，你可以声明一种伤害牌牌名，其可将一张牌当此牌使用，若此牌造成伤害，受到伤害的角色不能使用与造成伤害的牌颜色相同的牌直到其回合结束。",
	"#dcyuzheng1": "文王贤誉天下，犹知不可为众矢之的。",
	"#dcyuzheng2": "袁公路，汝当真要冒天下之大不韪吗？",
	"#dcyxsuishi1": "孙伯符，汝当真要作忘恩负义之徒吗？",
	"#dcyxsuishi2": "养虎不羁，饲者必成虎口之伥。",
	"#dc_yanxiang:die": "我等要皆为阶下囚了！",
};

export const characterTitle = {
	dc_yanxiang: "冢中鸣鸮",
};
