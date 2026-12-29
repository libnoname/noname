import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mb_qinghegongzhu: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["mbzengou", "mbfeili"],
		names: "曹|null",
	},
};

export const skill = {
	//孩子们，我来上班了
	//清河公主
	mbzengou: {
		audio: 3,
		enable: "phaseUse",
		filter(event, player) {
			return game.hasPlayer(current => get.info("mbzengou").filterTarget(null, player, current));
		},
		filterTarget(card, player, target) {
			if (player.getStorage("mbfeili_effect").includes(target)) {
				return false;
			}
			return target !== player && target.countCards("h");
		},
		usable: 1,
		async content(event, trigger, player) {
			const target = event.target;
			player.chat(get.translation(target) + "也干了");
			await game.delayx();
			target.chat("孩子我" + (["xizhicai", "xiahoumao"].some(i => get.is.playerNames(target, i)) ? "也干了" : "没干"));
			await game.delayx();
			await player.viewHandcards(target);
			// 基本牌名
			let names = lib.inpile.filter(name => get.type(name) === "basic");
			// 共同拥有的牌名
			const allNames = player
				.getCards("h", card => target.hasCards("h", { name: get.name(card) }))
				.map(card => get.name(card))
				.unique();
			// 有能用的牌
			const list = get.inpileVCardList(info => {
				if (info[0] !== "basic") {
					return false;
				}
				if (info[3]) {
					return false;
				}
				return !target.hasCards("h", { name: info[2] });
			});
			const goon = list.length > 0;
			const listx = names.filter(name => !target.hasCards("h", { name }));
			const choiceList = [];
			choiceList.push(goon ? `视为使用两张${listx.map(name => `【${get.translation(name)}】`).join("、")}${listx.length > 1 ? "中的牌" : ""}（不计入次数且无次数限制）` : "视为使用空气");
			choiceList.push(allNames.length ? `将你与其手牌中的${allNames.map(name => `【${get.translation(name)}】`).join("、")}替换为牌堆中等量的【杀】且你的这些牌不计入手牌上限直到你的结束阶段` : "替换空气");
			let result = await player
				.chooseControl()
				.set("choiceList", choiceList)
				.set("ai", () => {
					const {
						player,
						goon,
						list: [target, names, allNames],
					} = get.event();
					const list = get
						.inpileVCardList(info => {
							if (info[0] !== "basic") {
								return false;
							}
							if (info[3]) {
								return false;
							}
							return !target.hasCards("h", { name: info[2] });
						})
						.filter(info => player.hasUseTarget(new lib.element.VCard({ name: info[2], nature: info[3], isCard: true }), true, false));
					return Math.max(...list.map(info => player.getUseValue(new lib.element.VCard({ name: info[2], nature: info[3], isCard: true }), false))) >
						(() => {
							let sum = 0;
							sum += target.getCards("h", { name: allNames }).reduce((num, card) => num + get.value(card, target), 0);
							sum -= player.getCards("h", { name: allNames }).reduce((num, card) => num + get.value(card, player), 0);
							return sum;
						})() *
							Math.sign(get.attitude(player, target))
						? 0
						: 1;
				})
				.set("list", [target, names, allNames])
				.set("goon", goon)
				.forResult();
			if (result?.index === 0) {
				const used = [];
				for (let i = 0; i < 2; i++) {
					let list = get
						.inpileVCardList(info => {
							if (info[0] !== "basic" || used.includes(info[2])) {
								return false;
							}
							if (info[3]) {
								return false;
							}
							return !target.hasCards("h", { name: info[2] });
						})
						.filter(info => player.hasUseTarget(new lib.element.VCard({ name: info[2], nature: info[3], isCard: true }), true, false));
					if (!list.length) {
						break;
					}
					const result = await player
						.chooseButton([get.translation(event.name) + "：请选择你要视为使用的基本牌", [list, "vcard"]], true)
						.set("direct", true)
						.set("ai", button => get.player().getUseValue(new lib.element.VCard({ name: button.link[2], nature: button.link[3], isCard: true }), false, false))
						.forResult();
					if (result?.bool) {
						used.add(result.links[0][2]);
						await player.chooseUseTarget(new lib.element.VCard({ name: result.links[0][2], nature: result.links[0][3], isCard: true }), true, false);
					}
				}
			} else if (result?.index === 1) {
				const cards = [player.getCards("h", { name: allNames }), target.getCards("h", { name: allNames })];
				await game
					.loseAsync({
						lose_list: [
							[player, cards[0]],
							[target, cards[1]],
						],
						position: ui.cardPile,
					})
					.setContent("loseToDiscardpileMultiple");
				let gains = [[], []];
				for (let i = 0; i < cards.length; i++) {
					while (gains[i].length < cards[i].length) {
						const card = get.cardPile2(card => {
							if (gains.flat().includes(card)) {
								return false;
							}
							return card.name === "sha";
						});
						if (card) {
							gains[i].push(card);
						} else {
							break;
						}
					}
				}
				if (gains.flat().length) {
					player.addTempSkill("mbzengou_effect", { player: "phaseJieshuBegin" });
					if (gains[1].length) {
						await game
							.loseAsync({
								gain_list: [
									[player, gains[0]],
									[target, gains[1]],
								],
								animate: "gain2",
								gaintag: ["mbzengou_effect"],
							})
							.setContent("gaincardMultiple");
					} else {
						await player.gain(gains[0], "gain2");
					}
				}
			}
			names = names.filter(name => !target.storage?.["mbzengou_debuff"]?.[name]);
			if (names.length && target.isIn()) {
				const choose =
					names.length > 1
						? (
								await player
									.chooseControl(names)
									.set("ai", () => {
										const { player, target, controls } = get.event();
										if (get.attitude(player, target) < 0) {
											const cards = target.getCards("h", card => get.type(card) === "basic" && target.hasUseTarget(card));
											const names = cards.map(card => get.name(card));
											if (names.includes("sha") && controls.includes("sha")) {
												return "sha";
											}
											if (names.includes("tao") && controls.includes("tao")) {
												return "tao";
											}
										}
										return controls.randomGet();
									})
									.set("target", target)
									.set("prompt", "请选择令" + get.translation(target) + "获得的“诬”标记名称")
									.forResult()
							).control
						: names[0];
				if (choose) {
					player.line(target);
					player.popup(choose);
					target.addSkill("mbzengou_debuff");
					target.storage["mbzengou_debuff"][choose] = 1 + (target.storage["mbzengou_debuff"]?.[choose] || 0);
					target.addTip("mbzengou_debuff", `谮构 ${get.translation(Object.keys(target.storage["mbzengou_debuff"]))}`);
					target.markSkill("mbzengou_debuff");
				}
			}
		},
		ai: {
			order: 10,
			result: {
				target(player, target) {
					return -target.countCards("h") - 0.5;
				},
			},
		},
		subSkill: {
			effect: {
				charlotte: true,
				onremove(player, skill) {
					player.removeGaintag(skill);
				},
				mod: {
					ignoredHandcard(card, player) {
						if (card.hasGaintag("mbzengou_effect")) {
							return true;
						}
					},
					cardDiscardable(card, player, name) {
						if (name === "phaseDiscard" && card.hasGaintag("mbzengou_effect")) {
							return false;
						}
					},
				},
			},
			debuff: {
				charlotte: true,
				init(player, skill) {
					player.storage[skill] = {};
				},
				onremove(player, skill) {
					delete player.storage[skill];
					player.removeTip(skill);
				},
				mark: true,
				marktext: "诬",
				intro: {
					markcount(storage = {}) {
						return Object.keys(storage).reduce((sum, item) => sum + storage[item], 0);
					},
					content(storage) {
						if (!storage) {
							return "无效果";
						}
						return [
							`你每回合使用的前三张牌结算完毕后，若你拥有此牌名的“诬”标记，则你失去1点体力并移去“诬”标记。`,
							"“诬”标记：<br>" +
								Object.keys(storage)
									.map(item => {
										return get.translation(item) + "：" + storage[item] + "枚";
									})
									.join("<br>"),
						]
							.map(str => "<li>" + str)
							.join("<br>");
					},
				},
				audio: "mbzengou",
				trigger: { player: "useCardAfter" },
				filter(event, player) {
					if (player.getHistory("useCard").indexOf(event) > 2) {
						return false;
					}
					return player.storage["mbzengou_debuff"]?.[event.card.name] ?? 0 > 0;
				},
				forced: true,
				async content(event, trigger, player) {
					await player.loseHp();
					if (typeof player.storage?.[event.name]?.[trigger.card.name] == "number" && player.storage[event.name][trigger.card.name] > 0) {
						player.storage[event.name][trigger.card.name]--;
						if (get.info(event.name).intro.markcount(player.storage[event.name]) === 0) {
							player.removeSkill(event.name);
							return;
						}
						if (player.storage[event.name][trigger.card.name] === 0) {
							delete player.storage[event.name][trigger.card.name];
						}
					}
					if (player.storage[event.name]) {
						player.markSkill(event.name);
						player.addTip(event.name, `谮构 ${get.translation(Object.keys(player.storage[event.name]))}`);
					}
				},
				mod: {
					aiOrder(player, card, num) {
						if (player.getHistory("useCard").length > 0 || player.storage["mbzengou_debuff"][card.name] > 0) {
							return;
						}
						const effect = get.effect(player, { name: "losehp" }, player, player);
						if (effect < 0) {
							return num / 1145141919810;
						}
						return num + 10 * Math.sign(effect);
					},
				},
			},
		},
		async loseToDiscardpileMultiple(event, trigger, player) {
			event.visible = true;
			if (!event.position) {
				event.position = ui.discardPile;
			}
			var cards = [];
			event.cards = cards;
			for (var i = 0; i < event.lose_list.length; i++) {
				var next = event.lose_list[i][0].lose(event.lose_list[i][1], event.position);
				game.log(event.lose_list[i][0], "将", event.lose_list[i][1], "置入了弃牌堆");
				next.animate = false;
				next.delay = false;
				cards.addArray(event.lose_list[i][1]);
				next.getlx = false;
			}
			var evt = event;
			if (evt.animate != false) {
				evt.discardid = lib.status.videoId++;
				game.broadcastAll(
					function (list, id, cards) {
						for (var i of list) {
							for (var j of i[1]) {
								j.classList.remove("glow");
								j.classList.remove("glows");
							}
							i[0].$throw(i[1], null, "nobroadcast");
						}
						var cardnodes = [];
						cardnodes._discardtime = get.time();
						for (var ix of list) {
							var card = ix[1];
							for (var i = 0; i < cards.length; i++) {
								if (cards[i].clone) {
									cardnodes.push(cards[i].clone);
								}
							}
						}
						ui.todiscard[id] = cardnodes;
					},
					event.lose_list,
					evt.discardid,
					cards
				);
				if (lib.config.sync_speed && cards[0] && cards[0].clone) {
					if (evt.delay != false) {
						var waitingForTransition = get.time();
						evt.waitingForTransition = waitingForTransition;
						cards[0].clone.listenTransition(function () {
							if (_status.waitingForTransition == waitingForTransition && _status.paused) {
								game.resume();
							}
							delete evt.waitingForTransition;
						});
					} else if (evt.getParent().discardTransition) {
						delete evt.getParent().discardTransition;
						var waitingForTransition = get.time();
						evt.getParent().waitingForTransition = waitingForTransition;
						cards[0].clone.listenTransition(function () {
							if (_status.waitingForTransition == waitingForTransition && _status.paused) {
								game.resume();
							}
							delete evt.getParent().waitingForTransition;
						});
					}
				}
			}
			if (event.delay != false) {
				if (event.waitingForTransition) {
					_status.waitingForTransition = event.waitingForTransition;
					game.pause();
				} else {
					await game.delayx();
				}
			}
		},
	},
	mbfeili: {
		audio: 2,
		trigger: { player: "damageBegin4" },
		filter(event, player) {
			if (!player.hasSkill("mbzengou", null, false, false)) {
				return false;
			}
			const source = event.source;
			return player.countCards("he", card => lib.filter.cardDiscardable(card, player)) >= 2 || (source?.isIn() && source.hasSkill("mbzengou_debuff"));
		},
		async cost(event, trigger, player) {
			const source = trigger.source,
				str = get.translation(source || "");
			const goon1 = player.countCards("he", card => lib.filter.cardDiscardable(card, player)) >= 2;
			const goon2 = source?.isIn() && source.hasSkill("mbzengou_debuff");
			const result = await player
				.chooseControl(
					["弃牌", "移标记", "cancel2"].filter(item => {
						if (item === "cancel2") {
							return true;
						}
						return (item === "弃牌" && goon1) || (item === "移标记" && goon2);
					})
				)
				.set("choiceList", ["弃置两张牌并防止此伤害", "移去" + str + "的“诬”标记并防止此伤害，然后你摸四张牌，本局游戏你不能再对其发动〖谮构〗"])
				.set("ai", () => {
					const { player, controls } = get.event();
					const trigger = get.event().getTrigger();
					if (get.damageEffect(player, trigger.source, player, trigger.nature) * trigger.num >= 0) {
						return "cancel2";
					}
					return controls[0];
				})
				.set("prompt", get.prompt2(event.skill))
				.forResult();
			switch (result.control) {
				case "弃牌":
					event.result = await player.chooseToDiscard("弃置两张牌并防止此伤害", "he", 2, true).set("chooseonly", true).forResult();
					break;
				case "移标记":
					event.result = { bool: true, targets: [source] };
					break;
				default:
					event.result = { bool: false };
					break;
			}
		},
		async content(event, trigger, player) {
			trigger.cancel();
			if (event.cards?.length) {
				await player.discard(event.cards);
			}
			if (event.targets?.length) {
				const [target] = event.targets;
				target.removeSkill("mbzengou_debuff");
				await player.draw(4);
				player.addSkill("mbfeili_effect");
				player.markAuto("mbfeili_effect", [target]);
			}
		},
		ai: { combo: "mbzengou" },
		subSkill: {
			effect: {
				charlotte: true,
				onremove: true,
				intro: { content: "和$彻底闹掰，想谮构也没得谮构" },
			},
		},
	},
};

