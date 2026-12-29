import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_jsp_pangtong: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["xinfu_guolun", "xinfu_songsang"],
	},
};

export const skill = {
	xinfu_guolun: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.countCards("h") > 0;
		},
		filterTarget(card, player, target) {
			return target != player && target.countCards("h") > 0;
		},
		async content(event, trigger, player) {
			const { target } = event;
			const result = await player.choosePlayerCard(target, true, "h").forResult();
			event.cardt = result.cards[0];
			const showNext = target.showCards(event.cardt);
			const result2 = await player
				.chooseCard("he")
				.set("ai", function (card) {
					var event = _status.event.getParent(),
						player = event.player;
					var numt = get.number(event.cardt);
					var att = get.attitude(player, target);
					var value = get.value(event.cardt);
					var num = get.number(card);
					if (num < numt || att > 2) {
						return value + 6 - get.value(card);
					} else if (num == numt) {
						return value - get.value(card);
					}
					return -1;
				})
				.forResult();
			if (!result2.bool) {
				event.finish();
				return;
			}
			await player.showCards(result2.cards);
			event.cardp = result2.cards[0];
			await player.swapHandcards(target, [event.cardp], [event.cardt]);
			const nump = get.number(event.cardp, player);
			const numt = get.number(event.cardt, target);
			if (nump < numt) {
				await player.draw();
			} else if (nump > numt) {
				await target.draw();
			}
		},
		ai: {
			threaten: 1.5,
			order: 8,
			result: {
				player(player, target) {
					if (get.attitude(player, target) > 0) {
						return 1.5;
					}
					return 0.5;
				},
			},
		},
	},
	xinfu_zhanji: {
		audio: 2,
		trigger: {
			player: "gainAfter",
		},
		forced: true,
		filter(event, player) {
			if (!player.isPhaseUsing()) {
				return false;
			}
			return event.getParent().name == "draw" && event.getParent(2).name != "xinfu_zhanji";
		},
		async content(event, trigger, player) {
			player.draw({ nodelay: true });
		},
	},
	xinfu_songsang: {
		limited: true,
		skillAnimation: true,
		animationColor: "wood",
		audio: 2,
		derivation: "xinfu_zhanji",
		trigger: { global: "dieAfter" },
		logTarget: "player",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			if (player.isDamaged()) {
				await player.recover();
			} else {
				await player.gainMaxHp();
			}
			player.addSkills("xinfu_zhanji");
		},
	},
	xinfu_jixu: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.countCards("h") > 0;
		},
		filterTarget(card, player, target) {
			if (player == target) {
				return false;
			}
			if (ui.selected.targets.length) {
				return target.hp == ui.selected.targets[0].hp;
			}
			return true;
		},
		selectTarget: [1, Infinity],
		multitarget: true,
		multiline: true,
		async content(event, trigger, player) {
			const { targets } = event;
			targets.sort(lib.sort.seat);
			if (!event.num) {
				event.num = 0;
			}
			if (!event.caicuolist) {
				event.caicuolist = [];
			}
			while (event.num < targets.length) {
				const boolNext = targets[event.num].chooseBool("是否押杀？");
				boolNext.ai = function (event, player) {
					var evt = _status.event.getParent();
					if (get.attitude(targets[event.num], evt.player) > 0) {
						return evt.player.countCards("h", "sha") ? false : true;
					}
					return Math.random() < evt.player.countCards("h") / 4;
				};
				const result = await boolNext.forResult();
				if (result.bool) {
					targets[event.num].chat("有杀");
					game.log(targets[event.num], "认为", player, "#g有杀");
					if (!player.countCards("h", "sha")) {
						event.caicuolist.add(targets[event.num]);
					}
				} else {
					targets[event.num].chat("没杀");
					game.log(targets[event.num], "认为", player, "#y没有杀");
					if (player.countCards("h", "sha")) {
						event.caicuolist.add(targets[event.num]);
					}
				}
				event.num++;
				await game.delay();
			}
			player.popup(player.countCards("h", "sha") ? "有杀" : "没杀");
			game.log(player, player.countCards("h", "sha") ? "有杀" : "没杀");
			if (event.caicuolist.length == 0) {
				const evt = _status.event.getParent("phaseUse");
				if (evt && evt.name == "phaseUse") {
					evt.skipped = true;
					event.finish();
				}
			} else {
				const drawNext = player.draw(event.caicuolist.length);
				if (player.countCards("h", "sha")) {
					player.addTempSkill("jixu_sha");
					player.storage.jixu_sha = event.caicuolist;
					event.finish();
				} else {
					event.num = 0;
				}
				await drawNext;
				if (event.finished) {
					return;
				}
			}
			while (event.num < event.caicuolist.length) {
				const target = event.caicuolist[event.num];
				await player.discardPlayerCard(true, "he", target);
				event.num++;
			}
		},
		ai: {
			order() {
				return get.order({ name: "sha" }) + 0.1;
			},
			result: {
				target(player, target) {
					var raweffect = function (player, target) {
						if (player.countCards("h", "sha")) {
							return get.effect(target, { name: "sha" }, player, target);
						} else {
							var att = get.attitude(player, target);
							var nh = target.countCards("h");
							if (att > 0) {
								if (target.getEquip("baiyin") && target.isDamaged() && get.recoverEffect(target, player, player) > 0) {
									if (target.hp == 1 && !target.hujia) {
										return 1.6;
									}
									if (target.hp == 2) {
										return 0.01;
									}
									return 0;
								}
							}
							var es = target.getCards("e");
							var noe = es.length == 0 || target.hasSkillTag("noe");
							var noe2 = es.length == 1 && es[0].name == "baiyin" && target.isDamaged();
							var noh = nh == 0 || target.hasSkillTag("noh");
							if (noh && (noe || noe2)) {
								return 0;
							}
							if (att <= 0 && !target.countCards("he")) {
								return 1.5;
							}
							return -1.5;
						}
					};
					var num = game.countPlayer(function (current) {
						return current != player && current.hp == target.hp && raweffect(player, current) * get.attitude(player, current) > 0;
					});
					return raweffect(player, target) * Math.max(0, num - 1);
				},
			},
			expose: 0.4,
		},
	},
	jixu_sha: {
		audio: "xinfu_jixu",
		trigger: {
			player: "useCard",
		},
		onremove(player) {
			delete player.storage.jixu_sha;
		},
		filter(event, player) {
			if (event.card.name == "sha") {
				return game.hasPlayer(function (current) {
					return current != player && player.storage.jixu_sha.includes(current) && !event.targets.includes(current);
				});
			}
			return false;
		},
		forced: true,
		silent: true,
		popup: false,
		async content(event, trigger, player) {
			player.logSkill("xinfu_jixu");
			for (const target of player.storage.jixu_sha) {
				if (!trigger.targets.includes(target) && player.canUse("sha", target, false)) {
					player.line(target, trigger.card.nature);
					trigger.targets.push(target);
				}
			}
		},
	},
};

