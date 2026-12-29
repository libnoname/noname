import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	pe_yangyuhuan: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["peyichuan", "pexiuhua"],
	},
};

export const skill = {
	//杨玉环
	peyichuan: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return game.hasPlayer(current => current !== player);
		},
		chooseButton: {
			dialog(event, player) {
				return ui.create.dialog(get.prompt2("peyichuan"), "hidden");
			},
			chooseControl(event, player) {
				return ["basic", "trick", "equip", "cancel2"];
			},
			check(event, player) {
				return "basic";
			},
			backup(result, player) {
				return {
					audio: "peyichuan",
					control: result.control,
					async content(event, trigger, player) {
						const { control: type } = get.info(event.name);
						const targets = game.filterPlayer(current => current !== player).sortBySeat();
						player.line(targets);
						const map = await game.chooseAnyOL(targets, get.info("peyichuan").chooseToGive, [player, type]).forResult();
						if (!map.size) {
							return;
						}
						const cards = [];
						let num = 0;
						const gainMax = [];
						for (const target of Array.from(map.keys())) {
							const result = map.get(target);
							if (result?.bool && result.cards?.length) {
								cards.addArray(result.cards);
								if (result.cards.length >= num) {
									if (result.cards.length > num) {
										num = result.cards.length;
										gainMax.length = 0;
									}
									gainMax.push(target);
								}
							} else {
								target.addSkill("peyichuan_direct");
							}
						}
						if (cards.length) {
							await player.gain({
								cards: cards,
								animate: "giveAuto",
							});
						}
						const next = game.createEvent("PeyichuanAfter", false);
						next.player = player;
						next.targets = gainMax;
						next.setContent("emptyEvent");
					},
				};
			},
		},
		chooseToGive(target, player, type) {
			const next = target.chooseCard({
				prompt: `驿传：是否交给${get.translation(player)}任意张${get.translation(type)}牌`,
				position: "he",
				filterCard(card) {
					return get.type2(card) === get.event().type;
				},
				selectCard: [1, Infinity],
				allowChooseAll: true,
			});
			next.set("type", type);
			next.set("att", get.attitude(target, player));
			next.set("ai", card => {
				const { att, player } = get.event();
				if (att > 0) {
					return 15 - get.value(card);
				}
				if (!player.hasSkill("peyichuan_direct")) {
					return 5 - get.value(card);
				}
				return 0;
			});
			return next;
		},
		ai: {
			order: 9,
			result: {
				player: 1,
			},
		},
		subSkill: {
			backup: {},
			direct: {
				silent: true,
				charlotte: true,
				mark: true,
				intro: {
					content: "不能响应1号位使用的牌",
				},
				trigger: { global: "useCard" },
				filter(event, player) {
					return event.player.getSeatNum() === 1;
				},
				async content(event, trigger, player) {
					trigger.directHit.add(player);
				},
			},
		},
	},
	pexiuhua: {
		audio: 2,
		forced: true,
		trigger: {
			player: ["gainAfter", "PeyichuanAfter"],
			global: "loseAsyncAfter",
		},
		filter(event, player) {
			if (event.name === "PeyichuanAfter") {
				return event.targets?.length > 0;
			}
			return game.hasPlayer(current => {
				if (current === player) {
					return false;
				}
				return event.getl?.(current)?.cards2?.some(card => event.getg?.(player)?.includes(card));
			});
		},
		getIndex(event, player) {
			if (event.name === "PeyichuanAfter") {
				return 1;
			}
			if (event.name === "loseAsync" && event.type !== "gain") {
				return [];
			}
			return game.filterPlayer(current => {
				if (current === player) {
					return false;
				}
				return event.getl?.(current)?.cards2?.some(card => event.getg?.(player)?.includes(card));
			});
		},
		logTarget(event, player, name, target) {
			if (event.name === "PeyichuanAfter") {
				return event.targets.sortBySeat();
			}
			return target;
		},
		async content(event, trigger, player) {
			if (trigger.name === "PeyichuanAfter") {
				await game.doAsyncInOrder(trigger.targets.concat([player]), async target => {
					await target.recover();
					await target.draw({ num: 3 });
				});
			} else {
				const target = event.targets[0];
				const num = trigger.getl(target).cards2.filter(card => trigger.getg(player).includes(card)).length;
				if (num > 0) {
					await target.draw({ num: num });
				}
			}
		},
	},
};

export const translate = {
	pe_yangyuhuan: "杨玉环",
	peyichuan: "驿传",
	peyichuan_info: "出牌阶段限一次，你可以声明一种牌类型，所有其他角色同时选择是否交给你任意张此类型的牌，不执行的角色不能响应一号位使用牌直到游戏结束。",
	pexiuhua: "羞花",
	pexiuhua_info: `锁定技，当你获得其他角色的牌后，其摸等量的牌；${get.poptip("peyichuan")}结算后，你和交给你牌最多的角色各回复1点体力并摸三张牌。`,
};

export const characterTitle = {
	pe_yangyuhuan: "贵妃醉酒",
};

export const rank = "a";

export const rarity = "legend";
