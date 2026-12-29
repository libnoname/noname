import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	majun: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["xinfu_jingxie", "qiaosi"],
	},
};

export const skill = {
	//表演测试
	qiaosi_map: {
		charlotte: true,
		nopop: true,
	},
	qiaosi: {
		audio: 2,
		derivation: "qiaosi_map",
		enable: "phaseUse",
		usable: 1,
		manualConfirm: true,
		async content(event, trigger, player) {
			event.videoId = lib.status.videoId++;
			if (player.isUnderControl()) {
				game.swapPlayerAuto(player);
			}
			var switchToAuto = function () {
				game.pause();
				game.countChoose();
				setTimeout(function () {
					_status.imchoosing = false;
					event._result = {
						bool: true,
						links: ["qiaosi_c1", "qiaosi_c6"].concat(["qiaosi_c2", "qiaosi_c3", "qiaosi_c4", "qiaosi_c5"].randomGets(1)),
					};
					if (event.dialog) {
						event.dialog.close();
					}
					if (event.controls) {
						for (var i of event.controls) {
							i.close();
						}
					}
					game.resume();
				}, 5000);
			};
			var createDialog = function (player, id) {
				if (player == game.me) {
					return;
				}
				var str = get.translation(player) + "正在表演...<br>";
				for (var i = 1; i < 7; i++) {
					str += get.translation("qiaosi_c" + i);
					if (i % 3 != 0) {
						str += "　　";
					}
					if (i == 3) {
						str += "<br>";
					}
				}
				ui.create.dialog(str, "forcebutton").videoId = id;
			};
			var chooseButton = function (player) {
				var event = _status.event;
				player = player || event.player;
				event.status = {
					qiaosi_c1: 0,
					qiaosi_c2: 0,
					qiaosi_c3: 0,
					qiaosi_c4: 0,
					qiaosi_c5: 0,
					qiaosi_c6: 0,
				};
				event.map = {
					qiaosi_c1: [40, 60],
					qiaosi_c2: [80, 120],
					qiaosi_c3: [90, 110],
					qiaosi_c4: [90, 110],
					qiaosi_c5: [80, 120],
					qiaosi_c6: [40, 60],
				};
				event.finishedx = [];
				event.str = '请开始你的表演<br><img src="' + lib.assetURL + 'image/card/qiaosi_card1.png" width="60" height="60">qiaosi_c1% <img src="' + lib.assetURL + 'image/card/qiaosi_card2.png" width="60" height="60">qiaosi_c2% <img src="' + lib.assetURL + 'image/card/qiaosi_card3.png" width="60" height="60">qiaosi_c3%<br><img src="' + lib.assetURL + 'image/card/qiaosi_card4.png" width="60" height="60">qiaosi_c4%<img src="' + lib.assetURL + 'image/card/qiaosi_card5.png" width="60" height="60">qiaosi_c5% <img src="' + lib.assetURL + 'image/card/qiaosi_card6.png" width="60" height="60">qiaosi_c6%';
				event.dialog = ui.create.dialog(event.str, "forcebutton", "hidden");
				event.dialog.addText("<li>点击下方的按钮，可以增加按钮对应的角色的「表演完成度」。对于不同的角色，点击时增加的完成度不同，最终获得的牌也不同。一次表演最多只能完成3名角色的进度。", false);
				event.dialog.open();
				for (var i in event.status) {
					event.dialog.content.childNodes[0].innerHTML = event.dialog.content.childNodes[0].innerHTML.replace(i, event.status[i]);
				}
				for (var i = 0; i < event.dialog.buttons.length; i++) {
					event.dialog.buttons[i].classList.add("pointerdiv");
				}
				((event.switchToAuto = function () {
					event._result = {
						bool: true,
						links: event.finishedx.slice(0),
					};
					event.dialog.close();
					for (var i of event.controls) {
						i.close();
					}
					game.resume();
					_status.imchoosing = false;
				}),
					(event.controls = []));
				for (var i = 1; i <= 6; i++) {
					event.controls.push(
						ui.create.control("qiaosi_c" + i, function (link) {
							var event = _status.event;
							if (event.finishedx.includes(link)) {
								return;
							}
							event.status[link] += get.rand.apply(get, event.map[link]);
							if (event.status[link] >= 100) {
								event.status[link] = 100;
								var str = event.str.slice(0);
								for (var i in event.status) {
									str = str.replace(i, event.status[i]);
								}
								event.dialog.content.childNodes[0].innerHTML = str;
								event.finishedx.push(link);
								if (event.finishedx.length >= 3) {
									event._result = {
										bool: true,
										links: event.finishedx.slice(0),
									};
									event.dialog.close();
									for (var i of event.controls) {
										i.close();
									}
									game.resume();
									_status.imchoosing = false;
								}
							} else {
								var str = event.str.slice(0);
								for (var i in event.status) {
									str = str.replace(i, event.status[i]);
								}
								event.dialog.content.childNodes[0].innerHTML = str;
							}
						})
					);
				}
				for (var i = 0; i < event.dialog.buttons.length; i++) {
					event.dialog.buttons[i].classList.add("selectable");
				}
				game.pause();
				game.countChoose();
			};
			//event.switchToAuto=switchToAuto;
			game.broadcastAll(createDialog, player, event.videoId);
			if (event.isMine()) {
				chooseButton();
			} else if (event.isOnline()) {
				event.player.send(chooseButton, event.player);
				event.player.wait();
				game.pause();
			} else {
				switchToAuto();
			}
			await game.pause();
			game.broadcastAll("closeDialog", event.videoId);
			const map = event.result || event._result || {};
			//game.print(map);
			if (!map || !map.bool || !map.links) {
				game.log(player, "表演失败");
				return;
			}
			const list = map.links;
			if (!list.length) {
				game.log(player, "表演失败");
				return;
			}
			const cards = [];
			const list2 = [];
			if (list.includes("qiaosi_c1")) {
				list2.push("trick");
				list2.push("trick");
			}
			if (list.includes("qiaosi_c2")) {
				if (list.includes("qiaosi_c6")) {
					list2.push(["sha", "jiu"]);
				} else {
					list2.push(Math.random() < 0.66 ? "equip" : ["sha", "jiu"]);
				}
			}
			if (list.includes("qiaosi_c3")) {
				list2.push([Math.random() < 0.66 ? "sha" : "jiu"]);
			}
			if (list.includes("qiaosi_c4")) {
				list2.push([Math.random() < 0.66 ? "shan" : "tao"]);
			}
			if (list.includes("qiaosi_c5")) {
				if (list.includes("qiaosi_c1")) {
					list2.push(["shan", "tao"]);
				} else {
					list2.push(Math.random() < 0.66 ? "trick" : ["shan", "tao"]);
				}
			}
			if (list.includes("qiaosi_c6")) {
				list2.push("equip");
				list2.push("equip");
			}
			while (list2.length) {
				var filter = list2.shift();
				var card = get.cardPile(function (x) {
					if (cards.includes(x)) {
						return false;
					}
					if (typeof filter == "string" && get.type(x, "trick") == filter) {
						return true;
					}
					if (typeof filter == "object" && filter.includes(x.name)) {
						return true;
					}
				});
				if (card) {
					cards.push(card);
				} else {
					var card = get.cardPile(function (x) {
						return !cards.includes(x);
					});
					if (card) {
						cards.push(card);
					}
				}
			}
			if (!cards.length) {
				return;
			}
			event.cards = cards;
			const num = cards.length;
			event.num = num;
			player.showCards(cards);
			await player.gain(cards, "gain2");
			const goon = game.hasPlayer(current => current != player);
			if (!player.hasCards("he") && goon) {
				return;
			}
			let index;
			if (player.hasCards("he") && goon) {
				const result = await player
					.chooseControl()
					.set("choiceList", ["将" + get.cnNumber(num) + "张牌交给一名其他角色", "弃置" + get.cnNumber(num) + "张牌"])
					.set("ai", function () {
						if (
							game.hasPlayer(function (current) {
								return current != player && get.attitude(player, current) > 2;
							})
						) {
							return 0;
						}
						return 1;
					})
					.forResult();
				index = result.index;
			} else {
				index = goon ? 0 : 1;
			}
			if (index == 0) {
				const result2 = await player
					.chooseCardTarget({
						position: "he",
						filterCard: true,
						selectCard: Math.min(num, player.countCards("he")),
						filterTarget(card, player, target) {
							return player != target;
						},
						ai1(card) {
							return 1;
						},
						ai2(target) {
							var att = get.attitude(_status.event.player, target);
							if (target.hasSkillTag("nogain")) {
								att /= 10;
							}
							if (target.hasJudge("lebu")) {
								att /= 5;
							}
							return att;
						},
						prompt: "选择" + get.cnNumber(num) + "张牌，交给一名其他角色。",
						forced: true,
					})
					.forResult();
				if (result2.bool) {
					const target = result2.targets[0];
					await player.give(result2.cards, target);
				}
			} else {
				await player.chooseToDiscard(num, true, "he", "allowChooseAll").forResult();
			}
		},
		ai: {
			order: 10,
			result: { player: 1 },
			threaten: 3.2,
		},
	},
	xinfu_jingxie: {
		audio: 2,
		video(player, info) {
			var l2 = player.getCards(info[0] ? "e" : "h"),
				l1 = info[1];
			for (var j = 0; j < l2.length; j++) {
				if (l2[j].suit == l1[0] && l2[j].number == l1[1] && l2[j].name == l1[2]) {
					l2[j].init([l2[j].suit, l2[j].number, "rewrite_" + l2[j].name]);
					break;
				}
			}
		},
		position: "he",
		enable: "phaseUse",
		filter(event, player) {
			var he = player.getCards("he");
			for (var i = 0; i < he.length; i++) {
				if (["bagua", "baiyin", "lanyinjia", "renwang", "tengjia", "zhuge"].includes(he[i].name)) {
					return true;
				}
			}
			return false;
		},
		filterCard(card) {
			return ["bagua", "baiyin", "lanyinjia", "renwang", "tengjia", "zhuge"].includes(card.name);
		},
		discard: false,
		lose: false,
		delay: false,
		check() {
			return 1;
		},
		async content(event, trigger, player) {
			const { cards } = event;
			await player.showCards(cards);
			const card = cards[0];
			const bool = get.position(card) == "e";
			if (bool) {
				player.removeEquipTrigger(card.card || card);
			}
			game.addVideo("skill", player, ["xinfu_jingxie", [bool, get.cardInfo(card)]]);
			game.broadcastAll(
				function (card, bool, player) {
					card.init([card.suit, card.number, "rewrite_" + card.name]);
					let vcard = card[card.cardSymbol];
					if (bool && vcard && player.vcardsMap?.equips) {
						const cardx = get.autoViewAs(card, void 0, false);
						player.vcardsMap.equips[player.vcardsMap.equips.indexOf(vcard)] = cardx;
						card[card.cardSymbol] = cardx;
					}
				},
				card,
				bool,
				player
			);
			if (bool) {
				player.addEquipTrigger(card.card || card);
			}
		},
		ai: {
			basic: {
				order: 10,
			},
			result: {
				player: 1,
			},
		},
		group: ["xinfu_jingxie_recast"],
		subSkill: {
			recast: {
				audio: "xinfu_jingxie",
				enable: "chooseToUse",
				filterCard: (card, player) => get.subtype(card) == "equip2" && player.canRecast(card),
				filter: (event, player) => {
					if (event.type != "dying") {
						return false;
					}
					if (player != event.dying) {
						return false;
					}
					return player.hasCard(card => lib.skill.xinfu_jingxie.subSkill.recast.filterCard(card, player), "he");
				},
				position: "he",
				discard: false,
				lose: false,
				delay: false,
				prompt: "重铸一张防具牌，然后将体力回复至1点。",
				async content(event, trigger, player) {
					const { cards } = event;
					await player.recast(cards);
					const num = 1 - player.hp;
					if (num) {
						await player.recover(num);
					}
				},
				ai: {
					order: 0.5,
					skillTagFilter(player, arg, target) {
						if (player != target) {
							return false;
						}
						return player.hasCard(card => (_status.connectMode && get.position(card) == "h") || (get.subtype(card) == "equip2" && player.canRecast(card)), "he");
					},
					save: true,
					result: {
						player(player) {
							return 10;
						},
					},
				},
			},
		},
	},
};

