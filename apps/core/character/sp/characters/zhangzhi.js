import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhangzhi: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["olbixin", "olximo"],
	},
};

export const skill = {
	//张芝
	olbixin: {
		audio: 2,
		trigger: { global: ["phaseZhunbeiBegin", "phaseJieshuBegin"] },
		onremove(player, skill) {
			let list = [skill, skill + "_basic", skill + "_trick", skill + "_equip"];
			for (let i of list) {
				player.removeStorage(i);
			}
			player.unmarkSkill(skill + "_mark");
		},
		map: { 基本: "basic", 锦囊: "trick", 装备: "equip" },
		filter(event, player) {
			const count = player.countMark("olbixin");
			if (count > 0 && event.player != player) {
				return false;
			}
			if (count > 1 && event.name == "phaseZhunbei") {
				return false;
			}
			if (count > 2) {
				return false;
			}
			const num = count >= 3 ? 3 : 1;
			const types = ["basic", "trick", "equip"].filter(type => {
				return player.countMark("olbixin_" + type) < num;
			});
			if (!types.length) {
				return false;
			}
			return lib.skill.olbixin.getList(player).length > 0;
		},
		getList(player, event) {
			const vcards = get.inpileVCardList(info => {
				if (info[0] != "basic") {
					return false;
				}
				if (player.getRoundHistory("useCard", evt => evt.card.name == info[2] && evt.card.nature === info[3]).length) {
					return false;
				}
				if (!event) {
					return player.hasUseTarget({ name: info[2], nature: info[3] });
				}
				return event.filterCard(get.autoViewAs({ name: info[2], nature: info[3] }, "unsure"), player, event);
			});
			return vcards;
		},
		async cost(event, trigger, player) {
			const types = ["basic", "trick", "equip"];
			const list = get.info(event.skill).getList(player);
			const dialog = ["###" + get.prompt("olbixin") + '###<div class="text center">摸' + get.cnNumber(player.countMark("olbixin") >= 3 ? 1 : 3) + "张牌，然后将所有指定类型的手牌当一张基本牌使用</div>"];
			dialog.push([types.map(i => get.translation(i)), "tdnodes"]);
			dialog.push([list, "vcard"]);
			const result = await player
				.chooseButton(dialog, 2)
				.set("filterButton", button => {
					const player = get.player(),
						count = player.countMark("olbixin"),
						num = count >= 3 ? 3 : 1;
					const type = typeof button.link;
					if (ui.selected.buttons.length && type == typeof ui.selected.buttons[0].link) {
						return false;
					}
					if (type == "string" && player.countMark("olbixin_" + lib.skill.olbixin.map[button.link]) >= num) {
						return false;
					}
					if (type != "string" && !player.hasUseTarget({ name: button.link[2], nature: button.link[3] })) {
						return false;
					}
					return true;
				})
				.set("ai", button => {
					const { player, list } = get.event();
					const type = typeof button.link;
					if (type == "string") {
						return (1.2 - list.indexOf(lib.skill.olbixin.map[button.link])) * 10;
					}
					return player.getUseValue({
						name: button.link[2],
						nature: button.link[3],
					});
				})
				.set(
					"list",
					types
						.map(i => [
							i,
							player
								.getCards("h", { type: i })
								.map(i => get.value(i))
								.reduce((p, c) => p + c, 0),
						])
						.sort((a, b) => a[1] - b[1])
						.map(i => i[0])
				)
				.forResult();
			event.result = {
				bool: result?.bool,
				cost_data: result?.links,
			};
		},
		async content(event, trigger, player) {
			if (typeof event.cost_data[0] != "string") {
				event.cost_data.reverse();
			}
			let type = event.cost_data[0],
				name = event.cost_data[1][2],
				nature = event.cost_data[1][3];
			game.log(player, "声明了", type + "牌");
			type = lib.skill.olbixin.map[type];
			event.type = type;
			event.card = { name: name, nature: nature };
			player.addMark(event.name + "_" + type, 1, false);
			player.localMarkSkill("olbixin_mark", player, event);
			await player.draw(player.countMark(event.name) >= 3 ? 1 : 3);
			await game.delayx();
			if (player.hasCard(card => get.type2(card) == event.type, "h")) {
				const cards = player.getCards("h", card => get.type2(card) == event.type);
				const cardx = get.autoViewAs(event.card, cards);
				if (player.hasUseTarget(cardx, true, false)) {
					await player.chooseUseTarget(cardx, cards, true, false).set("prompt", "选择" + get.translation(cardx) + "（" + get.translation(cards) + "）的目标");
				}
			}
		},
		group: "olbixin_full",
		subSkill: {
			full: {
				audio: "olbixin",
				onChooseToUse(event) {
					if (game.online || event.olbixin_list) {
						return;
					}
					const player = event.player;
					player.localMarkSkill("olbixin_mark", player, event);
					const list = lib.skill.olbixin.getList(player, event);
					event.set("olbixin_list", list);
				},
				enable: "chooseToUse",
				filter(event, player) {
					if (event.olbixin) {
						return false;
					}
					const count = player.countMark("olbixin");
					if (count <= 2) {
						return false;
					}
					const num = count >= 3 ? 3 : 1;
					const types = ["basic", "trick", "equip"].filter(type => {
						return player.countMark("olbixin_" + type) < num;
					});
					if (!types.length) {
						return false;
					}
					return event.olbixin_list?.length > 0;
				},
				prompt: "你可以声明一种牌的类型（每种类型限三次），并选择一种你本轮未使用过且有合法目标的基本牌。你摸一张牌，然后若你有此类型的手牌，你将所有此类型的手牌当此基本牌使用。",
				chooseButton: {
					dialog(event, player) {
						const list = event.olbixin_list;
						const types = ["basic", "trick", "equip"];
						return ui.create.dialog('###笔心###<div class="text center">摸一张牌，然后将所有指定类型的手牌当一张基本牌使用</div>', [types.map(i => get.translation(i)), "tdnodes"], [list, "vcard"]);
					},
					filter(button, player) {
						const count = player.countMark("olbixin"),
							num = count >= 3 ? 3 : 1;
						const type = typeof button.link;
						if (ui.selected.buttons.length && type == typeof ui.selected.buttons[0].link) {
							return false;
						}
						if (type == "string" && player.countMark("olbixin_" + lib.skill.olbixin.map[button.link]) >= num) {
							return false;
						}
						if (type != "string" && !_status.event.getParent().filterCard({ name: button.link[2], nature: button.link[3] }, player, _status.event.getParent())) {
							return false;
						}
						return true;
					},
					select: 2,
					check(button) {
						const types = ["basic", "trick", "equip"];
						const type = typeof button.link;
						const player = _status.event.player;
						const list = types
							.map(i => [
								i,
								player
									.getCards("h", { type: i })
									.map(i => get.value(i))
									.reduce((p, c) => p + c, 0),
							])
							.sort((a, b) => a[1] - b[1])
							.map(i => i[0]);
						if (type == "string") {
							return (1.2 - list.indexOf(button.link) + Math.sqrt(3 - player.countMark("olbixin_" + lib.skill.olbixin.map[button.link]))) * 10;
						}
						if (_status.event.getParent().type != "phase") {
							return 1;
						}
						return player.getUseValue({ name: button.link[2], nature: button.link[3] });
					},
					backup(links, player) {
						if (typeof links[0] != "string") {
							links.reverse();
						}
						return {
							audio: "olbixin",
							popname: true,
							position: "h",
							filterCard: () => false,
							selectCard: -1,
							type: lib.skill.olbixin.map[links[0]],
							viewAs: { name: links[1][2], nature: links[1][3] },
							log: false,
							async precontent(event, trigger, player) {
								player.logSkill("olbixin");
								const type = lib.skill.olbixin_full_backup.type;
								game.log(player, "声明了", type, "牌");
								player.addMark("olbixin_" + type, 1, false);
								player.localMarkSkill("olbixin_mark", player, event);
								await player.draw(player.countMark("olbixin") >= 3 ? 1 : 3);
								const cards = player.getCards("h", card => get.type2(card) == lib.skill.olbixin_full_backup.type);
								const cardsx = cards.filter(i => game.checkMod(i, player, "unchanged", "cardEnabled2", player) !== false);
								if (cardsx.length && cardsx.length == cards.length) {
									event.result.cards = cards;
									await game.delayx();
								} else {
									event.cancel();
									// event.getParent().set('olbixin',true);
									event.getParent().goto(0);
									delete event.getParent().openskilldialog;
								}
							},
						};
					},
					prompt(links, player) {
						return "摸一张牌，然后将所有" + get.translation(links[0]) + "牌当做" + (get.translation(links[1][3]) || "") + get.translation(links[1][2]) + "使用";
					},
				},
				hiddenCard(player, name) {
					const count = player.countMark("olbixin");
					if (!lib.inpile.includes(name) || get.type(name) != "basic" || count < 3) {
						return false;
					}
					const types = ["basic", "trick", "equip"].filter(type => {
						return player.countMark("olbixin_" + type) < 3;
					});
					return types.length;
				},
				ai: {
					fireAttack: true,
					respondSha: true,
					respondShan: true,
					skillTagFilter(player) {
						const count = player.countMark("olbixin");
						if (count < 3) {
							return;
						}
						const types = ["basic", "trick", "equip"].filter(type => {
							return player.countMark("olbixin_" + type) < 3;
						});
						if (types.length) {
							return true;
						}
					},
					order: 1,
					result: {
						player(player) {
							if (_status.event.dying) {
								return get.attitude(player, _status.event.dying);
							}
							return 1;
						},
					},
				},
			},
			full_backup: {},
			mark: {
				intro: {
					mark(dialog, storage, player) {
						const max = player.countMark("olbixin") < 3 ? 1 : 3,
							types = ["basic", "trick", "equip"];
						dialog.addText(`剩余声明次数`);
						for (const type of types) {
							dialog.addText(`${get.translation(type)}：${max - player.countMark(`olbixin_${type}`)}`);
						}
					},
				},
			},
		},
	},
	olximo: {
		audio: 3,
		trigger: { player: "logSkill" },
		derivation: "olfeibai",
		filter(event, player) {
			return event.skill == "olbixin" && player.countMark("olbixin") < 3;
		},
		forced: true,
		logAudio(event, player) {
			return "olximo" + (1 + player.countMark("olbixin")) + ".mp3";
		},
		async content(event, trigger, player) {
			player.addMark("olbixin", 1, false);
			game.log(player, "删除了", "#g【笔心】", "描述的前五个字符");
			if (player.countMark("olbixin") === 3) {
				game.log(player, "交换了", "#g【笔心】", "方括号中的两个数字");
				//player.removeSkill('olximo');
				//game.log(player,'失去了技能','#g【洗墨】');
				player.changeSkills(["olfeibai"], ["olximo"]);
			}
		},
		ai: {
			combo: "olbixin",
		},
	},
	olfeibai: {
		audio: 2,
		trigger: {
			source: "damageBegin1",
			player: "recoverBegin",
		},
		filter(event, player) {
			var storage = player.storage.olfeibai;
			var evt = event.getParent(),
				card = event.card;
			if (evt.player != player || !card) {
				return false;
			}
			if (storage && event.name == "recover") {
				return get.color(card) != "red";
			}
			if (!storage && event.name == "damage") {
				return get.color(card) != "black";
			}
			return false;
		},
		async content(event, trigger, player) {
			player.changeZhuanhuanji("olfeibai");
			trigger.num++;
		},
		zhuanhuanji: true,
		forced: true,
		mark: true,
		marktext: "☯",
		intro: {
			content(storage, player) {
				if (storage) {
					return "转换技。当你因执行你使用的非红色牌的效果而回复体力时，此回复值+1。";
				}
				return "转换技。当你因执行你使用的非黑色牌的效果而造成伤害时，此伤害值+1。";
			},
		},
	},
	//新诸葛瑾
	olhuanshi: {
		audio: "huanshi",
		trigger: { global: "judge" },
		filter(event, player) {
			return player.countCards("h") > 0;
		},
		logTarget: "player",
		prompt2(event, player) {
			var str = get.translation(event.player) + "的" + event.judgestr + "判定为" + get.translation(event.player.judging[0]) + "。你可以令其观看你的牌，其选择一张牌进行改判。";
			if (!player.hasSkill("olhuanshi_mark", null, null, false)) {
				str += "然后你可以重铸任意张牌。";
			}
			return str;
		},
		check(event, player) {
			if (get.attitude(player, event.player) <= 0) {
				return false;
			}
			var cards = player.getCards("he");
			var judge = event.judge(event.player.judging[0]);
			for (var i = 0; i < cards.length; i++) {
				var judge2 = event.judge(cards[i]);
				if (judge2 > judge) {
					return true;
				}
				if (_status.currentPhase != player && judge2 == judge && get.color(cards[i]) == "red" && get.useful(cards[i]) < 5) {
					return true;
				}
			}
			return false;
		},
		async content(event, trigger, player) {
			const target = trigger.player;
			const judge = trigger.judge(target.judging[0]);
			const attitude = get.attitude(target, player);
			const result = await target
				.choosePlayerCard("请选择代替判定的牌", "he", "visible", true, player)
				.set("ai", function (button) {
					var card = button.link;
					var judge = _status.event.judge;
					var attitude = _status.event.attitude;
					var result = trigger.judge(card) - judge;
					var player = _status.event.player;
					if (result > 0) {
						return 20 + result;
					}
					if (result == 0) {
						if (_status.currentPhase == player) {
							return 0;
						}
						if (attitude >= 0) {
							return get.color(card) == "red" ? 7 : 0 - get.value(card);
						} else {
							return get.color(card) == "black" ? 10 : 0 + get.value(card);
						}
					}
					if (attitude >= 0) {
						return get.color(card) == "red" ? 0 : -10 + result;
					} else {
						return get.color(card) == "black" ? 0 : -10 + result;
					}
				})
				.set("filterButton", function (button) {
					var player = _status.event.target;
					var card = button.link;
					var mod2 = game.checkMod(card, player, "unchanged", "cardEnabled2", player);
					if (mod2 != "unchanged") {
						return mod2;
					}
					var mod = game.checkMod(card, player, "unchanged", "cardRespondable", player);
					if (mod != "unchanged") {
						return mod;
					}
					return true;
				})
				.set("judge", judge)
				.set("attitude", attitude)
				.forResult();
			let result2;
			if (result.bool) {
				event.card = result.links[0];
				const next = player.respond(event.card, "highlight", "noOrdering");
				next.nopopup = true;
				result2 = await next.forResult();
			} else {
				event.finish();
				return;
			}
			if (result2.bool) {
				if (trigger.player.judging[0].clone) {
					trigger.player.judging[0].clone.classList.remove("thrownhighlight");
					game.broadcast(function (card) {
						if (card.clone) {
							card.clone.classList.remove("thrownhighlight");
						}
					}, trigger.player.judging[0]);
					game.addVideo("deletenode", player, get.cardsInfo([trigger.player.judging[0].clone]));
				}
				game.cardsDiscard(trigger.player.judging[0]);
				trigger.player.judging[0] = event.card;
				trigger.orderingCards.add(event.card);
				game.log(trigger.player, "的判定牌改为", event.card);
				await game.delay(2);
			}
			if (!player.countCards("h") || player.hasSkill("olhuanshi_mark", null, null, false)) {
				event.finish();
				return;
			}
			const result3 = await player
				.chooseCard("是否重铸任意张手牌？", "操作提示：选择要重铸的牌并点击“确定”", [1, player.countCards("h")], lib.filter.cardRecastable, "allowChooseAll")
				.set("ai", function (card) {
					var player = _status.event.player,
						cards = ui.selected.cards;
					if (!player.hasSkill("olmingzhe")) {
						return 5 - get.value(card);
					}
					for (var i of cards) {
						if (get.color(i, player) == "red") {
							return 5 - get.value(card);
						}
					}
					return 7.5 - get.value(card);
				})
				.forResult();
			if (result3.bool) {
				player.addTempSkill("olhuanshi_mark");
				await player.recast(result3.cards);
			}
		},
		ai: {
			rejudge: true,
			tag: {
				rejudge: 1,
			},
		},
		subSkill: { mark: { charlotte: true } },
	},
};

