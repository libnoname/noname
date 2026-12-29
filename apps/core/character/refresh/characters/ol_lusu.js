import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_lusu: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["olhaoshi", "oldimeng"],
	},
};

export const skill = {
	//鲁肃
	olhaoshi: {
		audio: 2,
		trigger: { player: "phaseDrawBegin2" },
		filter(event, player) {
			return !event.numFixed;
		},
		check(event, player) {
			return (
				player.countCards("h") + 2 + event.num <= 5 ||
				game.hasPlayer(function (target) {
					return (
						player !== target &&
						!game.hasPlayer(function (current) {
							return current !== player && current !== target && current.countCards("h") < target.countCards("h");
						}) &&
						get.attitude(player, target) > 0
					);
				})
			);
		},
		async content(event, trigger, player) {
			trigger.num += 2;
			player.addTempSkill("olhaoshi_give", "phaseDrawAfter");
		},
		subSkill: {
			give: {
				trigger: { player: "phaseDrawEnd" },
				forced: true,
				charlotte: true,
				popup: false,
				filter(event, player) {
					return player.countCards("h") > 5;
				},
				async content(event, trigger, player) {
					let result;

					// step 0
					var targets = game.filterPlayer(function (target) {
							return (
								target != player &&
								!game.hasPlayer(function (current) {
									return current != player && current != target && current.countCards("h") < target.countCards("h");
								})
							);
						}),
						num = Math.floor(player.countCards("h") / 2);
					result = await player
						.chooseCardTarget({
							position: "h",
							filterCard: true,
							filterTarget(card, player, target) {
								return _status.event.targets.includes(target);
							},
							targets: targets,
							selectTarget: targets.length == 1 ? -1 : 1,
							selectCard: num,
							prompt: "将" + get.cnNumber(num) + "张手牌交给一名手牌数最少的其他角色",
							forced: true,
							ai1(card) {
								var goon = false,
									player = _status.event.player;
								for (var i of _status.event.targets) {
									if (get.attitude(i, player) > 0 && get.attitude(player, i) > 0) {
										goon = true;
									}
									break;
								}
								if (goon) {
									if (
										!player.hasValueTarget(card) ||
										(card.name == "sha" &&
											player.countCards("h", function (cardx) {
												return cardx.name == "sha" && !ui.selected.cards.includes(cardx);
											}) > player.getCardUsable("sha"))
									) {
										return 2;
									}
									return Math.max(2, get.value(card) / 4);
								}
								return 1 / Math.max(1, get.value(card));
							},
							ai2(target) {
								return get.attitude(_status.event.player, target);
							},
						})
						.forResult();

					// step 1
					if (result.bool) {
						var target = result.targets[0];
						player.line(target, "green");
						player.give(result.cards, target);
						player.markAuto("olhaoshi_help", [target]);
						player.addTempSkill("olhaoshi_help", { player: "phaseBeginStart" });
					}
				},
			},
			help: {
				trigger: { target: "useCardToTargeted" },
				direct: true,
				charlotte: true,
				onremove: true,
				filter(event, player) {
					if (!player.storage.olhaoshi_help || !player.storage.olhaoshi_help.length) {
						return false;
					}
					if (event.card.name != "sha" && get.type(event.card) != "trick") {
						return false;
					}
					for (var i of player.storage.olhaoshi_help) {
						if (i.countCards("h") > 0) {
							return true;
						}
					}
					return false;
				},
				async content(event, trigger, player) {
					let result;
					let targets = event.targets;
					let target = event.target;

					while (true) {
						// step 0
						if (!targets) {
							targets = player.storage.olhaoshi_help.slice(0).sortBySeat();
						}
						if (!targets.length) break;

						target = targets.shift();
						result = await target
							.chooseCard("h", "好施：是否将一张手牌交给" + get.translation(player) + "？")
							.set("ai", function (card) {
								var player = _status.event.player,
									target = _status.event.getTrigger().player;
								if (!_status.event.goon) {
									if (get.value(card, player) < 0 || get.value(card, target) < 0) {
										return 1;
									}
									return 0;
								}
								var cardx = _status.event.getTrigger().card;
								if (card.name == "shan" && get.tag(cardx, "respondShan") && target.countCards("h", "shan") < player.countCards("h", "shan")) {
									return 2;
								}
								if (card.name == "sha" && (cardx.name == "juedou" || (get.tag(card, "respondSha") && target.countCards("h", "sha") < player.countCards("h", "sha")))) {
									return 2;
								}
								if (get.value(card, target) > get.value(card, player) || target.getUseValue(card) > player.getUseValue(card)) {
									return 1;
								}
								if (player.hasSkillTag("noh")) {
									return 0.5 / Math.max(1, get.value(card, player));
								}
								return 0;
							})
							.set("goon", get.attitude(target, player) > 0)
							.forResult();

						// step 1
						if (result.bool) {
							target.logSkill("olhaoshi_help", player);
							target.give(result.cards, player);
						}
					}
				},
			},
		},
	},
	oldimeng: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return game.hasPlayer(current => lib.skill.oldimeng.filterTarget(null, player, current));
		},
		selectTarget: 2,
		complexTarget: true,
		filterTarget(card, player, target) {
			if (target == player) {
				return false;
			}
			var ps = player.countCards("he");
			if (!ui.selected.targets.length) {
				var hs = target.countCards("h");
				return game.hasPlayer(function (current) {
					if (current == player || current == target) {
						return false;
					}
					var cs = current.countCards("h");
					return (hs > 0 || cs > 0) && Math.abs(hs - cs) <= ps;
				});
			}
			var current = ui.selected.targets[0],
				hs = target.countCards("h"),
				cs = current.countCards("h");
			return (hs > 0 || cs > 0) && Math.abs(hs - cs) <= ps;
		},
		multitarget: true,
		multiline: true,
		async content(event, trigger, player) {
			const { targets } = event;
			await targets[0].swapHandcards(targets[1]);
			player.addTempSkill("oldimeng_discard", "phaseUseAfter");
			player.markAuto("oldimeng_discard", [targets]);
		},
		ai: {
			threaten: 4.5,
			pretao: true,
			nokeep: true,
			order: 1,
			expose: 0.2,
			result: {
				target(player, target) {
					if (!ui.selected.targets.length) {
						return -Math.sqrt(target.countCards("h"));
					}
					var h1 = ui.selected.targets[0].getCards("h"),
						h2 = target.getCards("h");
					if (h2.length > h1.length) {
						return 0;
					}
					var delval = get.value(h2, target) - get.value(h1, ui.selected.targets[0]);
					if (delval >= 0) {
						return 0;
					}
					return -delval * (h1.length - h2.length);
				},
			},
		},
		subSkill: {
			discard: {
				audio: "oldimeng",
				trigger: { player: "phaseUseEnd" },
				forced: true,
				charlotte: true,
				onremove: true,
				filter(event, player) {
					return player.countCards("he") > 0;
				},
				async content(event, trigger, player) {
					for (let targets of player.getStorage("oldimeng_discard")) {
						if (targets.length < 2) {
							continue;
						}
						const num = Math.abs(targets[0].countCards("h") - targets[1].countCards("h"));
						if (num > 0 && player.countCards("he") > 0) {
							await player.chooseToDiscard("he", true, num);
						}
					}
				},
			},
		},
	},
};

export const translate = {
	ol_lusu: "界鲁肃",
	ol_lusu_prefix: "界",
	olhaoshi: "好施",
	olhaoshi_info: "摸牌阶段开始时，你可以多摸两张牌。然后摸牌阶段结束时，若你的手牌数大于5，则你将手牌数的一半（向下取整）交给一名手牌最少其他角色并获得如下效果直到你下回合开始：当你成为【杀】或普通锦囊牌的目标后，其可以交给你一张手牌。",
	oldimeng: "缔盟",
	oldimeng_info: "出牌阶段限一次，你可令两名手牌数之差不大于你牌数的其他角色交换手牌。若如此做，此阶段结束时，你弃置X张牌（X为这两名角色手牌数之差）。",
	"#olhaoshi1": "仗义疏财，深得人心。",
	"#olhaoshi2": "招聚少年，给其衣食。",
	"#oldimeng1": "深知其奇，相与亲结。",
	"#oldimeng2": "同盟之人，言归于好。",
	"#ol_lusu:die": "一生为国，纵死无憾……",
};

export const characterTitle = {
	ol_lusu: "股肱腹心",
};

export const rank = "bp";

export const rarity = "epic";