export const translate = {
	mb_qinghegongzhu: "手杀清河公主",
	mb_qinghegongzhu_prefix: "手杀",
	mbzengou: "谮构",
	mbzengou_info: "出牌阶段限一次，你可以观看一名其他角色的手牌，然后你选择一项：①视为使用两张其手牌中未拥有的基本牌牌名的牌（不计入次数且无次数限制且不可重复）；②将你与其手牌中共同牌名的牌替换为牌堆中等量的【杀】，你的这些牌不计入手牌上限直到你的结束阶段。然后你选择一个基本牌牌名，令其获得1枚此牌名对应的“诬”标记（每回合使用的前三张牌结算完毕后，若拥有此牌名的“诬”标记，则失去1点体力并移去1枚此牌名的“诬”标记）。",
	mbfeili: "诽离",
	mbfeili_info: `当你受到伤害时，若你拥有${get.poptip("mbzengou")}，则你可以弃置两张牌并防止此伤害；若此伤害存在来源且伤害来源拥有“诬”标记，则你可以改为移去其“诬”标记并防止此伤害，你摸四张牌且你不能再对其发动${get.poptip("mbzengou")}。`,
	"#mbzengou1": "汝既负我在先，就休怪我心狠手辣。",
	"#mbzengou2": "哼，只有如此，方解我所受之辱。",
	"#mbzengou3": "有此把柄在手，教汝有口难言。",
	"#mbfeili1": "夏侯楙，事已至此，何必再惺惺作态。",
	"#mbfeili2": "怪我未下狠手，让你侥幸生还。",
	"#mb_qinghegongzhu:die": "夏侯楙徒有形表，实非良人。",
};

export const characterTitle = {
	mb_qinghegongzhu: "蛊虿之谗",
};

export const rank = "bm";

export const rarity = "rare";