export const translate = {
	olhuanshi: "缓释",
	olhuanshi_info: "一名角色的判定牌生效前，你可以令其观看你的手牌并选择你的一张牌，你打出此牌代替判定牌。然后你可以重铸任意张牌（每回合限重铸一次）。",
	zhangzhi: "张芝",
	olbixin: "笔心",
	olbixin_info: "一名角色的准备阶段或结束阶段，你可以声明一种牌的类型（每种类型限[1]次），并选择一种你本轮未使用过且有合法目标的基本牌。你摸[3]张牌，然后若你有此类型的手牌，你将所有此类型的手牌当此基本牌使用。",
	olximo: "洗墨",
	olximo_info: `锁定技，当你发动${get.poptip("olbixin")}后，你移除其描述的前五个字符。若你已发动三次${get.poptip("olbixin")}，交换中括号中的两个数字，失去${get.poptip("olximo")}并获得${get.poptip("olfeibai")}。`,
	olfeibai: "飞白",
	olfeibai_info: "转换技，锁定技。阳：当你因执行你使用的非黑色牌的效果而造成伤害时，此伤害值+1；阴：当你因执行你使用的非红色牌的效果而回复体力时，此回复值+1。",
	"#olbixin1": "携笔落云藻，文书剖纤毫。",
	"#olbixin2": "执纸抒胸臆，挥笔涕汍澜。",
	"#olximo1": "帛尽漂洗，以待后用。",
	"#olximo2": "故帛无尽，而笔不停也。",
	"#olximo3": "以帛为纸，临池习书。",
	"#zhangzhi:die": "力透三分，何以言老……",
	"#olfeibai1": "字之体势，一笔而成。",
	"#olfeibai2": "超前绝伦，独步无双。",
};

