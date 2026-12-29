import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	v_caocao: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["dcduoyue", "dcjunhe", "dcxiongwei"],
	},
};

export const skill = {
	//威曹操
	dcduoyue: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			return game.hasPlayer(current => player.canCompare(current));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (_, player, target) => {
					return player.canCompare(target);
				})
				.set("ai", target => 10 - get.attitude(get.player(), target))
				.forResult();
		},
		async content(event, trigger, player) {
			let target = event.targets[0];
			let num = 0;
			while (num < 3) {
				if (!game.hasPlayer(current => player.canCompare(current))) {
					break;
				}
				if (num > 0) {
					const result = await player
						.chooseTarget(`###掇月###请选择一名角色拼点（当前已拼点次数：${num}）`, (_, player, target) => {
							return player.canCompare(target);
						})
						.set("ai", target => get.effect(target, { name: "draw" }, get.player(), get.player()))
						.forResult();
					if (result?.bool && result?.targets?.length) {
						target = result.targets[0];
					} else {
						break;
					}
				}
				num++;
				if (player.canCompare(target)) {
					const result = await player.chooseToCompare(target).forResult();
					const winner = result?.winner;
					if (winner?.isIn()) {
						if (winner === player) {
							const { targets } = await player
								.chooseTarget(`###掇月###你可将此次摸牌改为对一名角色造成1点伤害${num < 3 ? "并中止后续拼点" : ""}`)
								.set("ai", target => {
									const { player, drawEff } = get.event();
									const damageEff = get.damageEffect(target, player, player);
									if (drawEff > damageEff) {
										return 0;
									}
									return damageEff;
								})
								.set("drawEff", (get.effect(player, { name: "draw" }, player, player) * num) / 2)
								.forResult();
							if (targets?.length) {
								player.line(targets);
								await targets[0].damage("nocard");
								break;
							}
						}
						const result = await player
							.chooseBool(`掇月：是否令${get.translation(winner)}摸${get.cnNumber(num)}张牌`)
							.set("choice", get.effect(winner, { name: "draw" }, player, player) > 0)
							.forResult();
						if (result?.bool) {
							await winner.draw(num);
						}
					}
				}
			}
		},
	},
	dcjunhe: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return player.countCards("he") > 0;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCard(get.prompt2(event.skill), "he", [1, Infinity], (card, player) => {
					if (!ui.selected.cards.length) {
						return true;
					}
					const color = get.color(card, player);
					const type = get.type2(card);
					return ui.selected.cards.every(cardx => get.type2(cardx) === type) || ui.selected.cards.every(cardx => get.color(cardx) === color);
				})
				.set("complexCard", true)
				.set("ai", card => {
					const { parent: event, player } = get.event();
					const mark = player.countMark(`${event.skill}_effect`);
					if (mark > 5 || ui.selected.cards.length + mark > 5) {
						return 0;
					}
					return 7 - get.value(card);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const { cards } = event;
			await player.showCards(cards, `${get.translation(player)}发动了【${get.translation(event.name)}】`);
			const num = cards.length + 1;
			const name = `${event.name}_effect`;
			player.setMark(name, num, false);
			player.setStorage(`${event.name}_shown`, [...cards.map(i => get.color(i)), ...cards.map(i => get.type2(i))].unique());
			player.addSkill(name);
		},
		subSkill: {
			effect: {
				audio: "dcjunhe",
				charlotte: true,
				intro: {
					content(storage, player) {
						return `下${get.cnNumber(storage)}次：造成伤害时，可弃置${get.translation(player.getStorage("dcjunhe_shown"))}牌令此伤害+1；受到伤害后摸两张牌”。`;
					},
				},
				trigger: {
					player: "damageEnd",
					source: "damageBegin1",
				},
				filter(event, player) {
					return player.hasMark("dcjunhe_effect");
				},
				async cost(event, trigger, player) {
					if (event.triggername === "damageBegin1") {
						const list = player.getStorage("dcjunhe_shown");
						const target = trigger.player;
						event.result = await player
							.chooseToDiscard(get.prompt(event.skill, target), `弃置一张符合条件的牌并令${get.translation(trigger.player)}即将受到来自你的${trigger.num}点伤害+1`, "he", (card, player) => {
								const { list } = get.event();
								const type = get.type2(card);
								const color = get.color(card);
								return list.includes(type) || list.includes(color);
							})
							.set("list", list)
							.set("goon", get.damageEffect(trigger.player, player, player) > 0)
							.set("ai", card => {
								const { goon } = get.event();
								if (!goon) {
									return 0;
								}
								return 7 - get.value(card);
							})
							.set("chooseonly", true)
							.forResult();
					} else {
						event.result = { bool: true };
					}
				},
				async content(event, trigger, player) {
					player.removeMark(event.name, 1, false);
					if (event.triggername === "damageBegin1") {
						await player.modedDiscard(event.cards);
						trigger.num++;
					} else {
						await player.draw(2);
					}
				},
			},
		},
	},
	dcxiongwei: {
		audio: 2,
		trigger: { global: ["chooseToCompareAfter", "compareMultipleAfter"] },
		filter(event, player) {
			if (event.preserve || event.result?.cancelled) {
				return false;
			} else if (event.name === "chooseToCompare" && event.compareMultiple) {
				return false;
			}
			const list = get.info("dcxiongwei").getList(event, player);
			const targets = list.map(info => info[0]);
			const cards = list.flatMap(([target, card]) => {
				if (target.group !== "wei" || target === player) {
					return [];
				}
				return get.position(card) === "d" ? [card] : [];
			});
			if (!targets.some(current => current === player)) {
				return false;
			} else if (!targets.some(current => current !== player && current.group === "wei")) {
				return false;
			}
			return cards.length;
		},
		locked: false,
		forced: true,
		async content(event, trigger, player) {
			const list = get.info(event.name).getList(trigger, player);
			const targets = list.flatMap(([target]) => {
				if (target === player || target.group !== "wei") {
					return [];
				}
				return target.isIn() && !target.hasMark("dcjunhe_effect") ? [target] : [];
			});
			const cards = list.flatMap(([target, card]) => {
				if (target === player || target.group !== "wei") {
					return [];
				}
				return get.position(card) === "d" ? [card] : [];
			});
			await player.gain(cards, "gain2");
			if (!player.hasMark("dcjunhe_effect") || !targets.length) {
				return;
			}
			let target;
			if (targets.length === 1) {
				target = targets[0];
			} else {
				const result = await player
					.chooseTarget("###雄威###你可将“军令”次数交给其中一名魏势力角色")
					.set("filterTarget", (_, __, target) => get.event().targetx.includes(target))
					.set("targetx", targets)
					.set("ai", target => {
						const player = get.player();
						let att = get.attitude(player, target);
						if (target.hasSkill("gangzhi")) {
							return 0;
						} else if (target.hasSkillTag("jueqing")) {
							att = att / 2;
						}
						return att;
					})
					.forResult();
				if (result?.bool && result?.targets?.length) {
					target = result.targets[0];
				}
			}
			if (!target) {
				return;
			}
			const result = await player
				.chooseNumbers("雄威", [
					{
						prompt: `请选择你要交给${get.translation(target)}的“军合”次数`,
						min: 1,
						max: player.countMark("dcjunhe_effect"),
					},
				])
				.set("processAI", () => {
					const { player, target } = get.event();
					if (get.attitude(player, target) > 0 && !target.hasMark("dcjunhe_effect")) {
						return [1];
					}
					return false;
				})
				.set("target", target)
				.forResult();
			if (result?.bool && result?.numbers) {
				const number = result.numbers[0];
				player.line(target);
				game.log(player, "将", number, "次“军合”效果交给了", target);
				player.removeMark("dcjunhe_effect", number, false);
				target.addMark("dcjunhe_effect", number, false);
				target.setStorage("dcjunhe_shown", player.getStorage("dcjunhe_shown"));
				target.addSkill("dcjunhe_effect");
			}
		},
		getList(event, player) {
			let list = [];
			if (event.targets?.length) {
				list.push([event.player, event.result.player]);
				if (event.compareMeanwhile || event.player === player) {
					for (const i in event.targets) {
						list.push([event.targets[i], event.result.targets[i]]);
					}
				} else if (event.targets.includes(player)) {
					const index = event.targets.findIndex(target => target === player);
					list.push([player, event.result.targets[index]]);
				}
			} else {
				list = [
					[event.player, event.card1],
					[event.target, event.card2],
				];
			}
			return list;
		},
	},
};

