import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_songhuanghou: {
		sex: "female",
		group: "qun",
		hp: 3,
		names: "宋|null",
		skills: ["jsrgzhongzen", "jsrgxuchong"],
	},
};

export const skill = {
	//宋皇后
	jsrgzhongzen: {
		trigger: { player: "phaseDiscardBegin" },
		forced: true,
		filter(event, player) {
			const hs = player.countCards("h");
			return game.hasPlayer(current => {
				if (current === player) {
					return false;
				}
				const hs2 = current.countCards("h");
				return hs2 > 0 && hs2 < hs;
			});
		},
		logTarget(event, player) {
			const hs = player.countCards("h");
			return game.filterPlayer(current => {
				if (current === player) {
					return false;
				}
				const hs2 = current.countCards("h");
				return hs2 > 0 && hs2 < hs;
			});
		},
		async content(event, trigger, player) {
			const targets = event.targets.slice(0);
			await game.doAsyncInOrder(targets, async (target, index) => {
				if (player.isIn() && target.countCards("h") > 0) {
					//暂时没有写给牌AI
					return target.chooseToGive(player, "h", true);
				}
			});
		},
		group: "jsrgzhongzen_discard",
		subSkill: {
			discard: {
				trigger: { player: "phaseDiscardEnd" },
				forced: true,
				filter(event, player) {
					if (player.countCards("he") === 0) {
						return false;
					}
					const cards = [];
					player.getHistory("lose", evt => {
						if (evt.type === "discard" && evt.getParent("phaseDiscard") === event) {
							cards.addArray(evt.cards);
						}
					});
					return (
						cards.length > player.hp &&
						cards.reduce((num, card) => {
							if (num <= player.hp && get.suit(card, false) === "spade") {
								num++;
							}
							return num;
						}, 0) > player.hp
					);
				},
				async content(event, trigger, player) {
					await player.chooseToDiscard(true, "he", player.countCards("he"));
				},
			},
		},
	},
	jsrgxuchong: {
		trigger: { target: "useCardToTargeted" },
		async cost(event, trigger, player) {
			const current = _status.currentPhase;
			const choices = ["摸一张牌"];
			if (current) {
				choices.push(`令${get.translation(current)}本回合的手牌上限+2`);
			}
			//暂时不写AI，默认摸牌，先爽再说
			const { control } = await player.chooseControl("cancel2").set("choiceList", choices).forResult();
			if (control !== "cancel2") {
				event.result = {
					bool: true,
					targets: control === "选项二" ? [current] : [],
				};
			}
		},
		async content(event, trigger, player) {
			if (event.targets && event.targets.length) {
				const [target] = event.targets;
				target.addTempSkill("jsrgxuchong_effect");
				target.addMark("jsrgxuchong_effect", 2, false);
			} else {
				await player.draw("nodelay");
			}
			await player.gain(lib.card.ying.getYing(1), "gain2");
		},
		subSkill: {
			effect: {
				mod: {
					maxHandcard(player, num) {
						return num + player.countMark("jsrgxuchong_effect");
					},
				},
				onremove: true,
				charlotte: true,
				intro: {
					content: "手牌上限+#",
				},
			},
		},
	},
};

export const translate = {
	jsrg_songhuanghou: "衰宋皇后",
	jsrg_songhuanghou_prefix: "衰",
	jsrgzhongzen: "众谮",
	jsrgzhongzen_info: "锁定技。①弃牌阶段开始时，你令所有手牌数小于你的角色各交给你一张手牌。②弃牌阶段结束时，若你本阶段弃置的♠牌数大于你的体力值，则你弃置所有牌。",
	jsrgxuchong: "虚宠",
	jsrgxuchong_info: "当你成为牌的目标后，你可以选择一项：⒈摸一张牌；⒉令当前回合角色本回合的手牌上限+2。选择完成后，你获得一张【影】。",
};

export const characterTitle = {
	jsrg_songhuanghou: "兰心蕙质",
};

export const rank = "b";

export const rarity = "junk";
