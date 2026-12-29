import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dm_caocao: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["olbachao", "olfuzai"],
	},
};

export const skill = {
	//魔曹操
	olbachao: {
		audio: 5,
		trigger: {
			player: "phaseUseBegin",
		},
		filter(event, player) {
			return game.hasPlayer(current => current != player);
		},
		logTarget(event, player) {
			return game.filterPlayer(current => current != player);
		},
		check(event, player) {
			if (player.hp > 1) {
				return true;
			}
			return game.countPlayer(current => current != player) > 1;
		},
		chooseToGive(target, player) {
			const next = target.chooseCard(`霸朝：是否交给${get.translation(player)}一张牌`, "he");
			/*next.set("filterCard", card => {
				return get.type(card) != "basic";
			});*/
			next.set("sourcex", player);
			next.set("att", get.attitude(target, player));
			next.set("ai", card => {
				const { player, att, sourcex } = get.event();
				if (att > 0) {
					return 15 - get.value(card);
				}
				if (game.countPlayer(current => current != sourcex) <= 3) {
					return (get.type(card) != "basic" ? 10 : 8) - get.value(card);
				}
				return 0;
			});
			return next;
		},
		async content(event, trigger, player) {
			const map = await game.chooseAnyOL(event.targets, get.info(event.name).chooseToGive, [player]).forResult();
			if (!map.size) {
				return;
			}
			const cards = [];
			for (const target of Array.from(map.keys())) {
				const result = map.get(target);
				if (result?.bool && result.cards?.length) {
					cards.addArray(result.cards);
				}
			}
			let next;
			if (cards.length) {
				next = player.gain(cards, "giveAuto");
				await next;
			}
			const targets = game.filterPlayer(current => {
				return !current.hasHistory("lose", evt => evt.getParent() == next && get.type(evt.cards[0]) != "basic");
			});
			if (!targets.length) {
				return;
			}
			const result = await player
				.chooseTarget("霸朝：是否对一名未交给你非基本牌的角色造成1点伤害", (card, player, target) => {
					return get.event().targetx.includes(target);
				})
				.set("targetx", targets)
				.set("ai", target => {
					const player = get.player();
					return get.damageEffect(target, player, player);
				})
				.forResult();
			if (result?.bool && result.targets?.length) {
				const target = result.targets[0];
				player.line(target, "green");
				await target.damage(player);
				if (target == player) {
					player.addTempSkill("olbachao_effect", { global: "phaseAnyAfter" });
					player.addGaintag(player.getCards("h"), "olbachao_effect");
					if (!player.hasSkill("olrumo", null, null, false)) {
						player.addSkill("olrumo");
					}
				}
			}
		},
		subSkill: {
			effect: {
				onremove(player, skill) {
					player.removeGaintag(skill);
				},
				trigger: {
					player: "useCard1",
				},
				firstDo: true,
				charlotte: true,
				filter(event, player) {
					if (event.addCount === false) {
						return false;
					}
					return player.hasHistory("lose", evt => {
						const evtx = evt.relatedEvent || evt.getParent();
						if (evtx != event) {
							return false;
						}
						return Object.values(evt.gaintag_map)?.flat()?.includes("olbachao_effect");
					});
				},
				async cost(event, trigger, player) {
					trigger.addCount = false;
					const stat = player.getStat("card"),
						name = trigger.card.name;
					if (typeof stat[name] == "number" && stat[name] > 0) {
						stat[name]--;
					}
				},
				mod: {
					targetInRange(card, player) {
						if (get.number(card) === "unsure" || card.cards?.some(card => card.hasGaintag("olbachao_effect"))) {
							return true;
						}
					},
					cardUsable(card, player) {
						if (get.number(card) === "unsure" || card.cards?.some(card => card.hasGaintag("olbachao_effect"))) {
							return Infinity;
						}
					},
				},
			},
		},
	},
	olfuzai: {
		audio: 5,
		enable: "chooseToUse",
		locked: true,
		filter(event, player) {
			const hs = player.getCards("he", card => get.type(card) == "equip");
			if (!hs.length) {
				return false;
			}
			return ["jiedao", "wuzhong"].some(name => {
				return hs.some(card => {
					const vcard = get.autoViewAs({ name: name }, [card]);
					return event.filterCard(vcard, player, event) && player.hasUseTarget(vcard);
				});
			});
		},
		chooseButton: {
			dialog(event, player) {
				const hs = player.getCards("he", card => get.type(card) == "equip");
				const list = ["jiedao", "wuzhong"].filter(name => {
					return hs.some(card => {
						const vcard = get.autoViewAs({ name: name }, [card]);
						return event.filterCard(vcard, player, event) && player.hasUseTarget(vcard);
					});
				});
				const dialog = ui.create.dialog("覆载", [list, "vcard"], "hidden");
				dialog.direct = true;
				return dialog;
			},
			check(button) {
				const player = get.player(),
					card = get.autoViewAs({ name: button.link[2] }, "unsure");
				return player.getUseValue(card);
			},
			backup(links, player) {
				return {
					viewAs: {
						name: links[0][2],
					},
					position: "he",
					filterCard(card, player) {
						return get.type(card) == "equip";
					},
					async precontent(event, trigger, player) {
						event.result.skill = "olfuzai";
					},
				};
			},
			prompt(links, player) {
				return "将一张装备牌当做" + (get.translation(links[0][3]) || "") + get.translation(links[0][2]) + "使用";
			},
		},
		hiddenCard(player, name) {
			if (!["jiedao", "wuzhong"].includes(name)) {
				return false;
			}
			return player.countCards("he", card => get.type(card) == "equip") > 0;
		},
		mod: {
			cardEnabled(card, player) {
				if (["jiedao", "wuzhong"].includes(get.name(card))) {
					return;
				}
				const hs = player.getCards("he", card => get.type(card) == "equip");
				if (get.type(card) == "equip" && "cards" in card && Array.isArray(card.cards) && card.cards.containsSome(...hs)) {
					return false;
				}
			},
			cardSavable(card, player) {
				if (["jiedao", "wuzhong"].includes(get.name(card))) {
					return;
				}
				const hs = player.getCards("he", card => get.type(card) == "equip");
				if (get.type(card) == "equip" && "cards" in card && Array.isArray(card.cards) && card.cards.containsSome(...hs)) {
					return false;
				}
			},
		},
		ai: {
			order: 8,
			result: {
				player: 1,
			},
		},
		intro: {
			content: "视为装备着：$",
		},
		onremove(player, skill) {
			//player.removeTip(skill);
			player.removeAdditionalSkill(skill);
			player.setStorage(skill, null, true);
		},
		group: "olfuzai_equip",
		subSkill: {
			equip: {
				audio: "olfuzai",
				trigger: {
					global: ["phaseBefore", "loseAfter", "loseAsyncAfter", "equipAfter", "addToExpansionAfter", "addJudgeAfter", "gainAfter"],
					player: ["enterGame", "expandEquipAfter", "disableEquipAfter", "enableEquipAfter", "changeHpAfter", "changeSkillsAfter"],
				},
				filter(event, player) {
					if (player.countCards("e")) {
						return player.getStorage("olfuzai").length;
					}
					if (event.name == "phase" && game.phaseNumber !== 0) {
						return false;
					}
					if (event.name == "changeSkills" && !event.addSkill?.includes("olfuzai")) {
						return false;
					}
					if (event.name.indexOf("Equip") > 0) {
						if (event.name == "disableEquip") {
							return player.getStorage("olfuzai").some(name => {
								const slot = get.subtype(name);
								return event.slots.includes(slot) && !player.hasEmptySlot(slot);
							});
						}
						return ["equip1", "equip2"].some(slot => {
							if (!event.slots.includes(slot) || !player.hasEmptySlot(slot)) {
								return false;
							}
							return !player.getStorage("olfuzai").some(name => get.subtype(name) == slot);
						});
					}
					if (event.name != "changeHp" && player.getStorage("olfuzai").length) {
						return false;
					}
					return player.hasEmptySlot(1) || player.hasEmptySlot(2);
				},
				forced: true,
				async content(event, trigger, player) {
					if (player.getStorage("olfuzai").length) {
						let list = [];
						if (trigger.name == "disableEquip") {
							list = player.getStorage("olfuzai").filter(name => {
								return player.hasEmptySlot(get.subtype(name));
							});
						}
						if (list.length) {
							player.setStorage("olfuzai", list, true);
							const skills = [];
							for (const name of list) {
								const info = lib.card[name];
								if (info?.skills && Array.isArray(info.skills)) {
									skills.addArray(info.skills);
								}
							}
							player.addExtraEquip(`olfuzai`, list, true);
							if (skills.length) {
								player.addAdditionalSkill("olfuzai", skills);
							}
							//player.addTip("olfuzai", list.map(name => `覆载 ${get.translation(name)}`).join("\n"));
						} else {
							player.removeExtraEquip("olfuzai");
							player.setStorage("olfuzai", [], true);
							player.removeAdditionalSkill("olfuzai");
							//player.removeTip("olfuzai");
						}
					}
					if (player.countCards("e")) {
						return;
					}
					const cards = [];
					const check = slot => {
						if (!player.hasEmptySlot(slot)) {
							return false;
						}
						return player.getStorage("olfuzai").every(name => get.subtype(name) != slot);
					};
					if (check("equip1")) {
						const equip1 = lib.inpile
							.filter(name => get.subtype(name) == "equip1")
							.concat(["qibaodao", "baipidao"])
							.randomSort();
						let card = equip1.find(name => {
							const info = lib.card[name];
							let range = 1;
							if (info?.distance?.attackFrom) {
								range -= info.distance.attackFrom;
							}
							return range == player.getHp();
						});
						if (!card) {
							card = equip1.randomGet();
						}
						cards.push(card);
					}
					if (check("equip2")) {
						const equip2 = lib.inpile.filter(name => get.subtype(name) == "equip2").randomSort();
						let card = equip2.find(name => {
							const num = get.cardNameLength(name);
							return num == player.getHp();
						});
						if (!card) {
							card = equip2.randomGet();
						}
						cards.push(card);
					}
					if (!cards.length) {
						return;
					}
					const skills = [];
					for (const name of cards) {
						const info = lib.card[name];
						if (info?.skills && Array.isArray(info.skills)) {
							skills.addArray(info.skills);
						}
					}
					player.addExtraEquip(`olfuzai`, cards, true);
					if (skills.length) {
						player.addAdditionalSkill("olfuzai", skills);
					}
					player.setStorage("olfuzai", cards, true);
					//player.addTip("olfuzai", cards.map(name => `覆载 ${get.translation(name)}`).join("\n"));
				},
				mod: {
					attackRangeBase(player) {
						const equips = player.getStorage("olfuzai");
						let range = 1;
						for (const card of equips) {
							const info = lib.card[card];
							if (info?.distance?.attackFrom) {
								range -= info.distance.attackFrom;
							}
						}
						return Math.max(player.getEquipRange(player.getCards("e")), range);
					},
				},
			},
		},
	},
};

