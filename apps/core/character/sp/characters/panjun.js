import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	panjun: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["xinfu_guanwei", "xinfu_gongqing"],
	},
};

export const skill = {
	xinfu_guanwei: {
		audio: 2,
		usable: 1,
		init: () => {
			game.addGlobalSkill("xinfu_guanwei_ai");
		},
		onremove: () => {
			if (!game.hasPlayer(i => i.hasSkill("xinfu_guanwei", null, null, false), true)) {
				game.removeGlobalSkill("xinfu_guanwei_ai");
			}
		},
		trigger: { global: "phaseUseEnd" },
		filter(event, player) {
			var history = event.player.getHistory("useCard");
			var num = 0;
			var suit = false;
			for (var i = 0; i < history.length; i++) {
				var suit2 = get.suit(history[i].card);
				if (!lib.suit.includes(suit2)) {
					return false;
				}
				if (suit && suit != suit2) {
					return false;
				}
				suit = suit2;
				num++;
			}
			return num > 1;
		},
		async cost(event, trigger, player) {
			const { player: target } = trigger;
			event.result = await player
				.chooseToDiscard({
					prompt: get.prompt(event.skill, target),
					prompt2: "弃置一张牌，令其摸两张牌并进行一个额外的出牌阶段",
					position: "he",
					ai(card) {
						const { player, targetx } = get.event();
						if (get.attitude(player, targetx) < 1) {
							return 0;
						}
						return 9 - get.value(card);
					},
					chooseonly: true,
				})
				.set("targetx", target)
				.forResult();
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const { player: target } = trigger;
			const { cards } = event;
			await player.modedDiscard(cards);
			player.line(target, "green");
			await target.draw(2);
			const evt = trigger.getParent("phase", true);
			if (evt) {
				evt.phaseList.splice(evt.num + 1, 0, `phaseUse|${event.name}`);
			}
		},
		ai: { expose: 0.5 },
		subSkill: {
			ai: {
				trigger: { player: "dieAfter" },
				filter: () => {
					return !game.hasPlayer(i => i.hasSkill("xinfu_guanwei", null, null, false), true);
				},
				silent: true,
				forceDie: true,
				async content(event, trigger, player) {
					game.removeGlobalSkill("xinfu_guanwei_ai");
				},
				ai: {
					effect: {
						player_use(card, player, target) {
							if (typeof card != "object" || !player.isPhaseUsing()) {
								return;
							}
							var hasPanjun = game.hasPlayer(function (current) {
								return (
									current.hasSkill("xinfu_guanwei") &&
									(!current.storage.counttrigger || !current.storage.counttrigger.xinfu_guanwei) &&
									get.attitude(current, player) >= 1 &&
									current.hasCard(function (card) {
										return get.value(card) < 7 || (current != game.me && !current.isUnderControl() && !current.isOnline() && get.value(card) < 9);
									}, "he")
								);
							});
							if (!hasPanjun) {
								return;
							}
							var suitx = get.suit(card);
							var history = player.getHistory("useCard");
							if (!history.length) {
								var val = 0;
								if (
									player.hasCard(function (cardx) {
										return get.suit(cardx) == suitx && card != cardx && (!card.cards || !card.cards.includes(cardx)) && player.hasValueTarget(cardx);
									}, "hs")
								) {
									val = [2, 0.1];
								}
								if (val) {
									return val;
								}
								return;
							}
							var num = 0;
							var suit = false;
							for (var i = 0; i < history.length; i++) {
								var suit2 = get.suit(history[i].card);
								if (!lib.suit.includes(suit2)) {
									return;
								}
								if (suit && suit != suit2) {
									return;
								}
								suit = suit2;
								num++;
							}
							if (suitx == suit && num == 1) {
								return [1, 0.1];
							}
							if (
								suitx != suit &&
								(num > 1 ||
									(num <= 1 &&
										player.hasCard(function (cardx) {
											return get.suit(cardx) == suit && player.hasValueTarget(cardx);
										}, "hs")))
							) {
								return "zeroplayertarget";
							}
						},
					},
				},
			},
		},
	},
	xinfu_gongqing_gz_panjun: { audio: 2 },
	xinfu_gongqing: {
		audio: 2,
		audioname2: { gz_panjun: "xinfu_gongqing_gz_panjun" },
		trigger: {
			player: ["damageBegin3", "damageBegin4"],
		},
		forced: true,
		filter(event, player, name) {
			if (!event.source) {
				return false;
			}
			var range = event.source.getAttackRange();
			if (name == "damageBegin3") {
				return range > 3;
			}
			return event.num > 1 && range < 3;
		},
		preHidden: true,
		async content(event, trigger, player) {
			trigger.num = event.triggername === "damageBegin4" ? 1 : trigger.num + 1;
		},
		ai: {
			filterDamage: true,
			skillTagFilter(player, tag, arg) {
				if (arg && arg.player) {
					if (arg.player.hasSkillTag("jueqing", false, player)) {
						return false;
					}
					if (arg.player.getAttackRange() < 3) {
						return true;
					}
				}
				return false;
			},
		},
	},
	xinfu_andong: {
		subSkill: {
			add: {
				sub: true,
				mod: {
					ignoredHandcard(card, player) {
						if (get.suit(card) == "heart") {
							return true;
						}
					},
					cardDiscardable(card, player, name) {
						if (name == "phaseDiscard" && get.suit(card) == "heart") {
							return false;
						}
					},
				},
			},
		},
		audio: 2,
		trigger: {
			player: "damageBegin4",
		},
		filter(event, player) {
			return event.source && event.source.isIn() && event.source != player;
		},
		logTarget: "source",
		async content(event, trigger, player) {
			let result;
			if (!trigger.source.countCards("h")) {
				event._result = { index: 1 };
				result = event._result;
			} else {
				result = await trigger.source
					.chooseControlList(["令" + get.translation(player) + "观看你的手牌，并获得其中所有的红桃牌。", "防止即将对" + get.translation(player) + "造成的伤害，并使自己本回合内的红桃手牌不计入手牌上限。"], true)
					.set("ai", function (event, player) {
						var target = _status.event.getParent().player;
						var player = _status.event.player;
						if (get.attitude(player, target) > 0) {
							return 1;
						}
						return 0;
					})
					.forResult();
			}
			if (result.index == 1) {
				trigger.cancel();
				trigger.source.addTempSkill("xinfu_andong_add");
				event.finish();
			} else {
				await player.viewHandcards(trigger.source);
				const cards = trigger.source.getCards("h");
				const togain = [];
				for (let i = 0; i < cards.length; i++) {
					if (get.suit(cards[i]) == "heart") {
						togain.push(cards[i]);
					}
				}
				if (togain.length) {
					await player.gain(togain, trigger.source, "giveAuto", "bySelf");
				}
			}
		},
	},
	xinfu_yingshi: {
		audio: 2,
		group: ["yingshi_die"],
		trigger: {
			player: "phaseUseBegin",
		},
		direct: true,
		filter(event, player) {
			return (
				player.countCards("he", { suit: "heart" }) > 0 &&
				!game.hasPlayer(function (current) {
					return current.hasSkill("yingshi_heart");
				})
			);
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget(get.prompt2("xinfu_yingshi"), function (card, player, target) {
					return target != player;
				})
				.set("ai", function () {
					return -1;
				})
				.forResult();
			if (result.bool) {
				const cards = player.getCards("he", { suit: "heart" });
				const target = result.targets[0];
				player.logSkill("xinfu_yingshi", target);
				target.addSkill("yingshi_heart");
				const expandNext = target.addToExpansion(cards, player, "give");
				expandNext.gaintag.add("xinfu_yingshi");
				await expandNext;
			}
		},
		marktext: "酬",
		intro: {
			markcount: "expansion",
			content: "expansion",
			onunmark(storage, player) {
				player.removeSkill("yingshi_heart");
			},
		},
	},
	yingshi_heart: {
		charlotte: true,
		trigger: { player: "damageEnd" },
		sourceSkill: "xinfu_yingshi",
		filter(event, player) {
			return event.source && event.source.isIn() && event.card && event.card.name == "sha" && player.getExpansions("xinfu_yingshi").length > 0;
		},
		forced: true,
		logTarget: "source",
		async content(event, trigger, player) {
			const result = await trigger.source.chooseCardButton("应势：选择获得一张“酬”", player.getExpansions("xinfu_yingshi"), true).forResult();
			if (result.bool) {
				await trigger.source.gain(result.links, player, "give");
			}
		},
	},
	yingshi_die: {
		audio: "xinfu_yingshi",
		forced: true,
		trigger: { global: "die" },
		logTarget: "player",
		sourceSkill: "xinfu_yingshi",
		filter(event, player) {
			return event.player.getExpansions("xinfu_yingshi").length > 0;
		},
		async content(event, trigger, player) {
			const target = trigger.player;
			player.gain({ cards: target.getExpansions("xinfu_yingshi"), source: target, animate: "give", bySelf: true });
		},
	},
};

