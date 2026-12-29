import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_wangling: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["twmibei", "twxingqi"],
		clans: ["太原王氏"],
		dieAudios: ["wangling"],
	},
};

export const skill = {
	//王凌
	twmibei: {
		audio: "mibei",
		trigger: { player: "useCardAfter" },
		group: ["twmibei_mark", "twmibei_fail"],
		forced: true,
		locked: false,
		direct: true,
		dutySkill: true,
		derivation: "twmouli",
		filter(event, player) {
			var map = { basic: 0, trick: 0, equip: 0 };
			for (var name of player.getStorage("twmibei")) {
				var type = get.type2(name);
				if (typeof map[type] == "number") {
					map[type]++;
				}
			}
			for (var i in map) {
				if (map[i] < 2) {
					return false;
				}
			}
			return true;
		},
		logAudio: () => "mibei1.mp3",
		skillAnimation: true,
		animationColor: "water",
		async content(event, trigger, player) {
			player.awakenSkill("twmibei");
			game.log(player, "成功完成使命");
			player.addSkills("twmouli");
		},
		intro: { content: "已使用牌名：$" },
		subSkill: {
			mark: {
				trigger: { player: "useCard1" },
				filter(event, player) {
					return !player.getStorage("twmibei").includes(event.card.name);
				},
				charlotte: true,
				forced: true,
				silent: true,
				dutySkill: true,
				async content(event, trigger, player) {
					player.markAuto("twmibei", [trigger.card.name]);
				},
			},
			fail: {
				audio: "mibei2.mp3",
				trigger: { player: "phaseUseEnd" },
				forced: true,
				filter(event, player) {
					return !player.getHistory("useCard").length;
				},
				async content(event, trigger, player) {
					game.log(player, "使命失败");
					delete player.storage.twmibei;
					player.addTempSkill("twmibei_less");
					player.addMark("twmibei_less", 1, false);
				},
			},
			less: {
				charlotte: true,
				marktext: "缚",
				intro: { content: "本回合手牌上限-#" },
				mod: {
					maxHandcard(player, num) {
						return num - player.countMark("twmibei_less");
					},
				},
			},
		},
	},
	twxingqi: {
		audio: "xingqi",
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			var num = 0;
			game.countPlayer(function (current) {
				num += current.countCards("ej");
			});
			return num > player.hp;
		},
		forced: true,
		juexingji: true,
		skillAnimation: true,
		animationColor: "thunder",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			player.recover();
			if (!player.awakenedSkills.includes("twmibei")) {
				const list = ["basic", "equip", "trick"];
				const cards = [];
				for (const type of list) {
					const card = get.cardPile2(card => {
						return get.type(card) === type;
					});
					if (card) {
						cards.push(card);
					}
				}
				if (cards.length) {
					player.gain({ cards, animate: "gain2" });
				}
			} else {
				player.addSkill("twxingqi_range");
			}
		},
		subSkill: {
			range: {
				charlotte: true,
				mark: true,
				marktext: "启",
				mod: {
					targetInRange: () => true,
				},
				intro: { content: "使用牌无距离限制" },
			},
		},
	},
	twmouli: {
		audio: "mouli",
		enable: "chooseToUse",
		filter(event, player) {
			if (event.type == "wuxie") {
				return false;
			}
			if (player.hasSkill("twmouli_used")) {
				return false;
			}
			if (!Array.isArray(event.twmouli)) {
				return false;
			}
			for (var card of event.twmouli) {
				if (event.filterCard(card, player, event)) {
					return true;
				}
			}
			return false;
		},
		onChooseToUse(event) {
			if (game.online || !event.player.hasSkill("twmouli")) {
				return;
			}
			var cards = [];
			for (var i = 0; i < ui.cardPile.childNodes.length; i++) {
				var card = ui.cardPile.childNodes[i];
				if (get.type(card, null, false) == "basic") {
					cards.push(card);
				}
			}
			event.set("twmouli", cards);
		},
		chooseButton: {
			dialog(event, player) {
				var dialog = ui.create.dialog("谋立", "hidden");
				if (event.twmouli && event.twmouli.length) {
					dialog.add(event.twmouli);
				} else {
					dialog.addText("牌堆里没有基本牌");
				}
				return dialog;
			},
			filter(button, player) {
				var evt = _status.event.getParent(),
					card = button.link;
				if (evt && evt.filterCard) {
					return evt.filterCard(card, player, evt);
				}
				return false;
			},
			check(button) {
				var player = _status.event.player,
					card = button.link;
				if (_status.event.type != "phase") {
					return 1;
				}
				if (_status.event.dying) {
					return get.attitude(player, _status.event.dying);
				}
				if (card.name == "jiu") {
					return player.getUseValue(card);
				}
				return player.getUseValue(card) / 4;
			},
			backup(links, player) {
				return {
					audio: "mouli",
					filterCard: () => false,
					selectCard: -1,
					viewAs: { name: links[0].name, isCard: true, cards: [links[0]] },
					popname: true,
					log: false,
					async precontent(event, trigger, player) {
						player.logSkill("twmouli");
						player.addTempSkill("twmouli_used");
						var name = event.result.card.name;
						event.result.cards = event.result.card.cards;
						event.result.card = get.autoViewAs(event.result.cards[0]);
						event.result.card.name = name;
						var next = game.createEvent("twmouli_update");
						event.next.remove(next);
						event.getParent().after.push(next);
						next.setContent(async (event, trigger, player) => {
							game.updateRoundNumber();
						});
					},
				};
			},
			prompt(links, player) {
				return "使用牌堆中的" + get.translation(links);
			},
		},
		hiddenCard(player, name) {
			return get.type(name) == "basic" && !player.getStat("skill").twmouli;
		},
		subSkill: {
			used: { charlotte: true },
		},
		ai: {
			effect: {
				target(card, player, target, effect) {
					if (get.tag(card, "respondShan")) {
						return 0.7;
					}
					if (get.tag(card, "respondSha")) {
						return 0.7;
					}
				},
			},
			order: 11,
			respondSha: true,
			respondShan: true,
			fireAttack: true,
			skillTagFilter(player, tag, arg) {
				if (arg == "respond") {
					return false;
				}
				var list = [];
				for (var i = 0; i < ui.cardPile.childNodes.length; i++) {
					var card = ui.cardPile.childNodes[i];
					if (get.type(card, null, false) == "basic" && !list.includes(card.name)) {
						list.push(card.name);
					}
				}
				if (tag == "respondSha") {
					return list.includes("sha");
				}
				if (tag == "respondShan") {
					return list.includes("shan");
				}
				return !player.getStat("skill").twmouli;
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
	},
};

export const translate = {
	tw_wangling: "TW王凌",
	tw_wangling_prefix: "TW",
	twmibei: "秘备",
	twmibei_info: `使命技。①使命：使用每种类型且牌名不同的牌各两张。②成功：当你使用牌后，若你于本次事件完成了〖秘备①〗的使命，你获得${get.poptip("twmouli")}。③失败：出牌阶段结束时，若你本回合未使用过牌，你本回合手牌上限-1并重置${get.poptip("twmibei")}。`,
	twxingqi: "星启",
	twxingqi_info: `觉醒技，准备阶段，若场上的牌数大于你的体力值，你回复1点体力，然后若${get.poptip("twmibei")}：未完成，你从牌堆中获得每种类型的牌各一张；已完成，本局游戏你使用牌无距离限制。`,
	twmouli: "谋立",
	twmouli_backup: "谋立",
	twmouli_info: "每回合限一次。你可以使用牌堆中的一张基本牌。",
};

export const characterTitle = {
	//热辣的海藻（）
	tw_wangling: "深谋远虑",
};

export const rank = "b";

export const rarity = "junk";
