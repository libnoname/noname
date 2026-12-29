import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ty_liubei: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["tyqingshi", "tyyilin", "tychengming"],
		isZhugong: true,
	},
};

export const skill = {
	//龙刘备
	tyqingshi: {
		trigger: { player: "phaseZhunbeiBegin" },
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget([1, player.hp], get.prompt2(event.skill), (card, player, target) => target.countCards("h"))
				.set("ai", target => Math.max(0.1, get.attitude(get.player(), target)))
				.forResult();
		},
		async content(event, trigger, player) {
			await player.chooseToDebate(event.targets.sortBySeat()).set("callback", lib.skill.tyqingshi.callback);
		},
		async callback(event, trigger, player) {
			const result = event.debateResult;
			if (result.bool && result.opinion) {
				if (!["red", "black"].includes(result.opinion)) {
					return;
				}
				const targets = result[result.opinion].map(i => i[0]);
				if (result.opinion === "red") {
					for (const target of targets) {
						target.addTempSkill("tyqingshi_distance", "roundStart");
						target.addMark("tyqingshi_distance", 1, false);
					}
				} else {
					await player.draw(targets.length);
					const gains = [];
					const give_map = [];
					while (true) {
						const result = await player
							.chooseCardTarget({
								filterCard(card) {
									return get.itemtype(card) === "card" && !card.hasGaintag("mbjiejian_tag");
								},
								filterTarget(card, player, target) {
									return get.event().canGain(target) && target !== player;
								},
								prompt: "倾师：是否分配手牌？",
								prompt2: "请选择要分配的卡牌和目标",
								ai1(card) {
									return 8 - get.value(card);
								},
								ai2(target) {
									const player = _status.event.player;
									const card = ui.selected.cards[0];
									const att = get.attitude(player, target);
									if (att <= 0) {
										return 0;
									}
									return target.getUseValue(card) + 4;
								},
							})
							.set("canGain", target => targets.includes(target) && !gains.includes(target))
							.forResult();
						if (result.bool && result.targets?.length) {
							give_map.add([result.targets[0], result.cards]);
							player.addGaintag(result.cards, "mbjiejian_tag");
							gains.addArray(result.targets);
						} else {
							break;
						}
						if (!game.hasPlayer(i => i !== player && targets.includes(i) && !gains.includes(i))) {
							break;
						}
					}
					await game
						.loseAsync({
							gain_list: give_map,
							player: player,
							cards: give_map.map(i => i[1]).flat(),
							giver: player,
							animate: "giveAuto",
						})
						.setContent("gaincardMultiple");
				}
			}
		},
		subSkill: {
			distance: {
				charlotte: true,
				mod: {
					globalFrom(from, to, distance) {
						return distance + from.countMark("tyqingshi_distance");
					},
					globalTo(from, to, distance) {
						return distance + to.countMark("tyqingshi_distance");
					},
				},
				onremove: true,
				mark: true,
				intro: {
					content: "你与其他角色的相互距离+$",
				},
			},
		},
	},
	tyyilin: {
		trigger: {
			global: ["gainAfter", "loseAsyncAfter"],
		},
		getIndex(event, player) {
			if (event.name === "loseAsync" && event.type !== "gain") {
				return [];
			}
			if (!event.getl || !event.getg) {
				return [];
			}
			const cardsx = event.getl(player).cards2;
			const cardsy = event.getg(player);
			return game
				.filterPlayer(current => {
					if (current === player) {
						return false;
					}
					if (player.getHistory("useSkill", evt => evt.skill === "tyyilin" && evt.targets?.includes(current)).length) {
						return false;
					}
					if (cardsx.length) {
						const cards = event.getg(current);
						if (cards?.length && cards.some(card => cardsx.includes(card))) {
							return true;
						}
					}
					if (cardsy.length) {
						const evt = event.getl(current);
						if (evt?.cards2?.length && evt.cards2.some(card => cardsy.includes(card))) {
							return true;
						}
					}
					return false;
				})
				.sortBySeat();
		},
		logTarget(event, player, name, target) {
			return target;
		},
		check(event, player, name, target) {
			return get.attitude(player, target) > 0;
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const cards1 = trigger.getl(player)?.cards2;
			const cards2 = trigger.getg(player);
			const cardsx = trigger.getl(target)?.cards2;
			const cardsy = trigger.getg(target);
			if (cards1?.some(card => cardsy.includes(card))) {
				await target
					.chooseToUse({
						filterCard(card) {
							if (get.itemtype(card) !== "card" || !get.event().useCard.includes(card)) {
								return false;
							}
							return lib.filter.filterCard.apply(this, arguments);
						},
						prompt: "是否使用获得的一张牌？",
					})
					.set("useCard", cards1);
			}
			if (cardsx?.some(card => cards2.includes(card))) {
				await player
					.chooseToUse({
						filterCard(card) {
							if (get.itemtype(card) !== "card" || !get.event().useCard.includes(card)) {
								return false;
							}
							return lib.filter.filterCard.apply(this, arguments);
						},
						prompt: "是否使用获得的一张牌？",
					})
					.set("useCard", cardsx);
			}
		},
	},
	tychengming: {
		skillAnimation: true,
		animationColor: "fire",
		trigger: { player: "dying" },
		zhuSkill: true,
		filter(event, player) {
			if (player.hp > 0) {
				return false;
			}
			if (!player.hasZhuSkill("tychengming")) {
				return false;
			}
			return game.hasPlayer(current => current !== player && current.group === "shu");
		},
		limited: true,
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (card, player, target) => target !== player && target.group === "shu")
				.set("ai", target => Math.max(1, get.attitude(get.player(), target)))
				.forResult();
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const cards = player.getCards("hej");
			const target = event.targets[0];
			if (cards.length) {
				await target.gain(cards, "give");
			}
			await player.recoverTo(1);
			const skills = target.getSkills(null, false, false).filter(skill => {
				const info = get.info(skill);
				if (!info || info.charlotte || !get.is.locked(skill) || get.skillInfoTranslation(skill, target).length === 0) {
					return false;
				}
				return true;
			});
			if (skills.length) {
				await target.addSkills("rerende");
			}
		},
	},
};

export const translate = {
	ty_liubei: "桃刘备",
	ty_liubei_prefix: "桃",
	tyqingshi: "倾师",
	tyqingshi_info: "准备阶段，你可令至多你体力值名角色进行议事，若议事结果为：红色，本轮意见为红色的角色各与其以外的角色互相计算距离+1；黑色，你摸意见为黑色的角色数张牌，然后你可以交给任意名意见为黑色的角色各一张牌。",
	tyyilin: "夷临",
	tyyilin_info: "每回合每名角色限一次，当你获得其他角色的牌/其他角色获得你的牌后，你可令获得牌的角色选择是否使用其中一张牌。",
	tychengming: "承命",
	tychengming_info: "主公技，限定技，当你进入濒死时，你可令一名其他蜀势力角色获得你区域里的所有牌，然后你将体力值恢复至1点。若其拥有锁定技，其获得【仁德】。",
};

export const characterTitle = {
	ty_liubei: "见龙献渊",
};

export const rank = "b";

export const rarity = "epic";
