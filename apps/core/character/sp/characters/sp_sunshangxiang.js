import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_sunshangxiang: {
		sex: "female",
		group: "shu",
		hp: 3,
		skills: ["liangzhu", "fanxiang"],
	},
};

export const skill = {
	liangzhu: {
		audio: 2,
		trigger: { global: "recoverAfter" },
		direct: true,
		filter(event, player) {
			return event.player.isPhaseUsing();
		},
		async content(event, trigger, player) {
			let result;
			if (player == trigger.player) {
				result = await player
					.chooseControl("摸一张", "摸两张", "cancel2", function () {
						return "摸两张";
					})
					.set("prompt", get.prompt2("liangzhu"))
					.forResult();
				event.single = true;
			} else {
				result = await player
					.chooseTarget(get.prompt2("liangzhu"), function (card, player, target) {
						return target == _status.event.player || target == _status.event.target;
					})
					.set("target", trigger.player)
					.set("ai", function (target) {
						var player = _status.event.player;
						if (player == target) {
							return 1;
						}
						return get.attitude(player, target) - 1.5;
					})
					.forResult();
			}
			if (event.single) {
				if (result.control != "cancel2") {
					player.logSkill("liangzhu", player);
					if (result.control == "摸一张") {
						await player.draw();
					} else {
						await player.draw(2);
						if (!player.storage.liangzhu) {
							player.storage.liangzhu = [];
						}
						player.storage.liangzhu.add(player);
					}
				}
			} else if (result.bool) {
				const target = result.targets[0];
				player.logSkill("liangzhu", target);
				if (target == player) {
					await target.draw();
				} else {
					await target.draw(2);
					if (target.storage.liangzhu) {
						target.storage.liangzhu.add(player);
					} else {
						target.storage.liangzhu = [player];
					}
				}
			}
		},
		ai: {
			expose: 0.1,
		},
	},
	fanxiang: {
		skillAnimation: true,
		animationColor: "fire",
		audio: 2,
		juexingji: true,
		derivation: "xiaoji",
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return game.hasPlayer(function (current) {
				return current.storage.liangzhu?.includes(player) && current.isDamaged();
			});
		},
		forced: true,
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			player.gainMaxHp();
			player.recover();
			player.changeSkills(["xiaoji"], ["liangzhu"]);
		},
		ai: {
			combo: "liangzhu",
		},
	},
	mingshi: {
		audio: 2,
		trigger: { player: "damageBegin3" },
		direct: true,
		filter(event, player) {
			return event.source && event.source.hp > player.hp;
		},
		async content(event, trigger, player) {
			const next = player.chooseToDiscard(get.prompt2("mingshi"), { color: "black" });
			next.set("ai", function (card) {
				return 9 - get.value(card);
			});
			next.set("logSkill", "mingshi");
			const result = await next.forResult();
			if (result.bool) {
				trigger.num--;
			}
		},
		ai: {
			threaten: 0.8,
		},
	},
	lirang: {
		audio: 2,
		trigger: {
			player: "loseAfter",
			global: "loseAsyncAfter",
		},
		filter(event, player) {
			if (!game.hasPlayer(current => current != player)) {
				return false;
			}
			if (event.type != "discard" || event.getlx === false) {
				return false;
			}
			var evt = event.getl(player);
			if (!evt || !evt.cards2) {
				return false;
			}
			for (var i = 0; i < evt.cards2.length; i++) {
				if (get.position(evt.cards2[i]) == "d") {
					return true;
				}
			}
			return false;
		},
		async cost(event, trigger, player) {
			if (trigger.delay == false) {
				await game.delay();
			}
			const cards = trigger.getl(player)?.cards2?.filterInD("od"),
				give_map = {};
			if (_status.connectMode) {
				game.broadcastAll(function () {
					_status.noclearcountdown = true;
				});
			}
			do {
				const result =
					cards.length > 1
						? await player
								.chooseButtonTarget({
									createDialog: [`礼让：是否分配本次弃置的牌？`, cards],
									selectButton: [1, Infinity],
									cardsx: cards,
									filterTarget: lib.filter.notMe,
									ai1(button) {
										return get.value(button.link);
									},
									canHidden: true,
									ai2(target) {
										const player = get.player();
										const card = ui.selected.buttons[0].link;
										if (card) {
											return get.value(card, target) * get.attitude(player, target);
										}
										return 1;
									},
								})
								.set("allowChooseAll", true)
								.setHiddenSkill("lirang")
								.forResult()
						: await player
								.chooseTarget(`礼让：是否令一名角色获得${get.translation(cards)}？`, lib.filter.notMe)
								.set("ai", target => {
									const att = get.attitude(_status.event.player, target);
									if (_status.event.enemy) {
										return -att;
									} else if (att > 0) {
										return att / (1 + target.countCards("h"));
									} else {
										return att / 100;
									}
								})
								.setHiddenSkill("lirang")
								.set("enemy", get.value(cards[0], player, "raw") < 0)
								.forResult();
				if (result?.bool) {
					if (!result.links?.length) {
						result.links = cards.slice(0);
					}
					cards.removeArray(result.links);
					let id = result.targets[0]?.playerid;
					if (!give_map[id]) {
						give_map[id] = [];
					}
					give_map[id].addArray(result.links);
				} else {
					break;
				}
			} while (cards.length > 0);
			if (_status.connectMode) {
				game.broadcastAll(function () {
					delete _status.noclearcountdown;
					game.stopCountChoose();
				});
			}
			const targets = [],
				lose_list = [];
			for (let i in give_map) {
				let source = (_status.connectMode ? lib.playerOL : game.playerMap)[i];
				lose_list.push([source, give_map[i]]);
				targets.push(source);
			}
			event.result = {
				bool: targets.length > 0,
				targets: targets?.sortBySeat(),
				cost_data: lose_list,
			};
		},
		async content(event, trigger, player) {
			await game
				.loseAsync({
					gain_list: event.cost_data,
					giver: player,
					animate: "gain2",
				})
				.setContent("gaincardMultiple");
		},
		ai: {
			expose: 0.1,
			effect: {
				target(card, player, target, current) {
					if (target.hasFriend() && get.tag(card, "discard")) {
						if (current < 0) {
							return 0;
						}
						return [1, 1];
					}
				},
			},
		},
	},
	moukui: {
		audio: 2,
		audioname: ["sp_mushun"],
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			return event.card.name === "sha";
		},
		async cost(event, trigger, player) {
			const controls = ["draw_card"];
			if (trigger.target.countCards("he") > 0) {
				controls.push("discard_card");
			}
			controls.push("cancel2");
			const result = await player
				.chooseControl({
					prompt: get.prompt2(event.skill, trigger.target),
					controls,
					ai() {
						const trigger = get.event().getTrigger();
						const player = get.player();
						if (trigger.target.countCards("he") && get.attitude(_status.event.player, trigger.target) < 0) {
							return "discard_card";
						}
						const num = Math.min(player.getCardUsable("sha"), player.countCards("hs", i => get.name(i) === "sha") + 1);
						if (!player.hasCard(i => get.value(i) > 6 + num, "e")) {
							return "draw_card";
						}
						return "cancel2";
					},
				})
				.forResult();
			event.result = {
				bool: result.control != "cancel2",
				targets: [trigger.target],
				cost_data: result.control,
			};
		},
		async content(event, trigger, player) {
			const result = event.cost_data;
			if (result === "draw_card") {
				await player.draw();
			} else if (trigger.target.countCards("he")) {
				await player.discardPlayerCard(trigger.target, "he", true);
			}
			player.addTempSkill(event.name + "_conseq");
			player.markAuto(event.name + "_conseq", [[trigger.card, trigger.target]]);
		},
		ai: { expose: 0.1 },
		subSkill: {
			conseq: {
				charlotte: true,
				onremove: true,
				trigger: { player: "shaMiss" },
				filter(event, player) {
					if (!player.getStorage("moukui_conseq").some(([card, target]) => event.card == card && event.target == target)) {
						return false;
					}
					return player.countCards("he") > 0;
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const list = player.getStorage(event.name).filter(([card, target]) => trigger.card == card && trigger.target == target);
					player.unmarkAuto(event.name, list);
					if (!player.getStorage(event.name).length) {
						player.removeSkill(event.name);
					}
					const { target } = trigger;
					target.line(player, "green");
					await target.discardPlayerCard(player, true);
				},
			},
		},
	},
};

