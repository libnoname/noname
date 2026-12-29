import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	lingju: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["jieyuan", "fenxin"],
		names: "吕|null",
	},
};

export const skill = {
	jieyuan: {
		audio: ["jieyuan_more.mp3", "jieyuan_less.mp3"],
		group: ["jieyuan_more", "jieyuan_less"],
		subSkill: {
			more: {
				audio: true,
				trigger: { source: "damageBegin1" },
				direct: true,
				filter(event, player) {
					if (
						!player.countCards(player.hasSkill("fenxin_nei") ? "he" : "h", function (card) {
							if (player.hasSkill("fenxin_nei") || (_status.connectMode && get.position(card) == "h")) {
								return true;
							}
							return get.color(card) == "black";
						})
					) {
						return false;
					}
					return (event.player.hp >= player.hp || player.hasSkill("fenxin_fan")) && player != event.player;
				},
				async content(event, trigger, player) {
					const goon = get.attitude(player, trigger.player) < 0;
					const next = player.chooseToDiscard(get.prompt("jieyuan", trigger.player), player.hasSkill("fenxin_nei") ? "he" : "h");
					if (!player.hasSkill("fenxin_nei")) {
						next.set("filterCard", function (card) {
							return get.color(card) == "black";
						});
						next.set("prompt2", "弃置一张黑色手牌令伤害+1");
					} else {
						next.set("prompt2", "弃置一张手牌令伤害+1");
					}
					next.set("ai", function (card) {
						if (_status.event.goon) {
							return 8 - get.value(card);
						}
						return 0;
					});
					next.set("goon", goon);
					next.logSkill = ["jieyuan_more", trigger.player];
					const result = await next.forResult();
					if (result.bool) {
						trigger.num++;
					}
				},
			},
			less: {
				audio: true,
				trigger: { player: "damageBegin2" },
				filter(event, player) {
					if (
						!player.countCards(player.hasSkill("fenxin_nei") ? "he" : "h", function (card) {
							if (player.hasSkill("fenxin_nei") || (_status.connectMode && get.position(card) == "h")) {
								return true;
							}
							return get.color(card) == "red";
						})
					) {
						return false;
					}
					return event.source && (event.source.hp >= player.hp || player.hasSkill("fenxin_zhong")) && player != event.source;
				},
				direct: true,
				async content(event, trigger, player) {
					const next = player.chooseToDiscard(get.prompt("jieyuan"), player.hasSkill("fenxin_nei") ? "he" : "h");
					if (!player.hasSkill("fenxin_nei")) {
						next.set("filterCard", function (card) {
							return get.color(card) == "red";
						});
						next.set("prompt2", "弃置一张红色手牌令伤害-1");
					} else {
						next.set("prompt2", "弃置一张手牌令伤害-1");
					}
					next.set("ai", function (card) {
						var player = _status.event.player;
						if (player.hp == 1 || _status.event.getTrigger().num > 1) {
							return 9 - get.value(card);
						}
						if (player.hp == 2) {
							return 8 - get.value(card);
						}
						return 7 - get.value(card);
					});
					next.logSkill = "jieyuan_less";
					const result = await next.forResult();
					if (result.bool) {
						trigger.num--;
					}
				},
			},
		},
		ai: {
			expose: 0.2,
			threaten: 1.5,
		},
	},
	fenxin: {
		mode: ["identity", "versus"],
		available(mode) {
			if (mode == "identity" && _status.mode == "purple") {
				return false;
			}
			if (mode == "versus" && _status.mode != "two") {
				return false;
			}
		},
		audio: 2,
		trigger: { global: ["dieAfter", "damageEnd"] },
		filter(event, player) {
			var list = ["fan", "zhong", "nei"];
			if (get.mode() == "identity") {
				return event.name == "die" && list.includes(event.player.identity) && !player.hasSkill("fenxin_" + event.player.identity);
			}
			return event.name == "damage" && event.player != player && list.some(identity => !player.hasSkill("fenxin_" + identity)) && event.player.getAllHistory("damage").indexOf(event) == 0;
		},
		forced: true,
		logTarget: "player",
		async content(event, trigger, player) {
			let result;
			if (get.mode() == "identity") {
				event._result = {
					bool: true,
					links: ["fenxin_" + trigger.player.identity],
				};
				result = event._result;
			} else {
				result = await player
					.chooseButton(
						[
							"焚心：请选择〖竭缘〗的升级方式",
							[
								[
									["fenxin_fan", "发动〖竭缘〗增加伤害无体力值限制"],
									["fenxin_zhong", "发动〖竭缘〗减少伤害无体力值限制"],
									["fenxin_nei", "将〖竭缘〗中的黑色手牌和红色手牌改为一张牌"],
								].filter(list => !player.hasSkill(list[0])),
								"textbutton",
							],
						],
						true
					)
					.set("ai", function (button) {
						return ["fenxin_fan", "fenxin_zhong", "fenxin_nei"].indexOf(button.link) + 1;
					})
					.forResult();
			}
			if (result.bool) {
				const identity = result.links[0];
				player.addSkill(identity);
				player.markSkill("fenxin");
			}
		},
		intro: {
			mark(dialog, content, player) {
				if (player.hasSkill("fenxin_zhong")) {
					dialog.addText("你发动“竭缘”减少伤害无体力值限制");
				}
				if (player.hasSkill("fenxin_fan")) {
					dialog.addText("你发动“竭缘”增加伤害无体力值限制");
				}
				if (player.hasSkill("fenxin_nei")) {
					dialog.addText("将“竭缘”中的黑色手牌和红色手牌改为一张牌");
				}
			},
		},
		subSkill: {
			fan: { charlotte: true },
			zhong: { charlotte: true },
			nei: { charlotte: true },
		},
		ai: { combo: "jieyuan" },
	},
	xisheng: {
		enable: "chooseToUse",
		usable: 1,
		viewAs: { name: "tao" },
		viewAsFilter(player) {
			return player != _status.currentPhase && player.countCards("hes") > 1;
		},
		selectCard: 2,
		filterCard: true,
		position: "hes",
	},
	shulv: {
		inherit: "zhiheng",
		prompt: "弃置一张牌并摸一张牌",
		selectCard: 1,
		filter(event, player) {
			return player.countCards("hs") > player.hp;
		},
	},
	xiandeng: {
		mod: {
			cardUsable(card, player, num) {
				if (card.name == "sha") {
					return num + 1;
				}
			},
			targetInRange(card, player) {
				if (card.name == "sha" && player.countUsed("sha", true) == 0) {
					return true;
				}
			},
		},
	},
	qingyi: {
		audio: 2,
		trigger: { player: "phaseJudgeBefore" },
		direct: true,
		async content(event, trigger, player) {
			const check = player.countCards("h") > 2;
			const result = await player
				.chooseTarget(get.prompt("qingyi"), "跳过判定阶段和摸牌阶段，视为对一名其他角色使用一张【杀】", function (card, player, target) {
					if (player == target) {
						return false;
					}
					return player.canUse({ name: "sha" }, target, false);
				})
				.set("check", check)
				.set("ai", function (target) {
					if (!_status.event.check) {
						return 0;
					}
					return get.effect(target, { name: "sha" }, _status.event.player);
				})
				.forResult();
			if (result.bool) {
				player.logSkill("qingyi", result.targets);
				const next = player.useCard({ name: "sha", isCard: true }, result.targets[0], false);
				trigger.cancel();
				player.skip("phaseDraw");
				await next;
			}
		},
	},
	qingyi1: {
		audio: true,
		trigger: { player: "phaseZhunbeiBegin" },
		direct: true,
		sourceSkill: "qingyi",
		async content(event, trigger, player) {
			player.addSkill("qingyi3");
			const check = player.countCards("h") > 2;
			const next = player.chooseTarget(get.prompt2("qingyi"), function (card, player, target) {
				if (player == target) {
					return false;
				}
				return player.canUse({ name: "sha" }, target);
			});
			next.ai = function (target) {
				if (!check) {
					return 0;
				}
				return get.effect(target, { name: "sha" }, _status.event.player);
			};
			const result = await next.forResult();
			if (result.bool) {
				player.logSkill("qingyi1", result.targets);
				const next2 = player.useCard({ name: "sha", isCard: true }, result.targets[0], false);
				player.skip("phaseJudge");
				player.skip("phaseDraw");
				player.removeSkill("qingyi3");
				await next2;
			} else {
				player.removeSkill("qingyi3");
			}
		},
	},
	qingyi2: {
		audio: true,
		trigger: { player: "phaseUseBefore" },
		direct: true,
		sourceSkill: "qingyi",
		filter(event, player) {
			return player.countCards("he", { type: "equip" }) > 0;
		},
		async content(event, trigger, player) {
			player.addSkill("qingyi3");
			const check = player.countCards("h") <= player.hp;
			const result = await player
				.chooseCardTarget({
					prompt: get.prompt2("qingyi"),
					filterCard(card, player) {
						return get.type(card) == "equip" && lib.filter.cardDiscardable(card, player);
					},
					position: "he",
					filterTarget(card, player, target) {
						if (player == target) {
							return false;
						}
						return player.canUse({ name: "sha" }, target);
					},
					ai1(card) {
						if (!_status.event.check) {
							return 0;
						}
						return 6 - get.value(card);
					},
					ai2(target) {
						if (!_status.event.check) {
							return 0;
						}
						return get.effect(target, { name: "sha" }, _status.event.player);
					},
					check: check,
				})
				.forResult();
			if (result.bool) {
				player.logSkill("qingyi2", result.targets);
				const next1 = player.discard(result.cards[0]);
				const next2 = player.useCard({ name: "sha", isCard: true }, result.targets[0]);
				trigger.cancel();
				player.removeSkill("qingyi3");
				await next1;
				await next2;
			} else {
				player.removeSkill("qingyi3");
			}
		},
	},
	qingyi3: {
		mod: {
			targetInRange(card, player, target, now) {
				return true;
			},
		},
	},
};

