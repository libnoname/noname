import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_wanglang: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["gushe", "oljici"],
		dieAudios: ["wanglang"],
	},
};

export const skill = {
	//OL新改王朗
	oljici: {
		audio: "jici",
		trigger: {
			player: "compare",
			target: "compare",
		},
		filter(event, player) {
			if (event.player == player) {
				if (event.iwhile) {
					return false;
				}
				return event.num1 <= player.countMark("gushe");
			}
			return event.num2 <= player.countMark("gushe");
		},
		async content(event, trigger, player) {
			const num = player.countMark("gushe");
			if (player === trigger.player) {
				trigger.num1 += num;
				if (trigger.num1 > 13) {
					trigger.num1 = 13;
				}
			} else {
				trigger.num2 += num;
				if (trigger.num2 > 13) {
					trigger.num2 = 13;
				}
			}
			game.log(player, `的拼点牌点数+${num}`);
			const stat = player.getStat().skill;
			delete stat.gushe;
		},
		ai: {
			combo: "gushe",
		},
	},
	//OL刘老板
	olpianan: {
		audio: 2,
		trigger: {
			player: ["enterGame", "phaseDiscardEnd"],
			global: "phaseBefore",
		},
		forced: true,
		filter(event, player) {
			return event.name != "phase" || game.phaseNumber == 0;
		},
		async content(event, trigger, player) {
			const hs = player.getCards("h", card => {
				return get.name(card) != "shan" && lib.filter.cardDiscardable(card, player, "olpianan");
			});
			if (hs.length) {
				await player.discard(hs);
			}
			let num = player.hp - player.countCards("h");
			if (num > 0) {
				const cards = [];
				for (let i = 0; i < ui.cardPile.childNodes.length; i++) {
					const card = ui.cardPile.childNodes[i];
					if (card.name == "shan") {
						cards.add(card);
						num--;
					}
					if (num == 0) {
						break;
					}
				}
				if (num > 0) {
					for (let i = 0; i < ui.discardPile.childNodes.length; i++) {
						const card = ui.discardPile.childNodes[i];
						if (card.name == "shan") {
							cards.add(card);
							num--;
						}
						if (num == 0) {
							break;
						}
					}
				}
				if (cards.length) {
					await player.gain(cards, "gain2");
				}
			}
		},
		mod: {
			aiValue(player, card, num) {
				if (card.name != "shan") {
					return;
				}
				if (player == _status.currentPhase) {
					return 0;
				}
			},
			aiUseful() {
				return lib.skill.olpianan.mod.aiValue.apply(this, arguments);
			},
		},
	},
	olyinji: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		forced: true,
		filter(event, player) {
			return !player.isMaxHp(true);
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseControl("体力", "体力上限")
				.set("prompt", "殷积：回复1点体力或加1点体力上限")
				.set("ai", () => {
					var player = _status.event.player;
					if (!player.isDamaged() || (player.hp > 3 && player.getDamagedHp() == 1) || player.maxHp < 3) {
						return 1;
					}
					return 0;
				})
				.forResult();
			await player[result.index == 0 ? "recover" : "gainMaxHp"]();
		},
	},
	olkuisi: {
		audio: 2,
		trigger: { player: "phaseDrawBefore" },
		forced: true,
		async content(event, trigger, player) {
			trigger.cancel();
			const next = game.cardsGotoOrdering(get.cards(4));
			const cards = next.cards;
			event.cards = cards;
			await next;
			while (true) {
				const result = await player
					.chooseButton(["窥伺：是否使用其中的一张牌？", cards])
					.set("filterButton", button => {
						return _status.event.player.hasUseTarget(button.link);
					})
					.set("ai", button => {
						var player = _status.event.player,
							card = button.link,
							cards = _status.event.getParent().cards;
						var val = player.getUseValue(card) + 0.01;
						if ((val > 0 && cards.length > 1) || (val > 4 && cards.length == 1 && (player.maxHp > 3 || player.isDamaged()))) {
							return get.order(card) + val / 5;
						}
						return 0;
					})
					.forResult();
				if (result.bool) {
					const card = result.links[0];
					event.cards.remove(card);
					player.$gain2(card, false);
					await game.delayx();
					await player.chooseUseTarget(true, card, false);
					if (!cards.some(i => get.position(i, true) == "o" && player.hasUseTarget(i))) {
						break;
					}
				} else {
					break;
				}
			}
			if (cards.length != 1 && cards.length != 2) {
				await player.loseMaxHp();
			}
		},
	},
	gushe: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return player.canCompare(target);
		},
		selectTarget: [1, 3],
		filter(event, player) {
			return player.countCards("h") > 0;
		},
		multitarget: true,
		multiline: true,
		async content(event, trigger, player) {
			const { targets } = event;
			const next = player.chooseToCompare(targets);
			next.callback = lib.skill.gushe.callback;
			await next;
		},
		intro: {
			name: "饶舌",
			content: "mark",
		},
		chat: ["粗鄙之语", "天地不容", "谄谀之臣", "皓首匹夫，苍髯老贼", "二臣贼子", "断脊之犬", "我从未见过有如此厚颜无耻之人！"],
		async callback(event, trigger, player) {
			const { target } = event;
			if (event.winner !== player) {
				target.chat(lib.skill.gushe.chat[player.countMark("gushe")]);
				await game.delay();
				player.addMark("gushe", 1);
				if (player.countMark("gushe") >= 7) {
					await player.die();
				}
			}
			if (event.winner !== player) {
				const result = await player
					.chooseToDiscard("he", "弃置一张牌，或摸一张牌")
					.set("ai", function () {
						return -1;
					})
					.forResult();
				if (!result.bool) {
					await player.draw();
				}
			}
			if (event.winner !== target) {
				const result2 = await target
					.chooseToDiscard("he", "弃置一张牌，或令" + get.translation(player) + "摸一张牌")
					.set("ai", function (card) {
						if (_status.event.goon) {
							return 6 - get.value(card);
						}
						return 0;
					})
					.set("goon", get.attitude(target, player) < 0)
					.forResult();
				if (!result2.bool) {
					await player.draw();
				}
			}
		},
		ai: {
			order: 7,
			result: {
				target(player, target) {
					var num = ui.selected.targets.length + 1;
					if (num > 3) {
						num = 3;
					}
					var hs = player.getCards("h");
					for (var i = 0; i < hs.length; i++) {
						if (get.value(hs[i]) <= 6) {
							switch (hs[i].number) {
								case 13:
									return -1;
								case 12:
									if (player.countMark("gushe") + num <= 8) {
										return -1;
									}
									break;
								case 11:
									if (player.countMark("gushe") + num <= 7) {
										return -1;
									}
									break;
								default:
									if (hs[i].number > 5 && player.countMark("gushe") + num <= 6) {
										return -1;
									}
							}
						}
					}
					return 0;
				},
			},
		},
	},
	jici: {
		audio: 2,
		trigger: { player: "compare" },
		filter(event, player) {
			return event.getParent().name == "gushe" && !event.iwhile && event.num1 <= player.countMark("gushe");
		},
		async content(event, trigger, player) {
			if (trigger.num1 < player.countMark("gushe")) {
				trigger.num1 += player.countMark("gushe");
			} else {
				player.getStat().skill.gushe--;
			}
		},
		ai: {
			combo: "gushe",
		},
	},
};