export const translate = {
	dm_caocao: "OL魔曹操",
	dm_caocao_prefix: "OL|魔",
	olbachao: "霸朝",
	olbachao_info: `出牌阶段开始时，你可以令所有其他角色同时选择是否交给你一张牌，然后你可对一名未以此法交给你非基本牌的角色造成1点伤害；若该角色为你，本阶段你使用当前手牌无距离次数限制并${get.poptip("rule_rumo")}。`,
	olfuzai: "覆载",
	olfuzai_info: "锁定技，①你的装备牌只能当【借刀杀人】或【无中生有】使用。②若你的装备区没有牌，你视为装备着随机武器和防具各一件（优先装备攻击距离/牌名字数与你的体力值相同的武器/防具）。",
	"#olbachao1": "众卿，别来无恙。",
	"#olbachao2": "改弦更张，乾坤倒转，待我重整江山。",
	"#olbachao3": "豺狼聚野，万民皆唤我，魂归来兮！",
	"#olbachao4": "钝劣无能者，跪服便罢。",
	"#olbachao5": "天下离孤久矣，此来当还黎庶以太明！",
	"#olfuzai1": "舍去慈悲苦，目中唯蕴帝王志！",
	"#olfuzai2": "葬尽衣冠旧，魔气聚化绣龙袍。",
	"#olfuzai3": "万化归一，开以阴阳，持以纯相。",
	"#olfuzai4": "天子剑在心，何凭刀兵胄甲。",
	"#olfuzai5": "凡俗兵刃，何胆与神器争锋？",
	"#dm_caocao:die": "身登帝座，也救不了大魏江山。",
};

export const characterTitle = {
	dm_caocao: "逆溯的帝魔",
};

export const rank = "a";

export const rarity = "legend";
