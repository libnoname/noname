import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_liuhong: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["twyujue", "twgezhi", "twfengqi"],
		isZhugong: true,
	},
};

export const skill = {
	twyujue: {
		audio: 2,
		global: "twyujue_give",
		trigger: {
			player: "gainAfter",
			global: "loseAsyncAfter",
		},
		direct: true,
		filter(event, player) {
			if (player === _status.currentPhase) {
				return false;
			}
			const cards = event.getg(player);
			if (!cards.length) {
				return false;
			}
			return game.hasPlayer(current => {
				if (current === player) {
					return false;
				}
				const evt = event.getl(current);
				if (!evt || !evt.cards2 || !evt.cards2.filter(card => cards.includes(card)).length) {
					return false;
				}
				return !current.hasSkill("twyujue_effect0") || !current.hasSkill("twyujue_effect1");
			});
		},
		async content(event, trigger, player) {
			const gainedCards = trigger.getg(player);
			const targets = game
				.filterPlayer(current => {
					if (current === player) {
						return false;
					}
					const evt = trigger.getl(current);
					if (!evt || !evt.cards2 || !evt.cards2.filter(card => gainedCards.includes(card)).length) {
						return false;
					}
					return !current.hasSkill("twyujue_effect0") || !current.hasSkill("twyujue_effect1");
				})
				.sortBySeat();
			for (const target of targets) {
				if (!target.isIn()) {
					continue;
				}
				let count = 2;
				if (target.hasSkill("twyujue_effect0")) {
					count--;
				}
				if (target.hasSkill("twyujue_effect1")) {
					count--;
				}
				count = Math.min(count, trigger.getl(target).cards2.filter(card => gainedCards.includes(card)).length);
				for (let index = 0; index < count; index++) {
					const boolResult = await player
						.chooseBool({
							prompt: get.prompt("twyujue", target),
							prompt2: "可令其选择本回合内未选择过的一项：⒈弃置攻击范围内一名角色的一张牌。⒉下一次使用牌时，从牌堆中获得一张同类别的牌。",
							ai: () => get.attitude(player, target) > 0,
						})
						.forResult();
					if (boolResult.bool) {
						player.logSkill("twyujue", target);
						const availableEffects = [0, 1];
						if (target.hasSkill("twyujue_effect0")) {
							availableEffects.remove(0);
						}
						if (target.hasSkill("twyujue_effect1")) {
							availableEffects.remove(1);
						}
						let effectIndex;
						if (availableEffects.length === 1) {
							effectIndex = availableEffects[0];
						} else if (availableEffects.length > 1) {
							const controlResult = await target
								.chooseControl({
									choiceList: ["弃置攻击范围内一名角色的一张牌", "下一次使用牌时，从牌堆中获得一张同类别的牌"],
									ai: (event, player) => (game.hasPlayer(current => player.inRange(current) && current.hasDiscardableCards(player, "he") && get.effect(current, { name: "guohe_copy2" }, player, player) > 0) ? 0 : 1),
								})
								.forResult();
							effectIndex = controlResult.index;
						}
						if (effectIndex != null) {
							target.addTempSkill(`twyujue_effect${effectIndex}`);
						}
						if (effectIndex === 0 && game.hasPlayer(current => target.inRange(current) && current.hasDiscardableCards(target, "he"))) {
							const discardTargetResult = await target
								.chooseTarget({
									prompt: "弃置攻击范围内一名角色的一张牌",
									forced: true,
									filterTarget: (card, player, target) => player.inRange(target) && target.hasDiscardableCards(player, "he"),
									ai: target => get.effect(target, { name: "guohe_copy2" }, _status.event.player, _status.event.player),
								})
								.forResult();
							if (discardTargetResult.bool) {
								const discardTarget = discardTargetResult.targets[0];
								target.line(discardTarget, "green");
								await target.discardPlayerCard({ target: discardTarget, position: "he", forced: true });
							}
						}
					}
					await game.delayx();
				}
			}
		},
		subSkill: {
			clear: {
				onremove: true,
			},
			effect0: { charlotte: true },
			effect1: {
				charlotte: true,
				trigger: { player: "useCard" },
				usable: 1,
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					player.unmarkSkill("twyujue_effect1");
					const type2 = get.type2(trigger.card, false);
					const card = get.cardPile2(card => get.type2(card, false) === type2);
					if (card) {
						await trigger.player.gain({ cards: [card], animate: "gain2" });
					}
				},
				mark: true,
				marktext: "爵",
				intro: { content: "使用下一张牌时，从牌堆中获得一张类型相同的牌" },
			},
		},
	},
	twyujue_give: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			if (!player.hasCards("he")) {
				return false;
			}
			const targets = game.filterPlayer(current => current !== player && current.hasSkill("twyujue"));
			if (!targets.length) {
				return false;
			}
			for (const target of targets) {
				let num = 2;
				if (player.group === "qun" && target.hasZhuSkill("twfengqi", player)) {
					num = 4;
				}
				if (target.countMark("twyujue_clear") < num) {
					return true;
				}
			}
			return false;
		},
		selectCard() {
			const player = _status.event.player;
			const targets = game.filterPlayer(current => current !== player && current.hasSkill("twyujue"));
			return [
				1,
				Math.max(
					...targets.map(target => {
						let num = 2;
						if (player.group === "qun" && target.hasZhuSkill("twfengqi", player)) {
							num = 4;
						}
						return num - target.countMark("twyujue_clear");
					})
				),
			];
		},
		filterCard: true,
		filterTarget(card, player, target) {
			if (!target.hasSkill("twyujue")) {
				return false;
			}
			let num = 2;
			if (player.group === "qun" && target.hasZhuSkill("twfengqi", player)) {
				num = 4;
			}
			return num - target.countMark("twyujue_clear") >= Math.max(1, ui.selected.cards.length);
		},
		selectTarget() {
			const player = _status.event.player;
			const targets = game.filterPlayer(current => current !== player && current.hasSkill("twyujue"));
			return targets.length > 1 ? 1 : -1;
		},
		complexSelect: true,
		prompt() {
			const player = _status.event.player;
			const targets = game.filterPlayer(current => current !== player && current.hasSkill("twyujue"));
			return `将任意张牌交给${get.translation(targets)}${targets.length > 1 ? "中的一人" : ""}`;
		},
		position: "he",
		discard: false,
		lose: false,
		delay: false,
		check(card) {
			if (ui.selected.cards.length) {
				return 0;
			}
			const player = _status.event.player;
			if (game.hasPlayer(current => lib.skill.twyujue_give.filterTarget(null, player, current) && get.attitude(player, current) > 0)) {
				const value = get.value(card);
				if (value <= 0 && get.position(card) === "e") {
					return 100 - value;
				}
				if (!player.hasSkill("twyujue_effect1") && player.hasCard(cardx => cardx !== card && player.getUseValue(cardx, null, true) > 0, "hs")) {
					return 6 - get.value(card);
				}
				if (!player.hasSkill("twyujue_effect0") && game.hasPlayer(current => player.inRange(current) && current.hasDiscardableCards(player, "he") && get.effect(current, { name: "guohe_copy2" }, player, player) > 0)) {
					return 5.5 - get.value(card);
				}
			}
			return 0;
		},
		async content(event, trigger, player) {
			const { cards, target } = event;
			game.trySkillAudio("twyujue", target);
			const giveEvent = player.give(cards, target);
			target.addTempSkill("twyujue_clear");
			target.addMark("twyujue_clear", cards.length, false);
			await giveEvent;
		},
		ai: {
			order: 10,
			result: { target: 1 },
		},
	},
	twgezhi: {
		audio: 2,
		trigger: { player: "useCard" },
		filter(event, player) {
			if (!player.hasCards("h")) {
				return false;
			}
			const evt = event.getParent("phaseUse");
			if (!evt || evt.player !== player) {
				return false;
			}
			const type = get.type2(event.card, false);
			return !player.hasHistory("useCard", evtx => evtx !== event && get.type2(evtx.card, false) === type && evtx.getParent("phaseUse") === evt, event);
		},
		async cost(event, trigger, player) {
			if (!event.isMine() && !event.isOnline()) {
				await game.delayx();
			}
			event.result = await player
				.chooseCard({
					prompt: "是否发动【革制】重铸一张牌？",
					filterCard: lib.filter.cardRecastable,
					ai: card => 5.5 - get.value(card),
				})
				.forResult();
		},
		async content(event, trigger, player) {
			await player.recast(event.cards);
		},
		group: "twgezhi_buff",
		subSkill: {
			buff: {
				audio: "twgezhi",
				trigger: { player: "phaseUseEnd" },
				filter(event, player) {
					return player.getHistory("lose", evt => evt.getParent(3).name === "twgezhi" && evt.getParent("phaseUse") === event).length > 1;
				},
				async cost(event, trigger, player) {
					event.result = await player
						.chooseTarget({
							prompt: get.prompt("twgezhi"),
							prompt2: "你可以令一名角色选择获得一个其未获得过的效果：⒈攻击范围+2；⒉手牌上限+2；⒊加1点体力上限。",
							filterTarget: (_card, player, target) => !target.hasSkill("twgezhi_选项一") || !target.hasSkill("twgezhi_选项二") || !target.hasSkill("twgezhi_选项三"),
							ai: target => get.attitude(_status.event.player, target),
						})
						.forResult();
				},
				async content(event, trigger, player) {
					const target = event.targets[0];
					event.target = target;
					const controls = ["选项一", "选项二", "选项三"].filter(control => !target.hasSkill(`twgezhi_${control}`));
					let control = controls[0];
					if (controls.length > 1) {
						const controlResult = await target
							.chooseControl({
								controls,
								choiceList: ["令自己的攻击范围+2", "令自己的手牌上限+2", "令自己的体力上限+1"],
								ai: () => {
									const player = _status.event.player;
									const controls = _status.event.controls;
									if (controls.includes("选项一") && game.hasPlayer(current => (get.realAttitude || get.attitude)(player, current) < 0 && get.distance(player, current, "attack") > 1)) {
										return "选项一";
									}
									if (controls.includes("选项二") && player.needsToDiscard()) {
										return "选项二";
									}
									if (controls.includes("选项三")) {
										return "选项三";
									}
									return controls.randomGet();
								},
							})
							.forResult();
						control = controlResult.control;
					}
					target.addSkill(`twgezhi_${control}`);
					if (control === "选项三") {
						await target.gainMaxHp();
					}
					await game.delayx();
				},
			},
			选项一: {
				charlotte: true,
				mod: {
					attackFrom(from, to, distance) {
						return distance - 2;
					},
				},
				mark: true,
				marktext: " +2 ",
				intro: { content: "攻击范围+2" },
			},
			选项二: {
				charlotte: true,
				mod: {
					maxHandcard(player, num) {
						return num + 2;
					},
				},
				mark: true,
				marktext: " +2 ",
				intro: { content: "手牌上限+2" },
			},
			选项三: {
				charlotte: true,
				mark: true,
				marktext: " +1 ",
				intro: { content: "体力上限+1" },
			},
		},
	},
	twfengqi: {
		locked: true,
		zhuSkill: true,
		trigger: { player: "twgezhi_buffAfter" },
		direct: true,
		filter(event, player) {
			if (!event.target || !event.target.isIn() || !player.hasZhuSkill("twfengqi", event.target)) {
				return false;
			}
			const target = event.target;
			return target.getStockSkills(true, true).some(skill => {
				if (target.hasSkill(skill)) {
					return false;
				}
				var info = get.info(skill);
				return info && info.zhuSkill;
			});
		},
		skillAnimation: true,
		animationColor: "thunder",
		async content(event, trigger, player) {
			const target = trigger.target;
			const result = await target
				.chooseBool({
					prompt: get.prompt("twfengqi"),
					prompt2: "获得武将牌上的所有主公技",
				})
				.forResult();
			if (result.bool) {
				target.logSkill("twfengqi", player);
				const skills = target.getStockSkills(true, true).filter(skill => {
					if (target.hasSkill(skill)) {
						return false;
					}
					var info = get.info(skill);
					return info && info.zhuSkill;
				});
				target.addSkills(skills);
				//for(var i of skills) target.addSkillLog(i);
			}
		},
		ai: {
			combo: "twyujue",
		},
	},
};

