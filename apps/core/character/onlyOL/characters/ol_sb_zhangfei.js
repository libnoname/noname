import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_sb_zhangfei: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["olsbjingxian", "olsbxieyong"],
	},
};

export const skill = {
	//OL谋张飞
	olsbjingxian: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			if (!player.countCards("he", card => get.type(card) != "basic")) {
				return false;
			}
			return game.hasPlayer(target => {
				if (target.hasSkill("olsbjingxian_used")) {
					return false;
				}
				return player != target;
			});
		},
		filterTarget(card, player, target) {
			if (target.hasSkill("olsbjingxian_used")) {
				return false;
			}
			return player != target;
		},
		filterCard(card) {
			return get.type(card) != "basic";
		},
		check(card) {
			const val = get.value(card);
			if (ui.selected.cards?.length) {
				const val2 = get.value(ui.selected.cards[0]);
				if (val2 < 0 && val > 0) {
					return 0;
				}
			}
			return 8 - val;
		},
		selectCard: [1, 2],
		position: "he",
		lose: false,
		discard: false,
		delay: false,
		async content(event, trigger, player) {
			const { cards, targets } = event;
			const target = targets[0];
			player.give(cards, target);
			if (event.cards.length != 2) {
				const result = await target
					.chooseButton(
						[
							"请选择一项",
							[
								[
									["draw", `你与${get.translation(player)}各摸一张牌`],
									["gain", `令${get.translation(player)}从牌堆中获得一张【杀】`],
								],
								"textbutton",
							],
						],
						true
					)
					.forResult();
				for (const i of result.links) {
					if (i == "draw") {
						await game.asyncDraw([player, target]);
					} else if (i == "gain") {
						const card = get.cardPile(function (card) {
							return card.name == "sha";
						});
						if (card) {
							await player.gain(card, "draw");
						} else {
							player.chat("不是哥们，杀呢");
						}
					}
				}
			} else {
				await game.asyncDraw([player, target]);
				const card = get.cardPile(function (card) {
					return card.name == "sha";
				});
				if (card) {
					await player.gain(card, "draw");
				} else {
					player.chat("不是哥们，杀呢");
				}
			}
			target.addTempSkill("olsbjingxian_used");
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
			},
		},
		ai: {
			order: 5,
			result: {
				player: 0,
				target(player, target) {
					const cards = ui.selected.cards;
					if (!cards?.length) {
						return 0;
					}
					return Math.sign(get.value(cards, target));
				},
			},
		},
	},
	olsbxieyong: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget: lib.filter.notMe,
		async content(event, trigger, player) {
			player.addSkill(["olsbxieyong_jiu", "olsbxieyong_buff"]);
			player.markAuto("olsbxieyong_jiu", event.targets);
			if (!player.storage.jiu) {
				player.storage.jiu = 0;
			}
			player.storage.jiu += 1;
			game.broadcastAll(function (player) {
				player.addSkill("jiu");
				if (!player.node.jiu && lib.config.jiu_effect) {
					player.node.jiu = ui.create.div(".playerjiu", player.node.avatar);
					player.node.jiu2 = ui.create.div(".playerjiu", player.node.avatar2);
				}
			}, player);
		},
		subSkill: {
			jiu: {
				charlotte: true,
				silent: true,
				trigger: {
					global: ["phaseAfter", "die"],
				},
				filter(event, player) {
					return player.getStorage("olsbxieyong_jiu").includes(event.player);
				},
				async content(event, trigger, player) {
					game.broadcastAll(function (player) {
						player.removeSkill(["olsbxieyong_jiu", "olsbxieyong_buff"]);
						player.removeSkill("jiu");
					}, player);
					game.addVideo("jiuNode", player, false);
				},
				ai: {
					jiuSustain: true,
				},
				onremove: true,
				intro: {
					content: "已选择$",
				},
			},
			buff: {
				charlotte: true,
				trigger: {
					global: "useCardAfter",
				},
				filter(event, player) {
					if (!player.getStorage("olsbxieyong_jiu").includes(event.player)) {
						return false;
					}
					return !event.targets?.includes(event.player);
				},
				direct: true,
				clearTime: true,
				async content(event, trigger, player) {
					const target = trigger.player;
					const next = player.chooseToUse();
					next.set("prompt", `狭勇：是否对${get.translation(target)}使用一张【杀】？`);
					next.set("targetx", target);
					next.set("filterCard", function (card) {
						return get.name(card) == "sha";
					});
					next.set("filterTarget", function (card, player, target) {
						const evt = get.event();
						return evt.targetx == target && lib.filter.filterTarget.apply(this, arguments);
					});
					next.set("oncard", () => {
						const evt = get.event();
						const { targets } = evt;
						for (const target of targets) {
							target.addTempSkill("qinggang2");
							target.storage.qinggang2.add(evt.card);
							target.markSkill("qinggang2");
						}
					});
					next.set("addCount", false);
					next.set("logSkill", event.name);
					await next;
				},
			},
		},
		ai: {
			order: 10,
			result: {
				target(player, target) {
					if (get.attitude(player, target) >= 0) {
						return 0;
					}
					if (player.canUse("sha", target, false, false)) {
						return -Math.sign(get.effect_use(target, { name: "sha", isCard: true }, player, player));
					}
					return 0;
				},
			},
		},
	},
};

export const translate = {
	ol_sb_zhangfei: "OL谋张飞",
	ol_sb_zhangfei_prefix: "OL谋",
	olsbjingxian: "敬贤",
	olsbjingxian_info: "出牌阶段每名角色限一次，你可以交给其至多两张非基本牌，然后其选择等量项：1.其与你各摸一张牌；2.令你从牌堆中获得一张【杀】。",
	olsbxieyong: "狭勇",
	olsbxieyong_info: "出牌阶段限一次，你可以选择一名其他角色，直至其下个回合结束，你处于【酒】的状态。其于此期间使用一张牌后（目标不为其自己），你可以对其使用一张无视防具的【杀】。",
};

export const rank = "bp";

export const rarity = "rare";
