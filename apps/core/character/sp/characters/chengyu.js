import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	chengyu: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["shefu", "benyu"],
	},
};

export const skill = {
	shefu: {
		trigger: { player: "phaseJieshuBegin" },
		direct: true,
		audio: 2,
		init(player) {
			if (!player.storage.shefu) {
				player.storage.shefu = [];
			}
			if (!player.storage.shefu2) {
				player.storage.shefu2 = [];
			}
		},
		filter(event, player) {
			return player.countCards("he") > 0;
		},
		onremove(player, skill) {
			var cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile(cards);
			}
		},
		intro: {
			content: "cards",
			onunmark(storage, player) {
				player.storage.shefu = [];
				player.storage.shefu2 = [];
			},
			mark(dialog, content, player) {
				if (content && content.length) {
					dialog.addAuto(content);
					if (player.isUnderControl(true)) {
						var str = "";
						for (var i = 0; i < player.storage.shefu2.length; i++) {
							str += get.translation(player.storage.shefu2[i]);
							if (i < player.storage.shefu2.length - 1) {
								str += "、";
							}
						}
						dialog.add('<div class="text center">' + str + "</div>");
					}
				}
			},
		},
		async content(event, trigger, player) {
			const list1 = [],
				list2 = [],
				list3 = [];
			for (let i = 0; i < lib.inpile.length; i++) {
				const type = get.type(lib.inpile[i]);
				if (type == "basic") {
					list1.push(["基本", "", lib.inpile[i]]);
				} else if (type == "trick") {
					list2.push(["锦囊", "", lib.inpile[i]]);
				} else if (type == "delay") {
					list3.push(["锦囊", "", lib.inpile[i]]);
				}
			}
			const result = await player
				.chooseButton([get.prompt("shefu"), [list1.concat(list2).concat(list3), "vcard"]])
				.set("filterButton", function (button) {
					var player = _status.event.player;
					if (player.storage.shefu2 && player.storage.shefu2.includes(button.link[2])) {
						return false;
					}
					return true;
				})
				.set("ai", function (button) {
					var rand = _status.event.rand;
					switch (button.link[2]) {
						case "sha":
							return 5 + rand[1];
						case "tao":
							return 4 + rand[2];
						case "lebu":
							return 3 + rand[3];
						case "shan":
							return 4.5 + rand[4];
						case "wuzhong":
							return 4 + rand[5];
						case "shunshou":
							return 3 + rand[6];
						case "nanman":
							return 2 + rand[7];
						case "wanjian":
							return 2 + rand[8];
						default:
							return rand[0];
					}
				})
				.set("rand", [Math.random(), Math.random(), Math.random(), Math.random(), Math.random(), Math.random(), Math.random(), Math.random(), Math.random()])
				.forResult();
			if (result.bool) {
				event.cardname = result.links[0][2];
				player.logSkill("shefu");
				const result2 = await player.chooseCard("he", "选择一张牌作为“伏兵”", true).forResult();
				if (result2.bool) {
					const card = result2.cards[0];
					event.card = card;
					const next = player.addToExpansion(card, player, "give");
					next.gaintag.add("shefu");
					await next;
				}
				if (player.getExpansions("shefu").includes(event.card)) {
					player.storage.shefu.push(event.card);
					player.storage.shefu2.push(event.cardname);
					if (player.isOnline2()) {
						player.send(function (storage) {
							game.me.storage.shefu2 = storage;
						}, player.storage.shefu2);
					}
					player.syncStorage("shefu");
					player.markSkill("shefu");
				}
			} else {
				event.finish();
			}
		},
		group: ["shefu2"],
	},
	shefu2: {
		trigger: { global: ["useCard"] },
		//priority:15,
		audio: "shefu",
		sourceSkill: "shefu",
		filter(event, player) {
			if (_status.currentPhase == player || event.player == player || event.all_excluded) {
				return false;
			}
			return (
				player.storage.shefu2 &&
				player.storage.shefu2.includes(event.card.name) &&
				event.player.getHistory("lose", function (evt) {
					return (evt.relatedEvent || evt.getParent()) == event && evt.hs && evt.hs.length == event.cards.length;
				}).length
			);
		},
		direct: true,
		async content(event, trigger, player) {
			let effect = 0;
			if (trigger.card.name == "wuxie" || trigger.card.name == "shan") {
				if (get.attitude(player, trigger.player) < -1) {
					effect = -1;
				}
			} else if (trigger.targets && trigger.targets.length) {
				for (let i = 0; i < trigger.targets.length; i++) {
					effect += get.effect(trigger.targets[i], trigger.card, trigger.player, player);
				}
			}
			let str = "设伏：是否令" + get.translation(trigger.player);
			if (trigger.targets && trigger.targets.length) {
				str += "对" + get.translation(trigger.targets);
			}
			str += "使用的" + get.translation(trigger.card) + "失效？";
			const next = player.chooseBool(str, function () {
				var player = _status.event.player;
				var trigger = _status.event.getTrigger();
				if (_status.event.effect < 0) {
					if (trigger.card.name == "sha") {
						var target = trigger.targets[0];
						if (target == player) {
							return !player.countCards("h", "shan");
						} else {
							return target.hp == 1 || (target.countCards("h") <= 2 && target.hp <= 2);
						}
					} else {
						return true;
					}
				}
				return false;
			});
			next.set("effect", effect);
			const result = await next.forResult();
			if (result.bool) {
				player.logSkill("shefu", trigger.player);
				const index = player.storage.shefu2.indexOf(trigger.card.name);
				let loseNext;
				if (index != -1) {
					const card = player.storage.shefu[index];
					loseNext = player.loseToDiscardpile(card);
					player.storage.shefu.splice(index, 1);
					player.storage.shefu2.splice(index, 1);
					if (player.storage.shefu.length == 0) {
						player.unmarkSkill("shefu");
					} else {
						player.syncStorage("shefu");
						player.markSkill("shefu");
						if (player.isOnline2()) {
							player.send(function (storage) {
								game.me.storage.shefu2 = storage;
							}, player.storage.shefu2);
						}
					}
				}
				trigger.targets.length = 0;
				trigger.all_excluded = true;
				if (trigger.player == _status.currentPhase) {
					trigger.player.addTempSkill("baiban");
				}
				if (loseNext) {
					await loseNext;
				}
			}
		},
		ai: {
			threaten: 1.8,
			expose: 0.3,
		},
	},
	benyu: {
		audio: 2,
		audioname2: { sxrm_caocao: "benyu_sxrm_caocao", tw_sxrm_caocao: "benyu_sxrm_caocao" },
		trigger: { player: "damageEnd" },
		filter(event, player) {
			if (!event.source) {
				return false;
			}
			var nh1 = player.countCards("h");
			var nh2 = event.source.countCards("h");
			var eh = player.countCards("e");
			if (nh1 + eh > nh2 && event.source.isIn()) {
				return true;
			}
			if (nh1 < Math.min(5, nh2)) {
				return true;
			}
		},
		direct: true,
		async content(event, trigger, player) {
			const num1 = player.countCards("h");
			const num2 = trigger.source.countCards("h");
			const eh = player.countCards("he", function (card) {
				return lib.filter.cardDiscardable(card, player, "benyu");
			});
			let bool1 = false,
				bool2 = false;
			if (num1 < Math.min(num2, 5)) {
				bool1 = true;
			}
			if (eh > num2 && trigger.source.isIn()) {
				bool2 = true;
			}
			if (bool1 && bool2) {
				event.chosen = true;
				const result = await player
					.chooseControl("cancel2")
					.set("prompt", get.prompt("benyu", trigger.source))
					.set("choiceList", ["将手牌摸至" + get.cnNumber(Math.min(num2, 5)) + "张", "弃置至少" + get.cnNumber(num2 + 1) + "张牌并对其造成1点伤害"])
					.forResult();
				if (result.control == "cancel2") {
					event.finish();
					return;
				} else if (result.index != 1) {
					event._result = { bool: true };
					if (event._result.bool) {
						player.logSkill("benyu", trigger.source);
						player.drawTo(Math.min(trigger.source.countCards("h"), 5));
					}
					event.finish();
					return;
				}
			} else if (!bool2) {
				const result = await player.chooseBool(get.prompt("benyu", trigger.source), "将手牌摸至" + get.cnNumber(Math.min(trigger.source.countCards("h"), 5)) + "张").forResult();
				if (result.bool) {
					player.logSkill("benyu", trigger.source);
					player.drawTo(Math.min(trigger.source.countCards("h"), 5));
				}
				event.finish();
				return;
			}
			const num = trigger.source.countCards("h") + 1;
			const args = [[num, player.countCards("he")], "he"];
			if (event.chosen) {
				player.logSkill("benyu", trigger.source);
				args.push(true);
			} else {
				args.push(get.prompt("benyu", trigger.source));
				args.push("弃置" + get.cnNumber(num) + "张牌并对其造成1点伤害");
			}
			const next = player.chooseToDiscard.apply(player, args);
			if (!event.chosen) {
				next.logSkill = ["benyu", trigger.source];
			}
			next.set("ai", function (card) {
				var trigger = _status.event.getTrigger();
				var player = _status.event.player;
				if (ui.selected.cards.length >= _status.event.num) {
					return -1;
				}
				if (get.damageEffect(trigger.source, player, player) > 0 && (get.value(card, player) < 0 || _status.event.num <= 2)) {
					return 8 - get.value(card);
				}
				return -1;
			});
			next.set("num", num);
			const result2 = await next.forResult();
			if (result2.bool) {
				trigger.source.damage();
			}
		},
	},
};

