import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	caoxiancaohua: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["huamu", "qianmeng", "liangyuan", "jisi"],
		names: "曹|宪-曹|华",
	},
};

export const skill = {
	//曹宪曹华
	huamu: {
		audio: 6,
		trigger: { player: "useCardAfter" },
		locked: false,
		filter(event, player) {
			if (
				!player.hasHistory("lose", function (evt) {
					const evtx = evt.relatedEvent || evt.getParent();
					return evt.hs.length > 0 && evtx == event;
				}) ||
				!event.cards.filterInD("oe").length
			) {
				return false;
			}
			var history = game.getGlobalHistory("useCard");
			var index = history.indexOf(event);
			if (index < 1) {
				return false;
			}
			return get.color(event.card) != get.color(history[index - 1].card);
		},
		prompt2: event => "将" + get.translation(event.cards.filterInD("oe")) + "置于武将牌上",
		check(event, player) {
			if (
				!game.hasPlayer(function (current) {
					return current.hasSkill("qianmeng", null, null, false) && get.attitude(player, current) > 0;
				})
			) {
				return false;
			}
			var cards = event.cards.filterInD("e");
			if (!cards.length) {
				return true;
			}
			var card = cards[0];
			if (get.owner(card) == player) {
				if (get.value(card, player) <= 0) {
					return true;
				}
				var subtype = get.subtype(card);
				if (
					player.hasCard("hs", function (card) {
						return get.subtype(card) == subtype && player.canUse(card, player) && get.effect(player, card, player, player) > 0;
					})
				) {
					return true;
				}
			}
			return false;
		},
		async content(event, trigger, player) {
			const cards = trigger.cards.filterInD("oe");
			player.addToExpansion({ cards, animate: "gain2", gaintag: ["huamu"] });
		},
		ai: {
			reverseOrder: true,
			combo: "qianmeng",
		},
		mod: {
			aiOrder(player, card, num) {
				if (typeof card == "object") {
					var history = game.getGlobalHistory("useCard");
					if (!history.length) {
						return;
					}
					var evt = history[history.length - 1];
					if (evt && evt.card && get.color(evt.card) != get.color(card)) {
						return num + 4;
					}
				}
			},
		},
		marktext: "木",
		intro: {
			name: "灵杉&玉树",
			markcount(storage, player) {
				var red = [],
					black = [];
				var cards = player.getExpansions("huamu");
				for (var i of cards) {
					var color = get.color(i, false);
					(color == "red" ? red : black).push(i);
				}
				return "" + black.length + "/" + red.length;
			},
			content: "expansion",
			mark(dialog, storage, player) {
				var red = [],
					black = [];
				var cards = player.getExpansions("huamu");
				for (var i of cards) {
					var color = get.color(i, false);
					(color == "red" ? red : black).push(i);
				}
				if (black.length) {
					dialog.addText("灵杉");
					dialog.addSmall(black);
				}
				if (red.length) {
					dialog.addText("玉树");
					dialog.addSmall(red);
				}
			},
		},
	},
	qianmeng: {
		audio: 2,
		trigger: {
			global: ["loseAfter", "equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		filter(event, player) {
			if (event.name == "addToExpansion") {
				if (event.gaintag.includes("huamu")) {
					var cards = event.player.getExpansions("huamu"),
						red = cards.filter(function (i) {
							return get.color(i, false) == "red";
						});
					if (cards.length == red.length || red.length == 0 || cards.length == red.length * 2) {
						return true;
					}
				}
			}
			if (event.name == "lose" && event.getlx !== false) {
				for (var i in event.gaintag_map) {
					if (event.gaintag_map[i].includes("huamu")) {
						var cards = event.player.getExpansions("huamu"),
							red = cards.filter(function (i) {
								return get.color(i, false) == "red";
							});
						return cards.length == red.length || red.length == 0 || cards.length == red.length / 2;
					}
				}
				return false;
			}
			return (
				game.getGlobalHistory("cardMove", function (evt) {
					if (evt.name != "lose" || event != evt.getParent()) {
						return false;
					}
					for (var i in evt.gaintag_map) {
						if (evt.gaintag_map[i].includes("huamu")) {
							var cards = evt.player.getExpansions("huamu"),
								red = cards.filter(function (i) {
									return get.color(i, false) == "red";
								});
							return cards.length == red.length || red.length == 0 || cards.length == red.length / 2;
						}
					}
					return false;
				}).length > 0
			);
		},
		forced: true,
		async content(event, trigger, player) {
			player.draw();
		},
		ai: { combo: "huamu" },
	},
	liangyuan: {
		audio: 2,
		enable: "chooseToUse",
		hiddenCard(player, name) {
			if (player.getStorage("liangyuan_used").includes(name)) {
				return false;
			}
			if (name == "tao") {
				return game.hasPlayer(function (current) {
					var storage = current.getExpansions("huamu");
					return (
						storage.length > 0 &&
						storage.filter(function (i) {
							return get.color(i, false) == "red";
						}).length > 0
					);
				});
			} else if (name == "jiu") {
				return game.hasPlayer(function (current) {
					var storage = current.getExpansions("huamu");
					return (
						storage.length > 0 &&
						storage.filter(function (i) {
							return get.color(i, false) == "black";
						}).length > 0
					);
				});
			}
			return false;
		},
		filter(event, player) {
			if (event.type == "wuxie") {
				return false;
			}
			if (
				!player.getStorage("liangyuan_used").includes("tao") &&
				event.filterCard(get.autoViewAs({ name: "tao" }, "unsure"), player, event) &&
				game.hasPlayer(function (current) {
					var storage = current.getExpansions("huamu");
					return (
						storage.length > 0 &&
						storage.filter(function (i) {
							return get.color(i, false) == "red";
						}).length > 0
					);
				})
			) {
				return true;
			}
			if (
				!player.getStorage("liangyuan_used").includes("jiu") &&
				event.filterCard(get.autoViewAs({ name: "jiu" }, "unsure"), player, event) &&
				game.hasPlayer(function (current) {
					var storage = current.getExpansions("huamu");
					return (
						storage.length > 0 &&
						storage.filter(function (i) {
							return get.color(i, false) == "black";
						}).length > 0
					);
				})
			) {
				return true;
			}
			return false;
		},
		chooseButton: {
			dialog() {
				return ui.create.dialog("良缘", [["tao", "jiu"], "vcard"], "hidden");
			},
			filter(button, player) {
				var evt = _status.event.getParent();
				var name = button.link[2],
					color = name == "tao" ? "red" : "black";
				if (player.getStorage("liangyuan_used").includes(name)) {
					return false;
				}
				var cards = [];
				game.countPlayer(function (current) {
					cards.addArray(
						current.getExpansions("huamu").filter(function (i) {
							return get.color(i, false) == color;
						})
					);
				});
				if (!cards.length) {
					return false;
				}
				var card = get.autoViewAs({ name: name }, cards);
				return evt.filterCard(card, player, evt);
			},
			check(button) {
				if (_status.event.getParent().type != "phase") {
					return 1;
				}
				var player = _status.event.player;
				var name = button.link[2],
					color = name == "tao" ? "red" : "black";
				var cards = [];
				game.countPlayer(function (current) {
					cards.addArray(
						current.getExpansions("huamu").filter(function (i) {
							return get.color(i, false) == color;
						})
					);
				});
				var card = get.autoViewAs({ name: name }, cards);
				return player.getUseValue(card, null, true);
			},
			backup(links, player) {
				var name = links[0][2],
					color = name == "tao" ? "red" : "black";
				var cards = [];
				game.countPlayer(function (current) {
					cards.addArray(
						current.getExpansions("huamu").filter(function (i) {
							return get.color(i, false) == color;
						})
					);
				});
				if (!cards.length) {
					return false;
				}
				var card = get.autoViewAs({ name: name }, cards);
				return {
					viewAs: card,
					color: color,
					selectCard: -1,
					filterCard: () => false,
					log: false,
					async precontent(event, trigger, player) {
						player.addTempSkill("liangyuan_used", "roundStart");
						player.markAuto("liangyuan_used", event.result.card.name);
						player.logSkill("liangyuan");
						var list = [],
							color = lib.skill.liangyuan_backup.color;
						var cards = [];
						game.countPlayer(function (current) {
							var cardsx = current.getExpansions("huamu").filter(function (i) {
								return get.color(i, false) == color;
							});
							if (cardsx.length) {
								cards.addArray(cardsx);
								list.push([current, cardsx]);
								current.$throw(cardsx);
								game.log(current, "将", cardsx, "化作“" + (color == "black" ? "灵杉" : "玉树") + "”良缘");
							}
						});
						event.result.cards = cards;
						event.result._apply_args = { throw: false };
						await game
							.loseAsync({
								lose_list: list,
							})
							.setContent("chooseToCompareLose");
					},
				};
			},
			prompt(links, player) {
				var name = links[0][2],
					color = name == "tao" ? "玉树" : "灵杉";
				return "将场上所有的“" + color + "”当做【" + get.translation(name) + "】使用";
			},
		},
		subSkill: { used: { charlotte: true, onremove: true } },
		ai: {
			order(item, player) {
				if (!player) {
					player = _status.event.player;
				}
				return (
					get.order({
						name: lib.skill.liangyuan.hiddenCard(player, "jiu") ? "jiu" : "tao",
					}) + 4
				);
			},
			result: {
				player(player) {
					if (_status.event.dying) {
						return get.attitude(player, _status.event.dying);
					}
					return 1;
				},
			},
			combo: "huamu",
			threaten: 3,
		},
	},
	jisi: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		direct: true,
		limited: true,
		skillAnimation: true,
		animationColor: "metal",
		filter(event, player) {
			var skills = player.getStockSkills("一！", "五！").filter(function (skill) {
				if (skill == "jisi") {
					return false;
				}
				var info = get.info(skill);
				return info && !info.charlotte;
			});
			var history = player.getAllHistory("useSkill");
			for (var i of history) {
				if (skills.includes(i.sourceSkill) || skills.includes(i.skill)) {
					return true;
				}
			}
			return false;
		},
		async content(event, trigger, player) {
			const skills2 = [];
			const skills = player.getStockSkills("只！", "因！").filter(function (skill) {
				if (skill == "jisi") {
					return false;
				}
				var info = get.info(skill);
				return info && !info.charlotte;
			});
			const history = player.getAllHistory("useSkill");
			for (const i of history) {
				if (skills.includes(i.sourceSkill)) {
					skills2.add(i.sourceSkill);
				}
				if (skills.includes(i.skill)) {
					skills2.add(i.skill);
				}
				if (skills.length == skills2.length) {
					break;
				}
			}
			event.skills2 = skills2;
			let str = "令一名其他角色获得";
			for (let i = 0; i < skills2.length; i++) {
				str += "〖" + get.translation(skills2[i]) + "〗";
				if (i != skills2.length - 1) {
					str += ";";
				}
			}
			if (skills2.length > 1) {
				str += "中的一个技能";
			}
			str += "然后你";
			if (player.countCards("h") > 0) {
				str += "弃置所有手牌，并";
			}
			str += "视为对其使用一张【杀】";
			const result = await player
				.chooseTarget(get.prompt("jisi"), str, lib.filter.notMe)
				.set("ai", function (target) {
					if (!_status.event.goon) {
						return false;
					}
					var att = get.attitude(player, target);
					if (att < 4) {
						return false;
					}
					var eff = get.effect(target, { name: "sha", isCard: true }, player, player);
					if (eff >= 0) {
						return att + eff;
					}
					if (target.hp <= 2) {
						return false;
					}
					return att / Math.max(1, -eff);
				})
				.set(
					"goon",
					(function () {
						if (player.hasUnknown() || player.identity == "nei") {
							return false;
						}
						var hs = player.getCards("h");
						if (!hs.length || get.value(hs, player) <= 9 - player.hp) {
							return true;
						}
						return false;
					})()
				)
				.forResult();
			if (result.bool) {
				const target = result.targets[0];
				event.target = target;
				player.logSkill("jisi", target);
				player.awakenSkill(event.name);
				const list = event.skills2;
				if (!list.length) return;
				const result2 =
					list.length > 1
						? await player
								.chooseControl(list)
								.set("prompt", "令" + get.translation(target) + "获得一个技能")
								.set("ai", () => _status.event.choice)
								.set("choice", list.includes("qianmeng") ? "qianmeng" : list.randomGet())
								.forResult()
						: { control: list[0] };
				target.addSkills(result2.control);
				const num = player.countCards("h");
				if (num > 0) {
					await player.chooseToDiscard("h", num, true);
				}
				if (player.canUse("sha", target, false)) {
					await player.useCard(
						false,
						target,
						{
							name: "sha",
							isCard: true,
						},
						"noai"
					);
				}
			} else {
				event.finish();
				return;
			}
		},
	},
};

