import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jin_zhouchu: {
		sex: "male",
		group: "jin",
		hp: 4,
		skills: ["shanduan", "yilie"],
	},
};

export const skill = {
	//周处
	shanduan: {
		audio: 2,
		trigger: { player: "damageEnd" },
		filter: (event, player) => player != _status.currentPhase,
		forced: true,
		async content(event, trigger, player) {
			if (!player.storage.shanduan) {
				player.storage.shanduan = [1, 2, 3, 4];
			}
			const list = player.storage.shanduan;
			for (let i = 0; i < list.length; i++) {
				const num = list[i];
				let add = true;
				for (const value of list) {
					if (value < num) {
						add = false;
						break;
					}
				}
				if (add) {
					list[i]++;
					break;
				}
			}
			player.addTip("shanduan", `${get.translation("shanduan")} ${player.storage["shanduan"].slice().join(" ")}`);
			game.delayx();
		},
		init(player, skill) {
			player.storage[skill] = [1, 2, 3, 4];
			player.addTip(skill, get.translation(skill) + " " + player.storage[skill].slice().join(" "));
		},
		onremove: (player, skill) => player.removeTip(skill),
		group: ["shanduan_draw", "shanduan_use", "shanduan_discard"],
		ai: {
			notemp: true,
			threaten: 3.6,
		},
		subSkill: {
			draw: {
				audio: "shanduan",
				trigger: { player: "phaseDrawBegin" },
				filter(event, player) {
					var list = event.getParent()._shanduan;
					return !list || list.length > 0;
				},
				forced: true,
				async content(event, trigger, player) {
					let list = trigger.getParent()._shanduan;
					if (!list) {
						trigger.getParent()._shanduan = (player.storage.shanduan || [1, 2, 3, 4]).slice(0);
						player.storage.shanduan = [1, 2, 3, 4];
						player.addTip("shanduan", get.translation("shanduan") + " " + trigger.getParent()._shanduan.slice().join(" "));
					}
					list = trigger.getParent()._shanduan;
					let result;
					if (list.length == 1) {
						event._result = { index: 0 };
					} else {
						result = await player
							.chooseControl(list)
							.set("prompt", "善断：为摸牌阶段的摸牌数分配一个数值")
							.set("choice", list.indexOf(Math.max.apply(Math, list)))
							.set("ai", () => _status.event.choice)
							.forResult();
					}
					list = trigger.getParent()._shanduan;
					const num = list[(list.length == 1 ? event._result : result).index];
					trigger.num = num;
					list.remove(num);
					game.log(player, "给", "#g摸牌阶段的摸牌数", "分配的数值是", "#y" + num);
					if (list.length) {
						player.addTip("shanduan", get.translation("shanduan") + " " + list.slice().join(" "));
					} else {
						player.addTip("shanduan", get.translation("shanduan") + " " + player.storage.shanduan.slice().join(" "));
					}
				},
			},
			use: {
				audio: "shanduan",
				trigger: { player: "phaseUseBegin" },
				filter(event, player) {
					var list = event.getParent()._shanduan;
					return !list || list.length > 0;
				},
				forced: true,
				async content(event, trigger, player) {
					let list = trigger.getParent()._shanduan;
					if (!list) {
						trigger.getParent()._shanduan = (player.storage.shanduan || [1, 2, 3, 4]).slice(0);
						player.storage.shanduan = [1, 2, 3, 4];
						player.addTip("shanduan", get.translation("shanduan") + " " + trigger.getParent()._shanduan.slice().join(" "));
					}
					list = trigger.getParent()._shanduan;
					let result;
					if (list.length == 1) {
						event._result = { index: 0 };
					} else {
						result = await player
							.chooseControl(list)
							.set("prompt", "善断：为攻击范围基数分配一个数值")
							.set("list", list)
							.set("ai", function () {
								var player = _status.event.player,
									list = _status.event.list,
									card = { name: "sha" };
								if (player.hasSha() && player.hasValueTarget(card, false, true) && !player.hasValueTarget(card, null, true)) {
									var range = 1;
									var equips = player.getCards("e");
									for (var i = 0; i < equips.length; i++) {
										var info = get.info(equips[i], false).distance;
										if (!info) {
											continue;
										}
										if (info.attackFrom) {
											range -= info.attackFrom;
										}
									}
									var listx = list.slice(0).sort();
									for (var i of listx) {
										if (i <= range) {
											continue;
										}
										if (
											game.hasPlayer(function (current) {
												var distance = get.distance(player, current, "attack");
												if (distance > 1 && distance <= i - range) {
													return true;
												}
												return false;
											})
										) {
											return list.indexOf(i);
										}
									}
								}
								return list.indexOf(Math.min.apply(Math, list));
							})
							.forResult();
					}
					list = trigger.getParent()._shanduan;
					let num = list[(list.length == 1 ? event._result : result).index];
					if (!player.storage.shanduan_effect) {
						player.storage.shanduan_effect = {};
					}
					player.storage.shanduan_effect.range = num;
					player.addTempSkill("shanduan_effect");
					list.remove(num);
					game.log(player, "给", "#g攻击范围的基数", "分配的数值是", "#y" + num);
					if (list.length) {
						player.addTip("shanduan", get.translation("shanduan") + " " + list.slice().join(" "));
					} else {
						player.addTip("shanduan", get.translation("shanduan") + " " + player.storage.shanduan.slice().join(" "));
					}
					if (list.length == 0) {
						event.finish();
						return;
					}
					let result2;
					if (list.length == 1) {
						event._result = { index: 0 };
					} else {
						result2 = await player
							.chooseControl(list)
							.set("prompt", "为使用【杀】的次数上限分配一个数值")
							.set("list", list)
							.set("ai", function () {
								var player = _status.event.player,
									list = _status.event.list;
								var sha = player.countCards("hs", function (card) {
									return get.name(card) == "sha" && player.hasValueTarget(card, null, true);
								});
								var max = player.getCardUsable("sha");
								if (sha <= max) {
									var listx = list.slice(0).sort();
									for (var i of listx) {
										if (max + i >= sha) {
											return list.indexOf(i);
										}
									}
									return list.indexOf(Math.max.apply(Math, list));
								}
								return list.indexOf(Math.min.apply(Math, list));
							})
							.forResult();
					}
					list = trigger.getParent()._shanduan;
					num = list[(list.length == 1 ? event._result : result2).index];
					if (!player.storage.shanduan_effect) {
						player.storage.shanduan_effect = {};
					}
					player.storage.shanduan_effect.sha = num;
					list.remove(num);
					game.log(player, "给", "#g使用【杀】的次数上限", "分配的数值是", "#y" + num);
					if (list.length) {
						player.addTip("shanduan", get.translation("shanduan") + " " + list.slice().join(" "));
					} else {
						player.addTip("shanduan", get.translation("shanduan") + " " + player.storage.shanduan.slice().join(" "));
					}
				},
			},
			discard: {
				audio: "shanduan",
				trigger: { player: "phaseDiscardBegin" },
				filter(event, player) {
					var list = event.getParent()._shanduan;
					return !list || list.length > 0;
				},
				forced: true,
				async content(event, trigger, player) {
					let list = trigger.getParent()._shanduan;
					if (!list) {
						trigger.getParent()._shanduan = (player.storage.shanduan || [1, 2, 3, 4]).slice(0);
						player.storage.shanduan = [1, 2, 3, 4];
						player.addTip("shanduan", get.translation("shanduan") + " " + trigger.getParent()._shanduan.slice().join(" "));
					}
					list = trigger.getParent()._shanduan;
					let result;
					if (list.length == 1) {
						event._result = { index: 0 };
					} else {
						result = await player
							.chooseControl(list)
							.set("prompt", "善断：为手牌上限基数分配一个数值")
							.set("choice", list.indexOf(Math.max.apply(Math, list)))
							.set("ai", () => _status.event.choice)
							.forResult();
					}
					list = trigger.getParent()._shanduan;
					const num = list[(list.length == 1 ? event._result : result).index];
					if (!player.storage.shanduan_effect) {
						player.storage.shanduan_effect = {};
					}
					player.storage.shanduan_effect.limit = num;
					player.addTempSkill("shanduan_effect");
					list.remove(num);
					game.log(player, "给", "#g手牌上限的基数", "分配的数值是", "#y" + num);
					if (list.length) {
						player.addTip("shanduan", get.translation("shanduan") + " " + list.slice().join(" "));
					} else {
						player.addTip("shanduan", get.translation("shanduan") + " " + player.storage.shanduan.slice().join(" "));
					}
				},
			},
			effect: {
				charlotte: true,
				onremove: true,
				mod: {
					attackRangeBase(player) {
						var map = player.storage.shanduan_effect;
						if (typeof map?.range != "number") {
							return;
						}
						return Math.max(player.getEquipRange(player.getCards("e")), map.range);
					},
					cardUsable(card, player, num) {
						if (card.name == "sha") {
							var map = player.storage.shanduan_effect;
							if (typeof map?.sha != "number") {
								return;
							}
							return num - 1 + map.sha;
						}
					},
					maxHandcardBase(player, num) {
						var map = player.storage.shanduan_effect;
						if (typeof map?.limit != "number") {
							return;
						}
						return map.limit;
					},
				},
			},
		},
	},
	yilie: {
		audio: 2,
		enable: "chooseToUse",
		hiddenCard(player, name) {
			if (get.type(name) == "basic" && lib.inpile.includes(name) && !player.getStorage("yilie_count").includes(name)) {
				var hs = player.getCards("hs");
				if (hs.length < 2) {
					return false;
				}
				var bool = false,
					map = {};
				for (var card of hs) {
					var color = get.color(card);
					if (!map[color]) {
						map[color] = true;
					} else {
						bool = true;
						break;
					}
				}
				return bool;
			}
		},
		filter(event, player) {
			if (event.type == "wuxie") {
				return false;
			}
			var list = player.getStorage("yilie_count");
			var hs = player.getCards("hs");
			if (hs.length < 2) {
				return false;
			}
			var bool = false,
				map = {};
			for (var card of hs) {
				var color = get.color(card);
				if (!map[color]) {
					map[color] = true;
				} else {
					bool = true;
					break;
				}
			}
			if (!bool) {
				return false;
			}
			for (var name of lib.inpile) {
				if (get.type(name) != "basic" || list.includes(name)) {
					continue;
				}
				var card = { name };
				if (event.filterCard(get.autoViewAs(card, "unsure"), player, event)) {
					return true;
				}
				if (name == "sha") {
					for (var nature of lib.inpile_nature) {
						card.nature = nature;
						if (event.filterCard(get.autoViewAs(card, "unsure"), player, event)) {
							return true;
						}
					}
				}
			}
			return false;
		},
		chooseButton: {
			dialog(event, player) {
				var list = [];
				var storage = player.getStorage("yilie_count");
				for (var i of lib.inpile) {
					if (get.type(i) != "basic" || storage.includes(i)) {
						continue;
					}
					var card = { name: i };
					if (event.filterCard(get.autoViewAs(card, "unsure"), player, event)) {
						list.push(["基本", "", i]);
					}
					if (i == "sha") {
						for (var j of lib.inpile_nature) {
							card.nature = j;
							if (event.filterCard(get.autoViewAs(card, "unsure"), player, event)) {
								list.push(["基本", "", i, j]);
							}
						}
					}
				}
				return ui.create.dialog("义烈", [list, "vcard"], "hidden");
			},
			check(button) {
				var player = _status.event.player;
				var evt = _status.event.getParent();
				var name = button.link[2],
					card = { name: name, nature: button.link[3] };
				if (name == "shan") {
					return 2;
				}
				if (evt.type == "dying") {
					if (get.attitude(player, evt.dying) < 2) {
						return 0;
					}
					if (name == "jiu") {
						return 2.1;
					}
					return 1.9;
				}
				if (evt.type == "phase") {
					if (button.link[2] == "jiu") {
						if (player.getUseValue({ name: "jiu" }) <= 0) {
							return 0;
						}
						var cards = player.getCards("hs", cardx => get.value(cardx) < 8);
						cards.sort((a, b) => get.value(a) - get.value(b));
						if (cards.some(cardx => get.name(cardx) == "sha" && !cards.slice(0, 2).includes(cardx))) {
							return player.getUseValue({ name: "jiu" });
						}
						return 0;
					}
					return player.getUseValue(card) / 4;
				}
				return 1;
			},
			backup(links, player) {
				return {
					audio: "yilie",
					selectCard: 2,
					filterCard(card, player) {
						var color = get.color(card);
						if (ui.selected.cards.length) {
							return color == get.color(ui.selected.cards[0]);
						}
						return player.hasCard(function (cardx) {
							return card != cardx && get.color(cardx) == color;
						}, "hs");
					},
					position: "hs",
					complexCard: true,
					check: card => 8 - get.value(card),
					popname: true,
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
					},
					async precontent(event, trigger, player) {
						var name = event.result.card.name;
						player.addTempSkill("yilie_count", "roundStart");
						player.markAuto("yilie_count", [name]);
					},
				};
			},
			prompt(links, player) {
				var name = links[0][2];
				var nature = links[0][3];
				return "将两张颜色相同的手牌当做" + (get.translation(nature) || "") + get.translation(name) + "使用";
			},
		},
		ai: {
			order(item, player) {
				if (player && _status.event.type == "phase") {
					var add = false,
						max = 0;
					var names = lib.inpile.filter(name => get.type(name) == "basic" && !player.getStorage("yilie_count").includes(name));
					if (names.includes("sha")) {
						add = true;
					}
					names = names.map(namex => {
						return { name: namex };
					});
					if (add) {
						lib.inpile_nature.forEach(nature => names.push({ name: "sha", nature: nature }));
					}
					names.forEach(card => {
						if (player.getUseValue(card) > 0) {
							var temp = get.order(card);
							if (card.name == "jiu") {
								var cards = player.getCards("hs", cardx => get.value(cardx) < 8);
								cards.sort((a, b) => get.value(a) - get.value(b));
								if (!cards.some(cardx => get.name(cardx) == "sha" && !cards.slice(0, 2).includes(cardx))) {
									temp = 0;
								}
							}
							if (temp > max) {
								max = temp;
							}
						}
					});
					if (max > 0) {
						max -= 0.001;
					}
					return max;
				}
				return 0.5;
			},
			respondShan: true,
			respondSha: true,
			fireAttack: true,
			skillTagFilter(player, tag, arg) {
				if (arg == "respond") {
					return false;
				}
				var hs = player.getCards("hs");
				if (hs.length < 2) {
					return false;
				}
				var bool = false,
					map = {};
				for (var card of hs) {
					var color = get.color(card);
					if (!map[color]) {
						map[color] = true;
					} else {
						bool = true;
						break;
					}
				}
				if (!bool) {
					return false;
				}
				var storage = player.storage.yilie_count;
				var name;
				switch (tag) {
					case "respondShan":
						name = "shan";
						break;
					default:
						name = "sha";
						break;
				}
				if (storage && storage.includes(name)) {
					return false;
				}
			},
			result: {
				player(player) {
					if (_status.event.dying) {
						return get.attitude(player, _status.event.dying);
					}
					return 1;
				},
			},
		},
		subSkill: {
			count: { charlotte: true, onremove: true },
			backup: { audio: "yilie" },
		},
	},
};

