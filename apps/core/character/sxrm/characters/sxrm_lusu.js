import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sxrm_lusu: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["sxrmwanli", "sxrmlishui"],
	},
};

export const skill = {
	//嗔鲁肃
	sxrmwanli: {
		audio: 2,
		trigger: { global: "roundStart" },
		filter(event, player) {
			return game.roundNumber == 1 && player.hasCards("he") && game.hasPlayer(current => current != player);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCardTarget({
					prompt: get.prompt2(event.skill),
					position: "he",
					selectCard: [1, Infinity],
					allowChooseAll: true,
					filterTarget: lib.filter.notMe,
					ai(target) {
						const player = get.player();
						return -get.attitude(player, target);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const {
				cards,
				targets: [target],
			} = event;
			await player.give(cards, target);
			let skill = event.name + "_effect";
			player.addSkill(skill);
			const map = player.getStorage(skill, new Map());
			if (map.has(target)) {
				map.get(target).giveNum += 3 * cards.length;
			} else {
				map.set(target, {
					giveNum: 3 * cards.length,
					roundNumber: 4,
					huanqian: false,
				});
			}
			player.setStorage(skill, map, true);
		},
		group: "sxrmwanli_draw",
		subSkill: {
			effect: {
				charlotte: true,
				onremove: true,
				intro: {
					content(storage = new Map()) {
						if (!storage?.size) {
							return "账单是空的？！";
						}
						let str = "当前账单：<br>";
						for (const [target, { giveNum, roundNumber, huanqian }] of storage) {
							let str1 = `${get.translation(target)}：第${roundNumber}轮结束时还${get.cnNumber(giveNum)}张牌`;
							let str2 = "";
							if (!target.isAlive()) {
								str2 += "已死亡";
							}
							if (huanqian) {
								if (str2) {
									str2 += "，且已还钱";
								} else {
									str2 += "已还钱";
								}
							}
							if (str2) {
								str1 = `<span style="text-decoration: line-through;">${str1}</span>（${str2}）`;
							}
							str1 = `<li>${str1}`;
							str += str1;
						}
						return str;
					},
				},
				audio: "sxrmwanli",
				trigger: { global: "roundEnd" },
				filter(event, player) {
					return get.info("sxrmwanli_effect").logTarget(event, player).length > 0;
				},
				forced: true,
				logTarget(event, player) {
					return game
						.filterPlayer(current => {
							const storage = player.getStorage("sxrmwanli_effect", new Map());
							return storage.has(current) && !storage.get(current).huanqian && game.roundNumber == storage.get(current).roundNumber;
						})
						.sortBySeat();
				},
				async content(event, trigger, player) {
					const storage = player.getStorage(event.name, new Map());
					for (const target of event.targets) {
						if (!target.isIn() || !storage.has(target)) {
							continue;
						}
						const num = storage.get(target).giveNum;
						const map = player.getStorage(event.name, new Map());
						map.get(target).huanqian = true;
						player.setStorage(event.name, map, true);
						const result = await target.chooseToGive(num, player, true).forResult();
						if (result?.cards?.length < num) {
							target.clearSkills();
						}
					}
				},
			},
			draw: {
				audio: "sxrmwanli",
				trigger: { player: "phaseDrawBegin2" },
				filter(event, player) {
					return (
						!event.numFixed &&
						game.hasPlayer2(current => {
							const storage = player.getStorage("sxrmwanli_effect", new Map());
							if (!storage.has(current)) {
								return false;
							}
							return storage.get(current).huanqian || current.isDead();
						})
					);
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					trigger.num +=
						3 *
						game.countPlayer2(current => {
							const storage = player.getStorage("sxrmwanli_effect", new Map());
							if (!storage.has(current)) {
								return false;
							}
							return storage.get(current).huanqian || current.isDead();
						});
				},
			},
		},
	},
	sxrmlishui: {
		audio: 2,
		trigger: { target: "useCardToTargeted" },
		filter(event, player) {
			return (
				get.color(event.card) == "black" &&
				game.hasPlayer(current => {
					const storage = player.getStorage("sxrmwanli_effect", new Map());
					return storage.has(current) && !storage.get(current).huanqian;
				})
			);
		},
		async content(event, trigger, player) {
			await player.draw();
			const targets = game.filterPlayer(current => {
				const storage = player.getStorage("sxrmwanli_effect", new Map());
				return storage.has(current) && !storage.get(current).huanqian && player.canCompare(current);
			});
			if (!targets.length) {
				return;
			}
			let result =
				targets.length == 1
					? { bool: true, targets }
					: await player
							.chooseTarget({
								prompt: "选择一名“万利”角色拼点",
								filterTarget: (card, player, target) => {
									return get.event().targets?.includes(target);
								},
								forced: true,
								targets,
								ai(target) {
									const player = get.player();
									return -get.attitude(player, target);
								},
							})
							.forResult();
			if (!result?.bool) {
				return;
			}
			const target = result.targets[0];
			result = await player.chooseToCompare(target).forResult();
			if (result?.winner == player) {
				const map = player.getStorage("sxrmwanli_effect", new Map());
				if (!map.size) {
					return;
				}
				player.say("还钱！");
				map.get(target).roundNumber--;
				player.setStorage("sxrmwanli_effect", map, true);
				game.log(target, "的“还钱”时间被提前一轮");
			}
		},
		ai: { combo: "sxrmwanli" },
	},
};

export const translate = {
	sxrm_lusu: "嗔鲁肃",
	sxrm_lusu_prefix: "嗔",
	sxrmwanli: "万利",
	sxrmwanli_info: "①首轮开始时，你可以选择一名其他角色并交给其任意张牌，若如此做，第四轮结束时，其交给你三倍数量的牌（不足则全给并失去所有技能）。②摸牌阶段，若你因〖万利①〗选择的角色已还牌或死亡，你多摸三张牌。",
	sxrmlishui: "理说",
	sxrmlishui_info: `当你成为黑色牌的目标后，你可以摸一张牌并与一名未还牌的因〖万利①〗选择的角色拼点：若你赢，其提前一轮还牌。`,
};

export const characterTitle = {
	sxrm_lusu: "养虺成蛇",
};

export const rank = "a";

export const rarity = "epic";