export const translate = {
	xinfu_jingxie: "精械",
	xinfu_jingxie_info: "出牌阶段，你可以展示一张未强化过的【诸葛连弩】或标准包/军争包/SP包中的防具牌，然后对其进行强化。当你处于濒死状态时，你可以重铸一张防具牌，然后将体力回复至1点。",
	qiaosi: "巧思",
	qiaosi_info: "出牌阶段限一次，你可以表演「大键角色图」并根据表演结果获得相应的牌。然后，你选择一项：1.弃置X张牌。2.将X张牌交给一名其他角色。（X为你以此法得到的牌数）",
	qiaosi_map: "大键角色图",
	qiaosi_map_info: "<br><li>星野 梦美：锦囊牌*2<br><li>能美 库特莉亚芙卡：装备牌/【杀】/【酒】*1<br><li>友利 奈绪：【杀】/【酒】*1<br><li>神尾 观铃：【闪】/【桃】*1<br><li>伊吹 风子：锦囊牌/【闪】/【桃】*1<br><li>仲村 由理：装备牌*2<br><li>Illustration:うら;Twitter:@ura530",
	qiaosi_c1: '<img src="' + lib.assetURL + 'image/card/qiaosi_card1.png" width="60" height="60"> ',
	//星野 梦美
	qiaosi_c2: '<img src="' + lib.assetURL + 'image/card/qiaosi_card2.png" width="60" height="60"> ',
	//能美 库特莉亚芙卡
	qiaosi_c3: '<img src="' + lib.assetURL + 'image/card/qiaosi_card3.png" width="60" height="60"> ',
	//友利 奈绪
	qiaosi_c4: '<img src="' + lib.assetURL + 'image/card/qiaosi_card4.png" width="60" height="60"> ',
	//神尾 观铃
	qiaosi_c5: '<img src="' + lib.assetURL + 'image/card/qiaosi_card5.png" width="60" height="60"> ',
	//伊吹 风子
	qiaosi_c6: '<img src="' + lib.assetURL + 'image/card/qiaosi_card6.png" width="60" height="60"> ',
	"#xinfu_jingxie1": "军具精巧，方保无虞。",
	"#xinfu_jingxie2": "巧则巧矣，未尽善也。",
	"#qiaosi1": "待我稍作思量，更益其巧。",
	"#qiaosi2": "虚争空言，不如思而试之。",
	"#majun:die": "衡石不用，美玉见诬啊！",
};

export const rank = "bp";

export const rarity = "rare";