export const translate = {
	chengyu: "程昱",
	shefu: "设伏",
	shefu2: "设伏",
	shefu_bg: "伏",
	shefu_info: "结束阶段开始时，你可以将一张牌移出游戏，称为「伏兵」。并为「伏兵」记录一个基本牌或锦囊牌的名称（须与其他「伏兵」记录的名称均不同）。你的回合外，当有其他角色使用与你记录的「伏兵」牌名相同的手牌时，你可以取消此牌的所有目标，然后移去该「伏兵」。若此时处于使用者的回合内，则你令使用者当前的所有非Charlotte技失效直至回合结束。",
	benyu: "贲育",
	benyu_info: "当你受到伤害后，你可选择：①将手牌摸至与伤害来源手牌数相同（至多摸至五张）；②弃置大于伤害来源手牌数的牌，然后对其造成1点伤害。",
	"#shefu1": "圈套已设，埋伏已完，只等敌军进来。",
	"#shefu2": "如此天网，量你插翅也难逃。",
	"#benyu1": "天下大乱，群雄并起，必有命事。",
	"#benyu2": "曹公智略乃上天所授！",
	"#chengyu:die": "此诚报效国家之时，吾却休矣……",
};

export const characterTitle = {
	chengyu: "泰山捧日",
};

export const characterIntro = {
	chengyu: "字仲德，本名程立，因梦中於泰山捧日，更名程昱。荀彧投曹操时向其举荐程昱。他参与了攻打吕布、袁绍、刘备、孙权的大部份战事，一直出谋献策，表现出众。",
};

export const rank = "bp";

export const rarity = "epic";
