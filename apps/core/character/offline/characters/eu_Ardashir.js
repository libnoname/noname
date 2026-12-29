import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	eu_Ardashir: {
		sex: "male",
		group: "western",
		hp: 4,
		skills: ["eu_wanwang", "eu_sashan", "eu_nagong"],
		names: "阿尔达希尔|null",
	},
};

export const skill = {
	//阿尔达希尔
	eu_wanwang: {
		trigger: {
			global: "phaseUseBegin",
		},
		logTarget: "player",
		round: 1,
		filter(event, player) {
			return event.player !== player && event.player.group === "western";
		},
		async content(event, trigger, player) {
			trigger.player = player;
		},
	},
	eu_sashan: {
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		forced: true,
		filter(event, player) {
			return event.name !== "phase" || game.phaseNumber === 0;
		},
		logTarget: () => game.players,
		async content(event, trigger, player) {
			for (const target of event.targets) {
				if (target.group !== "western") {
					await target.changeGroup("western");
				}
			}
		},
	},
	eu_nagong: {
		global: "eu_nagong_global",
		subSkill: {
			global: {
				trigger: {
					player: "phaseZhunbeiBegin",
				},
				filter(event, player) {
					if (player.group === "qun" || !player.countCards("he")) {
						return false;
					}
					return game.hasPlayer(current => current.hasSkill("eu_nagong") && current !== player);
				},
				async cost(event, trigger, player) {
					const targets = game.filterPlayer(current => current.hasSkill("eu_nagong") && current !== player);
					if (targets.length > 1) {
						event.result = await player
							.chooseCardTarget({
								prompt: get.prompt(event.skill),
								prompt2: "上贡一名角色并将势力变更为群直到你的下回合开始",
								filterCard: true,
								position: "he",
								filterTarget(card, player, target) {
									return player !== target && target.hasSkill("eu_nagong");
								},
								ai1(card) {
									return 6 - get.value(card);
								},
								ai2(target) {
									const player = get.player();
									if (get.attitude(player, target) > 0) {
										return 5;
									}
									if (!target.hasSkill("eu_wanwang") || target.storage.eu_wanwang_roundcount) {
										return 0;
									}
									if (player.needsToDiscard(2)) {
										return 3;
									}
									return 0;
								},
							})
							.forResult();
					} else {
						event.result = await player
							.chooseCard("he", get.prompt(event.skill, targets))
							.set("prompt2", "上贡其一张牌，然后你将势力变更为群直到你的下回合开始")
							.set("ai", card => {
								const { player, targetx: target } = get.event();
								if (get.attitude(player, target) > 0) {
									return 6 - get.value(card);
								}
								if (!target.hasSkill("eu_wanwang") || target.storage.eu_wanwang_roundcount) {
									return 0;
								}
								if (player.needsToDiscard(2)) {
									return 6 - get.value(card);
								}
								return 0;
							})
							.set("targetx", targets[0])
							.forResult();
						event.result.targets = targets;
					}
					event.result.skill_popup = false;
				},
				async content(event, trigger, player) {
					const {
						cards,
						targets: [target],
					} = event;
					target.logSkill("eu_nagong", [player]);
					await player.give(cards, target);
					const group = player.group;
					player.changeGroup("qun");
					player
						.when({
							player: "phaseBegin",
						})
						.step(async (event, trigger, player) => {
							if (player.group === group) {
								return;
							}
							await player.changeGroup(group);
						});
				},
			},
		},
	},
};

export const translate = {
	eu_Ardashir: "阿尔达希尔",
	eu_wanwang: "万王",
	eu_wanwang_info: "每轮限一次，其他西势力角色的出牌阶段开始时，你可以代替其执行此阶段。",
	eu_sashan: "萨珊",
	eu_sashan_info: "锁定技，游戏开始时，你令所有角色变更势力为西。",
	eu_nagong: "纳贡",
	eu_nagong_info: "其他角色的准备阶段，其可以交给你一张牌，将其势力变更为群直到其下回合开始。",
};

export const characterTitle = {
	eu_Ardashir: "萨珊的创始人",
};

export const rank = "a";

export const rarity = "epic";
