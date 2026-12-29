import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	quhuang: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["olqiejian", "olnishou"],
	},
};

export const skill = {
	//屈晃
	olqiejian: {
		audio: 2,
		trigger: { global: ["loseAfter", "equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"] },
		getIndex(event, player) {
			return game
				.filterPlayer(current => {
					if (current.countCards("h")) {
						return false;
					}
					const evt = event.getl(current);
					return evt?.hs?.length && !player.getStorage("olqiejian_ban").includes(current);
				})
				.sortBySeat(_status.currentPhase);
		},
		filter: (event, player, name, target) => target?.isIn(),
		logTarget: (event, player, name, target) => target,
		check: (event, player, name, target) =>
			get.attitude(player, target) > 0 ||
			target.hasCards("ej", i => {
				if (get.position(i) == "e") {
					return get.equipResult(player, target, i) * get.sgnAttitude(player, target) < 0;
				}
				return (
					get.effect(
						target,
						{
							name: i.viewAs || i.name,
							cards: [i],
						},
						target,
						player
					) < 0
				);
			}),
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			await player.draw("nodelay");
			await target.draw();
			const targets = [player, target].filter(i => i.countDiscardableCards(player, "ej"));
			const result = !targets.length
				? { bool: false, targets: [] }
				: await player
						.chooseTarget("切谏：选择一名角色", `弃置你或${get.translation(target)}场上的一张牌；或点击“取消”令你于本轮不能再对其发动此技能`, (card, player, target) => {
							return get.event().targets.includes(target);
						})
						.set("ai", target => {
							const player = get.player();
							const sign = get.sgnAttitude(player, target);
							const num = target
								.getCards("ej")
								.map(i => {
									if (get.position(i) == "e") {
										return get.equipResult(player, target, i) * sign;
									}
									return get.effect(
										target,
										{
											name: i.viewAs || i.name,
											cards: [i],
										},
										target,
										player
									);
								})
								.sort((a, b) => a - b)[0];
							if (typeof num !== "number" || num >= 0) {
								return 0;
							}
							return 6 - num;
						})
						.set("targets", targets)
						.forResult();
			if (result.bool) {
				const targetx = result.targets[0];
				if (targetx.countDiscardableCards(player, "ej")) {
					await player.discardPlayerCard(targetx, "ej", true);
				}
			} else {
				player.addTempSkill(event.name + "_ban", "roundStart");
				player.markAuto(event.name + "_ban", [target]);
			}
		},
		subSkill: {
			ban: {
				onremove: true,
				charlotte: true,
				intro: { content: "本轮不能再对$发动〖切谏〗" },
			},
		},
	},
	olnishou: {
		audio: 2,
		trigger: {
			player: "loseAfter",
			global: ["loseAsyncAfter", "equipAfter"],
		},
		forced: true,
		filter(event, player) {
			var phaseName;
			for (var name of lib.phaseName) {
				var evt = event.getParent(name);
				if (!evt || evt.name != name) {
					continue;
				}
				phaseName = name;
			}
			var cards = event.getd(player, "es");
			return (
				cards.length &&
				(cards.some(card => {
					if (get.position(card, true) != "d") {
						return false;
					}
					return player.hasUseTarget(get.autoViewAs({ name: "shandian" }, [card]));
				}) ||
					(phaseName && !player.hasSkill("olnishou_swap")))
			);
		},
		direct: true,
		async content(event, trigger, player) {
			let cards = trigger.getd(player, "es");
			const choices = [];
			const choiceList = ["将" + (cards.length ? get.translation(cards[0]) : "这些牌中第一张能当【闪电】对你使用的牌") + "当【闪电】使用", "本阶段结束时，你与一名手牌数最少的角色交换手牌"];
			cards = cards.filter(card => {
				if (get.position(card, true) != "d") {
					return false;
				}
				return player.hasUseTarget(get.autoViewAs({ name: "shandian" }, [card]));
			});
			event.cards = cards;
			let phaseName;
			for (const name of lib.phaseName) {
				const evt = trigger.getParent(name);
				if (!evt || evt.name != name) {
					continue;
				}
				phaseName = name;
			}
			if (cards.length) {
				choices.push("选项一");
			} else {
				choiceList[0] = '<span style="opacity:0.5">' + choiceList[0] + "</span>";
			}
			if (phaseName && !player.hasSkill("olnishou_swap")) {
				choices.push("选项二");
			} else {
				choiceList[1] = '<span style="opacity:0.5">' + choiceList[1] + "</span>";
			}
			event.phaseName = phaseName;
			if (!choices.length) {
				event.finish();
				return;
			}
			const result = await player
				.chooseControl(choices)
				.set("choiceList", choiceList)
				.set("prompt", "泥首：选择一项")
				.set("ai", (event, player) => {
					if (get.event().controls.length == 1) {
						return 0;
					} else if (
						game.hasPlayer(current => {
							return current != player && current.isMinHandcard() && get.attitude(player, current) > 0;
						})
					) {
						return 1;
					}
					return 0;
				})
				.forResult();
			player.logSkill("olnishou");
			game.log(player, "选择了", "#y" + result.control);
			if (result.control == "选项一") {
				const card = cards[0];
				await player.chooseUseTarget({ name: "shandian" }, [card], true);
			} else {
				const name = event.phaseName;
				player.storage.olnishou_swap = name;
				player.addTempSkill("olnishou_swap", name + "After");
			}
		},
		ai: {
			neg: true,
		},
		subSkill: {
			swap: {
				audio: "olnishou",
				charlotte: true,
				forced: true,
				direct: true,
				onremove: true,
				trigger: {
					global: ["phaseZhunbeiEnd", "phaseJudgeEnd", "phaseDrawEnd", "phaseUseEnd", "phaseDiscardEnd", "phaseJieshuEnd"],
				},
				async content(event, trigger, player) {
					if (trigger.name != player.storage.olnishou_swap || !event.player.isIn()) {
						player.removeSkill("olnishou_swap");
						event.finish();
						return;
					}
					const result = await player
						.chooseTarget("泥首：与一名手牌数最少的角色交换手牌", true, (card, player, target) => {
							return target.isMinHandcard();
						})
						.forResult();
					if (result.bool) {
						const target = result.targets[0];
						player.logSkill("olnishou_swap", target);
						if (target != player) {
							await player.swapHandcards(target);
						}
					}
					player.removeSkill("olnishou_swap");
				},
			},
		},
	},
};

