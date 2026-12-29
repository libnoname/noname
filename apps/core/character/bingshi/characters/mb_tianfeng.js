import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mb_tianfeng: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["mbganggeng", "mbsijian"],
	},
};

export const skill = {
	//手杀田丰
	mbganggeng: {
		audio: 4,
		logAudio: index => (typeof index === "number" ? "mbganggeng" + index + ".mp3" : 2),
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.countCards("h") > 1;
		},
		filterCard: true,
		selectCard: [2, Infinity],
		filterTarget: lib.filter.notMe,
		lose: false,
		discard: false,
		delay: false,
		check(card) {
			if (get.player().countCards("h") < 3) {
				8 - get.value(card);
			}
			return 7 - get.value(card);
		},
		allowChooseAll: true,
		async content(event, trigger, player) {
			const cards = event.cards,
				target = event.targets[0];
			await player.give(cards, target);
			player.addTempSkill(event.name + "_effect");
			player.markAuto(event.name + "_effect", [target]);
		},
		subSkill: {
			effect: {
				intro: {
					content: "players",
				},
				onremove: true,
				charlotte: true,
				forced: true,
				popup: false,
				trigger: { player: "phaseEnd" },
				filter(event, player) {
					return lib.skill.mbganggeng_effect.logTarget(event, player).length;
				},
				logTarget(event, player) {
					return player
						.getStorage("mbganggeng_effect")
						.filter(target => target.isIn())
						.sortBySeat();
				},
				async content(event, trigger, player) {
					const targets = lib.skill[event.name].logTarget(trigger, player);
					for (const target of targets) {
						player.logSkill("mbganggeng", [target], null, null, [target.isMaxHandcard() ? 3 : 4]);
						if (target.isMaxHandcard()) {
							await player.draw();
						} else {
							await player.discardPlayerCard(target, "hej", true);
						}
					}
				},
			},
		},
		ai: {
			order: 5,
			result: {
				target(player, target) {
					return 1;
				},
			},
		},
	},
	mbsijian: {
		audio: 2,
		trigger: {
			player: ["loseAfter", "dying"],
			global: ["loseAsyncAfter", "equipAfter", "addJudgeAfter", "gainAfter", "addToExpansionAfter"],
		},
		usable: 2,
		filter(event, player) {
			if (event.name == "dying") {
				return true;
			}
			return event.getl(player)?.hs?.length && !player.countCards("h");
		},
		async cost(event, trigger, player) {
			const count = player.getAllHistory("useSkill", evt => evt.skill == event.skill && evt.event.mbsijian_both).length;
			const result = await player
				.chooseButton([
					get.prompt(event.skill),
					[
						[
							["discard", `令一名其他角色使用下一张牌时需弃置一张牌`],
							["draw", `令当前回合角色摸两张牌`],
							["both", `背水！执行以上所有选项，然后失去${count}点体力`],
						],
						"textbutton",
					],
				])
				.set("filterButton", button => {
					const bool1 = game.hasPlayer(target => target != get.player()),
						bool2 = _status.currentPhase?.isIn();
					if (button.link == "discard") {
						return bool1;
					}
					if (button.link == "draw") {
						return bool2;
					}
					if (button.link == "both") {
						return (bool1 || bool2) && !_status.dying.length;
					}
				})
				.set("ai", button => {
					if (button.link == "discard") {
						return 1;
					}
					const target = _status.currentPhase;
					if (target?.isIn() && get.attitude(get.player(), target) > 0) {
						if (button.link == "both") {
							return get.event().count > 1 ? 0 : 3;
						}
						return 2;
					}
					return 0;
				})
				.set("count", count)
				.forResult();
			if (result?.links) {
				event.result = {
					bool: true,
					cost_data: result.links[0],
				};
			}
		},
		async content(event, trigger, player) {
			const link = event.cost_data;
			if (link != "draw" && game.hasPlayer(target => target != player)) {
				const result = await player
					.chooseTarget(`死谏：令一名其他角色使用下一张牌时需弃置一张牌`, true, lib.filter.notMe)
					.set("ai", target => {
						const has = target.hasSkill("mbsijian_handcard") ? 0 : 2;
						return -get.attitude(get.player(), target) * target.countCards("he") + has;
					})
					.forResult();
				if (result?.targets) {
					const target = result.targets[0];
					player.line(target);
					target.addSkill(event.name + "_discard");
					target.addMark(event.name + "_discard", 1, false);
				}
			}
			if (link != "discard" && _status.currentPhase?.isIn()) {
				await _status.currentPhase.draw(2);
			}
			if (link == "both") {
				const num = player.getAllHistory("useSkill", evt => evt.skill == event.name && evt.event.mbsijian_both).length;
				await player.loseHp(num);
				event.getParent().set("mbsijian_both", true);
			}
		},
		init(player) {
			player.addSkill("mbsijian_die");
		},
		onremove(player) {
			player.removeSkill("mbsijian_die");
			game.countPlayer(current => current.removeSkill("mbsijian_discard"));
		},
		subSkill: {
			die: {
				charlotte: true,
				silent: true,
				forceDie: true,
				trigger: { player: "die" },
				async content(event, trigger, player) {
					game.countPlayer(current => current.removeSkill("mbsijian_discard"));
				},
			},
			discard: {
				trigger: { player: "useCard1" },
				charlotte: true,
				onremove: true,
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const num = player.countMark(event.name);
					player.removeSkill(event.name);
					if (num > 0 && player.hasDiscardableCards(player, "he")) {
						await player.chooseToDiscard({
							prompt: `死谏：请弃置${get.cnNumber(num)}张牌`,
							position: "he",
							forced: true,
							selectCard: num,
						});
					}
				},
				intro: { content: "下次使用牌时弃置#张牌" },
			},
		},
	},
};

export const translate = {
	mb_tianfeng: "势田丰",
	mb_tianfeng_prefix: "势",
	mbganggeng: "刚鲠",
	mbganggeng_info: "出牌阶段限一次，你可以将至少两张手牌交给一名其他角色。回合结束时，若其手牌数：为全场最多，你摸一张牌；不为全场最多，你弃置其区域里的一张牌。",
	mbsijian: "死谏",
	mbsijian_info: `每回合限两次，当你失去最后的手牌后，或当你进入濒死状态时，你可以选择一项：1.选择一名其他角色，其使用下一张牌时须弃置一张牌。2.令当前回合角色摸两张牌。若此时没有角色处于濒死状态，你可以${get.poptip("rule_beishui")}：失去X点体力（X为你此前发动过背水的次数）。`,
	"#mbganggeng1": "犯颜敢谏，何惧一死乎？",
	"#mbganggeng2": "丰有良言，将军何不纳之？",
	"#mbganggeng3": "将军今得天时，此战必可胜之。",
	"#mbganggeng4": "唉!大事去矣，大事去矣!",
	"#mbsijian1": "若可劝得主公，丰死之无悔!",
	"#mbsijian2": "郁寄于心，丰不吐不快!",
	"#mb_tianfeng:die": "用人不疑，疑人不用，主公岂不知此理？",
};

export const characterTitle = {
	mb_tianfeng: "河北瑰杰",
};

export const rank = "bm";

export const rarity = "rare";
