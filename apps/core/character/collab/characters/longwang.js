import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	longwang: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["dclonggong", "dcsitian"],
		names: "敖|广",
	},
};

export const skill = {
	//龙王
	dclonggong: {
		audio: 2,
		trigger: { player: "damageBegin4" },
		usable: 1,
		filter(event, player) {
			return event.source && event.source.isIn();
		},
		logTarget: "source",
		check(event, player) {
			return get.attitude(player, event.source) >= 0 || player.hp <= Math.max(2, event.num);
		},
		async content(event, trigger, player) {
			trigger.cancel();
			var card = get.cardPile2(function (card) {
					return get.type(card, null, false) == "equip";
				}),
				source = trigger.source;
			if (card && source && source.isIn()) {
				await source.gain(card, "gain2");
			}
		},
		ai: {
			filterDamage: true,
			skillTagFilter(player) {
				return !player.storage.counttrigger || !player.storage.counttrigger.dclonggong;
			},
		},
	},
	dcsitian: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			let colorx = false,
				hs = player.getCards("he");
			if (hs.length < 2) {
				return false;
			}
			for (const card of hs) {
				if (!lib.filter.cardDiscardable(card, player)) {
					continue;
				}
				const color = get.color(card, player);
				if (color == "none") {
					continue;
				}
				if (!colorx) {
					colorx = color;
				} else if (colorx != color) {
					return true;
				}
			}
			return false;
		},
		filterCard(card, player) {
			const color = get.color(card, player);
			if (color == "none") {
				return false;
			}
			return !ui.selected.cards.length || get.color(ui.selected.cards[0]) != color;
		},
		selectCard: 2,
		complexCard: true,
		prompt: "弃置两张颜色不同的牌并改变天气",
		check: card => 4.5 - get.value(card),
		async content(event, trigger, player) {
			const list = ["烈日", "雷电", "大浪", "暴雨", "大雾"].randomGets(2);
			const result = await player
				.chooseButton(true, ["请选择执行一个天气", [list.map(i => [i, '<div class="popup text" style="width:calc(100% - 10px);display:inline-block"><div class="skill">【' + i + "】</div><div>" + lib.skill.dcsitian.weathers[i].description + "</div></div>"]), "textbutton"]])
				.set("ai", button => {
					return lib.skill.dcsitian.weathers[button.link].ai(_status.event.player);
				})
				.forResult();
			if (result?.bool) {
				const choice = result.links[0];
				game.log(player, "将当前天气变更为", "#g" + choice);
				const next = game.createEvent("dcsitian_weather", false);
				next.player = player;
				next.setContent(lib.skill.dcsitian.weathers[choice].content);
				await next;
			}
		},
		ai: {
			order: 8,
			result: {
				player(player) {
					let num1 = 0,
						num2 = 0;
					game.countPlayer(current => {
						if (player == current) {
							return;
						}
						const att = get.attitude(player, current);
						if (att > 0) {
							num1++;
						} else {
							num2++;
						}
					});
					return num2 - num1;
				},
			},
		},
		subSkill: {
			dawu: {
				trigger: { player: "useCard" },
				forced: true,
				charlotte: true,
				filter(event, player) {
					return get.type2(event.card, false) == "basic";
				},
				async content(event, trigger, player) {
					trigger.targets.length = 0;
					trigger.all_excluded = true;
					player.removeSkill(event.name);
				},
				mark: true,
				marktext: "雾",
				intro: {
					name: "司天 - 大雾",
					content: "使用的下一张基本牌无效",
				},
			},
		},
		weathers: {
			烈日: {
				description: "你对其他角色造成1点火属性伤害。",
				async content(event, trigger, player) {
					const targets = game.filterPlayer(current => current != player).sortBySeat();
					player.line(targets, "fire");
					for (const target of targets) {
						await target.damage("fire");
					}
				},
				ai(player) {
					let effect = 0;
					game.countPlayer(function (current) {
						if (current == player) {
							return;
						}
						effect += get.damageEffect(current, player, player, "fire");
					});
					return effect;
				},
			},
			雷电: {
				description: "你令其他角色各进行一次判定。若结果为♠2~9，则其受到3点无来源雷属性伤害。",
				async content(event, trigger, player) {
					const targets = game.filterPlayer(current => current != player).sortBySeat();
					player.line(targets, "thunder");
					for (const target of targets) {
						if (!target.isIn()) {
							continue;
						}
						const result = await target.judge(lib.card.shandian.judge, "司天·雷电").set("judge2", lib.card.shandian.judge2).forResult();
						if (result?.bool == false) {
							await target.damage(3, "thunder", "nosource");
						}
					}
				},
				ai(player) {
					let effect = 0;
					game.countPlayer(function (current) {
						if (current == player) {
							return;
						}
						effect += get.damageEffect(current, current, player, "thunder") / 5;
					});
					return effect;
				},
			},
			大浪: {
				description: "你弃置其他角色装备区内的所有牌（装备区内没有牌的角色改为失去1点体力）。",
				async content(event, trigger, player) {
					const targets = game.filterPlayer(current => current != player).sortBySeat();
					player.line(targets, "green");
					for (const target of targets) {
						if (target.isIn()) {
							let num = target.countCards("e");
							if (num > 0) {
								await player.discardPlayerCard(target, true, "e", num);
							} else {
								await target.loseHp();
								await game.delayx();
							}
						}
					}
				},
				ai(player) {
					let effect = 0;
					game.countPlayer(function (current) {
						if (current == player) {
							return;
						}
						const es = current.getCards("e");
						if (es.length > 0) {
							const att = get.attitude(player, current),
								val = get.value(es, current);
							effect -= Math.sqrt(att) * val;
						} else {
							effect += get.effect(current, { name: "losehp" }, player, player);
						}
					});
					return effect;
				},
			},
			暴雨: {
				description: "你弃置一名角色的所有手牌。若其没有手牌，则改为令其失去1点体力。",
				async content(event, trigger, player) {
					const result = await player
						.chooseTarget("请选择【暴雨】的目标", "令目标角色弃置所有手牌。若其没有手牌，则其改为失去1点体力。")
						.set("ai", current => {
							const es = current.getCards("h"),
								player = get.player();
							if (es.length > 0) {
								const att = get.attitude(player, current),
									val = get.value(es, current);
								return -Math.sqrt(att) * val;
							}
							return get.effect(current, { name: "losehp" }, player, player);
						})
						.forResult();
					if (result?.bool) {
						const target = result.targets[0];
						player.line(target, "green");
						const num = target.countCards("h");
						if (num > 0) {
							await player.discardPlayerCard(target, true, "h", num);
						} else {
							await target.loseHp();
							await game.delayex();
						}
					}
				},
				ai(player) {
					return Math.max.apply(
						Math,
						game
							.filterPlayer(function (current) {
								return current != player;
							})
							.map(function (current) {
								const es = current.getCards("h");
								if (es.length > 0) {
									const att = get.attitude(player, current),
										val = get.value(es, current);
									return -Math.sqrt(att) * val;
								}
								return get.effect(current, { name: "losehp" }, player, player);
							})
					);
				},
			},
			大雾: {
				description: "你令所有其他角色获得如下效果：当其使用下一张基本牌时，取消之。",
				async content(event, trigger, player) {
					const targets = game.filterPlayer(current => current != player).sortBySeat();
					player.line(targets);
					for (const target of targets) {
						target.addSkill("dcsitian_dawu");
					}
				},
				ai(player) {
					let effect = 0;
					game.countPlayer(function (current) {
						if (current == player || current.hasSkill("dcsitian_dawu")) {
							return;
						}
						effect -= 0.5 * get.attitude(player, current);
					});
					return effect;
				},
			},
		},
	},
};

