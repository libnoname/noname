import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_chengpu: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["twlihuo", "twchunlao"],
		dieAudios: ["chengpu"],
	},
};

export const skill = {
	twlihuo: {
		trigger: { player: "useCard1" },
		filter(event, player) {
			return event.card.name === "sha" && !game.hasNature(event.card);
		},
		audio: "lihuo",
		prompt2(event) {
			return `将${get.translation(event.card)}改为火属性`;
		},
		audioname: ["re_chengpu"],
		check(event, player) {
			return game.hasPlayer(current => {
				return !event.targets.includes(current) && player.canUse(event.card, current) && get.effect(current, { name: "sha", nature: "fire", cards: event.cards.slice(0) }, player, player) > 0;
			});
		},
		async content(event, trigger, player) {
			game.setNature(trigger.card, "fire");
			trigger.card.twlihuo_buffed = true;
		},
		group: ["twlihuo2", "twlihuo3"],
		ai: {
			fireAttack: true,
		},
	},
	twlihuo2: {
		trigger: { player: "useCard2" },
		sourceSkill: "twlihuo",
		filter(event, player) {
			if (event.card.name !== "sha" || !game.hasNature(event.card, "fire")) {
				return false;
			}
			return game.hasPlayer(current => {
				return !event.targets.includes(current) && player.canUse(event.card, current);
			});
		},
		async cost(event, trigger, player) {
			const result = await player
				.chooseTarget({
					prompt: get.prompt("twlihuo"),
					prompt2: `为${get.translation(trigger.card)}增加一个目标`,
					filterTarget(card, player, target) {
						return !trigger.targets.includes(target) && player.canUse(trigger.card, target);
					},
					ai: target => get.effect(target, trigger.card, player, player),
				})
				.forResult();
			if (!result.bool) {
				event.result = result;
				return;
			}
			if (!event.isMine() && !_status.connectMode) {
				await game.delayx();
			}
			event.result = result;
		},
		async content(event, trigger, player) {
			trigger.targets.push(event.targets[0]);
		},
	},
	twlihuo3: {
		trigger: { player: "useCardAfter" },
		sourceSkill: "twlihuo",
		filter(event, player) {
			return (
				event.card.twlihuo_buffed &&
				player.getHistory("sourceDamage", evt => {
					return evt.card === event.card && evt._dyinged;
				}).length > 0
			);
		},
		forced: true,
		audio: "lihuo",
		audioname: ["re_chengpu"],
		async content(event, trigger, player) {
			await player.loseHp();
		},
	},
	twchunlao: {
		audio: "chunlao",
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return game.hasPlayer(current => current.hasCards("hej")) && !game.hasPlayer(current => current.getExpansions("twchunlao").length > 0);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt(event.skill),
					prompt2: "将一名角色区域内的一张牌作为“醇”置于其武将牌上",
					filterTarget: (_card, player, target) => target.hasCards("hej"),
					ai: target => get.attitude(player, target) * (player === target ? 1 : 2),
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const result = await player
				.choosePlayerCard({
					target,
					position: "hej",
					forced: true,
				})
				.forResult();
			if (!result.bool) {
				return;
			}
			await target.addToExpansion({
				cards: result.cards,
				source: target,
				animate: "give",
				gaintag: ["twchunlao"],
			});
		},
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
		group: ["twchunlao_sha", "twchunlao_dying"],
		subSkill: {
			sha: {
				trigger: { global: "useCard" },
				direct: true,
				filter(event, player) {
					return event.card.name === "sha" && event.player.hasCards("he") && event.player.getExpansions("twchunlao").length > 0;
				},
				async content(event, trigger, player) {
					const target = trigger.player;
					const goon = (() => {
						if (get.attitude(target, player) < 0) {
							return false;
						}
						for (const current of trigger.targets) {
							if (
								(!current.mayHaveShan(player, "use") || trigger.player.hasSkillTag("directHit_ai", true, { target: current, card: trigger.card }, true)) &&
								get.attitude(player, current) < 0 &&
								!trigger.player.hasSkillTag("jueqing", false, current) &&
								!current.hasSkillTag("filterDamage", null, {
									player: trigger.player,
									card: trigger.card,
								})
							) {
								return true;
							}
						}
						return false;
					})();
					const chooseEvent = target
						.chooseCard({
							position: "he",
							prompt: `醇醪：是否交给${get.translation(player)}一张牌，令${get.translation(trigger.card)}的伤害值基数+1？`,
							ai: card => (_status.event.goon ? 7 : 3.5) - get.value(card),
						})
						.set("goon", goon);
					const delayEvent = !target.isUnderControl(true) && !target.isOnline() ? game.delayx() : null;
					const result = await chooseEvent.forResult();
					if (delayEvent) {
						await delayEvent;
					}
					if (!result.bool) {
						return;
					}
					target.logSkill("twchunlao", player);
					if (!target.hasSkill("twchunlao")) {
						game.trySkillAudio("twchunlao", player);
					}
					const giveEvent = player !== target ? target.give(result.cards, player, "giveAuto") : null;
					trigger.baseDamage++;
					if (giveEvent) {
						await giveEvent;
					}
				},
			},
			dying: {
				audio: "chunlao",
				trigger: { global: "dying" },
				logTarget: "player",
				filter(event, player) {
					return event.player.getExpansions("twchunlao").length > 0;
				},
				prompt2: (event, player) => `移去${get.translation(event.player)}武将牌上的“醇”并摸一张牌，然后令其回复1点体力`,
				check(event, player) {
					return get.attitude(player, event.player) > 0;
				},
				async content(event, trigger, player) {
					const target = trigger.player;
					const cards = target.getExpansions("twchunlao");
					if (cards.length) {
						await target.loseToDiscardpile({ cards });
					}
					await player.draw();
					await target.recover();
				},
			},
		},
	},
};

export const translate = {
	tw_chengpu: "TW程普",
	tw_chengpu_prefix: "TW",
	twlihuo: "疠火",
	twlihuo2: "疠火",
	twlihuo3: "疠火",
	twlihuo_info: "①当你声明使用普【杀】后，你可以将此【杀】改为火【杀】。此牌使用结算结束后，若有角色因此【杀】造成的伤害进入过濒死状态，则你失去1点体力。②当你使用火【杀】选择目标后，你可为此牌增加一个目标。",
	twchunlao: "醇醪",
	twchunlao_info: "①准备阶段，若场上没有“醇”，则你可将一名角色区域内的一张牌置于其武将牌上，称为“醇”。②一名角色使用【杀】时，若其有“醇”，则其可以交给你一张牌，令此【杀】的伤害值基数+1。③一名角色进入濒死状态时，若其有“醇”，则你可以移去“醇”并摸一张牌，然后令其回复1点体力。",
};

export const characterTitle = {
	tw_chengpu: "老臣之志",
};

export const rank = "a";

export const rarity = "legend";