export const dynamicTranslate = {
	olbixin(player) {
		var count = player.countMark("olbixin");
		if (count < 3) {
			return lib.translate.olbixin_info.slice(count * 5);
		}
		return "你可以声明一种牌的类型（每种类型限[3]次），并选择一种你本轮未使用过且有合法目标的基本牌。你摸[1]张牌，然后若你有此类型的手牌，你将所有此类型的手牌当此基本牌使用。";
	},
	olfeibai(player) {
		const bool = player.storage.olfeibai;
		let yang = "当你因执行你使用的非黑色牌的效果而造成伤害时，此伤害值+1",
			yin = "当你因执行你使用的非红色牌的效果而回复体力时，此回复值+1";
		if (bool) {
			yin = `<span class='bluetext'>${yin}</span>`;
		} else {
			yang = `<span class='firetext'>${yang}</span>`;
		}
		let start = "转换技，锁定技。",
			end = "。";
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
};

export const characterTitle = {
	zhangzhi: "草圣",
};

export const characterIntro = {
	zhangzhi: "张芝（？—192年），字伯英，敦煌郡渊泉县（今甘肃省瓜州县）人。东汉书法家、“草书之祖”，大司农张奂的儿子。出身名门，拒绝朝廷征召，潜心研习书法。擅长草书中的章草，将古代当时字字区别、笔画分离的草法，改为上下牵连富于变化的新写法，富有独创性，在当时影响很大。李志敏评价：“张芝创造了草书问世以来的第一座高峰，精熟神妙，兼善章今”。 没有真迹传世，仅存《八月帖》等刻帖。汉献帝初平三年，去世于家中，著有《笔心论》，与钟繇、王羲之和王献之并称“书中四贤”。",
};

export const rank = "b";

export const rarity = "epic";
