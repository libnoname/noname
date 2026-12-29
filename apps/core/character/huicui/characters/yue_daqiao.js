import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yue_daqiao: {
		sex: "female",
		group: "wu",
		hp: 4,
		skills: ["dcqiqin", "dczixi"],
		names: "桥|null",
	},
};

export const skill = {
	//乐大乔
	dczixi: {
		init() {
			game.addGlobalSkill("dczixi_judge");
			game.broadcastAll(() => lib.skill.dczixi.video());
		},
		video() {
			const list = lib.skill.dczixi.zixiList;
			for (const name of list) {
				const namex = "dczixi_" + name;
				if (!lib.card[namex]) {
					lib.card[namex] = {
						type: "special_delay",
						fullskin: true,
						noEffect: true,
						wuxieable: false,
						judgeSlots: [name],
					};
					lib.card[namex].cardimage = name;
					lib.translate[namex] = lib.translate[name] + "·姊希";
					lib.translate[namex + "_info"] = "由【姊希】技能创造的无效果【" + lib.translate[name] + "】";
				}
			}
		},
		audio: 2,
		trigger: { player: ["phaseUseBegin", "phaseUseEnd"] },
		filter(event, player) {
			return player.hasCards("he", card => {
				return (
					card.hasGaintag("eternal_dcqiqin_tag") &&
					lib.skill.dczixi.zixiList.some(name => {
						return game.hasPlayer(target => target.canAddJudge(get.autoViewAs({ name: "dczixi_" + name }, [card])));
					})
				);
			});
		},
		zixiList: ["lebu", "bingliang", "shandian"],
		selectAi(player, names) {
			const maxMap = new Map();
			const cards = player.getCards("he", card => {
				return card.hasGaintag("eternal_dcqiqin_tag") && get.value(card) < 7;
			});
			if (!cards.length) {
				return maxMap;
			}
			const targets = game.filterPlayer();
			const attitudeMap = new Map();
			targets.forEach(target => {
				attitudeMap.set(target, get.attitude(player, target));
			});
			for (const name of names) {
				let max = [0, null, null];
				let res = [null, null, 0];
				for (const card of cards) {
					const card1 = get.autoViewAs({ name: `dczixi_${name}` }, [card]);
					const card2 = get.autoViewAs({ name }, [card]);
					for (const target of targets.filter(current => current.canAddJudge(card1))) {
						const eff = get.effect(target, card2, player, player);
						const attitude = attitudeMap.get(target);
						if (attitude > 0) {
							if (-eff > res[2]) {
								res = [target, card, -eff / 16];
							}
							//避免人机一直贴队友
						} else {
							if (eff > res[2]) {
								res = [target, card, eff];
							}
						}
						if (res[0] && res[2] > max[0]) {
							max = [res[2], res[1], res[0]];
						}
					}
				}
				maxMap.set(get.translation(name), max);
			}
			return maxMap;
		},
		async cost(event, trigger, player) {
			game.addVideo("skill", player, ["dczixi", []]);
			const dialog = [];
			dialog.push(`###${get.prompt("dczixi")}###<div class="text center">将至多两张“琴”以你选择的牌名置于一名角色的判定区</div>`);
			const hs = player.getCards("h", card => card.hasGaintag("eternal_dcqiqin_tag"));
			const es = player.getCards("e", card => card.hasGaintag("eternal_dcqiqin_tag"));
			if (hs.length) {
				dialog.addArray(['<div class="text center">你的手牌</div>', hs]);
			}
			if (es.length) {
				dialog.addArray(['<div class="text center">你的装备</div>', es]);
			}
			const names = lib.skill.dczixi.zixiList.filter(name => {
				return player.hasCards("he", card => {
					return card.hasGaintag("eternal_dcqiqin_tag") && game.hasPlayer(target => target.canAddJudge(get.autoViewAs({ name: "dczixi_" + name }, [card])));
				});
			});
			let map = {};
			for (const name of names) {
				map[get.translation(name)] = name;
			}
			const maxMap = lib.skill.dczixi.selectAi(player, Object.values(map));
			dialog.push([Object.keys(map), "tdnodes"]);
			const result = await player
				.chooseButtonTarget({
					createDialog: dialog,
					filterButton(button) {
						const type = typeof button.link,
							card = button.link;
						const { player, map } = get.event();
						if (type == "string") {
							if (ui.selected.buttons.filter(button => typeof button.link == "string").length < 2) {
								const name = map[card];
								return game.hasPlayer(target => {
									return player.hasCards("he", cardx => {
										return cardx.hasGaintag("eternal_dcqiqin_tag") && target.canAddJudge(get.autoViewAs({ name: "dczixi_" + name }, [cardx]));
									});
								});
							}
						} else {
							if (ui.selected.buttons.filter(button => typeof button.link != "string").length < 2) {
								const names = ui.selected.buttons.filter(button => typeof button.link == "string").map(button => map[button.link]);
								if (names.length) {
									return game.hasPlayer(target => {
										return names.some(name => card.hasGaintag("eternal_dcqiqin_tag") && target.canAddJudge(get.autoViewAs({ name: "dczixi_" + name }, [card])));
									});
								}
							}
						}
						return false;
					},
					selectButton: [1, 4],
					filterTarget(card, player, target) {
						const links = ui.selected.buttons.map(button => button.link);
						const map = get.event().map;
						const namex = links.filter(link => typeof link == "string"),
							cards = links.filter(link => !namex.includes(link));
						for (let i = 0; i < namex.length; i++) {
							const name = map[namex[i]],
								card = cards[i];
							if (!target.canAddJudge(get.autoViewAs({ name: "dczixi_" + name }, [card]))) {
								return false;
							}
						}
						return true;
					},
					filterOk() {
						if (![2, 4].includes(ui.selected.buttons.length)) {
							return false;
						}
						return ui.selected.buttons.filter(button => typeof button.link == "string").length == ui.selected.buttons.filter(button => typeof button.link != "string").length;
					},
					ai1(button) {
						const { maxMap } = get.event();
						const size = maxMap.size;
						if (!size) {
							return 0;
						}
						if (ui.selected.buttons.length > 1) {
							return 0;
						}
						if (!ui.selected.buttons.length) {
							if (typeof button.link !== "string") {
								return 0;
							}
							const val = maxMap.get(button.link);
							if (!val) {
								return 0;
							}
							return val[0];
						} else {
							if (typeof button.link == "string") {
								return 0;
							}
							if (ui.selected.buttons.some(btn => typeof btn.link == "string" && maxMap.get(btn.link)?.[1] == button.link)) {
								return 1;
							}
							return 0;
						}
					},
					ai2(target) {
						const { maxMap } = get.event();
						if (ui.selected.buttons.some(btn => typeof btn.link == "string" && maxMap.get(btn.link)?.[2] == target)) {
							return 1;
						}
						return 0;
					},
					complexSelect: true,
					complexTarget: true,
				})
				.set("map", map)
				.set("maxMap", maxMap)
				.forResult();
			if (result?.bool && result.links?.length && result.targets?.length) {
				event.result = {
					bool: true,
					cost_data: result.links,
					targets: result.targets,
				};
			}
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
				cost_data: links,
			} = event;
			const namex = links.filter(link => typeof link == "string"),
				cards = links.filter(link => !namex.includes(link));
			const names = lib.skill.dczixi.zixiList.filter(name => {
				return player.hasCards("he", card => {
					return card.hasGaintag("eternal_dcqiqin_tag") && game.hasPlayer(target => target.canAddJudge(get.autoViewAs({ name: "dczixi_" + name }, [card])));
				});
			});
			let map = {};
			for (const name of names) {
				map[get.translation(name)] = name;
			}
			player.$give(cards, target, false);
			await game.delay(0.5);
			for (let i = 0; i < namex.length; i++) {
				const name = map[namex[i]],
					card = cards[i];
				await target.addJudge({ name: "dczixi_" + name }, [card]);
			}
		},
		ai: { combo: "dcqiqin" },
		group: "dczixi_effect",
		subSkill: {
			judge: {
				ai: {
					threaten(player, target) {
						if (!player.hasSkill("dczixi") || ![1, 2, 3].includes(target.countCards("j"))) {
							return;
						}
						return 3 + target.countCards("j");
					},
				},
			},
			effect: {
				audio: "dczixi",
				trigger: { player: "useCardToTargeted" },
				filter(event, player) {
					return event.isFirstTarget && event.targets.length == 1 && [1, 2, 3].includes(event.target.countCards("j")) && (get.type(event.card) == "basic" || get.type(event.card) == "trick");
				},
				prompt2(event, player) {
					const target = event.target,
						str = get.translation(target);
					return ["令" + get.translation(event.card) + "对" + str + "额外结算一次", "摸两张牌", "获得" + str + "判定区和装备区里的所有牌，并对其造成3点伤害"][target.countCards("j") - 1];
				},
				check(event, player) {
					const target = event.target,
						num = target.countCards("j");
					if (num == 2) {
						return true;
					}
					if (num == 1) {
						return get.effect(target, event.card, player, player) > 0;
					}
					return get.attitude(player, target) < 0 && get.damageEffect(target, player, player) > 0;
				},
				logTarget: "target",
				async content(event, trigger, player) {
					const target = trigger.target,
						num = target.countCards("j");
					switch (num) {
						case 1:
							trigger.getParent().effectCount++;
							game.log(trigger.card, "额外结算一次");
							break;
						case 2:
							await player.draw(2);
							break;
						case 3:
							const cards = target.getGainableCards(player, "ej");
							if (cards.length) {
								await player.gain({ cards, source: target, animate: "giveAuto", bySelf: true });
							}
							await target.damage(3);
							break;
					}
				},
				ai: {
					effect: {
						player_use(card, player, target) {
							if (!target || player._dczixi_effect_use || get.tag(card, "multitarget")) {
								return;
							}
							let js = target.countCards("j");
							if (js == 1) {
								return [2, 0, 2, 0];
							} else if (js == 2) {
								return [1, 2];
							} else if (js == 3 && get.attitude(player, target) < 0) {
								player._dczixi_effect_use = true;
								let eff = get.damageEffect(target, player, player);
								delete player._dczixi_effect_use;
								if (eff > 0) {
									return [1, 0, 1, -6];
								}
							}
						},
					},
				},
			},
		},
	},
	//小乔
	dcqiqin: {
		audio: 2,
		audioname: ["yue_daqiao"],
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		filter(event, player) {
			return event.name != "phase" || game.phaseNumber == 0;
		},
		forced: true,
		async content(event, trigger, player) {
			const cards = player.getCards("h"); //
			player.addGaintag(cards, "eternal_dcqiqin_tag");
		},
		group: "dcqiqin_restore",
		subSkill: {
			tag: {},
			restore: {
				audio: "dcqiqin",
				audioname: ["yue_daqiao"],
				trigger: { player: "phaseZhunbeiBegin" },
				filter(event, player) {
					return Array.from(ui.discardPile.childNodes).some(card => card.hasGaintag("eternal_dcqiqin_tag"));
					/*const targets = game.players.slice().concat(game.dead);
					return targets.some(target => target.getStorage("dcqiqin").filterInD("d").length);*/
				},
				forced: true,
				async content(event, trigger, player) {
					const cards = Array.from(ui.discardPile.childNodes).filter(card => card.hasGaintag("eternal_dcqiqin_tag"));
					await player.gain({
						cards,
						animate: "gain2",
					});
				},
			},
		},
		mod: {
			ignoredHandcard(card, player) {
				if (card.hasGaintag("eternal_dcqiqin_tag")) {
					return true;
				}
			},
			cardDiscardable(card, player, name) {
				if (name == "phaseDiscard" && card.hasGaintag("eternal_dcqiqin_tag")) {
					return false;
				}
			},
		},
	},
};

