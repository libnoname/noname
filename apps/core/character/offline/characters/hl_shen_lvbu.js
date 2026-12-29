import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	hl_shen_lvbu: {
		sex: "male",
		group: "shen",
		hp: 8,
		skills: ["peshenwei", "pexiuluo", "peduomo"],
		groupInGuozhan: "qun",
	},
};

export const skill = {
	//虎牢神吕布
	peshenwei: {
		trigger: {
			player: "phaseUseBegin",
		},
		filter(event, player) {
			return player.getHp() > 0;
		},
		async cost(event, trigger, player) {
			const len = Math.min(4, player.getHp());
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					selectTarget: [1, len],
					filterTarget(card, player, target) {
						return target.countDiscardableCards(target, "he") > 0;
					},
					ai(target) {
						const player = get.player();
						if (player.hp <= ui.selected.targets?.length) {
							return 0;
						}
						return get.effect(target, { name: "guohe_copy2" }, player, player);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const { targets } = event;
			await player.loseHp(targets.length);
			await game.doAsyncInOrder(targets, async target => {
				const result = await target
					.chooseToDiscard({
						position: "he",
						selectCard: 2,
						forced: true,
					})
					.forResult();
				const { cards } = result;
				if (!cards.some(card => get.name(card) === "shan")) {
					await player.turnOver();
					await player.gainPlayerCard({ target, position: "h", forced: true });
				}
			});
		},
	},
	pexiuluo: {
		forced: true,
		mod: {
			cardname(card, player) {
				if (["tao", "jiu"].includes(card.name)) {
					return "sha";
				}
			},
			cardnature(card, player) {
				if (card.name === "tao") {
					return "fire";
				}
				if (card.name === "jiu") {
					return "thunder";
				}
			},
			cardUsable(card, player) {
				if (get.is.ordinaryCard(card) && ["tao", "jiu"].includes(card.cards[0].name) && get.name(card) === "sha") {
					return Infinity;
				}
			},
		},
		trigger: {
			player: ["damageBegin3", "useCard1"],
			source: "damageBegin1",
		},
		filter(event, player) {
			if (event.name === "useCard") {
				return get.name(event.card) === "sha" && event.modSkill.cardname === "pexiuluo" && event.addCount !== false;
			}
			return true;
		},
		async content(event, trigger, player) {
			if (trigger.name === "useCard") {
				trigger.addCount = false;
				const stat = player.getStat().card;
				const name = trigger.card.name;
				if (typeof stat[name] === "number") {
					stat[name]--;
				}
				game.log(trigger.card, "不计入次数");
			} else {
				trigger.num++;
			}
		},
	},
	peduomo: {
		limited: true,
		skillAnimation: true,
		animationColor: "metal",
		trigger: {
			player: "dying",
		},
		check: () => true,
		derivation: ["pedaojue"],
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			if (player.countCards("h") > 0) {
				await player.recoverTo(player.countCards("h"));
			}
			await player.addSkills(get.info(event.name).derivation);
		},
	},
	pedaojue: {
		trigger: {
			player: "useCardToPlayer",
		},
		filter(event, player) {
			return get.name(event.card) === "sha" && event.targets.length === 1 && get.info("pedaojue").getSkills(player).length > 0 && get.info("pedaojue").getSkills(event.target).length > 0;
		},
		getSkills(player) {
			return player.getStockSkills(true, true).filter(i => !get.info(i).charlotte && player.hasSkill(i, null, false, false));
		},
		async cost(event, trigger, player) {
			const { target } = trigger;
			const list1 = get.info(event.skill).getSkills(player);
			const list2 = get.info(event.skill).getSkills(target);
			const result = await player
				.chooseButton({
					createDialog: [get.prompt2(event.skill, target), `<div class="text center">你的技能</div>`, [list1.map(i => [i, player.name]), "skill"], `<div class="text center">${get.translation(target)}的技能</div>`, [list2.map(i => [i, target.name]), "skill"]],
					selectButton: 2,
					filterButton(button) {
						if (!ui.selected.buttons?.length) {
							return get.event().list1.includes(button.link);
						}
						return get.event().list2.includes(button.link);
					},
					ai(button) {
						return Math.random() - 0.5;
					},
				})
				.set("list1", list1)
				.set("list2", list2)
				.forResult();
			if (result.bool && result.links?.length) {
				event.result = {
					bool: true,
					cost_data: result.links,
				};
			}
		},
		logTarget: "target",
		async content(event, trigger, player) {
			const {
				targets: [target],
				cost_data: list,
			} = event;
			const map = player.getStorage(`${event.name}clear`, {});
			map[target.playerid] ??= [[], []];
			map[target.playerid][0].push(list[0]);
			map[target.playerid][1].push(list[1]);
			player.addTempSkill(`${event.name}_clear`);
			player.setStorage(`${event.name}_clear`, map, true);
			await player.changeSkills([list[1]], [list[0]]).set("forceDie", true).set("includeOut", true);
			await target.changeSkills([list[0]], [list[1]]).set("forceDie", true).set("includeOut", true);
		},
		subSkill: {
			clear: {
				charlotte: true,
				intro: {
					content(map, player) {
						if (!map) {
							return "无";
						}
						let str = "";
						for (const id in map) {
							const list = map[id];
							const target = (_status.connectMode ? lib.playerOL : game.playerMap)[id];
							str += `<li>${get.translation(target)}：${get.translation(list[0])}|${get.translation(list[1])}<br>`;
						}
						return str;
					},
				},
				onremove(player, skill) {
					const map = player.getStorage(skill, {});
					if (Object.keys(map)?.length) {
						for (const id in map) {
							const list = map[id];
							const target = (_status.connectMode ? lib.playerOL : game.playerMap)[id];
							player
								.changeSkills(list[0], list[1])
								.set("forceDie", true)
								.set("includeOut", true)
								.set("$handle", (player, addSkill, removeSkill) => {
									player.addSkillLog(addSkill);
									game.broadcastAll(player => {
										player.skills.sort((a, b) => {
											const getNum = (skill, player) => {
												const skills = player.getStockSkills(true, true);
												return skills.includes(skill) ? skills.indexOf(skill) : skills.length;
											};
											return getNum(a, player) - getNum(b, player);
										});
									}, player);
									player.update();
									player.removeSkillLog(removeSkill);
								});
							target
								.changeSkills(list[1], list[0])
								.set("forceDie", true)
								.set("includeOut", true)
								.set("$handle", (player, addSkill, removeSkill) => {
									player.addSkillLog(addSkill);
									game.broadcastAll(player => {
										player.skills.sort((a, b) => {
											const getNum = (skill, player) => {
												const skills = player.getStockSkills(true, true);
												return skills.includes(skill) ? skills.indexOf(skill) : skills.length;
											};
											return getNum(a, player) - getNum(b, player);
										});
									}, player);
									player.update();
									player.removeSkillLog(removeSkill);
								});
						}
						delete player.storage[skill];
					}
				},
			},
		},
	},
};

export const translate = {
	hl_shen_lvbu: "虎牢神吕布",
	hl_shen_lvbu_prefix: "虎牢|神",
	peshenwei: "神威",
	pexiuluo: "修罗",
	peduomo: "堕魔",
	pedaojue: "道绝",
	peshenwei_info: "出牌阶段开始时，你可以失去任意点体力(至多为4)，然后令等量名角色依次弃两张牌，若其未弃置【闪】，你将武将牌翻面并获得其一张手牌。",
	pexiuluo_info: "锁定技，你的【桃】/【酒】均视为无次数限制的火/雷【杀】；你造成和受到的伤害均+1。",
	peduomo_info: `限定技，当你进入濒死状态时，你可以将体力值回复至手牌数，然后获得技能${get.poptip("pedaojue")}。`,
	pedaojue_info: "当你使用【杀】指定唯一目标时，你可以与其交换武将牌上的一个技能直到本回合结束。",
};

export const characterTitle = {
	hl_shen_lvbu: "魔神再临",
};

export const rank = "am";

export const rarity = "epic";
