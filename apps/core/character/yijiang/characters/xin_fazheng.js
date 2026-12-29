import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xin_fazheng: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["xinxuanhuo", "xinenyuan"],
	},
};

export const skill = {
	xinxuanhuo: {
		audio: 2,
		trigger: {
			player: "phaseDrawBegin1",
		},
		filter(event, player) {
			return !event.numFixed;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2("xinxuanhuo"),
					filterTarget(card, player, target) {
						return player != target;
					},
					ai(target) {
						const event = get.event();
						const player = get.player();

						let att = get.attitude(player, target);
						const count = target.countCards("h");
						if (att > 0) {
							if (count < target.hp) {
								att += 2;
							}
							return att - count / 3;
						} else {
							return -1;
						}
					},
				})
				.forResult();
		},
		logTarget: "targets",
		async content(event, trigger, player) {
			trigger.changeToZero();

			const target = event.targets[0];
			await target.draw(2);

			let noSha = true;
			if (game.hasPlayer(current => target.canUse("sha", current))) {
				let result = await player
					.chooseTarget({
						prompt: "选择出杀的目标",
						filterTarget(card, player, target) {
							const event = get.event();
							return event.target.canUse("sha", target);
						},
						forced: true,
						ai(target) {
							const event = get.event();
							return get.effect(target, { name: "sha" }, event.target, event.player);
						},
					})
					.set("target", target)
					.forResult();

				if (result.bool && result.targets?.length) {
					game.log(player, "指定的出杀目标为", result.targets);
					const target2 = result.targets[0];
					target.line(target2);
					result = await target
						.chooseToUse({
							prompt: `对${get.translation(result.targets)}使用一张杀，或令${get.translation(player)}获得你的两张牌`,
							filterTarget(card, player, target) {
								return target === target2;
							},
							selectTarget: -1,
							filterCard(card) {
								return card.name === "sha";
							},
						})
						.forResult();
					noSha = !result.bool;
				}
			}

			if (noSha) {
				await player.gainPlayerCard({
					target,
					selectButton: Math.min(2, target.countCards("he")),
					position: "he",
					forced: true,
				});
			}
		},
		ai: {
			expose: 0.2,
		},
	},
	xinenyuan: {
		audio: 2,
		group: ["xinenyuan1", "xinenyuan2"],
	},
	xinenyuan1: {
		audio: true,
		sourceSkill: "xinenyuan",
		trigger: { player: "gainAfter", global: "loseAsyncAfter" },
		filter(event, player, triggername, target) {
			return target?.isIn();
		},
		getIndex(event, player) {
			return game
				.filterPlayer(current => {
					if (current == player) {
						return false;
					}
					return event.getl?.(current)?.cards2?.filter(card => event.getg?.(player)?.includes(card)).length >= 2;
				})
				.sortBySeat();
		},
		logTarget: (event, player, triggername, target) => target,
		check(event, player, triggername, target) {
			return get.attitude(player, target) > 0;
		},
		prompt2: (event, player, triggername, target) => `令${get.translation(target)}摸一张牌`,
		async content(event, trigger, player) {
			await event.targets[0].draw();
		},
	},
	xinenyuan2: {
		audio: true,
		trigger: { player: "damageEnd" },
		sourceSkill: "xinenyuan",
		check(event, player) {
			const att = get.attitude(player, event.source);
			const num = event.source.countCards("h");
			if (att <= 0) {
				return true;
			}
			if (num > 2) {
				return true;
			}
			if (num) {
				return att < 4;
			}
			return false;
		},
		filter(event, player) {
			return event.source?.isIn() && event.source != player && event.num > 0;
		},
		logTarget: "source",
		prompt2(event, player) {
			return "令" + get.translation(event.source) + "交给你一张手牌或失去1点体力";
		},
		getIndex: event => event.num,
		async content(event, trigger, player) {
			const result = await trigger.source
				.chooseToGive(`恩怨：交给${get.translation(player)}一张手牌，或失去1点体力`, "h", player)
				.set("ai", card => {
					const { player, target } = get.event();
					if (get.effect(player, { name: "losehp" }, player, player) >= 0) {
						return 0;
					}
					if (get.attitude(target, player) > 0) {
						return 11 - get.value(card);
					}
					return 7 - get.value(card);
				})
				.forResult();
			if (!result?.bool) {
				await trigger.source.loseHp();
			}
		},
		ai: {
			maixie_defend: true,
			effect: {
				target(card, player, target) {
					if (player.hasSkillTag("jueqing", false, target)) {
						return [1, -1.5];
					}
					if (!target.hasFriend()) {
						return;
					}
					if (get.tag(card, "damage")) {
						return [1, 0, 0, -0.7];
					}
				},
			},
		},
	},
	enyuan: {
		audio: 4,
		audioname2: { boss_songdiwang: "boss_songdiwang_enyuan" },
		locked: true,
		group: ["enyuan1", "enyuan2"],
	},
	enyuan1: {
		audio: ["enyuan3.mp3", "enyuan4.mp3"],
		audioname2: { boss_songdiwang: "boss_songdiwang_enyuan" },
		trigger: { player: "damageEnd" },
		forced: true,
		sourceSkill: "enyuan",
		filter(event, player) {
			return event.source?.isIn() && event.source != player && event.num > 0;
		},
		logTarget: "source",
		getIndex: event => event.num,
		async content(event, trigger, player) {
			const result = await trigger.source
				.chooseToGive(
					`恩怨：交给${get.translation(player)}一张红桃手牌，或失去1点体力`,
					(card, player) => {
						return get.suit(card) == "heart";
					},
					"h",
					player
				)
				.set("ai", card => {
					const { player, target } = get.event();
					if (get.effect(player, { name: "losehp" }, player, player) >= 0) {
						return 0;
					}
					if (get.attitude(target, player) > 0) {
						return 11 - get.value(card);
					}
					return 7 - get.value(card);
				})
				.forResult();
			if (!result?.bool) {
				await trigger.source.loseHp();
			}
		},
		ai: {
			maixie_defend: true,
			effect: {
				target(card, player, target) {
					if (player.hasSkillTag("jueqing", false, target)) {
						return [1, -2];
					}
					if (!target.hasFriend()) {
						return;
					}
					if (get.tag(card, "damage")) {
						return [1, 0, 0, -1];
					}
				},
			},
		},
	},
	enyuan2: {
		audio: ["enyuan1.mp3", "enyuan2.mp3"],
		audioname2: { boss_songdiwang: "boss_songdiwang_enyuan" },
		trigger: { player: "recoverEnd" },
		forced: true,
		logTarget: "source",
		sourceSkill: "enyuan",
		filter(event, player) {
			return event.source?.isIn() && event.source != player && event.num > 0;
		},
		getIndex: event => event.num,
		async content(event, trigger, player) {
			await trigger.source.draw();
		},
	},
	xuanhuo: {
		audio: 2,
		usable: 1,
		enable: "phaseUse",
		discard: false,
		lose: false,
		delay: 0,
		filter(event, player) {
			return player.countCards("he", { suit: "heart" });
		},
		filterCard(card) {
			return get.suit(card) == "heart";
		},
		filterTarget(card, player, target) {
			if (game.countPlayer() == 2) {
				return false;
			}
			return player != target;
		},
		check(card) {
			var player = get.owner(card);
			var players = game.filterPlayer();
			for (var i = 0; i < players.length; i++) {
				if (players[i] != player && get.attitude(player, players[i]) > 3) {
					break;
				}
			}
			if (i == players.length) {
				return -1;
			}
			return 5 - get.value(card);
		},
		async content(event, trigger, player) {
			const { cards, target } = event;

			await player.give(cards, target);

			let result = await player
				.gainPlayerCard({
					target,
					position: "he",
					forced: true,
				})
				.forResult();

			if (!result.bool || !result.cards?.length) {
				return;
			}

			const card = result.cards[0];
			if (!player.hasCard(cardx => cardx === card, "h")) {
				return;
			}

			result = await player
				.chooseTarget({
					prompt: `将${get.translation(card)}交给另一名其他角色`,
					filterTarget(card, player, target) {
						return target !== get.event().sourcex && target !== player;
					},
					ai(target) {
						return get.attitude(get.event().player, target);
					},
				})
				.set("sourcex", target)
				.forResult();

			if (result.bool && result.targets?.length) {
				await player.give(card, result.targets[0], "give");
				await game.delay();
			}
		},
		ai: {
			result: {
				target: -0.5,
			},
			basic: {
				order: 9,
			},
		},
	},
};