export const translate = {
	dcqiqin: "绮琴",
	dcqiqin_tag: "琴",
	dcqiqin_info: "锁定技。①游戏开始时，你将手牌标记为“琴”。②你的“琴”牌不计入手牌上限。③准备阶段，你获得位于弃牌堆的所有“琴”。",
	yue_daqiao: "乐大乔",
	yue_daqiao_prefix: "乐",
	dczixi: "姊希",
	dczixi_info: "①出牌阶段开始和结束时，你可以将至多两张“琴”各当做一张无效果的【乐不思蜀】、【兵粮寸断】或【闪电】置于一名角色的判定区。②当你使用基本牌或普通锦囊牌指定唯一目标后，你可根据其判定区内的牌数执行对应项：1.令此牌对其额外结算一次；2.摸两张牌；3.获得其装备区与判定区所有牌，并对其造成3点伤害。",
	"#dczixi1": "日暮飞伯劳，倦梳头，坐看鸥鹭争舟。",
	"#dczixi2": "姊折翠柳寄江北，念君心悠悠。",
	"#yue_daqiao:die": "曲终人散，再会奈何桥畔……",
	"#dcqiqin1": "渔歌唱晚落山月，素琴薄暮声。",
	"#dcqiqin2": "指上琴音浅，欲听还需抚瑶琴。",
	"#dcqiqin_yue_daqiao1": "山月栖瑶琴，一曲渔歌和晚音。",
	"#dcqiqin_yue_daqiao2": "指尖有琴音，何不于君指上听？",
};

export const characterTitle = {
	yue_daqiao: "玉桐姊韵",
};

export const rank = "a";

export const rarity = "legend";
