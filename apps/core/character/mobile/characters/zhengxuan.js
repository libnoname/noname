import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhengxuan: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["zhengjing"],
	},
};

export const skill = {
	zhengjing: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		manualConfirm: true,
		filter(event, player) {
			return !player.hasSkill("zhengjing3");
		},
		async content(event, trigger, player) {
			//game.trySkillAudio('zhengjing_guanju',player);
			if (_status.connectMode) {
				event.time = lib.configOL.choose_timeout;
			}
			var cards = [];
			var names = [];
			while (true) {
				var card = get.cardPile(function (carde) {
					return carde.name != "du" && !names.includes(carde.name);
				});
				if (card) {
					cards.push(card);
					names.push(card.name);
					if (get.mode() == "doudizhu") {
						if (cards.length == 1 && !get.isLuckyStar(player) && Math.random() < 0.33) {
							break;
						}
						if (cards.length == 2 && !get.isLuckyStar(player) && Math.random() < 0.5) {
							break;
						}
						if (cards.length >= 3) {
							break;
						}
					} else {
						if (cards.length == 3 && !get.isLuckyStar(player) && Math.random() < 0.33) {
							break;
						}
						if (cards.length == 4 && !get.isLuckyStar(player) && Math.random() < 0.5) {
							break;
						}
						if (cards.length >= 5) {
							break;
						}
					}
				} else {
					break;
				}
			}
			event.cards = cards;
			if (!cards.length) {
				return;
			}
			event.videoId = lib.status.videoId++;
			if (player.isUnderControl()) {
				game.swapPlayerAuto(player);
			}
			var switchToAuto = function () {
				names.remove("du");
				game.pause();
				game.countChoose();
				setTimeout(function () {
					_status.imchoosing = false;
					event._result = {
						bool: true,
						links: names.slice(0),
					};
					if (event.dialog) {
						event.dialog.close();
					}
					if (event.control) {
						event.control.close();
					}
					game.resume();
				}, 5000);
			};
			var createDialog = function (player, id) {
				if (_status.connectMode) {
					lib.configOL.choose_timeout = "30";
				}
				if (player == game.me) {
					return;
				}
				var str = get.translation(player) + "正在整理经书...<br>";
				ui.create.dialog(str).videoId = id;
			};
			var chooseButton = function (list) {
				var roundmenu = false;
				if (ui.roundmenu && ui.roundmenu.display != "none") {
					roundmenu = true;
					ui.roundmenu.style.display = "none";
				}
				var event = _status.event;
				event.settleed = false;
				event.finishedx = [];
				event.map = {};
				var names = list.slice(0);
				event.zhengjing_nodes = [];
				names.push("du");
				names.randomSort();
				var names2 = names.slice(0);
				for (var i = 0; i < 2; i++) {
					names2.randomSort();
					names = names.concat(names2);
				}

				event.zhengjing = names;
				for (var i of list) {
					event.map[i] = 0;
				}
				event.dialog = ui.create.dialog("forcebutton", "hidden");
				event.dialog.textPrompt = event.dialog.add('<div class="text center">及时点击卡牌，但不要点到毒了！</div>');
				var str = '<div class="text center">';
				for (var i of list) {
					str += get.translation(i) + ":" + Math.min(2, event.map[i]) + "/2 ";
				}
				str += "</div>";
				event.dialog.textPrompt2 = event.dialog.add(str);
				event.switchToAuto = function () {
					event._result = {
						bool: true,
						links: event.finishedx.slice(0),
					};
					event.dialog.close();
					game.resume();
					_status.imchoosing = false;
					if (roundmenu) {
						ui.roundmenu.style.display = "";
					}
				};
				event.dialog.classList.add("fixed");
				event.dialog.classList.add("scroll1");
				event.dialog.classList.add("scroll2");
				event.dialog.classList.add("fullwidth");
				event.dialog.classList.add("fullheight");
				event.dialog.classList.add("noupdate");
				event.dialog.open();
				event.settle = function (du) {
					if (event.settleed) {
						return;
					}
					event.settleed = true;
					event.dialog.textPrompt2.innerHTML = "";
					if (du) {
						if (lib.config.background_speak) {
							game.playAudio("skill", "zhengjing_boom");
						}
						event.dialog.textPrompt.innerHTML = '<div class="text center">叫你别点毒你非得点 这下翻车了吧</div>';
					} else {
						if (lib.config.background_speak) {
							game.playAudio("skill", "zhengjing_finish");
						}
						event.dialog.textPrompt.innerHTML = '<div class="text center">整理经典结束！共整理出' + get.cnNumber(event.finishedx.length) + "份经典</div>";
					}
					while (event.zhengjing_nodes.length) {
						event.zhengjing_nodes.shift().delete();
					}
					setTimeout(function () {
						event.switchToAuto();
					}, 1000);
				};

				var click = function () {
					var name = this.name;
					if (name == "du") {
						event.zhengjing.length = 0;
						event.settle(true);
					} else {
						if (lib.config.background_speak) {
							game.playAudio("skill", "zhengjing_click");
						}
						event.map[name]++;
						if (event.map[name] > 1) {
							event.finishedx.add(name);
						}
						if (event.finishedx.length < list.length) {
							var str = '<div class="text center">';
							for (var i of list) {
								str += get.translation(i) + ":" + Math.min(2, event.map[i]) + "/2 ";
							}
							str += "</div>";
							event.dialog.textPrompt2.innerHTML = str;
						} else {
							event.zhengjing.length = 0;
							event.settle();
						}
					}
					event.zhengjing_nodes.remove(this);
					this.style.transition = "all 0.5s";
					this.style.transform = "scale(1.2)";
					this.delete();
				};
				var addNode = function () {
					if (event.zhengjing.length) {
						var card = ui.create.card(ui.special, "noclick", true);
						card.init(["", "", event.zhengjing.shift()]);
						card.addEventListener(lib.config.touchscreen ? "touchstart" : "mousedown", click);
						event.zhengjing_nodes.push(card);
						card.style.position = "absolute";
						var rand1 = Math.round(Math.random() * 100);
						var rand2 = Math.round(Math.random() * 100);
						var rand3 = Math.round(Math.random() * 40) - 20;
						card.style.left = "calc(" + rand1 + "% - " + rand1 + "px)";
						card.style.top = "calc(" + rand2 + "% - " + rand2 + "px)";
						card.style.transform = "scale(0.8) rotate(" + rand3 + "deg)";
						card.style.opacity = 0;
						event.dialog.appendChild(card);
						ui.refresh(card);
						card.style.opacity = 1;
						card.style.transform = "scale(1) rotate(" + rand3 + "deg)";
					}
					if (event.zhengjing_nodes.length > (event.zhengjing.length > 0 ? 2 : 0)) {
						event.zhengjing_nodes.shift().delete();
					}
					if (event.zhengjing.length || event.zhengjing_nodes.length) {
						setTimeout(function () {
							addNode();
						}, 800);
					} else {
						event.settle();
					}
				};

				game.pause();
				game.countChoose();
				addNode();
			};
			//event.switchToAuto=switchToAuto;
			game.broadcastAll(createDialog, player, event.videoId);
			if (event.isMine()) {
				chooseButton(names);
			} else if (event.isOnline()) {
				event.player.send(chooseButton, names);
				event.player.wait();
				game.pause();
			} else {
				switchToAuto();
			}
			await game.pause();
			game.broadcastAll(
				function (id, time) {
					if (_status.connectMode) {
						lib.configOL.choose_timeout = time;
					}
					var dialog = get.idDialog(id);
					if (dialog) {
						dialog.close();
					}
				},
				event.videoId,
				event.time
			);
			const links = (event.result || event._result)?.links ?? [];
			for (var i = 0; i < cards.length; i++) {
				//if(cards.length==1) break;
				if (!links.includes(cards[i].name)) {
					cards.splice(i--, 1);
				}
			}
			if (cards.length) {
				player.showCards(cards, get.translation(player) + "整理出了以下经典");
				await game.cardsGotoOrdering(cards);
			} else {
				game.log(player, "并没有整理出经典");
				player.popup("杯具");
				return;
			}
			game.updateRoundNumber();
			const result2 = await player
				.chooseTarget(true, "将整理出的经典置于一名角色的武将牌上")
				.set("ai", function (target) {
					if (target.hasSkill("xinfu_pdgyingshi")) {
						return 0;
					}
					let player = _status.event.player,
						cards = _status.event.getParent().cards,
						att = get.attitude(player, target),
						js = target.getCards("j", i => {
							let name = i.viewAs || i.name,
								info = lib.card[name];
							if (!info || !info.judge) {
								return false;
							}
							return true;
						}),
						eff = -1.5 * get.effect(target, { name: "draw" }, player, player);
					if (js.length) {
						eff += js.reduce((acc, i) => {
							let name = i.viewAs || i.name;
							return acc - 0.7 * get.effect(target, get.autoViewAs({ name }, [i]), target, player);
						}, 0);
					}
					return eff;
				})
				.forResult();
			if (!result2?.bool) {
				return;
			}
			const target = result2.targets[0];
			player.line(target, "thunder");
			let result3 = {};
			if (cards.length == 1) {
				result3 = { bool: true, moved: [cards, []] };
			} else {
				result3 = await player
					.chooseToMove("整经：请分配整理出的经典", true)
					.set("list", [["置于" + get.translation(target) + "的武将牌上", cards], ["自己获得"]])
					.set("filterMove", function (from, to, moved) {
						if (moved[0].length == 1 && to == 1 && from.link == moved[0][0]) {
							return false;
						}
						return true;
					})
					.set("filterOk", function (moved) {
						return moved[0].length > 0;
					})
					.set("processAI", function (list) {
						var cards = list[0][1].slice(0).sort(function (a, b) {
							return get.value(a) - get.value(b);
						});
						return [cards.splice(0, 1), cards];
					})
					.forResult();
			}
			if (result3?.bool) {
				const cards3 = result3.moved[0],
					gains = result3.moved[1];
				target.addSkill("zhengjing2");
				const addExpansionEvent = target.addToExpansion(cards3, "gain2");
				addExpansionEvent.gaintag.add("zhengjing2");
				await addExpansionEvent;
				if (gains.length) {
					await player.gain(gains, "gain2");
				}
			}
		},
		ai: {
			order: 10,
			result: { player: 1 },
			threaten: 3.2,
		},
	},
	//恁就是仲村由理？
	zhengjing2: {
		trigger: { player: "phaseZhunbeiBegin" },
		forced: true,
		charlotte: true,
		intro: { content: "expansion", markcount: "expansion" },
		sourceSkill: "zhengjing",
		onremove(player, skill) {
			var cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile(cards);
			}
		},
		async content(event, trigger, player) {
			await player.gain(player.getExpansions("zhengjing2"), "gain2");
			player.skip("phaseJudge");
			player.skip("phaseDraw");
			player.removeSkill("zhengjing2");
		},
	},
	zhengjing3: {},
};