export const translate = {
	xin_fazheng: "法正",
	xinenyuan: "恩怨",
	xinenyuan1: "恩怨",
	xinenyuan2: "恩怨",
	xinenyuan_info: "当你获得一名其他角色两张或更多的牌后，你可以令其摸一张牌；当你受到1点伤害后，你可以令伤害来源选择一项：1、将一张手牌交给你；2、失去1点体力。",
	xinxuanhuo: "眩惑",
	xinxuanhuo_info: "摸牌阶段开始时，你可以改为令一名其他角色摸两张牌，然后该角色需对其攻击范围内你选择的另一名角色使用一张【杀】，否则你获得其两张牌。",
	enyuan: "恩怨",
	enyuan1: "恩怨",
	enyuan2: "恩怨",
	xuanhuo: "眩惑",
	enyuan_info: "锁定技。①当其他角色令你回复1点体力后，该角色摸一张牌。②当其他角色对你造成伤害后，其须交给你一张♥手牌，否则失去1点体力。",
	xuanhuo_info: "出牌阶段限一次，你可以将一张红桃手牌交给一名其他角色，获得该角色的一张牌，然后交给除该角色外的一名其他角色。",
	"#xinxuanhuo1": "收人钱财，替人消灾。",
	"#xinxuanhuo2": "哼，叫你十倍奉还！",
	"#xinenyuan1": "报之以李，还之以桃。",
	"#xinenyuan2": "伤了我，休想全身而退！",
	"#xin_fazheng:die": "汉室复兴，我，是看不到了……",
};

export const characterTitle = {
	xin_fazheng: "蜀汉的辅翼",
};

export const rank = "bm";

export const rarity = "rare";
