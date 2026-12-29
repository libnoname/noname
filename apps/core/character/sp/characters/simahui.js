import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	simahui: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["jianjie", "xinfu_chenghao", "xinfu_yinshi"],
		names: "司马|徽",
	},
};

export const skill = {
	xinfu_jianjie: { audio: 3 },
	jianjie: {
		group: ["jianjie_use", "jianjie_die"],
		derivation: ["jianjie_huoji", "jianjie_lianhuan", "jianjie_yeyan"],
		audio: "xinfu_jianjie",
		trigger: {
			player: "phaseZhunbeiBegin",
		},
		forced: true,
		locked: false,
		filter(event, player) {
			return player.phaseNumber <= 1 && game.hasPlayer(current => current != player);
		},
		logAudio: () => ["xinfu_jianjie1.mp3", "xinfu_jianjie2.mp3"],
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget("荐杰：选择一名其他角色获得“龙印”", lib.filter.notMe, true)
				.set("ai", target => {
					return get.attitude(get.player(), target);
				})
				.forResult();
			if (result.bool) {
				const target = result.targets[0];
				player.line(target, "fire");
				lib.skill.jianjie.addMark("huoji", player, target);
				event.target = target;
				await game.delayx();
			} else {
				event.finish();
				return;
			}
			if (
				game.hasPlayer(current => {
					return current != player && current != event.target;
				})
			) {
				const result2 = await player
					.chooseTarget(
						"荐杰：选择一名其他角色获得“凤印”",
						function (card, player, target) {
							return target != player && target != _status.event.getParent().target;
						},
						true
					)
					.set("ai", target => {
						return get.attitude(get.player(), target);
					})
					.forResult();
				if (result2.bool) {
					const target = result2.targets[0];
					player.line(target, "thunder");
					lib.skill.jianjie.addMark("lianhuan", player, target);
					await game.delayx();
				}
			} else {
				event.finish();
			}
		},
		ai: {
			threaten: 3,
		},
		hasMark: (mark, player, target) => {
			if (!target) {
				return player.getStorage("jianjie_" + mark).length > 0;
			}
			return target.getStorage("jianjie_" + mark).includes(player);
		},
		addMark: (mark, player, target) => {
			mark = "jianjie_" + mark;
			target.addAdditionalSkill(`${mark}_${player.playerid}`, mark);
			target.markAuto(mark, [player]);
			game.log(player, "令", target, "获得了", `#g“${mark == "jianjie_huoji" ? "龙印" : "凤印"}”`);
		},
		removeMark: (mark, player, target, log) => {
			if (lib.skill.jianjie.hasMark(mark, player, target, log)) {
				mark = "jianjie_" + mark;
				target.removeAdditionalSkill(`${mark}_${player.playerid}`);
				target.unmarkAuto(mark, [player]);
				if (log) {
					game.log(target, "移去了", player, "给予的", `#g“${mark == "jianjie_huoji" ? "龙印" : "凤印"}”`);
				} else {
					game.log(player, "移去了", target, "的", `#g“${mark == "jianjie_huoji" ? "龙印" : "凤印"}”`);
				}
			}
		},
		subSkill: {
			use: {
				audio: ["xinfu_jianjie1.mp3", "xinfu_jianjie2.mp3"],
				enable: "phaseUse",
				usable: 1,
				filter(event, player) {
					if (player.phaseNumber <= 1) {
						return false;
					}
					const skill = lib.skill.jianjie;
					return game.hasPlayer(function (current) {
						return skill.hasMark("huoji", player, current) || skill.hasMark("lianhuan", player, current);
					});
				},
				filterTarget(card, player, target) {
					if (ui.selected.targets.length == 0) {
						const skill = lib.skill.jianjie;
						return skill.hasMark("huoji", player, target) || skill.hasMark("lianhuan", player, target);
					}
					return true;
				},
				selectTarget: 2,
				complexSelect: true,
				complexTarget: true,
				multitarget: true,
				prompt: "移动场上的“龙印”或“凤印”",
				targetprompt: ["失去印", "获得印"],
				async content(event, trigger, player) {
					const { targets } = event;
					const skill = lib.skill.jianjie;
					const bool1 = skill.hasMark("huoji", player, targets[0]),
						bool2 = skill.hasMark("lianhuan", player, targets[0]);
					let result;
					if (bool1 && bool2) {
						result = await player.chooseControl("龙印", "凤印").set("prompt", "选择要移动的“印”").forResult();
					} else {
						event._result = { control: bool1 ? "龙印" : "凤印" };
						result = event._result;
					}
					const mark = result.control == "龙印" ? "huoji" : "lianhuan";
					skill.removeMark(mark, player, targets[0]);
					skill.addMark(mark, player, targets[1]);
					if (skill.hasMark("huoji", player, targets[1]) && skill.hasMark("lianhuan", player, targets[1])) {
						game.broadcastAll(function () {
							if (lib.config.background_speak) {
								game.playAudio("skill", "xinfu_jianjie3");
							}
						});
					}
					await game.delayx();
				},
				ai: {
					order: 8,
					result: {
						target(player, target) {
							if (ui.selected.targets.length == 0) {
								return get.attitude(player, target) < 0 ? -999 : -3;
							} else {
								return target.countCards("h") + 1;
							}
						},
					},
					expose: 0.4,
				},
			},
			die: {
				audio: "xinfu_jianjie",
				trigger: { global: "die" },
				filter(event, player) {
					const skill = lib.skill.jianjie;
					return skill.hasMark("huoji", player, event.player) || skill.hasMark("lianhuan", player, event.player);
				},
				forced: true,
				logTarget: "player",
				logAudio: () => ["xinfu_jianjie1.mp3", "xinfu_jianjie2.mp3"],
				async content(event, trigger, player) {
					let result;
					if (lib.skill.jianjie.hasMark("huoji", player, trigger.player)) {
						result = await player
							.chooseTarget("荐杰：选择一名角色获得“龙印”", true)
							.set("ai", target => {
								return get.attitude(get.player(), target);
							})
							.forResult();
						if (result.bool) {
							const target = result.targets[0];
							player.line(target, "fire");
							lib.skill.jianjie.addMark("huoji", player, target);
							if (lib.skill.jianjie.hasMark("huoji", player, target) && lib.skill.jianjie.hasMark("lianhuan", player, target)) {
								game.broadcastAll(function () {
									if (lib.config.background_speak) {
										game.playAudio("skill", "xinfu_jianjie3");
									}
								});
							}
							await game.delayx();
						} else {
							event.finish();
							return;
						}
					}
					if (lib.skill.jianjie.hasMark("lianhuan", player, trigger.player)) {
						result = await player
							.chooseTarget("荐杰：选择一名角色获得“凤印”", true)
							.set("ai", target => {
								return get.attitude(get.player(), target);
							})
							.forResult();
						if (result.bool) {
							const target = result.targets[0];
							player.line(target, "thunder");
							lib.skill.jianjie.addMark("lianhuan", player, target);
							if (lib.skill.jianjie.hasMark("huoji", player, target) && lib.skill.jianjie.hasMark("lianhuan", player, target)) {
								game.broadcastAll(function () {
									if (lib.config.background_speak) {
										game.playAudio("skill", "xinfu_jianjie3");
									}
								});
							}
							await game.delayx();
						}
					} else {
						event.finish();
					}
				},
			},
			huoji: {
				audio: "huoji",
				marktext: "龙",
				intro: {
					name: "龙印",
					content: "<li>出牌阶段限三次。你可以将一张红色牌当作【火攻】使用，且你以此法使用【火攻】的作用效果改为“目标角色随机展示一张手牌A，然后你可以弃置一张与A颜色相同的牌，对目标造成1点火属性伤害”。<br><li>若你同时拥有“凤印”，则你视为拥有技能〖业炎〗。（发动〖业炎〗时，弃置所有“龙印”和“凤印”）",
				},
				inherit: "rehuoji",
				usable: 3,
				charlotte: true,
				viewAsFilter(player) {
					const storage = player.getStorage("jianjie_huoji");
					if (
						!storage.some(source => {
							return source.isIn() && source.hasSkill("jianjie");
						})
					) {
						return false;
					}
					return player.hasCard(card => get.color(card) == "red", "she");
				},
				group: ["jianjie_yeyan", "jianjie_huoji_effect"],
			},
			huoji_effect: {
				trigger: { player: "huogongBegin" },
				forced: true,
				popup: false,
				charlotte: true,
				filter(event, player) {
					return event.skill == "jianjie_huoji";
				},
				async content(event, trigger, player) {
					trigger.setContent(lib.skill.olhuoji.huogongContent);
				},
			},
			lianhuan: {
				audio: "lianhuan",
				marktext: "凤",
				intro: {
					name: "凤印",
					content: "<li>出牌阶段限三次。你可以将一张♣牌当作【铁索连环】使用或重铸，且你以此法使用【铁索连环】的目标数上限+1。<br><li>若你同时拥有“龙印”，则你视为拥有技能〖业炎〗。（发动〖业炎〗时，弃置所有“龙印”和“凤印”）",
				},
				charlotte: true,
				usable: 3,
				filter(event, player) {
					const storage = player.getStorage("jianjie_lianhuan");
					if (
						!storage.some(source => {
							return source.isIn() && source.hasSkill("jianjie");
						})
					) {
						return false;
					}
					if (!player.hasCard(card => get.suit(card) == "club", "she")) {
						return false;
					}
					return event.type == "phase" || event.filterCard({ name: "tiesuo" }, player, event);
				},
				hiddenCard(player, name) {
					return name == "tiesuo" && player.hasCard(card => get.suit(card) == "club", "she");
				},
				position: "hes",
				inherit: "lianhuan",
				group: ["jianjie_yeyan", "jianjie_lianhuan_effect"],
			},
			lianhuan_effect: {
				trigger: { player: "useCard2" },
				filter(event, player) {
					if (event.skill != "jianjie_lianhuan") {
						return false;
					}
					var info = get.info(event.card);
					if (info.allowMultiple == false) {
						return false;
					}
					if (event.targets && !info.multitarget) {
						if (
							game.hasPlayer(current => {
								return !event.targets.includes(current) && lib.filter.targetEnabled2(event.card, player, current);
							})
						) {
							return true;
						}
					}
					return false;
				},
				charlotte: true,
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const result = await player
						.chooseTarget("是否为" + get.translation(trigger.card) + "额外指定一个目标？", (card, player, target) => {
							return !_status.event.sourcex.includes(target) && lib.filter.targetEnabled2(_status.event.card, player, target);
						})
						.set("sourcex", trigger.targets)
						.set("ai", function (target) {
							var player = _status.event.player;
							return get.effect(target, _status.event.card, player, player);
						})
						.set("card", trigger.card)
						.forResult();
					if (result.bool) {
						if (!event.isMine() && !event.isOnline()) {
							await game.delayex();
						}
						const targets = result.targets;
						player.line(targets, "thunder");
						trigger.targets.addArray(targets);
						game.log(targets, "也成为了", trigger.card, "的目标");
					} else {
						event.finish();
					}
				},
			},
			yeyan: {
				audio: "yeyan",
				inherit: "yeyan",
				filter(event, player) {
					const huoji = player.getStorage("jianjie_huoji"),
						lianhuan = player.getStorage("jianjie_lianhuan");
					return (
						huoji.length > 0 &&
						lianhuan.some(source => {
							return huoji.includes(source) && source.isIn() && source.hasSkill("jianjie");
						})
					);
				},
				async contentBefore(event, trigger, player) {
					player.awakenSkill(event.skill);
					const skill = lib.skill.jianjie;
					const huoji = player.getStorage("jianjie_huoji").slice(0);
					const lianhuan = player.getStorage("jianjie_lianhuan").slice(0);
					huoji.forEach(source => {
						skill.removeMark("huoji", source, player, true);
					});
					lianhuan.forEach(source => {
						skill.removeMark("lianhuan", source, player, true);
					});
				},
			},
		},
	},
	xinfu_yinshi: {
		audio: 2,
		trigger: { player: "damageBegin4" },
		forced: true,
		filter(event, player) {
			const skill = lib.skill.jianjie;
			if (skill.hasMark("huoji", player) || skill.hasMark("lianhuan", player)) {
				return false;
			}
			if (!player.hasEmptySlot(2)) {
				return false;
			}
			if (event.hasNature()) {
				return true;
			}
			return get.type(event.card, "trick") == "trick";
		},
		async content(event, trigger, player) {
			trigger.cancel();
		},
		ai: {
			notrick: true,
			nofire: true,
			nothunder: true,
			effect: {
				target(card, player, target, current) {
					const skill = lib.skill.jianjie;
					if (skill.hasMark("huoji", target) || skill.hasMark("lianhuan", target)) {
						return false;
					}
					if (player == target && get.subtype(card) == "equip2") {
						if (get.equipValue(card) <= 8) {
							return 0;
						}
					}
					if (!target.hasEmptySlot(2)) {
						return;
					}
					if (get.tag(card, "natureDamage")) {
						return "zeroplayertarget";
					}
					if (get.type(card) == "trick" && get.tag(card, "damage")) {
						return "zeroplayertarget";
					}
				},
			},
		},
	},
	xinfu_chenghao: {
		audio: 2,
		trigger: {
			global: "damageEnd",
		},
		filter(event, player) {
			return event.lianhuanable == true && event.player.isIn();
		},
		frequent: true,
		async content(event, trigger, player) {
			event.cards = game.cardsGotoOrdering(
				get.cards(
					game.countPlayer(function (current) {
						return current.isLinked();
					}) + 1
				)
			).cards;
			if (_status.connectMode) {
				game.broadcastAll(function () {
					_status.noclearcountdown = true;
				});
			}
			event.given_map = {};
			while (true) {
				let result;
				if (event.cards.length > 1) {
					result = await player
						.chooseCardButton("称好：请选择要分配的牌", true, event.cards, [1, event.cards.length])
						.set("ai", function (button) {
							if (ui.selected.buttons.length == 0) {
								return 1;
							}
							return 0;
						})
						.forResult();
				} else if (event.cards.length == 1) {
					event._result = { links: event.cards.slice(0), bool: true };
					result = event._result;
				} else {
					event.finish();
					return;
				}
				if (result.bool) {
					event.cards.removeArray(result.links);
					event.togive = result.links.slice(0);
					result = await player
						.chooseTarget("选择一名角色获得" + get.translation(result.links), true)
						.set("ai", function (target) {
							var att = get.attitude(_status.event.player, target);
							if (_status.event.enemy) {
								return -att;
							} else if (att > 0) {
								return att / (1 + target.countCards("h"));
							} else {
								return att / 100;
							}
						})
						.set("enemy", get.value(event.togive[0], player, "raw") < 0)
						.forResult();
				}
				if (result.targets.length) {
					const id = result.targets[0].playerid,
						map = event.given_map;
					if (!map[id]) {
						map[id] = [];
					}
					map[id].addArray(event.togive);
				}
				if (event.cards.length <= 0) {
					break;
				}
			}
			if (_status.connectMode) {
				game.broadcastAll(function () {
					delete _status.noclearcountdown;
					game.stopCountChoose();
				});
			}
			const list = [];
			for (const i in event.given_map) {
				const source = (_status.connectMode ? lib.playerOL : game.playerMap)[i];
				player.line(source, "green");
				list.push([source, event.given_map[i]]);
			}
			await game
				.loseAsync({
					gain_list: list,
					giver: player,
					animate: "draw",
				})
				.setContent("gaincardMultiple");
		},
	},
};