export const translate = {
	re_jsp_pangtong: "SP庞统",
	re_jsp_pangtong_prefix: "SP",
	xinfu_guolun: "过论",
	xinfu_guolun_info: "出牌阶段限一次，你可以展示一名其他角色的一张手牌，然后展示你的一张牌。你与其交换这两张牌，然后展示的牌点数较小的角色摸一张牌。",
	xinfu_zhanji: "展骥",
	xinfu_zhanji_info: "锁定技，你的出牌阶段内，当你因摸牌且不是因为此技能效果而得到牌后，你摸一张牌。",
	xinfu_songsang: "送丧",
	xinfu_songsang_info: `限定技，其他角色死亡时，你可以回复1点体力（若你未受伤，则改为加1点体力上限）；然后获得技能${get.poptip("xinfu_zhanji")}。`,
	xinfu_jixu: "击虚",
	xinfu_jixu_info: "出牌阶段限一次，若你有手牌，你可以令任意名体力值相等的其他角色猜测你的手牌中是否有【杀】。然后，你摸X张牌（X为猜错的角色数）。若你有【杀】，则你本回合内使用【杀】时，所有这些角色均成为【杀】的目标；若你没有【杀】，则你弃置所有这些角色的各一张牌。若X为零，你结束出牌阶段。",
	jixu_sha: "击虚",
	jixu_sha_info: "",
	"#xinfu_jixu1": "击虚箭射，懈敌戒备。",
	"#xinfu_jixu2": "虚实难辨，方迷敌方之心！",
	"#xinfu_guolun1": "品过是非，讨评好坏。",
	"#xinfu_guolun2": "若有天下太平时，必讨四海之内才。",
	"#xinfu_songsang1": "送丧至东吴，使命已完。",
	"#xinfu_songsang2": "送丧虽至，吾与孝则得相交。",
	"#re_jsp_pangtong:die": "我终究……不得东吴赏识……",
	"#xinfu_zhanji1": "公瑾安全至吴，心安之。",
	"#xinfu_zhanji2": "功曹之恩，吾必有展骥之机。",
};

export const characterTitle = {
	re_jsp_pangtong: "南州士冠",
};

export const characterIntro = {
	re_jsp_pangtong: "庞统，字士元，襄阳（治今湖北襄阳）人。三国时刘备帐下谋士，官拜军师中郎将。才智与诸葛亮齐名，人称“凤雏”。在进围雒县时，统率众攻城，不幸被流矢击中去世，时年三十六岁。追赐统为关内侯，谥曰靖侯。庞统死后，葬于落凤庞统墓坡。",
};

export const rank = "b";

export const rarity = "rare";
