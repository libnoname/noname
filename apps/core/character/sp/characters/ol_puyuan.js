import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_puyuan: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["olshengong", "olqisi"],
	},
};

export const skill = {
	//蒲元
	olshengong: {
		audio: 2,
		enable: "phaseUse",
		usable: 3,
		filter(event, player) {
			var list = ["equip1", "equip2", "others"].filter(i => !player.getStorage("olshengong_used").includes(i));
			if (!list.length) {
				return false;
			}
			return player.hasCard(function (card) {
				var type = get.type(card);
				if (type != "equip") {
					return false;
				}
				var subtype = get.subtype(card);
				if (subtype != "equip1" && subtype != "equip2") {
					subtype = "others";
				}
				return list.includes(subtype);
			}, "eh");
		},
		filterCard(card, player) {
			var type = get.type(card);
			if (type != "equip") {
				return false;
			}
			var subtype = get.subtype(card);
			if (subtype != "equip1" && subtype != "equip2") {
				subtype = "others";
			}
			return !player.getStorage("olshengong_used").includes(subtype);
		},
		position: "he",
		check(card) {
			var val = 7.52 - get.value(card);
			if (val <= 0) {
				return 0;
			}
			var player = _status.event.player;
			if (player.getStorage("olshengong_destroy").includes(card)) {
				val += 2;
			}
			return val;
		},
		async content(event, trigger, player) {
			let subtype = get.subtype(event.cards[0]);
			if (subtype != "equip1" && subtype != "equip2") {
				subtype = "others";
			}
			player.addTempSkill("olshengong_used", "phaseUseAfter");
			player.markAuto("olshengong_used", subtype);
			const send = function () {
				game.me.chooseControl("助力锻造！", "妨碍锻造！", "什么都不做");
				game.resume();
			};
			const sendback = function (result, player) {
				if (result) {
					var index = result.index;
					game.log(player, "选择了", ["#b助力锻造", "#g妨碍锻造", "#b什么都不做"][index]);
					if (index > 1) {
						return;
					}
					var card = get.cards()[0];
					if (!card) {
						return;
					}
					game.log(player, "展示了", card);
					event.cardsx.push(card);
					event.cards2[index].push(card);
					game.broadcastAll(
						function (id, card, name, index) {
							var dialog = get.idDialog(id);
							if (!dialog) {
								return;
							}
							var button = ui.create.button(card, "card", dialog.buttonss[index]);
							game.createButtonCardsetion(name + get.strNumber(card.number), button);
						},
						event.videoId,
						card,
						player.getName(true),
						index
					);
				}
			};
			event.players = game.filterPlayer();
			event.cardsx = [];
			event.cards2 = [[], []];
			event.videoId = lib.status.videoId++;
			event.ai_targets = [];
			game.broadcastAll(
				function (name, id) {
					var dialog = ui.create.dialog(name + "发起了“锻造”", "hidden", "forcebutton");
					dialog.videoId = id;
					dialog.classList.add("scroll1");
					dialog.classList.add("scroll2");
					dialog.classList.add("fullwidth");
					dialog.classList.add("fullheight");
					ui.arena.classList.add("choose-to-move");
					dialog.buttonss = [];

					var list = ["协力锻造的玩家", "妨碍锻造的玩家"];
					for (var i = 0; i < list.length; i++) {
						dialog.add('<div class="text center">' + list[i] + "</div>");
						var buttons = ui.create.div(".buttons", dialog.content);
						dialog.buttonss.push(buttons);
						buttons.classList.add("popup");
						buttons.classList.add("guanxing");
					}
					dialog.open();
				},
				get.translation(player),
				event.videoId
			);
			let next = null;
			for (let i = 0; i < event.players.length; i++) {
				if (event.players[i] == player) {
					sendback({ index: 0 }, player);
				} else if (event.players[i].isOnline()) {
					event.withol = true;
					event.players[i].send(send);
					event.players[i].wait(sendback);
				} else if (event.players[i] == game.me) {
					event.withme = true;
					next = game.me.chooseControl("助力锻造！", "妨碍锻造！", "什么都不做").set("ai", () => {
						const player = get.player(),
							target = get.event().getParent().player;
						const att = get.attitude(player, target);
						let num = 2;
						if (att > 0) {
							num = 0;
						} else if (att < 0) {
							num = 1;
						}
						return num;
					});
					if (_status.connectMode) {
						game.me.wait(sendback);
					}
				} else {
					event.ai_targets.push(event.players[i]);
					if (_status.connectMode) {
						event.players[i].showTimer();
					}
				}
			}
			if (event.ai_targets.length) {
				event.ai_targets.randomSort();
				setTimeout(function () {
					event.interval = setInterval(function () {
						var target = event.ai_targets.shift();
						var att = get.attitude(target, player);
						var num = 2;
						if (att > 0) {
							num = 0;
						} else if (att < 0) {
							num = 1;
						}
						sendback({ index: num }, target);
						if (_status.connectMode) {
							target.hideTimer();
						}
						if (!event.ai_targets.length) {
							clearInterval(event.interval);
							if (event.withai) {
								game.resume();
							}
						}
					}, 750);
				}, 500);
			}
			if (event.withme) {
				const meResult = await next.forResult();
				if (_status.connectMode) {
					game.me.unwait(meResult);
				} else {
					const index = meResult.index;
					game.log(game.me, "选择了", ["#b助力锻造", "#g妨碍锻造", "#b什么都不做"][index]);
					if (index < 2) {
						const card = get.cards()[0];
						if (card) {
							game.log(game.me, "展示了", card);
							event.cardsx.push(card);
							event.cards2[index].push(card);
							game.broadcastAll(
								function (id, card, name, index) {
									var dialog = get.idDialog(id);
									if (!dialog) {
										return;
									}
									var button = ui.create.button(card, "card", dialog.buttonss[index]);
									game.createButtonCardsetion(name + get.strNumber(card.number), button);
								},
								event.videoId,
								card,
								game.me.getName(true),
								index
							);
						}
					}
				}
			}
			if (event.withol && !event.resultOL) {
				await game.pause();
			}
			if (event.ai_targets.length > 0) {
				event.withai = true;
				await game.pause();
			}
			game.broadcastAll(function () {
				setTimeout(function () {
					ui.arena.classList.remove("choose-to-move");
				}, 500);
			});
			await game.delay(2);
			let num1 = 0,
				num2 = 0;
			for (const i of event.cards2[0]) {
				num1 += get.number(i, false);
			}
			for (const i of event.cards2[1]) {
				num2 += get.number(i, false);
			}
			let result = 2;
			if (num1 < num2) {
				result = 0;
			} else if (num2 > 0) {
				result = 1;
			}
			event.duanzao_result = result;
			game.broadcastAll(
				function (id, result) {
					var dialog = get.idDialog(id);
					if (dialog) {
						dialog.content.firstChild.innerHTML = ["锻造失败…", "锻造成功", "完美锻造！"][result];
					}
				},
				event.videoId,
				result
			);
			next = game.cardsGotoOrdering(event.cardsx);
			game.broadcastAll("closeDialog", event.videoId);
			await next;
			subtype = get.subtype(event.cards[0]);
			if (subtype != "equip1" && subtype != "equip2") {
				subtype = "others";
			}
			const card_map = {
				equip1: [
					["diamond", 13, "bintieshuangji"],
					["diamond", 1, "wuxinghelingshan"],
					["spade", 13, "wutiesuolian"],
					["diamond", 12, "wushuangfangtianji"],
					["spade", 6, "chixueqingfeng"],
					["spade", 5, "guilongzhanyuedao"],
				],
				equip2: [
					["club", 1, "huxinjing"],
					["club", 2, "heiguangkai"],
					["spade", 2, "linglongshimandai"],
					["club", 1, "hongmianbaihuapao"],
					["spade", 2, "qimenbagua"],
					["spade", 9, "guofengyupao"],
				],
				others: [
					["diamond", 1, "zhaogujing"],
					["spade", 5, "sanlve"],
					["club", 12, "tianjitu"],
					["spade", 2, "taigongyinfu"],
					["diamond", 1, "shufazijinguan"],
					["club", 4, "xuwangzhimian"],
				],
			};
			if (!_status.olshengong_map) {
				_status.olshengong_map = {};
			}
			if (!_status.olshengong_maken) {
				_status.olshengong_maken = {};
			}
			const list = card_map[subtype];
			for (let i = 0; i < list.length; i++) {
				const name = list[i][2];
				if (!lib.card[name] || _status.olshengong_map[name]) {
					list.splice(i--, 1);
				}
			}
			if (!list.length) {
				event.finish();
				return;
			}
			const result2 = await player
				.chooseButton(["请选择一种装备牌", [list.randomGets(event.duanzao_result + 1), "vcard"]], true)
				.set("ai", function (button) {
					return get.value({ name: button.link[2] }, player, "raw");
				})
				.forResult();
			const name = result2.links[0][2];
			let card;
			if (_status.olshengong_maken[name]) {
				card = _status.olshengong_maken[name];
			} else {
				card = game.createCard2(name, result2.links[0][0], result2.links[0][1]);
				_status.olshengong_maken[name] = card;
			}
			event.card = card;
			player.addSkill("olshengong_destroy");
			player.markAuto("olshengong_destroy", [card]);
			if (
				!game.hasPlayer(function (current) {
					return current.canEquip(card, true);
				})
			) {
				event.finish();
				return;
			}
			const result3 = await player
				.chooseTarget(true, "将" + get.translation(card) + "置于一名角色的装备区内", function (card, player, target) {
					return target.canEquip(_status.event.card, true);
				})
				.set("card", card)
				.set("ai", function (target) {
					var card = _status.event.getParent().card,
						player = _status.event.player;
					return get.effect(target, card, player, player);
				})
				.forResult();
			if (result3.bool) {
				_status.olshengong_map[card.name] = true;
				const target = result3.targets[0];
				player.line(target, "green");
				target.$gain2(card);
				await game.delayx();
				await target.equip(card);
			}
		},
		ai: {
			order: 10,
			result: { player: 1 },
		},
		subSkill: {
			used: { charlotte: true, onremove: true },
			destroy: {
				trigger: { global: ["loseEnd", "cardsDiscardEnd"] },
				forced: true,
				charlotte: true,
				popup: false,
				onremove: true,
				filter(event, player) {
					if (event.name == "lose" && event.position != ui.discardPile) {
						return false;
					}
					var storage = player.storage.olshengong_destroy;
					if (!storage) {
						return false;
					}
					for (var i of event.cards) {
						if (storage.includes(i)) {
							return true;
						}
					}
					return false;
				},
				async content(event, trigger, player) {
					const cards = [];
					const storage = player.storage.olshengong_destroy;
					for (const i of trigger.cards) {
						if (storage.includes(i)) {
							delete _status.olshengong_map[i.name];
							storage.remove(i);
							cards.push(i);
						}
					}
					game.cardsGotoSpecial(cards);
					game.log(cards, "被移出了游戏");
					player.addTempSkill("olshengong_draw");
					player.addMark("olshengong_draw", cards.length, false);
					if (!storage.length) {
						player.removeSkill("olshengong_destroy");
					}
				},
			},
			draw: {
				audio: "olshengong",
				trigger: { global: "phaseJieshuBegin" },
				forced: true,
				charlotte: true,
				onremove: true,
				filter(event, player) {
					return player.countMark("olshengong_draw") > 0;
				},
				async content(event, trigger, player) {
					player.draw(player.countMark(event.name));
				},
			},
		},
	},
	olqisi: {
		audio: 2,
		trigger: { player: "phaseDrawBegin2" },
		filter(event, player) {
			return !event.numFixed && event.num > 0;
		},
		check(event, player) {
			if (player.hasEmptySlot(2) || player.hasEmptySlot(5) || player.hasEmptySlot(1)) {
				return true;
			}
			return false;
		},
		prompt2: "摸牌阶段开始时，你可以少摸一张牌并声明一种装备牌的副类别，然后从牌堆或弃牌堆中获得一张该副类别的牌。",
		async content(event, trigger, player) {
			const result = await player
				.chooseControl("equip1", "equip2", "equip6", "equip5")
				.set("prompt", "选择获得一种副类别的装备牌")
				.set("ai", function (card) {
					if (player.hasEmptySlot(2)) {
						return "equip2";
					}
					if (player.hasEmptySlot(5)) {
						return "equip5";
					}
					if (player.hasEmptySlot(1)) {
						return "equip1";
					}
					return "equip6";
				})
				.forResult();
			const card = get.cardPile(function (card) {
				const type = get.subtype(card);
				if (result.control == "equip6") {
					return type == "equip3" || type == "equip4";
				}
				return type == result.control;
			});
			if (card) {
				trigger.num--;
				await player.gain(card, "gain2");
			}
		},
		group: "olqisi_init",
		subSkill: {
			init: {
				audio: "olqisi",
				trigger: {
					global: "phaseBefore",
					player: "enterGame",
				},
				forced: true,
				locked: false,
				filter(event, player) {
					return event.name != "phase" || game.phaseNumber == 0;
				},
				async content(event, trigger, player) {
					let i = 0;
					const list = [];
					while (i++ < 2) {
						const card = get.cardPile(function (card) {
							if (get.type(card) != "equip") {
								return false;
							}
							return list.length == 0 || get.subtype(card) != get.subtype(list[0]);
						});
						if (card) {
							list.push(card);
						}
					}
					if (!list.length) {
						event.finish();
						return;
					}
					event.list = list;
					await player.gain(event.list, "gain2");
					while (true) {
						const delayNext = game.delay(1);
						const card = event.list.shift();
						let equipNext = null;
						if (player.getCards("h").includes(card)) {
							player.$give(card, player, false);
							equipNext = player.equip(card);
						}
						await delayNext;
						if (equipNext) {
							await equipNext;
						}
						if (!event.list.length) {
							break;
						}
					}
				},
			},
		},
	},
	//蒲元衍生
	zhaogujing_skill: {
		equipSkill: true,
		trigger: { player: "phaseUseEnd" },
		direct: true,
		filter(event, player) {
			return player.hasCard(function (card) {
				if (_status.connectMode) {
					return true;
				}
				var type = get.type(card, null, player);
				return type == "basic" || type == "trick";
			}, "h");
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseCard("h", get.prompt("zhaogujing_skill"), "展示并视为使用一张基本牌或普通锦囊牌", function (card, player) {
					var type = get.type(card, null, player);
					return type == "basic" || type == "trick";
				})
				.set("ai", function (card) {
					var player = _status.event.player,
						name = get.name(card, player);
					if (name == "jiu") {
						return 0;
					}
					return player.getUseValue({
						name: name,
						nature: get.nature(card, player),
						isCard: true,
					});
				})
				.forResult();
			if (result.bool) {
				player.logSkill("zhaogujing_skill");
				await player.showCards(result.cards, get.translation(player) + "发动了【照骨镜】");
				const card = {
					name: get.name(result.cards[0], player),
					nature: get.nature(result.cards[0], player),
					isCard: true,
				};
				await player.chooseUseTarget(card, true, false);
			}
		},
	},
	sanlve_skill: {
		equipSkill: true,
		mod: {
			maxHandcard(player, num) {
				return num + 1;
			},
			attackRange(player, num) {
				return num + 1;
			},
			cardUsable(card, player, num) {
				if (card.name == "sha") {
					return num + 1;
				}
			},
		},
	},
	qimenbagua: {
		equipSkill: true,
		trigger: { target: "useCardToBefore" },
		forced: true,
		filter(event, player) {
			if (event.card.name != "sha") {
				return false;
			}
			if (player.hasSkillTag("unequip2")) {
				return false;
			}
			if (
				event.player.hasSkillTag("unequip", false, {
					name: event.card ? event.card.name : null,
					target: player,
					card: event.card,
				})
			) {
				return false;
			}
			return true;
		},
		async content(event, trigger, player) {
			trigger.cancel();
		},
		ai: {
			effect: {
				target(card, player, target) {
					if (card.name != "sha") {
						return;
					}
					if (
						target.hasSkillTag("unequip2") ||
						player.hasSkillTag("unequip", false, {
							name: card ? card.name : null,
							target: player,
							card: card,
						}) ||
						player.hasSkillTag("unequip_ai", false, {
							name: card ? card.name : null,
							target: player,
							card: card,
						})
					) {
						return;
					}
					return "zeroplayertarget";
				},
			},
		},
	},
	guofengyupao: {
		equipSkill: true,
		mod: {
			targetEnabled(card, player, target) {
				if (player == target || get.type(card) != "trick") {
					return;
				}
				if (target.hasSkillTag("unequip2")) {
					return;
				}
				if (
					player.hasSkillTag("unequip", false, {
						name: card ? card.name : null,
						target: player,
						card: card,
					})
				) {
					return;
				}
				return false;
			},
		},
	},
	hongmianbaihuapao_skill: {
		equipSkill: true,
		trigger: {
			player: "damageBegin4",
		},
		filter(event, player) {
			if (!event.hasNature("linked")) {
				return false;
			}
			if (player.hasSkillTag("unequip2")) {
				return false;
			}
			if (
				event.source &&
				event.source.hasSkillTag("unequip", false, {
					name: event.card ? event.card.name : null,
					target: player,
					card: event.card,
				})
			) {
				return false;
			}
			return true;
		},
		forced: true,
		async content(event, trigger, player) {
			trigger.cancel();
		},
		ai: {
			nofire: true,
			nothunder: true,
			effect: {
				target(card, player, target, current) {
					if (!get.tag(card, "natureDamage")) {
						return;
					}
					if (
						!target.hasSkillTag("unequip2") &&
						!player.hasSkillTag("unequip", false, {
							name: card ? card.name : null,
							target: player,
							card: card,
						}) &&
						!player.hasSkillTag("unequip_ai", false, {
							name: card ? card.name : null,
							target: player,
							card: card,
						})
					) {
						return "zeroplayertarget";
					}
				},
			},
		},
	},
	linglongshimandai_skill: {
		equipSkill: true,
		trigger: {
			target: "useCardToTargeted",
		},
		filter(event, player) {
			if ((event.targets && event.targets.length > 1) || event.player == player) {
				return false;
			}
			if (player.hasSkillTag("unequip2")) {
				return false;
			}
			var evt = event.getParent();
			if (
				evt.player &&
				evt.player.hasSkillTag("unequip", false, {
					name: evt.card ? evt.card.name : null,
					target: player,
					card: evt.card,
				})
			) {
				return false;
			}
			return true;
		},
		audio: true,
		check(event, player) {
			return get.effect(player, event.card, event.player, player) <= 0;
		},
		prompt2: event => "进行一次判定。若结果为♥，则" + get.translation(event.card) + "对你无效",
		async content(event, trigger, player) {
			const next = player.judge("linglongshimandai", function (card) {
				return get.suit(card) == "heart" ? 1.5 : -0.5;
			});
			next.judge2 = function (result) {
				return result.bool ? true : false;
			};
			const result = await next.forResult();
			if (result.judge > 0) {
				trigger.getParent().excluded.add(player);
			}
		},
		ai: {
			effect: {
				target_use(card, player, target, effect) {
					if (
						effect > 0 ||
						player.hasSkillTag("unequip", false, {
							name: card ? card.name : null,
							target: player,
							card: card,
						}) ||
						player.hasSkillTag("unequip_ai", false, {
							name: card ? card.name : null,
							target: player,
							card: card,
						})
					) {
						return;
					}
					return 0.75;
				},
			},
		},
	},
	bintieshuangji_skill: {
		equipSkill: true,
		trigger: { player: "shaMiss" },
		filter(event, player) {
			return player.hp > 0;
		},
		prompt2(event, player) {
			var prompt = "失去1点体力，然后";
			var cards = event.cards.filterInD();
			if (cards.length) {
				prompt += "获得" + get.translation(cards) + "、";
			}
			prompt += "摸一张牌、本回合使用【杀】的次数上限+1";
			return prompt;
		},
		check(event, player) {
			if (get.effect(player, { name: "losehp" }, player, player) > 0) {
				return true;
			}
			return player.hp > event.target.hp && event.cards.filterInD().length > 0;
		},
		async content(event, trigger, player) {
			await player.loseHp();
			const cards = trigger.cards.filterInD();
			if (cards.length) {
				await player.gain(cards, "gain2");
			}
			await player.draw();
			player.addTempSkill("bintieshuangji_skill_effect");
			player.addMark("bintieshuangji_skill_effect", 1, false);
		},
		subSkill: {
			effect: {
				charlotte: true,
				intro: { content: "使用【杀】的次数上限+#" },
				onremove: true,
				mod: {
					cardUsable(card, player, num) {
						if (card.name == "sha") {
							return num + player.countMark("bintieshuangji_skill_effect");
						}
					},
				},
			},
		},
	},
	chixueqingfeng: {
		equipSkill: true,
		trigger: { player: "useCardToPlayered" },
		filter(event) {
			return event.card.name == "sha";
		},
		logTarget: "target",
		forced: true,
		async content(event, trigger, player) {
			const target = trigger.target;
			target.addTempSkill("chixueqingfeng2");
			target.markAuto("chixueqingfeng2", [trigger.card]);
		},
		ai: {
			unequip_ai: true,
			directHit_ai: true,
			skillTagFilter(player, tag, arg) {
				if (arg && arg.card && arg.card.name == "sha") {
					return true;
				}
				return false;
			},
		},
	},
	chixueqingfeng2: {
		equipSkill: true,
		trigger: { global: "useCardAfter" },
		forced: true,
		charlotte: true,
		popup: false,
		firstDo: true,
		onremove: true,
		filter(event, player) {
			return player.storage.chixueqingfeng2 && player.storage.chixueqingfeng2.includes(event.card);
		},
		async content(event, trigger, player) {
			player.storage.chixueqingfeng2.remove(trigger.card);
			if (!player.storage.chixueqingfeng2.length) {
				player.removeSkill("chixueqingfeng2");
			}
		},
		mark: true,
		marktext: "※",
		intro: {
			content: "防具技能无效，且不能使用或打出手牌",
		},
		mod: {
			cardEnabled2(card) {
				if (get.position(card) == "h") {
					return false;
				}
			},
		},
		ai: {
			unequip2: true,
		},
	},
	guilongzhanyuedao: {
		equipSkill: true,
		trigger: { player: "useCard" },
		forced: true,
		filter(event, player) {
			return event.card && event.card.name == "sha" && get.color(event.card) == "red";
		},
		async content(event, trigger, player) {
			trigger.directHit.addArray(game.players);
		},
		ai: {
			unequip_ai: true,
			directHit_ai: true,
			skillTagFilter(player, tag, arg) {
				if (arg && arg.card && arg.card.name == "sha" && get.color(arg.card) == "red") {
					return true;
				}
				return false;
			},
		},
	},
	wushuangfangtianji_skill: {
		equipSkill: true,
		trigger: {
			source: "damageSource",
		},
		filter(event, player) {
			return event.card && event.card.name == "sha" && event.getParent().type == "card";
		},
		direct: true,
		async content(event, trigger, player) {
			const target = trigger.player;
			const choices = ["摸一张牌"];
			if (
				target.hasCard(function (card) {
					return lib.filter.canBeDiscarded(card, player, target);
				}, "he")
			) {
				choices.push("弃置" + get.translation(target) + "的一张牌");
			}
			const result = await player
				.chooseControl("cancel2")
				.set("choiceList", choices)
				.set("prompt", get.prompt("wushuangfangtianji_skill"))
				.set("ai", function () {
					var player = _status.event.player,
						target = _status.event.getTrigger().player;
					if (
						target.hasCard(function (card) {
							return lib.filter.canBeDiscarded(card, player, target);
						}, "he") &&
						get.effect(target, { name: "guohe_copy2" }, player, player) > get.effect(player, { name: "draw" }, player, player)
					) {
						return 1;
					}
					return 0;
				})
				.forResult();
			if (result.control == "cancel2") {
				return;
			}
			if (result.index == 0) {
				player.logSkill("wushuangfangtianji_skill");
				await player.draw();
			} else {
				player.logSkill("wushuangfangtianji_skill", target);
				await player.discardPlayerCard(target, "he", true);
			}
		},
	},
};

