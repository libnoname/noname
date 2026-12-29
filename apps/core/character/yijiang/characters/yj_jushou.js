import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yj_jushou: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["jianying", "shibei"],
	},
};

export const skill = {
	shibei: {
		trigger: { player: "damageEnd" },
		forced: true,
		audio: 2,
		audioname: ["xin_jushou"],
		audioname2: { sxrm_caocao: "shibei_sxrm_caocao", tw_sxrm_caocao: "shibei_sxrm_caocao" },
		check(event, player) {
			return player.getHistory("damage").indexOf(event) == 0;
		},
		async content(event, trigger, player) {
			if (player.getHistory("damage").indexOf(trigger) > 0) {
				player.loseHp();
			} else {
				player.recover();
			}
		},
		subSkill: {
			damaged: {},
			ai: {},
			xin_jushou: { audio: 2 },
		},
		ai: {
			maixie_defend: true,
			threaten: 0.9,
			effect: {
				target(card, player, target) {
					if (player.hasSkillTag("jueqing", false, target)) {
						return;
					}
					if (target.hujia) {
						return;
					}
					if (player._shibei_tmp) {
						return;
					}
					if (target.hasSkill("shibei_ai")) {
						return;
					}
					if (_status.event.getParent("useCard", true) || _status.event.getParent("_wuxie", true)) {
						return;
					}
					if (get.tag(card, "damage")) {
						if (target.getHistory("damage").length > 0) {
							return [1, -2];
						} else {
							if (get.attitude(player, target) > 0 && target.hp > 1) {
								return 0;
							}
							if (get.attitude(player, target) < 0 && !player.hasSkillTag("damageBonus")) {
								if (card.name == "sha") {
									return;
								}
								var sha = false;
								player._shibei_tmp = true;
								var num = player.countCards("h", function (card) {
									if (card.name == "sha") {
										if (sha) {
											return false;
										} else {
											sha = true;
										}
									}
									return get.tag(card, "damage") && player.canUse(card, target) && get.effect(target, card, player, player) > 0;
								});
								delete player._shibei_tmp;
								if (player.hasSkillTag("damage")) {
									num++;
								}
								if (num < 2) {
									var enemies = player.getEnemies();
									if (enemies.length == 1 && enemies[0] == target && player.needsToDiscard()) {
										return;
									}
									return 0;
								}
							}
						}
					}
				},
			},
		},
	},
	shibei_old: {
		audio: 2,
		trigger: { player: "damageAfter" },
		forced: true,
		async content(event, trigger, player) {
			const result = await player
				.judge({
					judge(card) {
						if (player.hasSkill("shibei2")) {
							if (get.color(card) == "black") {
								return -1;
							}
						} else {
							if (get.color(card) == "red") {
								return 1;
							}
						}
						return 0;
					},
				})
				.forResult();
			if (result.judge > 0) {
				await player.recover();
			} else if (result.judge < 0) {
				await player.loseHp();
			}
			if (!player.hasSkill("shibei2")) {
				player.addTempSkill("shibei2");
			}
		},
	},
	shibei2: {},
	jianying: {
		audio: 2,
		locked: false,
		mod: {
			aiOrder(player, card, num) {
				if (typeof card == "object" && player.isPhaseUsing()) {
					var evt = player.getLastUsed();
					if (!evt || !evt.card || evt.getParent("phaseUse") !== _status.event.getParent("phaseUse")) {
						return num;
					}
					if ((get.suit(evt.card) && get.suit(evt.card) == get.suit(card)) || (evt.card.number && evt.card.number == get.number(card))) {
						return num + 10;
					}
				}
			},
		},
		trigger: { player: "useCard" },
		frequent: true,
		filter(event, player) {
			if (!player.isPhaseUsing()) {
				return false;
			}
			player.addTip("jianying", "渐营 " + get.translation(get.suit(event.card, player)) + get.translation(get.strNumber(get.number(event.card, player))), true);
			var evt = player.getLastUsed(1);
			if (!evt || !evt.card) {
				return false;
			}
			var evt2 = evt.getParent("phaseUse");
			if (!evt2 || evt2.name != "phaseUse" || evt2 !== event.getParent("phaseUse")) {
				return false;
			}
			return (get.suit(evt.card) != "none" && get.suit(evt.card) == get.suit(event.card)) || (typeof get.number(evt.card, false) == "number" && get.number(evt.card, false) == get.number(event.card));
		},
		async content(event, trigger, player) {
			player.draw("nodelay");
		},
		group: "jianying_mark",
		init(player) {
			if (player.isPhaseUsing()) {
				var evt = _status.event.getParent("phaseUse");
				var history = player.getHistory("useCard", function (evt2) {
					return evt2.getParent("phaseUse") == evt;
				});
				if (history.length) {
					var trigger = history[history.length - 1];
					if (get.suit(trigger.card, player) == "none" || typeof get.number(trigger.card, player) != "number") {
						return;
					}
					player.storage.jianying_mark = trigger.card;
					player.markSkill("jianying_mark");
					game.broadcastAll(
						function (player, suit) {
							if (player.marks.jianying_mark) {
								player.marks.jianying_mark.firstChild.innerHTML = get.translation(suit);
							}
						},
						player,
						get.suit(trigger.card, player)
					);
					player.when("phaseUseAfter").step(async () => {
						player.unmarkSkill("jianying_mark");
						delete player.storage.jianying_mark;
					});
				}
			}
		},
		onremove(player) {
			player.unmarkSkill("jianying_mark");
			delete player.storage.jianying_mark;
		},
		subSkill: {
			mark: {
				charlotte: true,
				trigger: { player: "useCard1" },
				filter(event, player) {
					return player.isPhaseUsing();
				},
				forced: true,
				popup: false,
				firstDo: true,
				async content(event, trigger, player) {
					if (get.suit(trigger.card, player) == "none" || typeof get.number(trigger.card, player) != "number") {
						player.unmarkSkill("jianying_mark");
					} else {
						player.storage.jianying_mark = trigger.card;
						player.markSkill("jianying_mark");
						game.broadcastAll(
							function (player, suit) {
								if (player.marks.jianying_mark) {
									player.marks.jianying_mark.firstChild.innerHTML = get.translation(suit);
								}
							},
							player,
							get.suit(trigger.card, player)
						);
						player.when("phaseUseAfter").step(async () => {
							player.unmarkSkill("jianying_mark");
							delete player.storage.jianying_mark;
						});
					}
				},
				intro: {
					markcount(card, player) {
						return get.strNumber(get.number(card, player));
					},
					content(card, player) {
						var suit = get.suit(card, player);
						var num = get.number(card, player);
						var str = "<li>上一张牌的花色：" + get.translation(suit);
						str += "<br><li>上一张牌的点数：" + get.strNumber(num);
						return str;
					},
				},
			},
		},
	},
	zzhenggong: {
		trigger: { player: "damageEnd" },
		filter(event, player) {
			return event.source && event.source.countCards("e") > 0;
		},
		async cost(event, trigger, player) {
			const att = get.attitude(player, trigger.source);
			const result = await player
				.gainPlayerCard({
					prompt: get.prompt("zzhenggong"),
					target: trigger.source,
					position: "e",
					ai(button) {
						if (get.event().att <= 0) {
							return get.equipValue(button.link);
						}
						return 0;
					},
				})
				.set("chooseonly", true)
				.set("att", att)
				.forResult();
			if (result?.bool && result.links?.length) {
				event.result = {
					bool: true,
					cards: result.links,
				};
			}
		},
		logTarget: "source",
		async content(event, trigger, player) {
			const cards = event.cards;
			await player.gain({
				cards,
				source: trigger.source,
			});
			const card = cards[0];
			if (player.hasCard(cardx => cardx === card, "h")) {
				player.$give(card, player, false);
				await player.equip(card);
			}
		},
		ai: {
			maixie_defend: true,
		},
	},
	zquanji: {
		trigger: { global: "phaseBegin" },
		check(event, player) {
			const att = get.attitude(player, event.player);
			if (att < 0) {
				const nh1 = event.player.countCards("h");
				const nh2 = player.countCards("h");
				return nh1 <= 2 && nh2 > nh1 + 1;
			}
			if (att > 0 && event.player.hasJudge("lebu") && event.player.countCards("h") > event.player.hp + 1) {
				return true;
			}
			return false;
		},
		logTarget: "player",
		filter(event, player) {
			return event.player != player && player.canCompare(event.player);
		},
		async content(event, trigger, player) {
			const { player: target } = trigger;
			const result = await player.chooseToCompare(target);
			if (result?.bool) {
				target.skip("phaseZhunbei");
				target.skip("phaseJudge");
			}
		},
		ai: { expose: 0.2 },
	},
	zbaijiang: {
		skillAnimation: true,
		trigger: { player: "phaseZhunbeiBegin" },
		forced: true,
		juexingji: true,
		derivation: ["zyexin", "zzili", "zpaiyi"],
		filter(event, player) {
			return player.countCards("e") >= 2;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			player.gainMaxHp();
			player.changeSkills(["zyexin", "zzili"], ["zquanji", "zzhenggong"]);
		},
	},
	zyexin: {
		trigger: { player: "damageEnd", source: "damageSource" },
		marktext: "权",
		frequent: true,
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
		onremove(player, skill) {
			var cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile(cards);
			}
		},
		async content(event, trigger, player) {
			player.addToExpansion("zyexin", get.cards(), "gain2").gaintag.add("zyexin");
		},
		group: "zyexin2",
	},
	zyexin2: {
		enable: "phaseUse",
		usable: 1,
		lose: false,
		discard: false,
		delay: false,
		selectCard: [1, Infinity],
		filterCard: true,
		sourceSkill: "zyexin",
		filter(event, player) {
			return player.getExpansions("zyexin").length > 0;
		},
		prompt: "用任意数量的手牌与等量的“权”交换",
		async content(event, trigger, player) {
			const { cards } = event;
			await player.addToExpansion({
				cards,
				animate: "give",
				source: player,
				gaintag: ["zyexin"],
			});
			const result = await player
				.chooseCardButton({
					prompt: "选择" + get.cnNumber(cards.length) + "张牌作为手牌",
					cards: player.getExpansions("zyexin"),
					select: cards.length,
					forced: true,
					ai(button) {
						return get.value(button.link);
					},
				})
				.forResult();
			await player.gain(result.links, "gain2");
		},
		ai: {
			order: 5,
			result: {
				player: 1,
			},
		},
	},
	zzili: {
		skillAnimation: true,
		juexingji: true,
		derivation: "zpaiyi",
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return player.getExpansions("zyexin").length >= 4;
		},
		forced: true,
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.loseMaxHp();
			await player.addSkills("zpaiyi");
		},
		ai: { combo: "zyexin" },
	},
	zpaiyi: {
		trigger: {
			player: "phaseJieshuBegin",
		},
		filter(event, player) {
			return player.getExpansions("zyexin").length;
		},
		async cost(event, trigger, player) {
			let result = await player
				.chooseCardButton({
					prompt: get.prompt("zpaiyi"),
					cards: player.getExpansions("zyexin"),
					ai(button) {
						return get.value(button.link);
					},
				})
				.forResult();

			if (!result.bool || !result.links?.length) {
				event.result = { bool: false };
				return;
			}

			const cards = result.links;

			result = await player
				.chooseTarget({
					filterTarget(card, player, target) {
						card = get.event().card;
						const type = get.type(card);
						switch (type) {
							case "basic":
							case "trick":
								return true;
							case "delay":
								return target.canAddJudge(card);
							case "equip":
								return target.canEquip(card, true);
						}
						return true;
					},
					ai(target) {
						const { player, card } = get.event();
						return get.effect(target, card, player, player);
					},
				})
				.set("card", cards[0])
				.forResult();

			if (!result.bool || !result.targets?.length) {
				event.result = { bool: false };
				return;
			}

			const targets = result.targets;

			event.result = {
				bool: true,
				cards,
				targets,
			};
		},
		logTarget: "targets",
		async content(event, trigger, player) {
			const { cards, targets } = event;
			const card = cards[0];
			const target = targets[0];

			switch (get.type(card)) {
				case "basic":
				case "trick":
					await player.give(card, target, "give");
					break;
				case "delay":
					player.$give(card, target, false);
					await target.addJudge(card);
					break;
				case "equip":
					player.$give(card, target, false);
					await target.equip(card);
					break;
			}

			if (player === target) {
				return;
			}

			const result = await player.chooseBool({ prompt: "是否摸一张牌？" }).forResult();
			if (result.bool) {
				await player.draw();
			}
		},
		ai: {
			combo: "zyexin",
		},
	},
};

