import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	v_sunquan: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["dcwoheng", "dcyuhui"],
	},
};

export const skill = {
	//威孙权
	dcwoheng: {
		audio: 2,
		mark: true,
		intro: {
			markcount() {
				const useCnt = game.getRoundHistory("everything", evt => evt.name === "dcwoheng", 0).length;
				return useCnt + 1;
			},
			content() {
				const useCnt = game.getRoundHistory("everything", evt => evt.name === "dcwoheng", 0).length;
				return `令一名其他角色摸${get.cnNumber(useCnt + 1)}张牌或弃置${get.cnNumber(useCnt + 1)}张牌`;
			},
		},
		trigger: { player: "damageEnd" },
		enable: "phaseUse",
		filterTarget: lib.filter.notMe,
		prompt() {
			const num = game.getRoundHistory("everything", evt => evt.name === "dcwoheng", 0).length;
			return `令一名其他角色摸${get.cnNumber(num + 1)}张牌或弃置${get.cnNumber(num + 1)}张牌`;
		},
		async cost(event, trigger, player) {
			const num = game.getRoundHistory("everything", evt => evt.name === "dcwoheng", 0).length;
			event.result = await player
				.chooseTarget(get.prompt(event.skill), `令一名其他角色摸${get.cnNumber(num + 1)}张牌或弃置${get.cnNumber(num + 1)}张牌`, lib.filter.notMe)
				.set("ai", target => {
					const player = get.player();
					return get.effect(target, "dcwoheng", player, player);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.target || event.targets[0];
			const goon = event.getParent(2).name !== "dcyuhui_buff";
			const useCnt = game.getRoundHistory("everything", evt => evt.name === "dcwoheng", 0).length;
			const num = goon ? useCnt : 1;
			if (!target?.isIn()) {
				return;
			}
			const str1 = `摸${get.cnNumber(num)}张牌`;
			const str2 = `弃${get.cnNumber(num)}张牌`;
			const list = [str1];
			if (target.countCards("he")) {
				list.push(str2);
			}
			const directcontrol =
				str1 ===
				(
					await player
						.chooseControl(list)
						.set("ai", () => get.event().choice)
						.set(
							"choice",
							get.effect(target, { name: "draw" }, player, player) *
								(() => {
									if (goon && useCnt <= 3) {
										if (target.countCards("h") + num === player.countCards("h")) {
											return 100 * num;
										}
									}
									return num;
								})() >
								get.effect(target, { name: "guohe_copy2" }, target, player) *
									(() => {
										const numx = Math.min(num, target.countDiscardableCards(target, "he"));
										if (goon && useCnt <= 3) {
											if (target.countCards("h") - numx === player.countCards("h")) {
												return 100 * numx;
											}
										}
										return numx;
									})()
								? str1
								: str2
						)
						.set("prompt", `${get.translation("dcwoheng")}：令${get.translation(target)}…`)
						.forResult()
				).control;
			if (directcontrol) {
				await target.draw(num);
			} else {
				await target.chooseToDiscard(num, true, "he");
			}
			if (useCnt > 3 || player.countCards("h") !== target.countCards("h")) {
				await player.draw(2);
				if (player.hasSkill("dcwoheng", null, null, false)) {
					player.tempBanSkill("dcwoheng");
				}
			}
		},
		group: "dcwoheng_refresh",
		subSkill: {
			refresh: {
				charlotte: true,
				trigger: { global: "roundStart" },
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					player.markSkill("dcwoheng");
				},
			},
		},
		ai: {
			order(item, player) {
				const num = game.getRoundHistory("everything", evt => evt.name === "dcwoheng", 0).length + 1;
				if (
					game.hasPlayer(target => {
						if (get.effect(target, { name: "draw" }, player, player) > 0) {
							if (target.countCards("h") + num === player.countCards("h")) {
								return true;
							}
						}
						if (get.effect(target, { name: "guohe_copy2" }, player, player) > 0) {
							const numx = Math.min(num, target.countDiscardableCards(target, "he"));
							if (target.countCards("h") - numx === player.countCards("h")) {
								return true;
							}
						}
						return false;
					})
				) {
					return 100;
				}
				return 7;
			},
			result: {
				player(player, target) {
					const goon = !get.event()?.getParent()?.name.includes("dcyuhui_buff");
					const useCnt = game.getRoundHistory("everything", evt => evt.name === "dcwoheng", 0).length;
					const num = goon ? useCnt + 1 : 1;
					return Math.max(
						get.effect(target, { name: "draw" }, player, player) *
							(() => {
								if (goon && useCnt < 3) {
									if (target.countCards("h") + num === player.countCards("h")) {
										return 100 * num;
									}
								}
								return num;
							})(),
						get.effect(target, { name: "guohe_copy2" }, target, player) *
							(() => {
								const numx = Math.min(num, target.countDiscardableCards(target, "he"));
								if (goon && useCnt < 3) {
									if (target.countCards("h") - numx === player.countCards("h")) {
										return 100 * numx;
									}
								}
								return numx;
							})()
					);
				},
			},
		},
	},
	dcyuhui: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			return game.hasPlayer(target => {
				if (target === player) {
					return false;
				}
				return target.group === "wu";
			});
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill))
				.set("filterTarget", (_, player, target) => {
					if (target === player) {
						return false;
					}
					return target.group === "wu";
				})
				.set("ai", target => get.attitude(get.player(), target))
				.forResult();
		},
		async content(event, trigger, player) {
			const { targets } = event;
			for (const target of targets) {
				target.addSkill("dcyuhui_buff");
				target.markAuto("dcyuhui_buff", [player]);
			}
		},
		derivation: "dcwoheng",
		subSkill: {
			buff: {
				charlotte: true,
				trigger: { player: "phaseUseBegin" },
				getIndex(event, player) {
					return player.getStorage("dcyuhui_buff");
				},
				async cost(event, trigger, player) {
					const target = event.indexedData;
					player.unmarkAuto("dcyuhui_buff", [target]);
					if (!player.getStorage("dcyuhui_buff").length) {
						player.removeSkill("dcyuhui_buff");
					}
					if (!target?.isIn() || !game.hasPlayer(target => target !== player)) {
						event.result = { bool: false };
						return;
					}
					const list = ["dcyuhui_buff", target];
					event.result = await player
						.chooseToGive(
							target,
							card => {
								return get.color(card) === "red" && get.type(card) === "basic";
							},
							"he",
							get.prompt(...list)
						)
						.set("ai", card => {
							const player = get.player();
							if (get.attitude(player, get.event().getParent().indexedData) < 0) {
								return 0;
							}
							return (
								Math.max(
									...game
										.filterPlayer(target => target !== player)
										.map(target => {
											return get.effect(target, "dcwoheng", player, player);
										})
								) - get.value(card)
							);
						})
						.set("prompt2", `交给${get.translation(target)}一张红色基本牌，发动一次X为1的〖斡衡〗`)
						.set("logSkill", list)
						.forResult();
				},
				popup: false,
				async content(event, trigger, player) {
					const result = await player
						.chooseTarget(get.prompt("dcwoheng"), `令一名其他角色摸一张牌或弃置一张牌`, lib.filter.notMe)
						.set("ai", target => {
							const player = get.player();
							return get.effect(target, "dcwoheng", player, player);
						})
						.forResult();
					if (result?.bool && result.targets?.length) {
						await player.useSkill("dcwoheng", result.targets);
					}
				},
				intro: { content: "出牌阶段开始时，你可以交给$一张红色基本牌，发动一次X为1的〖斡衡〗" },
			},
		},
	},
};

export const translate = {
	v_sunquan: "威孙权",
	v_sunquan_prefix: "威",
	dcwoheng: "斡衡",
	dcwoheng_info: "出牌阶段或当你受到伤害后，你可令一名其他角色摸X张牌或弃置X张牌，然后若其手牌数与你不同或X大于3，你摸两张牌且此技能失效至本回合结束（X为此技能本轮发动的次数）。",
	dcyuhui: "御麾",
	dcyuhui_info: `结束阶段，你可以选择一名其他吴势力角色，其下个出牌阶段开始时，可以交给你一张红色基本牌并发动一次X为1的${get.poptip("dcwoheng")}。`,
	"#dcwoheng1": "壁立以千仞，非蚍蜉可撼。",
	"#dcwoheng2": "朕德载后土，焉不容天下风雨。",
	"#dcyuhui1": "惠用张仪，昭得范雎，朕拥卿足矣！",
	"#dcyuhui2": "南靖交越，北复荆襄，使吴成帝业。",
	"#v_sunquan:die": "自古许多忧，英雄老来愁。",
};

export const characterTitle = {
	v_sunquan: "坐断东南",
};

export const rank = "b";

export const rarity = "rare";
