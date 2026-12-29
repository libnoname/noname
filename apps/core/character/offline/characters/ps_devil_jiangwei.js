import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ps_devil_jiangwei: {
		sex: "male",
		group: "devil",
		hp: 4,
		skills: ["psmoyan", "psjiusheng", "pshunjin"],
	},
};

export const skill = {
	//魔姜维
	psmoyan: {
		audio: 2,
		forced: true,
		trigger: {
			global: ["loseHpAfter", "damageBefore"],
		},
		filter(event, player) {
			return (event.num > 0 && [event.source, event.player].includes(player)) || event.name == "loseHp";
		},
		async content(event, trigger, player) {
			if (trigger.name == "loseHp") {
				await player.draw();
			} else {
				trigger.cancel();
				const target = trigger.source == player ? trigger.player : player;
				await target.loseHp(trigger.num);
			}
		},
		ai: {
			jueqing: true,
		},
	},
	psjiusheng: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			if (player.hasSkill("psjiusheng_blocker")) return false;
			return game.hasPlayer(current => get.info("psjiusheng").filterTarget(null, player, current));
		},
		filterTarget(card, player, target) {
			const cardx = get.autoViewAs({ name: "sha", isCard: true }, "unsure");
			return target != player && target.canUse(cardx, player, false, false);
		},
		selectTarget: [1, Infinity],
		multiline: true,
		multitarget: true,
		async content(event, trigger, player) {
			const targets = event.targets.sortBySeat(),
				cardx = get.autoViewAs({ name: "sha", isCard: true }, "unsure");
			await player.draw({ num: targets.length });
			await game.doAsyncInOrder(targets, async target => {
				if (target.canUse(cardx, player, false, false) && target.isIn()) {
					await target.useCard({ card: cardx, targets: [player] });
				}
			});
			if (targets.some(target => target.isIn() && target.hasCards("he"))) {
				const result = await player
					.chooseTarget({
						prompt: "九牲：弃置任意名角色各一张牌",
						filterTarget(card, player, target) {
							return get.event().targets.includes(target) && target.hasCards("he");
						},
						selectTarget: [1, Infinity],
						forced: true,
						ai(target) {
							const player = get.player();
							return get.effect(target, { name: "guohe_copy", position: "he" }, player, player);
						},
					})
					.set("targets", targets)
					.forResult();
				if (result?.bool && result.targets?.length) {
					const targetx = result.targets.sortBySeat();
					await game.doAsyncInOrder(targetx, async target => {
						await player.discardPlayerCard({ forced: true, position: "he", target });
					});
				}
			}
			player.addSkill(event.name + "_blocker");
			player.addMark(event.name + "_blocker", 9, false);
		},
		subSkill: {
			blocker: {
				charlotte: true,
				onremove: true,
				silent: true,
				trigger: { global: "loseHpAfter" },
				firstDo: true,
				intro: { content: (storage, player) => `当前进度：${9 - storage}/9` },
				async content(event, trigger, player) {
					player.removeMark(event.name, 1, false);
					if (!player.hasMark(event.name)) {
						player.removeSkill(event.name);
					}
				},
			},
		},
		ai: {
			order: 8,
			result: {
				player(player) {
					if (player.hp <= 1) {
						return -1;
					}
					return 1;
				},
				target: -1,
			},
		},
	},
	pshunjin: {
		audio: 2,
		limited: true,
		skillAnimation: true,
		animationColor: "thunder",
		trigger: { player: "phaseEnd" },
		filter(event, player) {
			return player.maxHp > 1;
		},
		async cost(event, trigger, player) {
			let num = player.maxHp - 1;
			if (!game.hasPlayer(current => get.attitude(player, current) < 0)) {
				num = 0;
			}
			const result = await player
				.chooseNumbers("魂蛊", [
					{
						prompt: "你可以失去任意点体力上限并进行等量个额外回合，这些额外回合结束后，你死亡",
						min: 1,
						max: player.maxHp - 1,
					},
				])
				.set("processAI", () => {
					const num = get.event().num;
					if (num == 0) {
						return false;
					}
					//直接打一波  梭哈
					return [num];
				})
				.set("num", num)
				.forResult();
			if (result?.bool && result.numbers?.length) {
				event.result = {
					bool: true,
					cost_data: result.numbers[0],
				};
			}
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const num = event.cost_data;
			await player.loseMaxHp(num);
			player.addSkill(event.name + "_effect");
			player.addMark(event.name + "_effect", num, false);
			for (let i = 0; i < num; i++) {
				player.insertPhase();
			}
		},
		subSkill: {
			effect: {
				charlotte: true,
				forced: true,
				trigger: { player: "phaseBefore" },
				intro: { content: "#个额外回合后，你就会死亡且额外回合中你使用牌无次数限制" },
				filter(event, player) {
					return event.skill == "pshunjin";
				},
				async content(event, trigger, player) {
					player.removeMark(event.name, 1, false);
					player.addTempSkill("pshunjin_effect2", "phaseAfter");
					if (!player.hasMark(event.name)) {
						player
							.when({ player: "phaseAfter" })
							.filter(evt => evt.skill == "pshunjin")
							.step(async (event, trigger, player) => {
								await player.die();
							});
					}
				},
			},
			effect2: {
				charlotte: true,
				mod: {
					cardUsable: () => Infinity,
				},
			},
		},
	},
};

export const translate = {
	ps_devil_jiangwei: "★魔姜维",
	ps_devil_jiangwei_prefix: "★|魔",
	psmoyan: "魔魇",
	psmoyan_info: "锁定技，你造成和受到的伤害改为体力流失；有角色失去体力后，你摸一张牌。",
	psjiusheng: "九牲",
	psjiusheng_info: "出牌阶段限一次，你可以选择任意名其他角色，你摸这些角色数张牌，令这些角色视为对你使用一张无距离限制的【杀】，然后你弃置其中任意名角色各一张牌，此技能失效直到所有角色失去了9点体力。",
	pshunjin: "魂尽",
	pshunjin_info: "限定技，回合结束时，你可以减少任意点体力上限并进行等量使用牌没有次数限制的额外回合，所有额外回合结束后，你死亡。",
};

export const characterTitle = {
	ps_devil_jiangwei: "残魂噬血",
};

export const rank = "ap";

export const rarity = "legend";