export const translate = {
	gushe: "鼓舌",
	gushe_bg: "舌",
	gushe_info: "出牌阶段限一次，你可以用一张手牌与至多三名角色同时拼点，然后依次结算拼点结果，没赢的角色选择一项：1.弃置一张牌；2.令你摸一张牌。若你没赢，你获得1枚“饶舌”标记。当你获得第7枚“饶舌”标记时，你死亡。",
	jici: "激词",
	jici_info: `当你因发动${get.poptip("gushe")}而扣置的拼点牌亮出后，若点数小于X，你可令点数+X；若点数等于X，你可令你本回合发动${get.poptip("gushe")}的次数上限+1（X为你“饶舌”标记的数量）。`,
	olpianan: "偏安",
	olpianan_info: "锁定技，游戏开始或弃牌阶段结束时，你弃置所有不为【闪】的手牌（没有则不弃）。若你的手牌数小于体力值，你获得牌堆或弃牌堆中的前X张【闪】（X为你的体力值与手牌数的差）。",
	olyinji: "殷积",
	olyinji_info: "锁定技，结束阶段，若你的体力值不为唯一最大，你选择回复1点体力或加1点体力上限。",
	olkuisi: "窥伺",
	olkuisi_info: "锁定技，摸牌阶段开始时，你跳过此阶段，然后观看牌堆顶的四张牌并可以使用其中任意张。若你以此法使用的牌数不为2或3，你减1点体力上限。",
	ol_wanglang: "OL王朗",
	ol_wanglang_prefix: "OL",
	oljici: "激词",
	oljici_info: `当你的拼点牌亮出后，若点数不大于X，你可令点数+X并令${get.poptip("gushe")}视为未发动过（X为你的“饶舌”标记数）。`,
	"#gushe1": "公既知天命，识时务，为何要兴无名之师，犯我疆界？",
	"#gushe2": "你若倒戈卸甲，以礼来降，仍不失封侯之位，国安民乐，岂不美哉？",
	"#jici1": "谅尔等腐草之荧光，如何比得上天空之皓月？",
	"#jici2": "你……诸葛村夫，你敢！",
	"#ol_wanglang:die": "你，你……哇啊……啊……",
};

export const characterTitle = {
	ol_wanglang: "龙袭星落",
};

export const rank = "ap";

export const rarity = "legend";