export const translate = {
	jin_zhouchu: "周处",
	shanduan: "善断",
	shanduan_info: "锁定技。①摸牌/出牌/弃牌阶段开始时，你为本回合摸牌阶段摸牌数/攻击范围和使用【杀】的限制次数/手牌上限的默认值从数组R=[1，2，3，4]中分配数值。②当你于回合外受到伤害后，你令下回合〖善断①〗以此法分配的数值集合R中的最小值+1。",
	yilie: "义烈",
	yilie_info: "每轮每种牌名限一次。你可以将两张颜色相同的手牌当做任意一种基本牌使用。",
	"#shanduan1": "浪子回头，其期未晚矣！",
	"#shanduan2": "心既存蛟虎，秉慧剑斩之！",
	"#yilie1": "从来天下义，只在青山中！",
	"#yilie2": "沥血染征袍，英名万古存！",
	"#jin_zhouchu:die": "死战死谏，死亦可乎！",
};

export const dynamicTranslate = {
	/*olqiaowu(player){
		const bool = player.storage.olqiaowu;
		let yang = "摸一张牌",
			yin = "选择是否使用一张【杀】";
		if (!bool) {
			yang = `<span class=firetext>${yang}</span>`;
		} else {
			yin = `<span class=bluetext>${yin}</span>`;
		}
		const start = "转换技，每回合限一次，当你使用的【杀】或【闪】结算完毕后，你可令所有处于【酒】状态的角色：",
			end = "。";
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},*/
	shanduan(player) {
		if (player.storage.shanduan) {
			return "锁定技。①摸牌/出牌/弃牌阶段开始时，你为本回合摸牌阶段摸牌数/攻击范围和使用【杀】的限制次数/手牌上限的默认值从数组R=[" + get.translation(player.storage.shanduan) + "]中分配数值。②当你于回合外受到伤害后，你令下回合〖善断①〗以此法分配的数值集合R中的最小值+1。";
		}
		return "锁定技。①摸牌/出牌/弃牌阶段开始时，你为本回合摸牌阶段摸牌数/攻击范围和使用【杀】的限制次数/手牌上限的默认值从数组R=[1，2，3，4]中分配数值。②当你于回合外受到伤害后，你令下回合〖善断①〗以此法分配的数值集合R中的最小值+1。";
	},
};

export const characterTitle = {
	jin_zhouchu: "忠烈果毅",
};

export const rank = "a";

export const rarity = "epic";