export const translate = {
	xinfu_jianjie: "荐杰",
	jianjie: "荐杰",
	jianjie_info: `①你的第一个准备阶段开始时，你令一名其他角色获得“龙印”，然后令另一名其他角色获得“凤印”。②出牌阶段限一次。若当前回合不是你的第一个回合，则你可以移动场上的“龙印”或“凤印”。③拥有“龙印”或“凤印”的其他角色死亡时，你转移该角色的“龙印”和“凤印”。④拥有“龙印”/“凤印”的角色视为拥有${get.poptip("jianjie_huoji")}/${get.poptip("jianjie_lianhuan")}，且同时拥有这两种标记的角色视为拥有${get.poptip("jianjie_yeyan")}。`,
	jianjie_huoji: "火计",
	jianjie_huoji_effect: "火计",
	jianjie_huoji_info: "出牌阶段限三次。你可以将一张红色牌当作【火攻】使用，且你以此法使用【火攻】的作用效果改为“目标角色随机展示一张手牌A，然后你可以弃置一张与A颜色相同的牌，对目标造成1点火属性伤害”。",
	jianjie_lianhuan: "连环",
	jianjie_lianhuan_effect: "连环",
	jianjie_lianhuan_info: "出牌阶段限三次。你可以将一张♣牌当作【铁索连环】使用或重铸，且你以此法使用【铁索连环】的目标数上限+1。",
	jianjie_yeyan: "业炎",
	jianjie_yeyan_info: "限定技，出牌阶段，你可以移去你所有的“龙印”和“凤印”，对一至三名角色造成至多共3点火焰伤害（你可以任意分配每名目标角色受到的伤害点数），若你将对一名角色分配2点或更多的火焰伤害，你须先弃置四张不同花色的手牌再失去3点体力。",
	xinfu_yinshi: "隐士",
	xinfu_yinshi_info: "锁定技，若你没有“龙印”和“凤印”且防具栏为空，则当你受到属性伤害或锦囊牌造成的伤害时，防止此伤害。",
	xinfu_chenghao: "称好",
	xinfu_chenghao_info: "当一名角色受到属性伤害后，若其存活且其武将牌横置且是伤害传导的起点，则你可以观看牌堆顶的X张牌并分配给任意角色（X为横置的角色数量且包含该角色）。",
	jianjie_faq: "关于龙凤印",
	jianjie_faq_info: `龙印效果：视为拥有${get.poptip("jianjie_huoji")}。凤印效果：视为拥有${get.poptip("jianjie_lianhuan")}。（均一回合限使用三次） 龙凤印齐全：视为拥有${get.poptip("jianjie_yeyan")}，${get.poptip("jianjie_yeyan")}发动后移除龙凤印。`,
	simahui: "司马徽",
	"#xinfu_jianjie1": "卧龙凤雏，二者得一，可安天下。",
	"#xinfu_jianjie2": "公怀王佐之才，宜择人而仕。",
	"#xinfu_jianjie3": "二人齐聚，汉室可兴矣。",
	"#xinfu_chenghao1": "好，很好，非常好。",
	"#xinfu_chenghao2": "您的话也很好。",
	"#xinfu_yinshi1": "山野闲散之人，不堪世用。",
	"#xinfu_yinshi2": "我老啦，会有胜我十倍的人来帮助你。",
	"#simahui:die": "这似乎……没那么好了……",
};

export const characterTitle = {
	simahui: "水镜先生",
};

export const characterIntro = {
	simahui: "司马徽（约145—208年），字德操，颍川阳翟（今河南禹州）人。东汉末年名士，精通道学、奇门、兵法、经学。有“水镜先生”之称。 司马徽为人清雅，学识广博，有知人之明，并向刘备推荐了诸葛亮、庞统等人，受到世人的敬重。",
};

export const rank = "ap";

export const rarity = "legend";