export const translate = {
	chixueqingfeng: "赤血青锋",
	chixueqingfeng2: "赤血青锋",
	chixueqingfeng_info: "锁定技，当你使用【杀】指定目标后，你令目标角色不能使用或打出手牌且防具技能无效直到此【杀】结算结束。",
	wushuangfangtianji_skill: "无双方天戟",
	guilongzhanyuedao: "鬼龙斩月刀",
	guilongzhanyuedao_info: "锁定技，你使用的红色【杀】不可被响应。",
	bintieshuangji_skill: "镔铁双戟",
	linglongshimandai_skill: "玲珑狮蛮带",
	hongmianbaihuapao_skill: "红棉百花袍",
	qimenbagua: "奇门八卦",
	qimenbagua_info: "锁定技，【杀】对你无效。",
	guofengyupao: "国风玉袍",
	guofengyupao_info: "锁定技，你不是其他角色使用普通锦囊牌的合法目标。",
	sanlve_skill: "三略",
	zhaogujing_skill: "照骨镜",
	ol_puyuan: "OL蒲元",
	ol_puyuan_prefix: "OL",
	olshengong: "神工",
	olshengong_info: `出牌阶段每项限一次。你可以弃置一张武器牌/防具牌/其他装备牌，并发起一次“锻造”。然后你从锻造结果中选择一张牌，置于一名角色的装备区内（可替换原装备）。当有因你发动${get.poptip("olshengong")}而加入游戏的牌进入弃牌堆后，你将此牌移出游戏，然后你于当前回合的结束阶段摸一张牌。`,
	olqisi: "奇思",
	olqisi_info: "①游戏开始时，你获得两张副类别不同的牌，并将这些牌置入你的装备区。②摸牌阶段开始时，你可以少摸一张牌并声明一种装备牌的副类别，然后从牌堆或弃牌堆中获得一张该副类别的牌。",
	"#olshengong1": "技艺若神，大巧不工。",
	"#olshengong2": "千锤百炼，始得神兵。",
	"#olqisi1": "匠作之道，当佐奇思。",
	"#olqisi2": "世无同刃，不循凡矩。",
	"#ol_puyuan:die": "锻兵万千，不及造屋二三……",
};

export const characterTitle = {
	ol_puyuan: "淬炼百兵",
};

export const rank = "am";

export const rarity = "legend";