export const translate = {
	lingju: "灵雎",
	jieyuan: "竭缘",
	jieyuan_more: "竭缘",
	jieyuan_less: "竭缘",
	jieyuan_info: "当你对一名其他角色造成伤害时，若其体力值大于或等于你的体力值，你可弃置一张黑色手牌，令此伤害+1；当你受到一名其他角色造成的伤害时，若其体力值大于或等于你的体力值，你可弃置一张红色手牌，令此伤害-1。",
	fenxin: "焚心",
	fenxin_info: `锁定技，一名其他角色死亡后，若其身份为：忠臣，你本局内发动此技能减少伤害时无视体力值限制；反贼，你本局内发动此技能增加伤害时无视体力值限制；内奸，你本局内选择发动此技能的牌时无颜色和区域限制。`,
	fenxin_info_versus: `锁定技，一名其他角色首次受到伤害后，你选择本局游戏未选择过的一项：1.发动此技能减少伤害时无视体力值限制；2.发动此技能增加伤害时无视体力值限制；3.发动此技能选择的牌时无颜色和区域限制。`,
	qingyi: "轻逸",
	qingyi1: "轻逸",
	qingyi2: "轻逸",
	qingyi_info: "你可以跳过判定阶段和摸牌阶段。若如此做，视为对一名角色使用了一张无距离限制的【杀】。",
	xiandeng: "先登",
	xiandeng_info: "锁定技，出牌阶段，你使用的第一张【杀】不计入次数且无距离限制。",
	shulv: "熟虑",
	shulv_info: "出牌阶段限一次，若你的手牌数大于体力值，则你可以弃置一张牌并摸一张牌。",
	xisheng: "牺牲",
	xisheng_info: "每名其他角色的回合限一次，你可以将两张牌当做【桃】使用。",
	"#fenxin1": "杀人，诛心。",
	"#fenxin2": "主上，这是最后的机会……",
	"#lingju:die": "主上，对不起……",
	"#qingyi1": "没牌，又有何不可能的？",
	"#qingyi2": "翩翩逸云端，仿若桃花仙。",
	"#jieyuan_more": "我所有的努力，都是为了杀你！",
	"#jieyuan_less": "我必须活下去！",
};

export const dynamicTranslate = {
	jieyuan(player) {
		var str = "当你对一名其他角色造成伤害时，";
		if (!player.hasSkill("fenxin_fan")) {
			str += "若其体力值大于或等于你的体力值，";
		}
		str += "你可弃置一张";
		if (!player.hasSkill("fenxin_nei")) {
			str += "黑色手";
		}
		str += "牌，令此伤害+1；当你受到一名其他角色造成的伤害时，";
		if (!player.hasSkill("fenxin_zhong")) {
			str += "若其体力值大于或等于你的体力值，";
		}
		str += "你可弃置一张";
		if (!player.hasSkill("fenxin_nei")) {
			str += "红色手";
		}
		str += "牌，令此伤害-1。";
		return str;
	},
};

export const characterTitle = {
	lingju: "情随梦逝",
};

export const characterIntro = {
	lingju: "相传为吕布与貂蝉的女儿，被汉献帝掳走并训练为死士，被秘密送入宫中接近曹操，成为其“忘年红颜知己”。外表是柔弱的女子，实际上身怀致命的杀人绝技，等待时机给予曹操致命一击。",
};

export const rank = "c";

export const rarity = "rare";
