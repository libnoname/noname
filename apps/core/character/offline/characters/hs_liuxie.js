import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	hs_liuxie: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["hsjixu", "hsyouchong"],
	},
};

export const skill = {
	//青史刘协
	hsjixu: {
		enable: "phaseUse",
		filterTarget(card, player, target) {
			const storage = player.getStorage("hsjixu_used");
			const selected = ui.selected.targets;
			if (!selected.length) {
				return true;
			}
			const targets = selected.concat([target]).sortBySeat();
			return !storage.some(targetsx => targetsx.sortBySeat().every((targetx, index) => targetx === targets[index]));
		},
		selectTarget: 2,
		multiline: true,
		multitarget: true,
		complexTarget: true,
		async content(event, trigger, player) {
			const targets = event.targets.sortBySeat();
			const num1 = targets.reduce((sum, target) => (sum += target.countCards("h")), 0);
			const others = game.filterPlayer().removeArray(targets);
			let goon = true;
			player.addTempSkill(`${event.name}_used`, ["phaseChange", "phaseAfter", "phaseBeforeStart"]);
			player.markAuto(`${event.name}_used`, [[...targets]]);
			if (!others.length) {
				goon = true;
			}
			if (others.length === 1 && others[0].countCards("h") <= num1) {
				goon = false;
			}
			if (others.length > 1) {
				for (let i = 0; i < others.length; i++) {
					for (let j = i + 1; j < others.length; j++) {
						if (others[i].countCards("h") + others[j].countCards("h") <= num1) {
							goon = false;
						}
					}
				}
			}
			if (!goon) {
				player.popup("杯具");
				return;
			}
			player.popup("洗具");
			if (_status.connectMode) {
				game.broadcastAll(() => (_status.noclearcountdown = true));
			}
			const cards = get.cards(3, true);
			const map = {};
			while (cards.length) {
				const result = await player
					.chooseButtonTarget({
						createDialog: [`济恤：请选择要分配的牌和目标`, cards],
						forced: true,
						selectButton: [1, 2],
						cardsx: cards,
						targets: targets,
						map: map,
						filterTarget(card, player, target) {
							return get.event().targets.includes(target);
						},
						ai1(button) {
							const { player, map } = get.event();
							return Math.max(
								...game.filterPlayer().map(target => {
									return [...ui.selected.cards, button.link, ...(map[target.playerid] || [])].reduce((sum, card) => {
										return get.value(card, target) * get.attitude(player, target);
									}, 0);
								})
							);
						},
						ai2(target) {
							const player = get.player();
							const card = ui.selected.buttons[0].link;
							if (card) {
								return get.value(card, target) * get.attitude(player, target);
							}
							return 0;
						},
					})
					.forResult();
				if (result?.bool && result.targets?.length && result.links?.length) {
					cards.removeArray(result.links);
					const id = result.targets[0].playerid;
					if (!map[id]) {
						map[id] = [];
					}
					map[id].addArray(result.links);
				} else {
					break;
				}
				const nogain = targets.filter(target => !map[target.playerid]?.length);
				if (cards.length === 1 && nogain.length > 0) {
					map[nogain[0].playerid] = [cards.pop()];
				}
			}
			if (_status.connectMode) {
				game.broadcastAll(() => {
					delete _status.noclearcountdown;
					game.stopCountChoose();
				});
			}
			if (Object.keys(map).length) {
				const gain_list = [];
				for (const i in map) {
					const source = (_status.connectMode ? lib.playerOL : game.playerMap)[i];
					player.line(source, "green");
					gain_list.push([source, map[i]]);
					game.log(source, "获得了", map[i]);
				}
				await game
					.loseAsync({
						gain_list: gain_list,
						giver: player,
						animate: "gain2",
					})
					.setContent("gaincardMultiple");
			}
		},
		ai: {
			order: 7,
			result: {
				target: 1,
			},
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
				intro: {
					content(storage, player, skill) {
						let str = "已触发过的组合：";
						if (!storage.length) {
							str += "无";
						} else {
							for (const targets of storage) {
								str += `<br><li>${get.translation(targets)}`;
							}
						}
						return str;
					},
				},
			},
		},
	},
	hsyouchong: {
		enable: "chooseToUse",
		usable: 1,
		filter(event, player) {
			if (event.responded || event.hsyouchong || !game.hasPlayer(target => target.countCards("h") > player.countCards("h"))) {
				return false;
			}
			const list = get.inpileVCardList(info => {
				if (info[0] !== "basic") {
					return false;
				}
				return event.filterCard(get.autoViewAs({ name: info[2], nature: info[3] }, "unsure"), player, event);
			});
			return list.length > 0;
		},
		hiddenCard(player, name) {
			if (get.type(name) === "basic" && lib.inpile.includes(name) && game.hasPlayer(target => target.countCards("h") > player.countCards("h"))) {
				return true;
			}
		},
		chooseButton: {
			dialog(event, player) {
				const list = get.inpileVCardList(info => {
					if (info[0] !== "basic") {
						return false;
					}
					return event.filterCard(get.autoViewAs({ name: info[2], nature: info[3] }, "unsure"), player, event);
				});
				return ui.create.dialog("优崇", [list, "vcard"], "hidden");
			},
			filter(button, player) {
				return get.event().getParent().filterCard({ name: button.link[2], nature: button.link[3] }, player, get.event().getParent());
			},
			backup(links, player) {
				return {
					selectCard: -1,
					filterCard: () => false,
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
					},
					log: false,
					async precontent(event, trigger, player) {
						if (!game.hasPlayer(target => target.countCards("h") > player.countCards("h"))) {
							return;
						}
						const skill = "hsyouchong";
						const cards = event.result.cards;
						const card = get.autoViewAs(event.result.card, "unsure");
						const result = await player
							.chooseTarget({
								prompt: `优崇：令任意名手牌数多于你的角色选择是否将三张牌当作${get.translation(card)}替你使用`,
								selectTarget: [1, Infinity],
								forced: true,
								filterTarget: (card, player, target) => target.countCards("h") > player.countCards("h"),
								ai: () => true,
							})
							.forResult();
						if (!result?.targets) {
							return;
						}
						const targets = result.targets.sortBySeat();
						player.logSkill(skill, targets);
						let goon = false;
						for (const target of targets) {
							const resultx = await target
								.chooseCard({
									prompt: `优崇：是否将三张牌当作${get.translation(card)}替${get.translation(player)}使用`,
									selectCard: 3,
									ai: card => (get.event().att ? 7 - get.value(card) : 0),
								})
								.set("att", get.attitude(target, player) > 0)
								.forResult();
							if (resultx?.cards?.length) {
								target.popup("响应");
								goon = true;
								if (typeof target.ai.shown === "number" && target.ai.shown < 0.95) {
									target.ai.shown += 0.3;
									if (target.ai.shown > 0.95) {
										target.ai.shown = 0.95;
									}
								}
								event.result.cards = resultx.cards;
							}
						}
						if (!goon) {
							const evt = event.getParent();
							evt.set(skill, true);
							evt.goto(0);
							return;
						}
					},
				};
			},
			prompt(links, player) {
				const name = links[0][2];
				const nature = links[0][3];
				return `选择${get.translation(nature) || ""}${get.translation(name)}的目标`;
			},
		},
	},
};

export const translate = {
	hs_liuxie: "青史刘协",
	hs_liuxie_prefix: "青史",
	hsjixu: "济恤",
	hsjixu_info: "出牌阶段每个角色组合限一次，你可以选择两名角色，若他们手牌数之和小于任意两名除其外的角色，则你观看牌堆顶的三张牌并分配给选择角色（每名角色至少一张）。",
	hsyouchong: "优崇",
	hsyouchong_info: "每回合限一次，当你需要使用基本牌时，你可以令任意名手牌数多于你的角色选择是否将三张牌当此牌替你使用。",
};

export const characterTitle = {
	hs_liuxie: "山阳公",
};

export const rank = "b";

export const rarity = "rare";
