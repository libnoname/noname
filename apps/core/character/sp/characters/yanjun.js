import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yanjun: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["xinfu_guanchao", "xinfu_xunxian"],
	},
};

export const skill = {
	xinfu_guanchao: {
		subSkill: {
			dizeng: {
				mark: true,
				marktext: "增",
				intro: {
					content: "单调递增",
				},
				trigger: {
					player: "useCard",
				},
				audio: "xinfu_guanchao",
				forced: true,
				mod: {
					aiOrder(player, card, num) {
						if (typeof card.number != "number") {
							return;
						}
						var history = player.getHistory("useCard", function (evt) {
							return evt.isPhaseUsing() && evt.getParent("phaseUse") === _status.event.getParent("phaseUse");
						});
						if (history.length == 0) {
							return num + 10 * (14 - card.number);
						}
						var num = get.number(history[0].card);
						if (!num) {
							return;
						}
						for (var i = 1; i < history.length; i++) {
							var num2 = get.number(history[i].card);
							if (!num2 || num2 <= num) {
								return;
							}
							num = num2;
						}
						if (card.number > num) {
							return num + 10 * (14 - card.number);
						}
					},
				},
				filter(event, player) {
					var history = player.getHistory("useCard", function (evt) {
						return evt.isPhaseUsing() && evt.getParent("phaseUse") === event.getParent("phaseUse");
					});
					if (history.length < 2) {
						return false;
					}
					var num = get.number(history[0].card);
					if (!num) {
						return false;
					}
					for (var i = 1; i < history.length; i++) {
						var num2 = get.number(history[i].card);
						if (!num2 || num2 <= num) {
							return false;
						}
						num = num2;
					}
					return true;
				},
				async content(event, trigger, player) {
					player.draw();
				},
				sub: true,
			},
			dijian: {
				mark: true,
				marktext: "减",
				intro: {
					content: "单调递减",
				},
				init(player) {
					player.storage.guanchao = 0;
				},
				onremove(player) {
					delete player.storage.guanchao;
				},
				trigger: {
					player: "useCard",
				},
				audio: "xinfu_guanchao",
				forced: true,
				mod: {
					aiOrder(player, card, num) {
						if (typeof card.number != "number") {
							return;
						}
						var history = player.getHistory("useCard", function (evt) {
							return evt.isPhaseUsing() && evt.getParent("phaseUse") === _status.event.getParent("phaseUse");
						});
						if (history.length == 0) {
							return num + 10 * card.number;
						}
						var num = get.number(history[0].card);
						if (!num) {
							return;
						}
						for (var i = 1; i < history.length; i++) {
							var num2 = get.number(history[i].card);
							if (!num2 || num2 >= num) {
								return;
							}
							num = num2;
						}
						if (card.number < num) {
							return num + 10 * card.number;
						}
					},
				},
				filter(event, player) {
					var history = player.getHistory("useCard", function (evt) {
						return evt.isPhaseUsing() && evt.getParent("phaseUse") === event.getParent("phaseUse");
					});
					if (history.length < 2) {
						return false;
					}
					var num = get.number(history[0].card);
					if (!num) {
						return false;
					}
					for (var i = 1; i < history.length; i++) {
						var num2 = get.number(history[i].card);
						if (!num2 || num2 >= num) {
							return false;
						}
						num = num2;
					}
					return true;
				},
				async content(event, trigger, player) {
					player.draw();
				},
				sub: true,
			},
		},
		audio: 2,
		trigger: {
			player: "phaseUseBegin",
		},
		direct: true,
		async content(event, trigger, player) {
			const list = ["递增", "递减", "取消"];
			const result = await player
				.chooseControl(list)
				.set("prompt", get.prompt2("xinfu_guanchao"))
				.set("ai", function () {
					return [0, 1].randomGet();
				})
				.forResult();
			switch (result.control) {
				case "递增": {
					player.logSkill("xinfu_guanchao");
					player.addTempSkill("xinfu_guanchao_dizeng", "phaseUseEnd");
					break;
				}
				case "递减": {
					player.logSkill("xinfu_guanchao");
					player.addTempSkill("xinfu_guanchao_dijian", "phaseUseEnd");
					break;
				}
				case "取消": {
					break;
				}
			}
		},
	},
	xinfu_xunxian: {
		usable: 1,
		audio: 2,
		trigger: {
			player: ["useCardAfter", "respond"],
		},
		filter(event, player) {
			if (
				get.itemtype(event.cards) !== "cards" ||
				!game.hasPlayer(current => {
					if (current === player) {
						return false;
					}
					return current.getHp() > player.getHp() || current.countCards("h") > player.countCards("h");
				})
			) {
				return false;
			}
			for (var i = 0; i < event.cards.length; i++) {
				if (event.cards[i].isInPile()) {
					return true;
				}
			}
			return false;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (card, player, target) => {
					if (target === player) {
						return false;
					}
					return target.getHp() > player.getHp() || target.countCards("h") > player.countCards("h");
				})
				.set("ai", target => {
					let att = get.attitude(_status.event.player, target),
						name = _status.event.cards[0].name;
					if (att < 3) {
						return 0;
					}
					if (target.hasJudge("lebu")) {
						att /= 5;
					}
					if (name === "sha" && target.hasSha()) {
						att /= 5;
					}
					if (name === "wuxie" && target.needsToDiscard(_status.event.cards)) {
						att /= 5;
					}
					return att / (1 + get.distance(player, target, "absolute"));
				})
				.set("cards", trigger.cards)
				.forResult();
		},
		async content(event, trigger, player) {
			let list = [];
			for (let i = 0; i < trigger.cards.length; i++) {
				if (trigger.cards[i].isInPile()) {
					list.push(trigger.cards[i]);
				}
			}
			if (get.mode() !== "identity" || player.identity !== "nei") {
				player.addExpose(0.2);
			}
			event.targets[0].gain(list, "gain2").giver = player;
		},
	},
	xinfu_kannan: {
		audio: 2,
		enable: "phaseUse",
		usable(skill, player) {
			return player.hp;
		},
		filter(event, player) {
			return game.hasPlayer(current => lib.skill.xinfu_kannan.filterTarget(null, player, current));
		},
		filterTarget(card, player, target) {
			if (target.hasSkill("xinfu_kannan_phase")) {
				return false;
			}
			return player.canCompare(target);
		},
		async content(event, trigger, player) {
			const { target, name: skillName } = event;
			target.addTempSkill(skillName + "_phase");
			const { bool } = await player.chooseToCompare(target).forResult();
			if (bool) {
				player.tempBanSkill(skillName);
				player.addSkill(skillName + "_effect");
				player.addMark(skillName + "_effect", 1, false);
			} else {
				target.addSkill(skillName + "_effect");
				target.addMark(skillName + "_effect", 1, false);
			}
		},
		ai: {
			order() {
				return get.order({ name: "sha" }) + 0.4;
			},
			result: {
				target(player, target) {
					if (
						player.hasCard(function (card) {
							if (get.position(card) != "h") {
								return false;
							}
							var val = get.value(card);
							if (val < 0) {
								return true;
							}
							if (val <= 5) {
								return card.number >= 12;
							}
							if (val <= 6) {
								return card.number >= 13;
							}
							return false;
						})
					) {
						return -1;
					}
					return 0;
				},
			},
		},
		subSkill: {
			phase: { charlotte: true },
			effect: {
				charlotte: true,
				onremove: true,
				trigger: {
					player: "useCard",
				},
				filter(event) {
					return event.card?.name == "sha";
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					if (!trigger.baseDamage) {
						trigger.baseDamage = 1;
					}
					trigger.baseDamage += player.countMark(event.name);
					player.removeSkill(event.name);
				},
				intro: {
					content: "下一张杀的伤害基数+#",
				},
			},
		},
	},
};

