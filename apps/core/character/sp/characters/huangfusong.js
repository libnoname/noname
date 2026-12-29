import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	huangfusong: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["fenyue"],
		names: "皇甫|嵩",
	},
};

export const skill = {
	fenyue: {
		audio: 2,
		enable: "phaseUse",
		usable(skill, player) {
			let num;
			if (get.mode() == "identity") {
				num = game.countPlayer(function (current) {
					return current.identity == "zhong" || current.identity == "mingzhong";
				});
			} else {
				num = 1;
			}
			return num;
		},
		filter(event, player) {
			if (!player.countCards("h")) {
				return false;
			}
			return game.hasPlayer(target => lib.skill.fenyue.filterTarget(null, player, target));
		},
		filterTarget(card, player, target) {
			return player.canCompare(target);
		},
		ai: {
			order: 2.8,
			result: {
				target(player, target) {
					if (
						get.attitude(player, target) < 0 &&
						player.hasCard(function (card) {
							return (card.number >= 9 && get.value(card) <= 5) || get.value(card) <= 3;
						})
					) {
						return get.effect(target, { name: "sha" }, player, target);
					} else {
						return 0;
					}
				},
			},
		},
		async content(event, trigger, player) {
			const { target } = event;
			const result = await player.chooseToCompare(target).forResult();
			if (result.bool) {
				const result2 = await player
					.chooseControl(function () {
						return 1;
					})
					.set("choiceList", ["令" + get.translation(target) + "不能使用或打出手牌直到回合结束", "视为对" + get.translation(target) + "使用一张杀（不计入次数限制）"])
					.forResult();
				if (result2.control == "选项一") {
					target.addTempSkill("fenyue2");
				} else {
					await player.useCard({ name: "sha", isCard: true }, target, false);
				}
			} else {
				const evt = _status.event.getParent("phaseUse");
				if (evt && evt.name == "phaseUse") {
					evt.skipped = true;
				}
				event.finish();
				return;
			}
		},
	},
	fenyue2: {
		mark: true,
		mod: {
			cardEnabled2(card) {
				if (get.position(card) == "h") {
					return false;
				}
			},
		},
		intro: {
			content: "不能使用或打出手牌",
		},
	},
	zfengshi: {
		audio: 2,
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			return event.card.name == "sha" && event.target.countCards("e");
		},
		logTarget: "target",
		check(event, player) {
			if (event.target.hasSkillTag("noe")) {
				return false;
			}
			return get.attitude(player, event.target) < 0;
		},
		async content(event, trigger, player) {
			trigger.target.chooseToDiscard({ position: "e", forced: true });
		},
	},
	chuanxin: {
		audio: 2,
		trigger: { source: "damageBegin2" },
		preHidden: true,
		filter(event, player) {
			if (_status.currentPhase != player) {
				return false;
			}
			if (!_status.event.getParent("phaseUse")) {
				return false;
			}
			if (event.card && (event.card.name == "sha" || event.card.name == "juedou") && event.getParent().name == event.card.name) {
				if (get.mode() == "guozhan") {
					return (event.player.identity != "qun" || player.identity == "ye") && !event.player.isUnseen() && event.player.hasViceCharacter();
				} else {
					var info = lib.character[event.player.name];
					if (!info) {
						return false;
					}
					var skills = event.player.getSkills();
					for (var i = 0; i < info[3].length; i++) {
						if (lib.skill[info[3][i]].fixed) {
							continue;
						}
						if (skills.includes(info[3][i])) {
							return true;
						}
					}
				}
			}
			return false;
		},
		logTarget: "player",
		check(event, player) {
			if (get.mode() == "guozhan") {
				if (!event.player.isUnseen(1) && get.guozhanRank(event.player.name2, event.player) < 4) {
					return false;
				}
			}
			if (event.player.hasSkill("subplayer")) {
				return false;
			}
			if (get.attitude(player, event.player) < 0) {
				if (event.player.hp == 1 && event.player.countCards("e") < 2 && event.player.name2 != "gz_pangtong") {
					return false;
				}
				return true;
			}
			return false;
		},
		async content(event, trigger, player) {
			trigger.cancel();
			let result;
			if (trigger.player.countCards("e")) {
				result = await trigger.player
					.chooseControl(function (event, player) {
						if (get.mode() == "guozhan" && get.guozhanRank(player.name2, player) < 4) {
							return 1;
						}
						if (player.hp == 1) {
							return 1;
						}
						if (player.hp == 2 && player.countCards("e") >= 2) {
							return 1;
						}
						return 0;
					})
					.set("choiceList", ["弃置装备区内的所有牌并失去1点体力", get.mode() == "guozhan" ? "移除副将牌" : "随机移除武将牌上的一个技能"])
					.forResult();
			} else {
				event._result = { index: 1 };
				result = event._result;
			}
			if (result.index == 1) {
				if (get.mode() != "guozhan") {
					const info = lib.character[trigger.player.name];
					const skills = trigger.player.getSkills();
					const list = [];
					for (let i = 0; i < info[3].length; i++) {
						if (lib.skill[info[3][i]].fixed) {
							continue;
						}
						if (skills.includes(info[3][i])) {
							list.push(info[3][i]);
						}
					}
					if (list.length) {
						const skill = list.randomGet();
						await trigger.player.removeSkills(skill);
					}
				} else {
					await trigger.player.removeCharacter(1);
				}
			} else {
				await trigger.player.discard(trigger.player.getCards("e"));
				await trigger.player.loseHp();
			}
		},
	},
	hengjiang: {
		audio: 2,
		trigger: { player: "damageEnd" },
		preHidden: true,
		check(event, player) {
			return get.attitude(player, _status.currentPhase) < 0 || !_status.currentPhase.needsToDiscard(2);
		},
		filter(event) {
			return _status.currentPhase && _status.currentPhase.isIn() && event.num > 0;
		},
		logTarget() {
			return _status.currentPhase;
		},
		async content(event, trigger, player) {
			const source = _status.currentPhase;
			if (source.hasSkill("hengjiang2")) {
				source.storage.hengjiang2 += trigger.num;
				source.storage.hengjiang3.add(player);
				source.updateMarks();
			} else {
				source.storage.hengjiang3 = [player];
				source.storage.hengjiang2 = trigger.num;
				source.addTempSkill("hengjiang2");
			}
		},
		ai: {
			maixie_defend: true,
		},
	},
	hengjiang2: {
		mark: true,
		charlotte: true,
		intro: {
			content: "手牌上限-#",
		},
		mod: {
			maxHandcard(player, num) {
				return num - player.storage.hengjiang2;
			},
		},
		onremove(player) {
			delete player.storage.hengjiang2;
			delete player.storage.hengjiang3;
		},
		trigger: { player: "phaseDiscardEnd" },
		sourceSkill: "hengjiang",
		filter(event, player) {
			if (event.cards && event.cards.length) {
				return false;
			}
			var players = player.storage.hengjiang3;
			for (var i = 0; i < players.length; i++) {
				if (players[i].isIn()) {
					return true;
				}
			}
			return false;
		},
		forced: true,
		popup: false,
		async content(event, trigger, player) {
			const players = player.storage.hengjiang3;
			for (const current of players) {
				if (current.isIn()) {
					current.logSkill("hengjiang");
					current.line(player, "green");
				}
			}
			game.asyncDraw(player.storage.hengjiang3);
		},
	},
	rehengjiang: {
		audio: "hengjiang",
		trigger: { player: "damageEnd" },
		getIndex: event => event.num,
		check(event, player) {
			return get.attitude(player, _status.currentPhase) < 0 || !_status.currentPhase.needsToDiscard(2);
		},
		filter(event) {
			return _status.currentPhase?.isIn() && event.num > 0;
		},
		logTarget: () => _status.currentPhase,
		preHidden: true,
		async content(event, trigger, player) {
			const source = _status.currentPhase;
			source.addTempSkill(event.name + "_effect");
			source.addMark(event.name + "_effect", 1, false);
			player.addTempSkill(event.name + "_draw");
		},
		ai: { maixie_defend: true },
		subSkill: {
			effect: {
				charlotte: true,
				onremove: true,
				intro: { content: "手牌上限-#" },
				mod: {
					maxHandcard(player, num) {
						return num - player.countMark("rehengjiang_effect");
					},
				},
			},
			draw: {
				audio: "hengjiang",
				trigger: { global: "phaseEnd" },
				forced: true,
				charlotte: true,
				filterx(event, player) {
					return (
						event.player.hasMark("rehengjiang_effect") &&
						!event.player.hasHistory("lose", evt => {
							return evt.type == "discard" && evt.cards2.length && evt.getParent("phaseDiscard").player == event.player;
						})
					);
				},
				logTarget: "player",
				async content(event, trigger, player) {
					if (lib.skill[event.name].filterx(trigger, player)) {
						const num = player.getHistory("useSkill", evt => evt.skill == "rehengjiang" && evt.targets.includes(trigger.player)).length;
						if (num > 0) {
							await player.draw(num);
						}
					} else {
						await player.draw();
					}
				},
			},
		},
	},
	shuangren: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		direct: true,
		preHidden: true,
		filter(event, player) {
			return (
				player.countCards("h") > 0 &&
				game.hasPlayer(function (current) {
					return current != player && player.canCompare(current);
				})
			);
		},
		async content(event, trigger, player) {
			let goon;
			if (player.needsToDiscard() > 1) {
				goon = player.hasCard(function (card) {
					return card.number > 10 && get.value(card) <= 5;
				});
			} else {
				goon = player.hasCard(function (card) {
					return (card.number >= 9 && get.value(card) <= 5) || get.value(card) <= 3;
				});
			}
			const result = await player
				.chooseTarget(get.prompt2("shuangren"), function (card, player, target) {
					return player.canCompare(target);
				})
				.set("ai", function (target) {
					var player = _status.event.player;
					if (_status.event.goon && get.attitude(player, target) < 0) {
						return get.effect(target, { name: "sha" }, player, player);
					}
					return 0;
				})
				.set("goon", goon)
				.setHiddenSkill(event.name)
				.forResult();
			if (result.bool) {
				event.target = result.targets[0];
				player.logSkill("shuangren", event.target);
				const result2 = await player.chooseToCompare(event.target).forResult();
				if (result2.bool) {
					const target = event.target;
					if (
						game.hasPlayer(function (current) {
							if (target == current) {
								return false;
							}
							if (!player.canUse("sha", current, false)) {
								return false;
							}
							return target.isFriendOf(current);
						})
					) {
						const str = "对一名与" + get.translation(target) + "势力相同的";
						const result3 = await player
							.chooseTarget(str + "角色使用一张杀", true, function (card, player, target) {
								if (!player.canUse("sha", target, false)) {
									return false;
								}
								if (get.mode() == "guozhan") {
									return target.isFriendOf(_status.event.identity);
								}
								return true;
							})
							.set("ai", function (target) {
								var player = _status.event.player;
								return get.effect(target, { name: "sha" }, player, player);
							})
							.set("identity", target)
							.forResult();
						if (result3.bool && result3.targets && result3.targets.length) {
							await player.useCard({ name: "sha", isCard: true }, result3.targets[0], false);
						}
					} else {
						await player.useCard({ name: "sha", isCard: true }, target, false);
						event.finish();
					}
				} else {
					player.addTempSkill("zishou2");
					event.finish();
				}
			} else {
				event.finish();
			}
		},
	},
};