export const translate = {
	zhengxuan: "郑玄",
	zhengjing: "整经",
	zhengjing_info: "出牌阶段，你可以整理卡牌。然后，你将整理出的卡牌中的至少一张作为“经”置于一名角色的武将牌上，然后获得其余的牌。该角色的准备阶段获得这些牌，且跳过此回合的判定和摸牌阶段。",
	zhengjing2: "整经",
	"#zhengjing1": "兼采今古，博学并蓄，择善以教之。",
	"#zhengjing2": "君子需通六艺，亦当识明三礼。",
	"#zhengxuan:die": "注易未毕，奈何寿数将近……",
};

export const characterTitle = {
	zhengxuan: "兼采定道",
};

export const characterIntro = {
	zhengxuan: "郑玄（127年－200年），字康成。北海郡高密县（今山东省高密市）人。东汉末年儒家学者、经学大师。郑玄曾入太学攻《京氏易》、《公羊春秋》及《三统历》、《九章算术》，又从张恭祖学《古文尚书》、《周礼》和《左传》等，最后从马融学古文经。游学归里之后，复客耕东莱，聚徒授课，弟子达数千人，家贫好学，终为大儒。党锢之祸起，遭禁锢，杜门注疏，潜心著述。晚年守节不仕，却遭逼迫从军，最终病逝于元城，年七十四。郑玄治学以古文经学为主，兼采今文经学。他遍注儒家经典，以毕生精力整理古代文化遗产，使经学进入了一个“小统一时代”。著有《天文七政论》、《中侯》等书，共百万余言，世称“郑学”，为汉代经学的集大成者。唐贞观年间，列郑玄于二十二“先师”之列，配享孔庙。宋代时被追封为高密伯。后人建有郑公祠以纪念。",
};

export const rank = "b";

export const rarity = "junk";
