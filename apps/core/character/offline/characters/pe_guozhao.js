import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	pe_guozhao: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["pepianchong", "pezunwei"],
		dieAudios: ["guozhao"],
	},
};

export const skill = {
	//e郭照
	pepianchong: {
		audio: "pianchong",
		trigger: { player: "phaseDrawBegin1" },
		check(event, player) {
			return true;
		},
		filter(event, player) {
			return !event.numFixed;
		},
		async content(event, trigger, player) {
			const card = get.bottomCards();
			const next = player.gain(card, "gain2");
			next.gaintag.add(`${event.name}_effect`);
			await next;
			await player.draw();
			trigger.changeToZero();
			player.addTempSkill("pepianchong_effect", { player: "phaseBegin" });
		},
		subSkill: {
			effect: {
				audio: "pepianchong",
				trigger: {
					player: ["loseAfter"],
					global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
				},
				forced: true,
				charlotte: true,
				getIndex(event, player) {
					return event.getl?.(player).hs.map(card => card.cardid) || [];
				},
				async content(event, trigger, player) {
					let next;
					const evt = trigger.getl(player);
					if (evt.gaintag_map?.[event.indexedData]?.includes(event.name)) {
						next = player.draw("nodelay");
					} else {
						next = player.gain(get.bottomCards(), "gain2", false);
						next.gaintag.add(event.name);
					}
					await next;
				},
				ai: {
					noh: true,
				},
			},
		},
	},
	pezunwei: {
		audio: "zunwei",
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			const filter = index => {
				const target = game.findPlayer(current => current[`isMax${["Handcard", "Equip", "Hp"][index]}`]());
				if (!target || target === player || player.getStorage("pezunwei_used").includes(index)) {
					return false;
				}
				const count = current => [current.countCards("h"), current.countCards("e"), current.getHp()][index];
				return count(target) > count(player);
			};
			return [0, 1, 2].some(filter);
		},
		chooseButton: {
			dialog(event, player) {
				const list = ["将手牌摸至全场最多", "随机使用牌堆中的装备牌，直至你的装备区牌数为全场最多", "将体力回复至全场最多"];
				const choiceList = ui.create.dialog("尊位：请选择一项", "forcebutton", "hidden");
				choiceList.add([
					list.map((item, i) => {
						if (player.getStorage("pezunwei_used").includes(i)) {
							item = `<span style="text-decoration: line-through;">${item}</span>`;
						}
						return [i, item];
					}),
					"textbutton",
				]);
				return choiceList;
			},
			check(button) {
				const player = get.player();
				const target = game.findPlayer(current => current[`isMax${["Handcard", "Equip", "Hp"][button.link]}`]());
				if (!target || target === player) {
					return 0;
				}
				const count = current => [current.countCards("h"), current.countCards("e"), current.getHp()][button.link];
				return (count(target) - count(player)) * button.link;
			},
			filter(button) {
				const player = get.player();
				const filter = index => {
					const target = game.findPlayer(current => current[`isMax${["Handcard", "Equip", "Hp"][index]}`]());
					if (!target || target === player || player.getStorage("pezunwei_used").includes(index)) {
						return false;
					}
					const count = current => [current.countCards("h"), current.countCards("e"), current.getHp()][index];
					return count(target) > count(player);
				};
				return filter(button.link);
			},
			backup(links) {
				return {
					index: links[0],
					async content(event, trigger, player) {
						const { index } = get.info(event.name);
						player.addSkill("pezunwei_used");
						player.markAuto("pezunwei_used", index);
						switch (index) {
							case 0: {
								const target = game.findPlayer(current => current.isMaxHandcard());
								if (target) {
									await player.drawTo(target.countCards("h"));
								}
								break;
							}
							case 1: {
								do {
									const card = get.cardPile2(card => get.type(card) === "equip" && player.canUse(card, player) && player.canEquip(card));
									if (card) {
										const next = player.chooseUseTarget(card, true);
										next.nopopup = true;
										await next;
									} else {
										break;
									}
								} while (!player.isMaxEquip() && [1, 2, 3, 4, 5].some(i => player.hasEmptySlot(i)));
								break;
							}
							case 2: {
								const target = game.findPlayer(current => current.isMaxHp());
								if (target) {
									await player.recoverTo(target.getHp());
								}
								break;
							}
						}
					},
				};
			},
		},
		ai: {
			order: 1,
			result: {
				player(player, target) {
					const value = index => {
						const target = game.findPlayer(current => current[`isMax${["Handcard", "Equip", "Hp"][index]}`]());
						if (!target || target === player || player.getStorage("pezunwei_used").includes(index)) {
							return 0;
						}
						const count = current => [current.countCards("h"), current.countCards("e"), current.getHp()][index];
						return (count(target) - count(player)) * index;
					};
					const index = [0, 1, 2].maxBy(value);
					if (value(index) > 3) {
						return 1;
					}
					return 0;
				},
			},
		},
		subSkill: {
			backup: {},
			used: {
				charlotte: true,
				onremove: true,
			},
		},
	},
};

export const translate = {
	pe_guozhao: "PE郭照",
	pe_guozhao_prefix: "PE",
	pepianchong: "偏宠",
	pepianchong_info: "摸牌阶段，你可以改为获得牌堆底的一张牌，此牌倒置（标记为“偏宠”），然后你摸一张牌，直到你下回合开始：你每失去一张倒置牌后，摸一张牌；你每失去一张未倒置的手牌后，获得牌堆底的一张牌并倒置。",
	pezunwei: "尊位",
	pezunwei_info: "出牌阶段限一次，你可以选择一项，然后移除该选项：1.将手牌数摸至全场最多；2.随机使用牌堆中的装备牌，直到你装备区牌数为全场最多；3.将体力回复至全场最多。",
};

export const characterTitle = {
	pe_guozhao: "碧海青天",
};

export const rank = "s";
