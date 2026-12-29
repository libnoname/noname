import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_jiaxu: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["zhenlue", "jianshu", "yongdi"],
	},
};

export const skill = {
	zhenlue: {
		trigger: { player: "useCard" },
		forced: true,
		filter(event) {
			return get.type(event.card) == "trick";
		},
		async content(event, trigger, player) {
			trigger.nowuxie = true;
		},
		mod: {
			targetEnabled(card, player, target) {
				if (get.type(card) == "delay") {
					return false;
				}
			},
		},
	},
	jianshu: {
		audio: 2,
		limited: true,
		enable: "phaseUse",
		animationColor: "thunder",
		skillAnimation: "epic",
		filter(event, player) {
			return player.countCards("h", { color: "black" }) > 0;
		},
		filterTarget(card, player, target) {
			if (target == player) {
				return false;
			}
			if (ui.selected.targets.length) {
				return ui.selected.targets[0] != target && !ui.selected.targets[0].hasSkillTag("noCompareSource") && target.countCards("h") && !target.hasSkillTag("noCompareTarget");
			}
			return true;
		},
		filterCard: { color: "black" },
		mark: true,
		discard: false,
		lose: false,
		delay: false,
		check(card) {
			if (_status.event.player.hp == 1) {
				return 8 - get.value(card);
			}
			return 6 - get.value(card);
		},
		selectTarget: 2,
		multitarget: true,
		async content(event, trigger, player) {
			const { cards, targets } = event;
			player.awakenSkill(event.name);
			player.storage.jianshu = true;
			await player.give(cards, targets[0], "give");
			if (!targets[0].canCompare(targets[1])) {
				event.finish();
				return;
			}
			const result = await targets[0].chooseToCompare(targets[1]).forResult();
			if (result.bool) {
				await targets[0].chooseToDiscard("he", 2, true);
				await targets[1].loseHp();
			} else if (result.tie) {
				await targets[0].loseHp();
				await targets[1].loseHp();
			} else {
				await targets[1].chooseToDiscard("he", 2, true);
				await targets[0].loseHp();
			}
		},
		ai: {
			expose: 0.4,
			order: 4,
			result: {
				target(player, target) {
					if (player.hasUnknown()) {
						return 0;
					}
					if (ui.selected.targets.length) {
						return -1;
					}
					return -0.5;
				},
			},
		},
	},
	yongdi: {
		audio: 2,
		audioname: ["xinping"],
		limited: true,
		trigger: { player: "phaseBegin" },
		animationColor: "thunder",
		skillAnimation: "legend",
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (card, player, target) => {
					if (player === target) {
						return false;
					}
					return target.hasSex("male") || target.name == "key_yuri";
				})
				.set("ai", target => {
					if (!_status.event.goon) {
						return 0;
					}
					let player = _status.event.player;
					let att = get.attitude(player, target);
					if (att <= 1) {
						return 0;
					}
					let mode = get.mode();
					if (mode == "identity" || (mode == "versus" && (_status.mode == "four" || _status.mode == "guandu"))) {
						if (
							target.getStockSkills(true, true).some(i => {
								if (target.hasSkill(i)) {
									return false;
								}
								let info = get.info(i);
								return info && info.zhuSkill;
							})
						) {
							return att * 2;
						}
					}
					return att;
				})
				.set("goon", !player.hasUnknown(Math.round(game.players.length / 4 - 0.2)))
				.forResult();
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			let target = event.targets[0],
				mode = get.mode();
			if (mode !== "identity" || player.identity !== "nei") {
				player.addExpose(0.25);
			}
			target.gainMaxHp();
			target.recover();
			let skills = target.getStockSkills(true, true).filter(skill => {
				if (target.hasSkill(skill)) {
					return false;
				}
				let info = get.info(skill);
				return info && info.zhuSkill;
			});
			if (skills.length) {
				target.addSkills(skills);
			}
		},
	},
	regushe: {
		audio: "gushe",
		enable: "phaseUse",
		filterTarget(card, player, target) {
			return player.canCompare(target);
		},
		selectTarget: [1, 3],
		filter(event, player) {
			return player.countMark("regushe") + player.countMark("regushe2") < 7 && player.countCards("h") > 0;
		},
		multitarget: true,
		multiline: true,
		async content(event, trigger, player) {
			player.addTempSkill("regushe2");
			const { targets } = event;
			const next = player.chooseToCompare(targets);
			next.callback = lib.skill.regushe.callback;
			await next;
		},
		intro: {
			name: "饶舌",
			content: "mark",
		},
		async callback(event, trigger, player) {
			const { target } = event;
			if (event.winner !== player) {
				target.chat(lib.skill.gushe.chat[player.countMark("regushe")]);
				await game.delay();
				player.addMark("regushe", 1);
				if (player.countMark("regushe") >= 7) {
					await player.die();
				}
			} else {
				player.addMark("regushe2", 1, false);
			}
			if (event.winner !== player) {
				const result = await player
					.chooseToDiscard("he", "弃置一张牌，或摸一张牌")
					.set("ai", function () {
						return -1;
					})
					.forResult();
				if (!result.bool) {
					await player.draw();
				}
			}
			if (event.winner !== target) {
				const result2 = await target
					.chooseToDiscard("he", "弃置一张牌，或令" + get.translation(player) + "摸一张牌")
					.set("ai", function (card) {
						if (_status.event.goon) {
							return 6 - get.value(card);
						}
						return 0;
					})
					.set("goon", get.attitude(target, player) < 0)
					.forResult();
				if (!result2.bool) {
					await player.draw();
				}
			}
		},
		ai: {
			order: 7,
			result: {
				target(player, target) {
					var num = ui.selected.targets.length + 1;
					if (num + player.countMark("regushe") <= 6) {
						return -1;
					}
					var hs = player.getCards("h");
					for (var i = 0; i < hs.length; i++) {
						if (get.value(hs[i]) <= 6) {
							switch (hs[i].number) {
								case 13:
									return -1;
								case 12:
									if (player.countMark("regushe") + num <= 8) {
										return -1;
									}
									break;
								case 11:
									if (player.countMark("regushe") + num <= 7) {
										return -1;
									}
									break;
								default:
									if (hs[i].number > 5 && player.countMark("regushe") + num <= 6) {
										return -1;
									}
							}
						}
					}
					return 0;
				},
			},
		},
		marktext: "饶",
	},
	regushe2: {
		charlotte: true,
		onremove: true,
	},
	rejici: {
		audio: "jici",
		trigger: {
			player: "compare",
			target: "compare",
		},
		forced: true,
		filter(event, player) {
			// if(player!=event.target&&event.iwhile) return false;
			return (player == event.player ? event.num1 : event.num2) <= player.countMark("regushe");
		},
		async content(event, trigger, player) {
			if (player === trigger.target || !trigger.iwhile) {
				trigger[player === trigger.player ? "num1" : "num2"] += player.countMark("regushe");
				game.log(player, `的拼点牌点数+${player.countMark("regushe")}`);
			}
			game.delayx();
			// var cards=[trigger.card1];
			// if(trigger.cardlist) cards.addArray(trigger.cardlist);
			// else cards.push(trigger.card2);
			// cards.sort(function(a,b){
			// 	return get.number(b)-get.number(a);
			// });
			// var num=get.number(cards[0]);
			// for(var i=1;i<cards.length;i++){
			// 	if(get.number(cards[i])<num){
			// 		cards.splice(i);
			// 		break;
			// 	}
			// }
			// cards=cards.filterInD();
			let cards = [];
			if (trigger.num1 > trigger.num2) {
				cards.push(trigger.card1);
			}
			if (trigger.num1 < trigger.num2) {
				cards.push(trigger.card2);
			}
			cards = cards.filterInD();
			if (cards.length) {
				player.gain({ cards, animate: "gain2" });
			}
		},
		group: "rejici2",
		ai: {
			combo: "regushe",
		},
	},
	rejici2: {
		audio: "jici",
		trigger: { player: "die" },
		forced: true,
		forceDie: true,
		skillAnimation: true,
		animationColor: "water",
		sourceSkill: "rejici",
		filter(event, player) {
			return event.source && event.source.isIn();
		},
		logTarget: "source",
		async content(event, trigger, player) {
			const num = 7 - player.countMark("regushe");
			if (num > 0) {
				trigger.source.chooseToDiscard({ selectCard: num, forced: true, position: "he" });
			}
			trigger.source.loseHp();
		},
	},
};

