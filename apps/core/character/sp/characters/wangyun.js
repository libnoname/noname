import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	wangyun: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["xinlianji", "xinmoucheng"],
		clans: ["太原王氏"],
	},
};

export const skill = {
	//新王允
	xinlianji: {
		enable: "phaseUse",
		audio: "wylianji",
		usable: 1,
		check(card) {
			return 5 - get.value(card);
		},
		filterTarget(card, player, target) {
			if (ui.selected.targets.length) {
				return true;
			}
			return target != player;
		},
		filterCard: true,
		selectTarget: 2,
		multitarget: true,
		targetprompt: ["打人", "被打"],
		async content(event, trigger, player) {
			const { targets } = event;
			//player.addMark('xinlianji',1,false);
			let card = get.cardPile2(function (card) {
				return get.subtype(card) == "equip1" && targets[0].hasUseTarget(card);
			}, "random");
			if (card) {
				if (card.name == "qinggang" && !lib.inpile.includes("qibaodao")) {
					card.remove();
					card = game.createCard("qibaodao", card.suit, card.number);
				}
				await targets[0].chooseUseTarget(card, true, "nopopup", "nothrow");
			} else {
				player.chat("没有装备牌了吗");
				game.log("但是牌堆里已经没有装备牌了！");
			}
			game.updateRoundNumber();
			const result = await targets[0]
				.chooseToUse("对" + get.translation(targets[1]) + "使用一张杀，或将装备区里的武器牌交给一名其他角色", { name: "sha" })
				.set("targetRequired", true)
				.set("complexSelect", true)
				.set("complexTarget", true)
				.set("filterTarget", function (card, player, target) {
					if (target != _status.event.sourcex && !ui.selected.targets.includes(_status.event.sourcex)) {
						return false;
					}
					return lib.filter.filterTarget.apply(this, arguments);
				})
				.set("sourcex", targets[1])
				.set("addCount", false)
				.forResult();
			const cards = targets[0].getEquips(1);
			if (!result.bool && cards.length) {
				event.cards = cards;
				const result2 = await player
					.chooseTarget(true, "将" + get.translation(cards) + "交给一名其他角色")
					.set("ai", function (target) {
						var card = _status.event.getParent().cards;
						return (target.hasSkillTag("nogain") ? 0 : get.attitude(_status.event.player, target)) * Math.max(0.1, target.getUseValue(cards[0]));
					})
					.forResult();
				const next = result2.targets[0].gain(cards, result2.targets[0], "give");
				next.giver = player;
				await next;
			} else {
				event.finish();
				return;
			}
		},
		ai: {
			order: 4,
			result: {
				target(player, target) {
					if (ui.selected.targets.length) {
						var pretarget = ui.selected.targets[0];
						if (pretarget.hasSha() && pretarget.canUse({ name: "sha" }, target)) {
							return get.effect(target, { name: "sha" }, pretarget, target);
						}
						return Math.random();
					}
					if (!target.getEquip(1)) {
						if (
							game.hasPlayer(function (current) {
								return current != target && !current.hasSkillTag("nogain") && get.attitude(current, target) > 0;
							})
						) {
							return 3;
						}
						return -3;
					}
					if (
						!game.hasPlayer(function (current) {
							return current != target && !current.hasSkillTag("nogain") && get.attitude(current, target) > 0;
						})
					) {
						return -6;
					}
					return 4 - get.value(target.getEquip(1));
				},
			},
		},
	},
	xinmoucheng: {
		trigger: { player: "phaseZhunbeiBegin" },
		audio: "moucheng",
		forced: true,
		juexingji: true,
		skillAnimation: true,
		animationColor: "gray",
		derivation: "xinjingong",
		filter(event, player) {
			return game.hasPlayer2(function (current) {
				return (
					current.getAllHistory("sourceDamage", function (evt) {
						if (!evt.card || evt.card.name != "sha" || evt.getParent().type != "card") {
							return false;
						}
						var evt2 = evt.getParent(4);
						return evt2 && evt2.name == "xinlianji" && evt2.player == player;
					}).length > 0
				);
			});
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			player.changeSkills(["xinjingong"], ["xinlianji"]);
		},
		ai: { combo: "xinlianji" },
	},
	xinjingong: {
		audio: "jingong",
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return (
				event.xinjingong_list &&
				player.countCards("hes", function (card) {
					return card.name == "sha" || get.type(card) == "equip";
				})
			);
		},
		onChooseToUse(event) {
			if (!game.online) {
				var evt = event.getParent();
				if (evt.name != "phaseUse") {
					return;
				}
				if (!evt.xinjingong_list) {
					var list = get.inpile("trick").randomGets(2);
					if (Math.random() < 0.5) {
						list.push("wy_meirenji");
					} else {
						list.push("wy_xiaolicangdao");
					}
					evt.xinjingong_list = list;
				}
				if (!event.xinjingong_list) {
					event.set("xinjingong_list", evt.xinjingong_list);
				}
			}
		},
		chooseButton: {
			dialog(event, player) {
				var list = [];
				for (var i of event.xinjingong_list) {
					list.push(["锦囊", "", i]);
				}
				return ui.create.dialog("矜功", [list, "vcard"]);
			},
			filter(button, player) {
				return lib.filter.filterCard({ name: button.link[2] }, player, _status.event.getParent());
			},
			check(button) {
				return _status.event.player.getUseValue({ name: button.link[2] });
			},
			backup(links, player) {
				return {
					audio: "jingong",
					popname: true,
					position: "hes",
					viewAs: { name: links[0][2] },
					check(card) {
						return 6 - get.value(card);
					},
					filterCard(card) {
						return card.name == "sha" || get.type(card) == "equip";
					},
				};
			},
			prompt(links, player) {
				return "将一张【杀】或装备牌当做" + get.translation(links[0][2]) + "使用";
			},
		},
		ai: {
			order: 2,
			result: {
				player: 1,
			},
		},
	},
	wylianji: {
		enable: "phaseUse",
		audio: 2,
		usable: 1,
		filter(event, player) {
			return player.hasCard(lib.skill.wylianji.filterCard);
		},
		check(card) {
			if (card.name == "sha") {
				return 1;
			} else {
				if (get.tag(card, "damage")) {
					if (get.tag(card, "multineg")) {
						return 5;
					}
					return 2;
				}
			}
			return 0;
		},
		filterCard(card) {
			return get.name(card) == "sha" || (get.type(card, "trick") == "trick" && get.color(card) == "black" && !get.info(card).multitarget && get.info(card).enable);
		},
		filterTarget(card, player, target) {
			return (
				target != player &&
				!target.isMin() &&
				(player.canUse(card, target, false) ||
					game.hasPlayer(function (current) {
						return current != player && target.canUse(card, current);
					}))
			);
		},
		discard: false,
		lose: true,
		delay: false,
		async content(event, trigger, player) {
			const { target, cards } = event;
			await player.showCards(get.translation(player) + "对" + get.translation(target) + "发动了【连计】", cards);
			let equip1 = get.cardPile2(function (card) {
				return get.subtype(card) == "equip1";
			}, "random");
			if (!equip1) {
				player.popup("杯具");
				game.log("牌堆中无装备");
				event.finish();
				return;
			}
			if (equip1.name == "qinggang" && !lib.inpile.includes("qibaodao")) {
				equip1.remove();
				equip1 = game.createCard2("qibaodao", equip1.suit, equip1.number);
			}
			target.$draw(equip1);
			await target.chooseUseTarget(true, equip1, "nothrow", "nopopup");
			await game.delay();
			game.updateRoundNumber();
			const card = cards[0];
			const bool1 = game.hasPlayer(function (current) {
				return current != player && target.canUse(card, current);
			});
			const bool2 = player.canUse(card, target, false);
			let controlResult;
			if (bool1 && bool2) {
				controlResult = await target
					.chooseControl(function () {
						return 0;
					})
					.set("choiceList", ["对除" + get.translation(player) + "以外的角色使用" + get.translation(cards) + "，并将装备区里的武器牌交给该牌的一个目标角色", "视为" + get.translation(player) + "对你使用" + get.translation(cards) + "，并将装备区内的武器牌交给" + get.translation(player)])
					.forResult();
			} else if (bool1) {
				event.directindex = 0;
			} else if (bool2) {
				event.directindex = 1;
			} else {
				event.finish();
				return;
			}
			if (controlResult && typeof event.directindex != "number") {
				event.directindex = controlResult.index;
			}
			if (event.directindex == 1) {
				event.insert(lib.skill.wylianji.content_use, {
					player: player,
					target: target,
					card: card,
				});
			} else {
				event.insert(lib.skill.wylianji.content_give, {
					player: target,
					card: card,
					targets: game.filterPlayer(function (current) {
						return current != player;
					}),
				});
			}
		},
		async content_use(event, trigger, player) {
			const { card, target } = event;
			await player.useCard(card, target);
			if (!get.owner(card)) {
				await target.gain(card, "gain2");
			}
			const equip1 = target.getEquips(1);
			if (equip1.length) {
				await game.delay();
				await target.give(equip1, player);
				target.line(player);
			}
		},
		async content_give(event, trigger, player) {
			const { card, targets } = event;
			const select = get.select(get.info(card).selectTarget);
			let result;
			if (select[1] == -1) {
				for (let i = 0; i < targets.length; i++) {
					if (!player.canUse(card, targets[i])) {
						targets.splice(i--, 1);
					}
				}
				if (targets.length) {
					await player.useCard(card, targets);
				}
				event.list = targets.slice(0);
			} else {
				result = await player
					.chooseTarget(select, "选择" + get.translation(card) + "的目标", true, function (cardx, player, target) {
						var card = _status.event.card;
						return _status.event.targets.includes(target) && player.canUse(card, target);
					})
					.set("ai", function (target) {
						var card = _status.event.card;
						var player = _status.event.player;
						return get.effect(target, card, player, player);
					})
					.set("targets", targets)
					.set("card", card)
					.forResult();
				if (result.bool) {
					await player.useCard(card, result.targets);
					event.list = result.targets.slice(0);
				}
			}
			const equip1 = player.getEquips(1);
			if (equip1.length) {
				for (let i = 0; i < event.list.length; i++) {
					if (event.list[i].isDead()) {
						event.list.splice(i--, 1);
					}
				}
				if (event.list.length > 1) {
					const result2 = await player
						.chooseTarget(true, "将" + get.translation(equip1) + "交给一名角色", function (card, player, target) {
							return _status.event.list.includes(target);
						})
						.set("ai", function (target) {
							return get.attitude(player, target);
						})
						.set("list", _status.event.list)
						.forResult();
					event.equip1 = equip1;
					if (result2.bool && result2.targets.length && event.equip1) {
						await player.give(event.equip1, result2.targets[0]);
						player.line(result2.targets);
					}
				} else {
					if (event.list.length == 1) {
						await player.give(equip1, event.list[0]);
						player.line(event.list);
					}
					event.finish();
					return;
				}
			} else {
				event.finish();
				return;
			}
		},
		ai: {
			order: 7,
			result: {
				target(player, target) {
					if (ui.selected.cards.length) {
						var card = ui.selected.cards[0];
						var bool = card.name != "sha";
						if (
							game.hasPlayer(function (current) {
								return target.canUse(card, current, bool) && get.effect(current, card, target, player) > 0;
							})
						) {
							var num = 1;
							if (target.getEquip(1)) {
								num = 0.6;
							}
							if (target.hasSkillTag("noe")) {
								num *= 2;
							}
							return num;
						}
					}
					return 0;
				},
			},
		},
	},
	moucheng: {
		audio: 2,
		derivation: ["jingong", "wy_meirenji", "wy_xiaolicangdao"],
		trigger: { global: "damageEnd" },
		forced: true,
		popup: false,
		filter(event, player) {
			return event.source != player && event.getParent(2).name == "useCard" && event.getParent(4).name == "wylianji";
		},
		init(player) {
			player.storage.moucheng = 0;
		},
		intro: {
			content: "已造成#点伤害",
		},
		juexingji: true,
		async content(event, trigger, player) {
			player.storage.moucheng += trigger.num;
			if (player.hasSkill("moucheng")) {
				player.markSkill("moucheng");
				player.syncStorage("moucheng");
			}
			if (player.storage.moucheng >= 3) {
				event.trigger("mouchengAwaken");
			}
		},
		group: "moucheng_awaken",
		subSkill: {
			awaken: {
				audio: "moucheng",
				trigger: { player: "mouchengAwaken" },
				forced: true,
				skillAnimation: true,
				animationColor: "gray",
				async content(event, trigger, player) {
					player.awakenSkill("moucheng");
					player.changeSkills(["jingong"], ["wylianji"]);
				},
			},
		},
		ai: {
			combo: "wylianji",
		},
	},
	jingong: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return (
				event.xinjingong_list &&
				player.countCards("hes", function (card) {
					return card.name == "sha" || get.type(card) == "equip";
				})
			);
		},
		onChooseToUse(event) {
			if (!game.online) {
				var evt = event.getParent();
				if (evt.name != "phaseUse") {
					return;
				}
				if (!evt.xinjingong_list) {
					var list = get.inpile("trick").randomGets(2);
					if (Math.random() < 0.5) {
						list.push("wy_meirenji");
					} else {
						list.push("wy_xiaolicangdao");
					}
					evt.xinjingong_list = list;
				}
				if (!event.xinjingong_list) {
					event.set("xinjingong_list", evt.xinjingong_list);
				}
			}
		},
		chooseButton: {
			dialog(event, player) {
				var list = [];
				for (var i of event.xinjingong_list) {
					list.push(["锦囊", "", i]);
				}
				return ui.create.dialog("矜功", [list, "vcard"]);
			},
			filter(button, player) {
				return lib.filter.filterCard({ name: button.link[2] }, player, _status.event.getParent());
			},
			check(button) {
				return _status.event.player.getUseValue({ name: button.link[2] });
			},
			backup(links, player) {
				return {
					audio: "jingong",
					popname: true,
					position: "hes",
					viewAs: { name: links[0][2] },
					check(card) {
						return 6 - get.value(card);
					},
					filterCard(card) {
						return card.name == "sha" || get.type(card) == "equip";
					},
					async precontent(event, trigger, player) {
						player.addTempSkill("jingong2");
					},
				};
			},
			prompt(links, player) {
				return "将一张【杀】或装备牌当做" + get.translation(links[0][2]) + "使用";
			},
		},
		ai: {
			order: 2,
			result: {
				player(player) {
					if ((player.hp <= 2 || player.needsToDiscard()) && !player.getStat("damage")) {
						return 0;
					}
					return 1;
				},
			},
		},
	},
	jingong2: {
		trigger: { player: "phaseJieshuBegin" },
		forced: true,
		sourceSkill: "jingong",
		filter(event, player) {
			return !player.getStat("damage");
		},
		async content(event, trigger, player) {
			player.loseHp();
		},
	},
	jingong3: { charlotte: true },
};