export const translate = {
	tw_liuhong: "TW刘宏",
	tw_liuhong_prefix: "TW",
	twyujue: "鬻爵",
	twyujue_give: "鬻爵",
	twyujue_info: "①其他角色的出牌阶段内，可以交给你任意张牌（每阶段上限为两张）。②当你于回合外获得其他角色的一张牌后，你可令其选择本回合内未选择过的一项：⒈弃置攻击范围内一名角色的一张牌。⒉下一次使用牌时，从牌堆中获得一张同类别的牌。",
	twgezhi: "革制",
	twgezhi_info: "①当你于出牌阶段内首次使用某种类别的牌时，你可以重铸一张手牌。②出牌阶段结束时，若你本阶段内因〖革制①〗失去过至少两张牌，则你可以令一名角色选择获得一个其未获得过的效果：⒈攻击范围+2；⒉手牌上限+2；⒊加1点体力上限。",
	twfengqi: "烽起",
	twfengqi_info: "主公技，锁定技。①其他群势力角色发动〖鬻爵①〗时，将每阶段上限改为四张。②以其他角色为目标的〖革制②〗结算结束后，目标角色可以获得其武将牌上的主公技。",
	"#twyujue1": "财物交足，官位任取。",
	"#twyujue2": "卖官鬻爵，取财之道。",
	"#twgezhi1": "改革旧制，保我汉室长存！",
	"#twgezhi2": "革除旧弊，方乃中兴！",
	"#tw_liuhong:die": "汉室中兴，还需尔等忠良……",
};

export const characterTitle = {
	tw_liuhong: "汉灵帝",
};

export const rank = "c";

export const rarity = "junk";