export const translate = {
	panjun: "潘濬",
	xinfu_guanwei: "观微",
	xinfu_guanwei_info: "每回合限一次。一名角色的出牌阶段结束时，若其本回合使用过两张以上的牌且这些牌均有花色且花色均相同，则你可以弃置一张牌，令其摸两张牌并进行一个额外的出牌阶段。",
	xinfu_gongqing: "公清",
	xinfu_gongqing_info: "锁定技，当你受到伤害时，若伤害来源的攻击范围：<3，则你令此伤害的数值减为1。>3，你令此伤害+1。",
	xinfu_andong: "安东",
	xinfu_andong_info: "当你受到其他角色造成的伤害时，你可以令伤害来源选择一项：1.令你观看其的手牌并获得其中的所有红桃牌；2.防止此伤害，然后其本回合内的红桃手牌不计入手牌上限。",
	xinfu_yingshi: "应势",
	xinfu_yingshi_info: "出牌阶段开始时，若场上的所有角色均没有「酬」，则你可以将所有的红桃牌置于一名其他角色的武将牌旁，称之为「酬」。有「酬」的角色受到【杀】的伤害后/死亡时，伤害来源/你获得其中的一张/所有的「酬」。",
	yingshi_heart: "应势",
	yingshi_heart_info: "",
	yingshi_die: "应势",
	yingshi_die_info: "",
	"#xinfu_guanwei1": "今日宴请诸位，有要事相商。",
	"#xinfu_guanwei2": "天下未定，请主公以大局为重。",
	"#xinfu_gongqing1": "尔辈何故与降虏交善。",
	"#xinfu_gongqing2": "豪将在外，增兵必成祸患啊！",
	"#panjun:die": "耻失荆州，耻失荆州啊！",
	"#xinfu_andong1": "勇足以当大难，智涌以安万变。",
	"#xinfu_andong2": "宽猛克济，方安河东之民。",
	"#xinfu_yingshi1": "应民之声，势民之根。",
	"#xinfu_yingshi2": "应势而谋，顺民而为。",
};

export const characterTitle = {
	panjun: "方严疾恶",
};

export const characterIntro = {
	panjun: "潘濬（一作潘浚）（？－239年），字承明。武陵郡汉寿县（今湖南汉寿）人。三国时期吴国重臣，蜀汉大司马蒋琬的表弟。 潘濬为人聪察，对问有机理，拜大儒宋忠为师，得到“建安七子”之一的王粲赏识。不到三十，即被荆州牧刘表任命为江夏从事，因按杀贪污的沙羡长而闻名。建安十六年（211年），被刘备任命为荆州治中从事，与守臣关羽不睦。建安二十四年（219年），孙权得荆州，拜潘濬为辅军中郎将。又迁奋威将军，封常迁亭侯。孙权称帝后，拜少府，进封刘阳侯，又改太常。黄龙三年（231年），授假节，与吕岱率军五万平五溪蛮夷叛乱，经三年而斩获数万，使得一方宁静。潘濬为人刚正不阿，在吕壹弄权时，屡请孙权将其诛杀。甚至想亲手击杀吕壹，使吕壹对他非常畏惧。 赤乌二年（239年），潘濬去世。",
};

export const rank = "bp";

export const rarity = "rare";