export const translate = {
	quhuang: "屈晃",
	olqiejian: "切谏",
	olqiejian_info: "当一名角色失去最后的手牌后，你可以摸一张牌，然后令其摸一张牌，你选择一项：1.弃置你或其场上的一张牌；2.你于本轮不能再对其发动此技能。",
	olnishou: "泥首",
	olnishou_info: "锁定技，当你装备区里的牌进入弃牌堆后，你选择一项：1.将这些牌中第一张能当【闪电】对你使用的牌当【闪电】使用；2.本阶段结束时，你与一名手牌数最少的角色交换手牌。",
	"#olqiejian1": "东宫不稳，必使众人生异。",
	"#olqiejian2": "今三方鼎持，不宜擅动储君。",
	"#olnishou1": "臣以泥涂首，足证本心。",
	"#olnishou2": "人生百年，终埋一抔黄土。",
	"#quhuang:die": "臣死谏于斯，死得其所……",
};

export const characterTitle = {
	quhuang: "泥头自缚",
};

export const characterIntro = {
	quhuang: "屈晃(?—251)，祖籍汝南（今河南省汝南县），汉末避乱南下，三国吴时居章安（今属椒江区）。初为郡吏，在职清廉，颇有政声。赤乌初年，擢为尚书仆射。",
};

export const rank = "b";

export const rarity = "rare";
