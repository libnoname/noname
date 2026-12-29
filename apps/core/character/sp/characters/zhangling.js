import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhangling: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["zlhuji", "zlshoufu"],
	},
};

export const skill = {
	//张道陵
	zlhuji: {
		mod: {
			globalFrom(player, target, distance) {
				return distance - 1;
			},
		},
		audio: 2,
		trigger: { player: "damageEnd" },
		forced: true,
		filter(event, player) {
			return player != _status.currentPhase;
		},
		async content(event, trigger, player) {
			let func = function (result) {
				if (get.color(result) == "red") {
					return 1;
				}
				return 0;
			};
			if (get.itemtype(trigger.source) != "player" || !player.canUse("sha", trigger.source, false)) {
				func = function (result) {
					return 0;
				};
			} else if (get.effect(trigger.source, { name: "sha" }, player, player) < 0) {
				func = function (result) {
					if (get.color(result) == "red") {
						return -1;
					}
					return 0;
				};
			}
			const next = player.judge(func);
			next.judge2 = function (result) {
				return result.color == "red" ? true : false;
			};
			const result = await next.forResult();
			if (result.color == "red" && get.itemtype(trigger.source) == "player" && player.canUse("sha", trigger.source, false)) {
				await player.useCard({ name: "sha", isCard: true }, trigger.source, false, "noai");
			}
		},
	},
	zlshoufu: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		delay: false,
		async content(event, trigger, player) {
			await player.draw();
			const filterTarget = function (card, player, target) {
				return target != player && !target.hasSkill("zlshoufu2");
			};
			if (
				!player.countCards("h") ||
				!game.hasPlayer(function (current) {
					return filterTarget(null, player, current);
				})
			) {
				event.finish();
				return;
			}
			const result = await player
				.chooseCardTarget({
					forced: true,
					prompt: "将一张手牌作为“箓”置于其他角色的武将牌上",
					filterTarget: filterTarget,
					filterCard: true,
					position: "h",
					ai1(card) {
						if (get.type2(card, false) == "equip") {
							return 1 - get.value(card);
						}
						return 7 - get.value(card);
					},
					ai2(target) {
						var player = _status.event.player;
						var att = get.attitude(player, target);
						if (att > 0) {
							return -att;
						}
						return -att / get.distance(player, target, "absolute");
					},
				})
				.forResult();
			const target = result.targets[0];
			const cards = result.cards;
			const next = target.addToExpansion(cards, player, "give");
			next.gaintag.add("zlshoufu2");
			player.line(target, "green");
			if (get.mode() !== "identity" || player.identity !== "nei") {
				player.addExpose(0.12);
			}
			target.addSkill("zlshoufu2");
			await next;
			await game.delayx();
		},
		ai: {
			order: 1,
			result: {
				player(player) {
					if (
						game.hasPlayer(function (target) {
							return target != player && !target.hasSkill("zlshoufu2") && get.attitude(player, target) < 0;
						}) ||
						!game.hasPlayer(function (target) {
							return target != player && !target.hasSkill("zlshoufu2") && get.attitude(player, target) > 0;
						})
					) {
						return 1;
					}
					return 0;
				},
			},
		},
	},
	zlshoufu2: {
		marktext: "箓",
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
		charlotte: true,
		onremove(player, skill) {
			var cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile(cards);
			}
		},
		mod: {
			cardEnabled(card, player) {
				if (
					player.getExpansions("zlshoufu2").filter(function (magic) {
						return get.type2(magic) == get.type2(card);
					}).length
				) {
					return false;
				}
			},
			cardRespondable(card, player) {
				if (
					player.getExpansions("zlshoufu2").filter(function (magic) {
						return get.type2(magic) == get.type2(card);
					}).length
				) {
					return false;
				}
			},
			cardSavable(card, player) {
				if (
					player.getExpansions("zlshoufu2").filter(function (magic) {
						return get.type2(magic) == get.type2(card);
					}).length
				) {
					return false;
				}
			},
		},
		trigger: {
			player: ["damageEnd", "loseAfter"],
			global: "loseAsyncAfter",
		},
		forced: true,
		sourceSkill: "zlshoufu",
		filter(event, player) {
			var storage = player.getExpansions("zlshoufu2");
			if (!storage.length) {
				return false;
			}
			if (event.name == "damage") {
				return true;
			}
			if (event.type != "discard" || event.getlx === false || event.getParent("phaseDiscard").player != player) {
				return false;
			}
			var num = 0,
				evt = event.getl(player);
			if (!evt || !evt.cards2) {
				return false;
			}
			for (var i of evt.cards2) {
				if (
					storage.filter(function (magic) {
						return get.type2(magic) == get.type2(i, event.hs.includes(i) ? player : false);
					}).length
				) {
					num++;
				}
			}
			return num > 1;
		},
		async content(event, trigger, player) {
			player.removeSkill("zlshoufu2");
		},
	},
};

export const translate = {
	zhangling: "张陵",
	zlhuji: "虎骑",
	zlhuji_info: "锁定技，你与其他角色的距离-1，当你于回合外受到伤害后，你进行判定，若结果为红色，视为你对伤害来源使用一张【杀】（无距离限制）。",
	zlshoufu: "授符",
	zlshoufu2: "授符",
	zlshoufu_info: "出牌阶段限一次，你可摸一张牌，然后将一张手牌置于一名没有“箓”的其他角色的武将牌上，称为“箓”；其不能使用和打出与“箓”同类型的牌。该角色受到伤害后，或于弃牌阶段弃置至少两张与“箓”同类型的牌后，将“箓”置入弃牌堆。",
	"#zlhuji1": "骑虎云游，探求道法。",
	"#zlhuji2": "求仙长生，感悟万象。",
	"#zlshoufu1": "得授符法，驱鬼灭害。",
	"#zlshoufu2": "吾得法器，必斩万恶！",
	"#zhangling:die": "远离尘世，脱俗成仙……",
};

export const characterTitle = {
	zhangling: "祖天师",
};

export const characterIntro = {
	zhangling: "张道陵（34年2月22日—156年），字辅汉，原名陵，道教正一道实际创立者，汉朝东汉时期丰邑（今江苏徐州丰县）人。太上老君降临蜀地，“授以三天正法，命为天师”，张道陵整合当时的：黄老派、方仙道、文始派等先秦修道团体，创立道教称正一盟威之道。后世尊称为“老祖天师”、“正一真人”、“三天扶教大法师”、高明上帝、张天师。著作《老子想尔注》，弟子有3000多人，设立24治，奠基天师道。张道陵、葛玄、许逊、萨守坚合称四大天师。张道陵创建道教的背景：当时在巴蜀一带，原有巴人信奉原始巫教，大规模的淫祀而害民。而这些祀奉鬼妖（学名为：妖邪）的法教巫师聚众敛财，无恶不作。张天师携王长、赵升二位弟子和黄帝九鼎丹经，来到北邙山修行，平定了那些祸害百姓的巫妖之教。川渝一带流传的张天师以太上老君剑印符箓大破鬼兵的故事就是以此为原型的。",
};

export const rank = "b";

export const rarity = "epic";
