import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_wenyang: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["jsrgfuzhen"],
	},
};

export const skill = {
	//文鸯
	jsrgfuzhen: {
		audio: 4,
		trigger: {
			player: "phaseZhunbeiBegin",
		},
		filter(event, player) {
			return game.hasPlayer(current => player.canUse({ name: "sha", nature: "thunder", isCard: true }, current, false));
		},
		async cost(event, trigger, player) {
			const result = await player
				.chooseTarget(get.prompt(event.skill), "视为对至多三名其他角色使用一张雷【杀】（选择的第一名目标为秘密目标）")
				.set("filterTarget", function (card, player, target) {
					return player.canUse({ name: "sha", nature: "thunder", isCard: true }, target, false);
				})
				.set("selectTarget", [1, 3])
				.set("complexTarget", true)
				.set("ai", target => {
					const player = get.player();
					if (player.hp <= 1) {
						return 0;
					}
					let eff = get.effect(target, { name: "sha", nature: "thunder", isCard: true }, player, player);
					if (!ui.selected.targets.length && !target.mayHaveShan(player, "use")) {
						eff *= 2;
					}
					return eff;
				})
				.set("targetprompt", ["秘密目标", "出杀目标"])
				.forResult();
			if (result.bool) {
				event.result = {
					bool: true,
					cost_data: result.targets[0],
					targets: result.targets.sortBySeat(),
				};
			} else {
				event.result = { bool: false };
			}
		},
		logAudio: index => (typeof index == "number" ? "jsrgfuzhen" + index + ".mp3" : 2),
		async content(event, trigger, player) {
			const targets = event.targets,
				silentTarget = event.cost_data;
			await player.loseHp();
			const card = get.autoViewAs({ name: "sha", nature: "thunder", isCard: true });
			player
				.when("useCardAfter")
				.filter(evt => evt.getParent() == event)
				.step(async (event, trigger, player) => {
					player.logSkill("jsrgfuzhen", null, null, null, [get.rand(3, 4)]);
					const sum = player
						.getHistory("sourceDamage", evt => evt.card && evt.card == trigger.card)
						.reduce((num, evt) => {
							return num + evt.num;
						}, 0);
					if (sum) {
						await player.draw(sum);
					}
					player.line(silentTarget, "green");
					game.log(player, "选择的秘密目标是", silentTarget);
					await game.delay();
					if (silentTarget && !silentTarget.getHistory("damage", evt => evt.card == trigger.card).length) {
						const cardx = get.autoViewAs({ name: "sha", nature: "thunder", isCard: true });
						const targetx = targets.filter(target => target.isIn() && player.canUse(cardx, target, false));
						if (targetx.length) {
							await player.useCard(cardx, targets);
						}
					}
				});
			await player.useCard(card, targets).set("forceDie", true);
		},
	},
	//诞神
	jsrgbeizhi: {
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return player.canCompare(target);
		},
		filter(event, player) {
			return player.countCards("h") > 0 && game.hasPlayer(current => lib.skill.jsrgbeizhi.filterTarget(null, player, current));
		},
		async content(event, trigger, player) {
			const result = await player.chooseToCompare(event.target).forResult();
			if (result.winner) {
				const winner = result.winner,
					target = winner == player ? event.target : player,
					card = { name: "juedou", isCard: true };
				if (!winner.canUse(card, target)) {
					return;
				}
				let targets = game.filterPlayer(current => winner.canUse(card, current));
				if (targets.length > 3) {
					const result2 = await winner
						.chooseTarget("悖志：选择使用【决斗】的目标", true, 3)
						.set("filterTarget", (card, player, target) => {
							if (!ui.selected.targets.length) {
								return target == get.event().targetx;
							}
							return get.event().useTargets.includes(target);
						})
						.set("complexTarget", true)
						.set("targetx", target)
						.set("useTargets", targets)
						.set("ai", target => {
							const player = get.player();
							return get.effect(target, { name: "juedou", isCard: true }, player, player);
						})
						.forResult();
					targets = result2.targets;
				}
				winner.addTempSkill("jsrgbeizhi_effect");
				await winner.useCard(card, targets);
				winner.removeSkill("jsrgbeizhi_effect");
			}
		},
		subSkill: {
			effect: {
				trigger: {
					global: "damageSource",
				},
				forced: true,
				direct: true,
				charlotte: true,
				filter(event, player) {
					if (!event.source || !event.source.isIn()) {
						return false;
					}
					if (!event.player.isIn() || !event.player.countGainableCards(event.source, "he")) {
						return false;
					}
					return event.card?.name == "juedou" && event.getParent("jsrgbeizhi", true);
				},
				async content(event, trigger, player) {
					await trigger.source.gainPlayerCard(trigger.player, "he", true);
				},
			},
		},
		ai: {
			order: 7,
			result: {
				target(player, target) {
					let hs = player.getCards("h").sort(function (a, b) {
						return get.number(b) - get.number(a);
					});
					let ts = target.getCards("h").sort(function (a, b) {
						return get.number(b) - get.number(a);
					});
					if (!hs.length || !ts.length) {
						return 0;
					}
					if (get.number(hs[0]) > get.number(ts[0]) || get.number(hs[0]) - ts.length >= 9 + Math.min(2, player.hp / 2)) {
						return get.sgnAttitude(player, target) * get.damageEffect(target, player, player);
					}
					return 0;
				},
			},
		},
	},
	jsrgshenji: {
		trigger: { global: "useCardToTargeted" },
		filter(event, player) {
			if (!event.targets || event.targets.length <= 1) {
				return false;
			}
			if (event.targets.length != event.getParent().triggeredTargets4.length) {
				return false;
			}
			return event.targets.includes(player);
		},
		forced: true,
		logTarget: "player",
		async content(event, trigger, player) {
			const evt = trigger.getParent();
			evt.targets = [...evt.targets.remove(player), player];
			evt.triggeredTargets4 = [...evt.triggeredTargets4.remove(player), player];
		},
	},
};

export const translate = {
	jsrg_wenyang: "兴文鸯",
	jsrg_wenyang_prefix: "兴",
	jsrgfuzhen: "覆阵",
	jsrgfuzhen_info: "准备阶段，你可秘密选择一名其他角色，然后失去1点体力并视为对其在内的至多三名角色使用一张雷【杀】。此牌结算完成后，你摸此牌造成伤害值张牌，若未对秘密选择的角色造成伤害，你视为对这些角色再使用一张雷【杀】。",
	jsrgbeizhi: "悖志",
	jsrgbeizhi_info: "出牌阶段限一次，你可以与一名角色拼点，赢的角色需视为对包含没赢角色在内的三名角色使用一张【决斗】（不足则全选），此牌造成伤害后，伤害来源获得受伤角色的一张牌。",
	jsrgshenji: "深忌",
	jsrgshenji_info: "锁定技，以你为目标的牌若有其他目标，则你最后结算此牌的效果。",
	"#jsrgfuzhen1": "若不拼死一战，何以诛此国贼！",
	"#jsrgfuzhen2": "虽为败势，鸯亦有险中取胜之法！",
	"#jsrgfuzhen3": "鼓噪而复进之，必取老贼之首！",
	"#jsrgfuzhen4": "一鼓乱其心，后必破之！",
	"#jsrg_wenyang:die": "恨不得手刃司马老贼，致其有残生之机……",
};

export const characterTitle = {
	jsrg_wenyang: "貔貅若拒",
};

export const rank = "a";

export const rarity = "legend";