export const translate = {
	yj_jushou: "沮授",
	zzhenggong: "争功",
	zzhenggong_info: "当你受到伤害后，你可以获得伤害来源装备区里的一张牌并置入你的装备区。",
	zquanji: "权计",
	zquanji_info: "其他角色的回合开始时，你可以与该角色拼点。若你赢，该角色跳过准备阶段和判定阶段。",
	zbaijiang: "拜将",
	zbaijiang_info: `觉醒技，准备阶段，若你装备区里的牌数不少于两张，你加1点体力上限，失去${get.poptip("zquanji")}和${get.poptip("zzhenggong")}，获得${get.poptip("zyexin")}和${get.poptip("zzili")}。`,
	zyexin: "野心",
	zyexin2: "野心",
	zyexin_info: "①当你造成或受到伤害后，你可以将牌堆顶的一张牌置于你的武将牌上，称为“权”。②出牌阶段限一次。你可以用任意数量的手牌与等量的“权”交换。",
	zzili: "自立",
	zzili_info: `觉醒技，准备阶段，若你的“权”数不小于4，你减1点体力上限并获得${get.poptip("zpaiyi")}。`,
	zpaiyi: "排异",
	zpaiyi_info: "结束阶段，你可以选择一张“权”，若此牌为：装备牌，你将此牌置入一名角色的装备区；延时类锦囊牌，你将此牌置入一名角色的判定区；基本牌或普通锦囊牌，你将此牌交给一名角色。然后若此牌的目标区域对应的角色不为你，你可以摸一张牌。",
	shibei: "矢北",
	shibei_info: "锁定技，当你受到伤害后：若此伤害是你本回合第一次受到的伤害，则你回复1点体力；否则你失去1点体力。",
	jianying: "渐营",
	jianying_info: "当你于出牌阶段内使用与此阶段你使用的上一张牌点数或花色相同的牌时，你可以摸一张牌。",
	"#jianying1": "由缓至急，循循而进。",
	"#jianying2": "事需缓图，欲速不达也。",
	"#shibei1": "矢志于北，尽忠于国！",
	"#shibei2": "命系袁氏，一心向北。",
	"#yj_jushou:die": "智士凋亡，河北哀矣……",
};

export const characterTitle = {
	yj_jushou: "监军谋国",
};

export const rank = "bm";

export const rarity = "rare";