export const translate = {
	huangfusong: "皇甫嵩",
	fenyue: "奋钺",
	fenyue2: "奋钺",
	fenyue2_bg: "钺",
	fenyue_info: "出牌阶段限X次，你可以与一名角色拼点，若你赢，你选择一项：1.令其不能使用或打出手牌直到回合结束；2.视为对其使用一张【杀】（不计入次数）。若你没赢，你结束出牌阶段。（X为存活的忠臣数）",
	zfengshi: "锋矢",
	zfengshi_info: "当你使用【杀】指定目标后，你可以令目标弃置装备区内的一张牌。",
	chuanxin: "穿心",
	chuanxin_info: "当你于出牌阶段内使用【杀】或【决斗】对目标角色造成伤害时，你可以防止此伤害。若如此做，该角色选择一项：1.弃置装备区里的所有牌，若如此做，其失去1点体力；2.随机移除主武将牌上的一个技能。",
	chuanxin_info_guozhan: "当你于出牌阶段内使用【杀】或【决斗】对目标角色造成伤害时，若其与你势力不同且有副将，你可以防止此伤害。若如此做，该角色选择一项：1.弃置装备区里的所有牌，若如此做，其失去1点体力；2.移除副将。",
	hengjiang: "横江",
	hengjiang2: "横江",
	hengjiang_info: "当你受到1点伤害后，你可以令当前回合角色本回合的手牌上限-1。然后若其弃牌阶段内没有弃牌，则你摸一张牌。",
	rehengjiang: "横江",
	rehengjiang_info: `当你受到1点伤害后，你可以令当前回合角色本回合的手牌上限-1。然后若其弃牌阶段内有/没有弃牌，则你摸一/X张牌（X为你本回合内对其发动过此技能的次数）。`,
	shuangren: "双刃",
	shuangren_info: "出牌阶段开始时，你可以与一名角色拼点。若你赢，你视为对其或与其势力相同的另一名角色使用一张【杀】（不计入出牌阶段的次数限制）；若你没赢，你本回合内不能对其他角色使用牌。",
	"#fenyue1": "逆贼势大，且扎营寨，击其懈怠。",
	"#fenyue2": "兵有其变，不在众寡。",
	"#huangfusong:die": "吾只恨黄巾未平，不能报效朝廷……",
	"#chuanxin1": "一箭穿心，哪里可逃？",
	"#chuanxin2": "穿心之痛，细细品吧，哈哈哈哈！",
	"#zfengshi1": "大军压境，还不卸甲受降！",
	"#zfengshi2": "放下兵器，饶你不死！",
	"#hengjiang1": "霸必奋勇杀敌，一雪夷陵之耻！",
	"#hengjiang2": "江横索寒，阻敌绝境之中！",
	"#shuangren1": "吃我一记三尖两刃刀！",
	"#shuangren2": "仲国大将纪灵在此！",
};

export const characterTitle = {
	huangfusong: "志定雪霜",
};

export const characterIntro = {
	huangfusong: "字义真。安定郡朝那县（今宁夏彭阳）人。于黄巾起义时，以中郎将身份讨伐黄巾，用火攻大破张梁、张宝。后接替董卓进攻张梁，连胜七阵。掘张角墓，拜左车骑将军、冀州牧，因拒绝贿赂宦官而被免职。 董卓死，王允命其与吕布等共至郿坞抄籍董卓家产、人口，皇甫嵩将坞中所藏良家子女，尽行释放。",
};

export const rank = "b";

export const rarity = "epic";