export const translate = {
	v_caocao: "威曹操",
	v_caocao_prefix: "威",
	dcduoyue: "掇月",
	dcduoyue_info: "出牌阶段开始时，你可进行至多三次拼点，你可令赢的角色摸当前拼点次数张牌。若你赢，你可改为对一名角色造成1点伤害并终止后续拼点。",
	dcjunhe: "军合",
	dcjunhe_info: "准备阶段，你可展示任意张颜色或类别相同的牌并获得“军合”效果：你下X次（X为你展示的牌数+1）：造成伤害时，可弃置一张与展示牌颜色或类别相同的牌令此伤害+1；受到伤害后摸两张牌。",
	dcxiongwei: "雄威",
	dcxiongwei_info: "你和魏势力角色拼点后，你获得其拼点的牌。若如此做，且该角色没有“军合“效果，则你可以将任意次数的“军合”转移给该角色。",
	"#dcduoyue1": "月升，月升，乌鹊绕匝天下惊! ",
	"#dcduoyue2": "月下举世皆白，唯我独黑。",
	"#dcjunhe1": "聚兵如铁，方能碎尽敌胆。",
	"#dcjunhe2": "万众一口，可吞千里之国。",
	"#dcxiongwei1": "哼哼哼，独夫之心，非百城可易。",
	"#dcxiongwei2": "设使天下无孤，不知几人称帝、几人称王? ",
	"#v_caocao:die": "孤这一生，何其壮哉! 哈哈哈哈哈哈! ",
};

export const characterTitle = {
	v_caocao: "山海归心",
};

export const rank = "b";

export const rarity = "rare";