export const translate = {
	sp_sunshangxiang: "SP孙尚香",
	sp_sunshangxiang_prefix: "SP",
	moukui: "谋溃",
	lirang: "礼让",
	mingshi: "名士",
	liangzhu: "良助",
	fanxiang: "返乡",
	fanxiang_info: `觉醒技，准备阶段开始时，若场上有已受伤且你发动过${get.poptip("liangzhu")}的选项二的角色，则你加1点体力上限并回复1点体力，失去技能${get.poptip("liangzhu")}并获得技能${get.poptip("xiaoji")}。`,
	liangzhu_info: "当一名角色于其出牌阶段内回复体力时，你可以选择一项：1、摸一张牌；2、令该角色摸两张牌。",
	mingshi_info: "当你受到伤害时，若伤害来源的体力值大于你，你可以弃置一张黑色手牌，令伤害值-1。",
	lirang_info: "当你的牌因弃置而置入弃牌堆后，你可以将其中的任意张牌交给其他角色。",
	moukui_info: "当你使用【杀】指定目标后，你可以选择一项：摸一张牌，或弃置其一张牌。若如此做，当此【杀】被其使用【闪】抵消时，其弃置你的一张牌。",
	"#moukui1": "你的死期到了。",
	"#moukui2": "同归于尽吧。",
	"#liangzhu1": "吾愿携弩，征战沙场，助君一战！",
	"#liangzhu2": "两国结盟，你我都是一家人。",
	"#fanxiang1": "今夕一别，不知何日再见。",
	"#fanxiang2": "兄命难违，从此两别。",
	"#sp_sunshangxiang:die": "东途难归，初心难追……",
	"#mingshi1": "孔门之后，忠孝为先。",
	"#mingshi2": "名士之风，仁义高洁。",
	"#lirang1": "夫礼先王以承天之道，以治人之情。",
	"#lirang2": "谦者，德之柄也，让者，礼之逐也。",
	"#xiaoji_sp_sunshangxiang1": "弓马何须忌红妆？",
	"#xiaoji_sp_sunshangxiang2": "双剑夸巧，不让须眉！",
};

export const characterTitle = {
	sp_sunshangxiang: "梦醉良缘",
};

export const rank = "c";

export const rarity = "junk";
