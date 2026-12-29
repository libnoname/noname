import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sm_dailu: {
		sex: "female",
		group: "shu",
		hp: 3,
		skills: ["sm_dilu", "sm_boxing", "dailu_jipao"],
		names: "null|null",
	},
};

export const skill = {
	sm_dilu: {
		audio: 2,
		trigger: {
			player: "loseAfter",
			global: ["loseAsyncAfter", "gainAfter", "equipAfter", "addToExpansionAfter", "addJudgeAfter"],
		},
		filter(event, player) {
			if ((event.relatedEvent || event.getParent())?.name === "useCard") {
				return false;
			}
			const evt = event.getl(player);
			if (!evt?.cards2?.length) {
				return false;
			}
			return get.inpileVCardList(info => {
				if (info[0] !== "basic") {
					return false;
				}
				const card = get.autoViewAs({ name: info[2], nature: info[3], isCard: true });
				return player.hasUseTarget(card);
			}).length;
		},
		async cost(event, trigger, player) {
			const list = get.inpileVCardList(info => {
				if (info[0] !== "basic") {
					return false;
				}
				const card = get.autoViewAs({ name: info[2], nature: info[3], isCard: true });
				return player.hasUseTarget(card);
			});
			const result = await player
				.chooseButton({
					createDialog: [get.prompt(event.skill), [list, "vcard"]],
					ai: button => {
						const card = get.autoViewAs({ name: button.link[2], nature: button.link[3], isCard: true });
						return get.player().getUseValue(card);
					},
				})
				.forResult();
			if (!result?.bool || !result.links?.length) {
				return;
			}
			event.result = {
				bool: true,
				cost_data: result.links[0],
			};
		},
		async content(event, trigger, player) {
			const { cost_data: link } = event;
			const card = get.autoViewAs({ name: link[2], nature: link[3], isCard: true });
			if (player.hasUseTarget(card)) {
				await player.chooseUseTarget({
					card,
					forced: true,
					addCount: false,
				});
			}
		},
		locked: true,
		mod: {
			globalFrom(from, to, num) {
				return num + 1;
			},
			globalTo(from, to, num) {
				return num + 1;
			},
		},
	},
	sm_boxing: {
		audio: 2,
		forced: true,
		trigger: {
			target: "useCardToTarget",
		},
		filter(event, player) {
			return event.player !== player;
		},
		async content(event, trigger, player) {
			await player
				.judge({
					judge: card => {
						if (get.suit(card) === "heart") {
							return -1;
						}
						return 1;
					},
				})
				.set("callback", async (event, trigger, player) => {
					if (event.judgeResult.suit === "heart") {
						return;
					}
					const num = player.countDiscardableCards(player, "he");
					if (num > 0) {
						await player.chooseToDiscard({
							position: "he",
							forced: true,
						});
					}
					const targets = game.filterPlayer(current => current !== player);
					if (!targets.length) {
						return;
					}
					const map = await game
						.chooseAnyOL(
							game.filterPlayer(current => current !== player),
							get.info("sm_boxing").chooseCard,
							[player]
						)
						.forResult();
					const gains = [];
					const giverCards = [];
					for (const current of targets) {
						const result = map.get(current);
						if (result?.bool && result.cards?.length) {
							current.popup("交给", "wood");
							gains.addArray(result.cards);
							giverCards.push([current, result.cards.slice()]);
						}
					}
					if (!gains.length) {
						return;
					}
					await game.delay();
					const gainEvent = player.gain({
						cards: gains,
						animate: "giveAuto",
					});
					gainEvent.giverCards = giverCards;
					await gainEvent;
				});
			if (player.getAllHistory("useSkill", evt => evt.skill === event.name).length > 1) {
				await player.changeSkills(["sm_chongji"], ["sm_boxing"]);
			}
		},
		chooseCard(current, boss) {
			const next = current.chooseCard({
				position: "he",
				prompt: `是否交给${get.translation(boss)}一张牌？`,
				ai: card => {
					if (get.event().att > 0) {
						return 6 - get.value(card);
					}
					return 1 - get.value(card);
				},
			});
			next.set("_global_waiting", true);
			next.set("att", get.attitude(current, boss));
			return next;
		},
		derivation: "sm_chongji",
	},
	sm_chongji: {
		audio: 2,
		trigger: { player: ["useCard", "recoverEnd"] },
		getGivers(player) {
			const givers = [];
			for (const evt of player.getAllHistory("gain")) {
				if (evt.giver) {
					if (evt.giver !== player) {
						givers.add(evt.giver);
					}
					continue;
				}
				const cards = evt.cards ?? [];
				for (const [current, given] of evt.giverCards ?? []) {
					if (current === player || !Array.isArray(given)) {
						continue;
					}
					if (given.some(card => cards.includes(card))) {
						givers.add(current);
					}
				}
			}
			return givers;
		},
		filter(event, player) {
			if (!player.countMark("dailu_jipao")) {
				return false;
			}
			if (event.name === "useCard") {
				return event.targets?.length === 1 && get.is.damageCard(event.card);
			}
			const givers = get.info("sm_chongji").getGivers(player);
			return game.hasPlayer(current => givers.includes(current));
		},
		async cost(event, trigger, player) {
			if (trigger.name === "useCard") {
				event.result = await player
					.chooseBool({
						prompt: get.prompt(event.skill),
						prompt2: `消耗1点速度令${get.translation(trigger.card)}额外结算一遍`,
						choice: (() => {
							let eff = 0;
							for (const target of trigger.targets) {
								eff += get.effect(target, trigger.card, trigger.player, player);
							}
							return eff > 0;
						})(),
					})
					.forResult();
				return;
			}
			const givers = get.info("sm_chongji").getGivers(player);
			const targets = game.filterPlayer(current => givers.includes(current));
			event.result = await player
				.chooseTarget({
					prompt: get.prompt(event.skill),
					prompt2: "消耗1点速度，令一名交给过你牌的角色回复等量体力并摸一张牌",
					filterTarget: (card, player, target) => get.event().targetx.includes(target),
					ai: target => {
						const player = get.player();
						return get.recoverEffect(target, player, player) + get.sgnAttitude(player, target);
					},
				})
				.set("targetx", targets)
				.forResult();
		},
		async content(event, trigger, player) {
			player.removeMark("dailu_jipao", 1, false);
			game.log(player, "消耗了1点", "<span style='color: #42f0f6'>速度</span>");
			if (trigger.name === "useCard") {
				trigger.effectCount++;
			} else {
				const {
					targets: [target],
				} = event;
				if (trigger.num > 0) {
					await target.recover(trigger.num);
					await target.draw();
				}
			}
		},
	},
	dailu_jipao: {
		inherit: "chixia_jipao",
		intro: {
			name: "速度·黛露",
			content(storage, player) {
				return `当前速度：${storage}/5`;
			},
		},
		filter(event, player) {
			const num = player.countMark("dailu_jipao");
			if (event.name === "die") {
				return num >= 3;
			}
			return player?.isIn() && num < 5;
		},
	},
};