export const translate = {
	sp_jiaxu: "SP贾诩",
	sp_jiaxu_prefix: "SP",
	zhenlue: "缜略",
	zhenlue_info: "锁定技，你使用的普通锦囊牌不能被【无懈可击】响应；你不能成为延时锦囊牌的目标。",
	jianshu: "间书",
	jianshu_info: "限定技，出牌阶段，你可以将一张黑色手牌交给一名其他角色，并选择另一名其他角色，然后令这两名角色拼点。赢的角色弃置两张牌，没赢的角色失去1点体力。",
	yongdi: "拥嫡",
	yongdi_info: "限定技，回合开始时，你可令一名其他男性角色增加1点体力上限并回复1点体力，然后若该角色的武将牌上有主公技且其不为主公，其获得此主公技。",
	regushe: "鼓舌",
	regushe_info: "出牌阶段，若X小于7，则你可以用一张手牌与至多三名角色同时拼点，然后依次结算拼点结果，没赢的角色选择一项：1.弃置一张牌；2.令你摸一张牌。若你没赢，你获得1枚“饶舌”标记。当你获得第7枚“饶舌”标记时，你死亡。（X为你的“饶舌”标记数与本回合因“鼓舌”拼点而胜利的次数之和）",
	rejici: "激词",
	rejici2: "激词",
	rejici_info: "锁定技，①当你的拼点牌亮出后，若此牌的点数不大于X，则你令此牌点数+X，并获得此次拼点中点数最大的拼点牌。②当你死亡时，你令杀死你的角色弃置7-X张牌并失去1点体力（X为你的“饶舌”标记数）。",
	"#jianshu1": "来，让我看一出好戏吧。",
	"#jianshu2": "纵有千军万马，离心则难成大事。",
	"#yongdi1": "臣愿为世子，肝脑涂地。",
	"#yongdi2": "嫡庶有别，尊卑有序。",
	"#sp_jiaxu:die": "立嫡之事，真是取祸之道！",
};

export const characterTitle = {
	sp_jiaxu: "算无遗策",
};

export const rank = "c";

export const rarity = "junk";
