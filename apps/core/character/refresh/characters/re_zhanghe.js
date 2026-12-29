import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_zhanghe: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["reqiaobian"],
	},
};

export const skill = {
	//OL界张郃
	reqiaobian: {
		audio: 2,
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		forced: true,
		locked: false,
		filter(event, player) {
			return event.name != "phase" || game.phaseNumber == 0;
		},
		async content(event, trigger, player) {
			player.addMark("reqiaobian", 2);
			await game.delayx();
		},
		marktext: "变",
		intro: {
			name2: "变",
			content(storage, player) {
				var str = "共有" + (storage || 0) + "个标记";
				if (player.storage.reqiaobian_jieshu) {
					str = "<li>" + str + "<br><li>已记录手牌数：" + get.translation(player.storage.reqiaobian_jieshu);
				}
				return str;
			},
		},
		group: ["reqiaobian_judge", "reqiaobian_draw", "reqiaobian_use", "reqiaobian_discard", "reqiaobian_jieshu"],
		subSkill: {
			judge: {
				audio: "reqiaobian",
				trigger: { player: "phaseJudgeBefore" },
				direct: true,
				filter(event, player) {
					return player.hasMark("reqiaobian") || player.hasCard(card => lib.filter.cardDiscardable(card, player, "reqiaobian_judge"), "he");
				},
				check(event, player) {
					return player.hasCard(function (card) {
						return (
							get.effect(
								player,
								{
									name: card.viewAs || card.name,
									cards: [card],
								},
								player,
								player
							) < 0
						);
					}, "j");
				},
				async content(event, trigger, player) {
					let result;

					// step 0
					var choices = [];
					if (player.hasMark("reqiaobian")) {
						choices.push("弃置标记");
					}
					if (player.hasCard(card => lib.filter.cardDiscardable(card, player, "reqiaobian_judge"), "he")) {
						choices.push("弃置牌");
					}
					choices.push("cancel2");
					result = await player
						.chooseControl(choices)
						.set("prompt", "巧变：是否跳过判定阶段？")
						.set("ai", function () {
							var evt = _status.event;
							if (lib.skill[evt.getParent().name].check(evt.getTrigger(), evt.player)) {
								return 0;
							}
							return "cancel2";
						})
						.forResult();

					// step 1
					if (result.control != "cancel2") {
						if (result.control == "弃置牌") {
							const discardResult = await player.chooseToDiscard("he", true).forResult();
							discardResult.logSkill = event.name;
						} else {
							player.logSkill(event.name);
							player.removeMark("reqiaobian", 1);
						}

						// step 2
						trigger.cancel();
					}
				},
			},
			draw: {
				audio: "reqiaobian",
				trigger: { player: "phaseDrawBefore" },
				direct: true,
				filter(event, player) {
					return player.hasMark("reqiaobian") || player.hasCard(card => lib.filter.cardDiscardable(card, player, "reqiaobian_judge"), "he");
				},
				check(event, player) {
					return (
						game.countPlayer(function (current) {
							if (current == player || current.countGainableCards(player, "h") == 0) {
								return false;
							}
							var att = get.attitude(player, current);
							if (current.hasSkill("tuntian")) {
								return att > 0;
							}
							return att < 1;
						}) > 1
					);
				},
				async content(event, trigger, player) {
					let result;

					// step 0
					var choices = [];
					if (player.hasMark("reqiaobian")) {
						choices.push("弃置标记");
					}
					if (player.hasCard(card => lib.filter.cardDiscardable(card, player, "reqiaobian_draw"), "he")) {
						choices.push("弃置牌");
					}
					choices.push("cancel2");
					result = await player
						.chooseControl(choices)
						.set("prompt", "巧变：是否跳过摸牌阶段？")
						.set("ai", function () {
							var evt = _status.event;
							if (lib.skill[evt.getParent().name].check(evt.getTrigger(), evt.player)) {
								return 0;
							}
							return "cancel2";
						})
						.forResult();

					// step 1
					if (result.control != "cancel2") {
						if (result.control == "弃置牌") {
							const discardResult = await player.chooseToDiscard("he", true).forResult();
							discardResult.logSkill = event.name;
						} else {
							player.logSkill(event.name);
							player.removeMark("reqiaobian", 1);
						}

						// step 2
						trigger.cancel();
						if (game.hasPlayer(current => current.countGainableCards(player, "h") > 0)) {
							result = await player
								.chooseTarget("是否获得至多两名其他角色的各一张手牌？", [1, 2], function (card, player, target) {
									return target != player && target.countGainableCards(player, "h") > 0;
								})
								.set("ai", function (target) {
									var att = get.attitude(_status.event.player, target);
									if (target.hasSkill("tuntian")) {
										return att / 10;
									}
									return 1 - att;
								})
								.forResult();

							// step 3
							if (result.bool) {
								var targets = result.targets.sortBySeat();
								player.line(targets, "green");
								await player.gainMultiple(targets).forResult();
							}
						}
					}
				},
			},
			use: {
				audio: "reqiaobian",
				trigger: { player: "phaseUseBefore" },
				direct: true,
				filter(event, player) {
					return player.hasMark("reqiaobian") || player.hasCard(card => lib.filter.cardDiscardable(card, player, "reqiaobian_judge"), "he");
				},
				check(event, player) {
					if (
						player.countCards("h", function (card) {
							return player.hasValueTarget(card, null, true);
						}) > 1
					) {
						return false;
					}
					return game.hasPlayer(function (current) {
						var att = get.sgn(get.attitude(player, current));
						if (att != 0) {
							var es = current.getCards("e");
							for (var i = 0; i < es.length; i++) {
								if (
									game.hasPlayer(function (current2) {
										if (get.sgn(get.value(es[i], current)) != -att || get.value(es[i], current) < 5) {
											return false;
										}
										var att2 = get.sgn(get.attitude(player, current2));
										if (att == att2 || att2 != get.sgn(get.effect(current2, es[i], player, current2))) {
											return false;
										}
										return current != current2 && !current2.isMin() && current2.canEquip(es[i]);
									})
								) {
									return true;
								}
							}
						}
						if (att > 0) {
							var js = current.getCards("j", function (card) {
								return (
									get.effect(
										current,
										{
											name: card.viewAs || card.name,
											cards: [card],
										},
										current,
										current
									) < -2
								);
							});
							for (var i = 0; i < js.length; i++) {
								if (
									game.hasPlayer(function (current2) {
										var att2 = get.attitude(player, current2);
										if (att2 >= 0) {
											return false;
										}
										return current != current2 && current2.canAddJudge(js[i]);
									})
								) {
									return true;
								}
							}
						}
					});
				},
				async content(event, trigger, player) {
					let result;

					// step 0
					var choices = [];
					if (player.hasMark("reqiaobian")) {
						choices.push("弃置标记");
					}
					if (player.hasCard(card => lib.filter.cardDiscardable(card, player, "reqiaobian_use"), "he")) {
						choices.push("弃置牌");
					}
					choices.push("cancel2");
					result = await player
						.chooseControl(choices)
						.set("prompt", "巧变：是否跳过出牌阶段？")
						.set("ai", function () {
							var evt = _status.event;
							if (lib.skill[evt.getParent().name].check(evt.getTrigger(), evt.player)) {
								return 0;
							}
							return "cancel2";
						})
						.forResult();

					// step 1
					if (result.control != "cancel2") {
						if (result.control == "弃置牌") {
							const discardResult = await player.chooseToDiscard("he", true).forResult();
							discardResult.logSkill = event.name;
						} else {
							player.logSkill(event.name);
							player.removeMark("reqiaobian", 1);
						}

						// step 2
						trigger.cancel();
						await player.moveCard().forResult();
					}
				},
			},
			discard: {
				audio: "reqiaobian",
				trigger: { player: "phaseDiscardBefore" },
				direct: true,
				filter(event, player) {
					return player.hasMark("reqiaobian") || player.hasCard(card => lib.filter.cardDiscardable(card, player, "reqiaobian_judge"), "he");
				},
				check(event, player) {
					return player.needsToDiscard();
				},
				async content(event, trigger, player) {
					let result;

					// step 0
					var choices = [];
					if (player.hasMark("reqiaobian")) {
						choices.push("弃置标记");
					}
					if (player.hasCard(card => lib.filter.cardDiscardable(card, player, "reqiaobian_discard"), "he")) {
						choices.push("弃置牌");
					}
					choices.push("cancel2");
					result = await player
						.chooseControl(choices)
						.set("prompt", "巧变：是否跳过弃牌阶段？")
						.set("ai", function () {
							var evt = _status.event;
							if (lib.skill[evt.getParent().name].check(evt.getTrigger(), evt.player)) {
								return 0;
							}
							return "cancel2";
						})
						.forResult();

					// step 1
					if (result.control != "cancel2") {
						if (result.control == "弃置牌") {
							const discardResult = await player.chooseToDiscard("he", true).forResult();
							discardResult.logSkill = event.name;
						} else {
							player.logSkill(event.name);
							player.removeMark("reqiaobian", 1);
						}

						// step 2
						trigger.cancel();
					}
				},
			},
			jieshu: {
				audio: "reqiaobian",
				trigger: { player: "phaseJieshuBegin" },
				forced: true,
				filter(event, player) {
					return !player.getStorage("reqiaobian_jieshu").includes(player.countCards("h"));
				},
				async content(event, trigger, player) {
					player.addMark("reqiaobian", 1);
					player.markAuto("reqiaobian_jieshu", [player.countCards("h")]);
					player.storage.reqiaobian_jieshu.sort();
				},
			},
		},
	},
};

export const translate = {
	re_zhanghe: "界张郃",
	re_zhanghe_prefix: "界",
	reqiaobian: "巧变",
	reqiaobian_info: "①游戏开始时，你获得两枚“变”。②判定阶段开始时，你可弃置一张牌或一枚“变”并跳过此阶段。③摸牌阶段开始时，你可弃置一张牌或一枚“变”并跳过此阶段，然后可以获得至多两名其他角色的各一张手牌。④出牌阶段开始时，你可弃置一张牌或一枚“变”并跳过此阶段，然后你可以移动场上的一张牌。⑤弃牌阶段开始时，你可弃置一张牌或一枚“变”并跳过此阶段。⑥结束阶段，若你的〖巧变⑥〗记录中不包含你的手牌数，则你获得一枚“变”并记录你的手牌数。",
	"#reqiaobian1": "顺势而变，则胜矣。",
	"#reqiaobian2": "万物变化，固无休息。",
	"#re_zhanghe:die": "何处之流矢……",
};

export const characterTitle = {
	re_zhanghe: "识变善营",
};

export const rank = "b";

export const rarity = "rare";