export const translate = {
	longwang: "龙王",
	dclonggong: "龙宫",
	dclonggong_info: "每回合限一次。当你受到伤害时，你可以防止此伤害，然后令伤害来源从牌堆中获得一张装备牌。",
	dcsitian: "司天",
	dcsitian_info: `出牌阶段，你可以弃置两张颜色不同的手牌。系统从所有${get.poptip({
		id: "sitian_tianqi",
		name: "天气",
		type: "character",
		info: "<li>烈日：你对其他角色依次造成1点火属性伤害。<br><li>雷电：你令其他角色各进行一次判定。若结果为♠2~9，则其受到3点无来源雷属性伤害。<br><li>大浪：你弃置其他角色装备区内的所有牌（装备区内没有牌的角色改为失去1点体力）。<br><li>暴雨：你弃置一名角色的所有手牌。若其没有手牌，则改为令其失去1点体力。<br><li>大雾：你令所有其他角色获得如下效果：当其使用下一张基本牌时，取消之。",
	})}中随机选择两个，你观看这些${get.poptip("sitian_tianqi")}并选择一个执行。`,
	"#dclonggong1": "停手，大哥！给东西能换条命不？",
	"#dclonggong2": "冤家宜解不宜结，莫要伤了和气。",
	"#dcsitian1": "观众朋友大家好，欢迎收看天气预报！",
	"#dcsitian2": "这一喷嚏，不知要掀起多少狂风暴雨。",
	"#longwang:die": "三年之期已到，哥们要回家啦……",
};

export const characterTitle = {
	longwang: "群龙之首",
};

export const characterIntro = {
	longwang: "东海龙王，名敖广，是中国古代神话传说中的龙族之王，为“四海龙王”之首，亦为所有水族之王。统治东海之洋，主宰着雨水、雷鸣、洪灾、海潮、海啸等。曾下陷东京、水淹陈塘关（影视设定）。在中国以东方为尊位，按周易来说东为阳，故此东海龙王排第一便是理所应当。常记载于《西游记》《封神演义》《三教搜神大全》等文学典籍。东海龙王居于东海的海底水晶宫（花果山瀑布顺流可直抵龙宫）。虽为司雨之神，但其保持着较大的特殊自由性，人间降雨由其它江河湖井龙王完成，很少需要东海龙王亲自降雨。海洋管辖之权为龙王所有，天庭一般任其自治。",
};

export const rank = "a";

export const rarity = "legend";