export const translate = {
	sm_dailu: "的卢·黛露",
	sm_dilu: "滴露",
	sm_dilu_info: "锁定技，①你与其他角色互相计算距离时+1。②你不因使用失去牌后，可以视为使用一张无次数限制的基本牌。",
	sm_boxing: "薄幸",
	sm_boxing_info: `锁定技，①你成为其他角色使用牌的目标时，你进行判定：若结果不为♥，你弃置一张牌，然后其他角色可交给你一张牌。②若此技能发动次数不小于2，你失去此技能并获得${get.poptip("sm_chongji")}。`,
	sm_chongji: "冲迹",
	sm_chongji_info: "你使用单目标伤害牌/回复体力时，可以消耗1点速度，令此牌额外结算一次/令一名交给过你牌的角色回复等量体力并摸一张牌。",
	dailu_jipao_append: "<span style='font-family: yuanli'>……离我远点，会变得不幸的。</span>",
};

export const characterTitle = {
	sm_dailu: "赛马娘",
};

export const characterIntro = {
	sm_dailu: "传承自异世界的光辉姓名与竞跑能力，自久以来与人类共存。她们继承名留青史的异世界灵魂，身上长着“尾巴和耳朵”，拥有超越人类的奔跑能力，以奔跑为命运。",
};

export const rank = "bp";

export const rarity = "rare";