export const translate = {
	caoxiancaohua: "曹宪曹华",
	huamu: "化木",
	huamu_info: "当你使用手牌后，若此牌和本回合内上一张被使用的牌颜色不同，则你可以将此牌对应的所有{位于处理区或装备区}的实体牌置于你的武将牌上。这些牌中的黑色牌称为“灵杉”，红色牌称为“玉树”。",
	qianmeng: "前盟",
	qianmeng_info: "锁定技，当有牌移动事件结算结束后，若有角色的“灵杉”和“玉树”数量发生了变化，且二者数量相等或有一项为0，则你摸一张牌。",
	liangyuan: "良缘",
	liangyuan_info: "每轮每项各限一次。你可以将场上所有的“灵杉”/“玉树”置于处理区，然后将这些牌当做【酒】/【桃】使用。",
	jisi: "羁肆",
	jisi_info: "限定技，准备阶段，你可以令一名其他角色获得你武将牌上的一个已发动过的其他技能。然后你弃置所有手牌，并视为对其使用一张【杀】（无距离关系的限制）。",
	"#huamu1": "左杉右树，可共余生。",
	"#huamu2": "夫君，当与妾共越此人间之阶！",
	"#huamu3": "四月寻春花更香。",
	"#huamu4": "一树樱桃带雨红。",
	"#huamu5": "山重水复，心有灵犀。",
	"#huamu6": "灵之来兮如云。",
	"#qianmeng1": "前盟已断，杉树长别。",
	"#qianmeng2": "苍山有灵，杉树相依。",
	"#liangyuan1": "千古奇遇，共剪西窗。",
	"#liangyuan2": "金玉良缘，来日方长。",
	"#jisi1": "被褐怀玉，天放不羁。",
	"#jisi2": "心若野马，不系璇台。",
	"#caoxiancaohua:die": "爱恨有泪，聚散无常……",
};

export const characterTitle = {
	caoxiancaohua: "与君化木",
};

export const characterIntro = {
	caoxiancaohua: "请分别查看「曹宪」和「曹华」的武将介绍。",
};

export const rank = "a";

export const rarity = "legend";