export const translate = {
	wangyun: "王允",
	wylianji: "连计",
	wylianji_info: "出牌阶段限一次，你可以展示一张【杀】或黑色锦囊牌，并令一名其他角色将牌堆中的随机一张武器牌置入装备区（可替换原装备）。然后该角色选择一项：1.对除你以外的角色使用该牌，并将装备区里的武器牌交给该牌的一个目标角色；2.令你对其使用此牌，然后获得此牌，并将装备区内的武器牌交给你。",
	// from here
	moucheng: "谋逞",
	moucheng_info: `觉醒技，当其他角色使用因${get.poptip("wylianji")}交给其的牌累计造成伤害达到3点后，你失去技能${get.poptip("wylianji")}，然后获得技能${get.poptip("jingong")}。`,
	jingong: "矜功",
	jingong2: "矜功",
	jingong_backup: "矜功",
	jingong_info: "出牌阶段限一次，你可以将一张装备牌或【杀】当做一张随机锦囊牌使用（三选一，其中一张为【美人计】或【笑里藏刀】），然后本回合的结束阶段，若你于本回合内未造成过伤害，你失去1点体力。",
	xinlianji: "连计",
	xinlianji_info: "出牌阶段限一次，你可以弃置一张手牌，令一名其他角色使用牌堆中的一张随机武器牌。然后其选择一项：对你指定的一名角色使用一张【杀】，或令你将其装备区里的武器牌交给任意角色。",
	xinmoucheng: "谋逞",
	xinmoucheng_info: `觉醒技，准备阶段，若有角色因你发动${get.poptip("xinlianji")}使用【杀】而造成过伤害，则你失去${get.poptip("xinlianji")}并获得${get.poptip("xinjingong")}。`,
	xinjingong: "矜功",
	xinjingong_backup: "矜功",
	xinjingong_info: "出牌阶段限一次，你可以将一张【杀】或装备牌当做三张随机锦囊牌中的一张使用。",
	"#wylianji1": "两计扣用，以摧强势。",
	"#wylianji2": "容老夫细细思量。",
	"#moucheng1": "董贼伏诛，天下太平！",
	"#moucheng2": "叫天不应，叫地不灵，今天就是你的死期！",
	"#wangyun:die": "努力谢关东诸公，勤以国家为念！",
	"#jingong1": "若无老夫之谋，尔等皆化为腐土也。",
	"#jingong2": "董贼旧部，可尽诛之！",
};

export const characterTitle = {
	wangyun: "忠魂不泯",
};

export const characterIntro = {
	wangyun: "王允（137~192年），字子师，太原郡祁县（今山西祁县）人。东汉末年时期大臣。出身太原王氏，世代官宦。举孝廉出身，司徒高第征为侍御史。出任豫州刺史，勤政爱民。斗争中常侍张让失败后，去官隐居。中平六年，大将军何进掌权之后，辟为从事中郎，迁河南尹。董卓拥立汉献帝即位后，代替杨彪，拜太仆、尚书令、司徒，密谋刺死董卓，联合吕布共同执政，日益骄傲自满。初平三年（192年），董卓余党李傕、郭汜、樊稠等攻破长安。王允兵败处死，时年五十六岁。",
};

export const rank = "bm";

export const rarity = "epic";