export const translate = {
	yanjun: "严畯",
	xinfu_guanchao: "观潮",
	xinfu_guanchao_info: "出牌阶段开始时，你可以选择获得一项效果直到回合结束：1.当你使用牌时，若你此阶段使用过的所有牌的点数为递增，你摸一张牌；2.当你使用牌时，若你此阶段使用过的所有牌的点数为递减，你摸一张牌。",
	xinfu_xunxian: "逊贤",
	xinfu_xunxian_info: "每回合限一次。当你使用或打出的牌结算完成后，你可以将其对应的所有实体牌交给一名手牌数或体力值大于你的角色。",
	xinfu_kannan: "戡难",
	xinfu_kannan_info: `出牌阶段限X次，你可以与一名本回合内未成为过此技能目标的角色拼点（X为你的体力值）。若你赢，你使用的下一张【杀】的伤害值基数+1，且你本回合内不能再发动此技能。若你没赢，其使用的下一张【杀】的伤害值基数+1。`,
	"#xinfu_guanchao1": "朝夕之间，可知所进退。",
	"#xinfu_guanchao2": "月盈，潮起晨暮也；月亏，潮起日半也。",
	"#xinfu_xunxian1": "督军之才，子明强于我甚多。",
	"#xinfu_xunxian2": "此间重任，公卿可担之。",
	"#yanjun:die": "著作，还……没完成……",
	"#xinfu_kannan1": "俊才之杰，材匪戡难。",
	"#xinfu_kannan2": "戡，克也，难，攻之。",
};

export const characterTitle = {
	yanjun: "志存补益",
};

export const characterIntro = {
	yanjun: "严畯（生卒年不详），字曼才，彭城（治今江苏徐州）人，三国时期孙吴官员、学者。性情忠厚，待人以诚。少好学，精通《诗》、《书》、《三礼》，又好《说文》。避乱江东，与诸葛瑾、步骘是好朋友，被张昭推荐给孙权作骑都尉、从事中郎。建安二十二年（217年），横江将军鲁肃去世，孙权打算让严畯接替其位。严畯很有自知之明，知道自己没有能力对抗在荆州的关羽和北面的曹魏，便坚决不接受此任命。后来担任尚书令。严畯享年七十八岁。著有《孝经传》、《潮水论》。",
};

export const rank = "b";

export const rarity = "rare";
