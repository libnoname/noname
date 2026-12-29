import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_kud: {
		sex: "female",
		group: "key",
		hp: 3,
		skills: ["kud_qiaoshou", "kud_buhui"],
		names: "能美|库特莉亚芙卡",
	},
};

export const skill = {
	//库特莉亚芙卡
	kud_qiaoshou: {
		getList(event) {
			const bool = event.name == "phaseJieshu";
			const subtypes = bool ? ["equip2", "equip3"] : ["equip1", "equip4"];
			const list = bool ? ["rewrite_bagua", "rewrite_renwang", "rewrite_tengjia", "rewrite_baiyin"] : ["pyzhuren_heart", "pyzhuren_diamond", "pyzhuren_club", "pyzhuren_spade", "pyzhuren_shandian", "rewrite_zhuge"];
			return list
				.addArray(lib.inpile)
				.map(name => [get.subtype(name), "", name])
				.filter(([subtype]) => subtypes.includes(subtype));
		},
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			if (!get.info("kud_qiaoshou").getList(event).length) {
				return false;
			}
			return player.countCards("h") && !player.hasVCard(card => card.storage?.kud_qiaoshou, "e");
		},
		chooseButton: {
			dialog(event, player) {
				const list = get.info("kud_qiaoshou").getList(event);
				return ui.create.dialog("巧手：选择一种装备牌", [list, "vcard"], "hidden");
			},
			check(button) {
				const player = get.player();
				const name = button.link[2];
				if (get.subtype(name) == "equip4" || player.getEquip(name)) {
					return 0;
				}
				const sha = player.countCards("h", "sha");
				switch (name) {
					case "rewrite_zhuge":
						return sha - player.getCardUsable("sha");
					case "guding":
						if (
							sha > 0 &&
							game.hasPlayer(current => {
								return get.attitude(player, current) < 0 && !current.countCards("h") && player.canUse("sha", current) && get.effect(current, { name: "sha" }, player) > 0;
							})
						) {
							return 1.4 + Math.random();
						}
						return 0;
					case "guanshi":
						if (sha > 0) {
							return 0.7 + Math.random();
						}
						return 0;
					case "qinggang":
						if (sha > 0) {
							return 0.4 + Math.random();
						}
						return 0;
					case "zhuque":
						if (
							game.hasPlayer(current => {
								return get.attitude(player, current) < 0 && current.getEquip("tengjia") && get.effect(current, { name: "sha", nature: "fire" }, player) > 0;
							})
						) {
							return 1.2 + Math.random();
						}
						return 0;
					default:
						return 0;
				}
			},
			backup(links) {
				return {
					cardname: links[0][2],
					filterCard: true,
					discard: false,
					lose: false,
					delay: false,
					check(card) {
						return 6 - get.value(card);
					},
					async content(event, trigger, player) {
						const name = lib.skill.kud_qiaoshou_backup.cardname,
							card = {
								name,
								subtypes: [],
								storage: { kud_qiaoshou: true },
							};
						game.log(player, "声明了", "#y" + get.translation(name));
						player.$throw(event.cards);
						await game.delay(0, 300);
						await player.equip(get.autoViewAs(card, event.cards));
						player.addTempSkill("kud_qiaoshou_equip", { player: ["phaseUseEnd", "phaseZhunbeiBegin"] });
						await player.draw();
					},
					ai: { result: { player: 1 } },
				};
			},
			prompt(links) {
				return `选择一张手牌，将之视为${get.translation(links[0][2])}然后装备之`;
			},
		},
		group: "kud_qiaoshou_end",
		ai: {
			notemp: true,
			order: 5,
			result: { player: 1 },
		},
		subSkill: {
			end: {
				trigger: { player: "phaseJieshuBegin" },
				filter(event, player) {
					if (!get.info("kud_qiaoshou").getList(event).length) {
						return false;
					}
					return player.countCards("h") && !player.hasVCard(card => card.storage?.kud_qiaoshou, "e");
				},
				async cost(event, trigger, player) {
					const list = get.info("kud_qiaoshou").getList(trigger);
					if (!list.length) {
						return;
					}
					let result;
					result = await player
						.chooseButton([get.prompt("kud_qiaoshou"), [list, "vcard"]])
						.set("ai", button => {
							const player = get.player();
							const name = button.link[2];
							if (get.subtype(name) == "equip3" || player.getEquip(name)) {
								return false;
							}
							switch (name) {
								case "yexingyi":
									if (player.hp > 2 || player.getEquip("bagua") || player.getEquip("tengjia")) {
										return 1.5 + Math.random();
									}
									return 0.5 + Math.random();
								case "rewrite_bagua":
								case "rewrite_renwang":
									if (player.getEquip("bagua") || player.getEquip("tengjia") || player.getEquip("renwang")) {
										return Math.random();
									}
									return 1.2 + Math.random();
								case "rewrite_tengjia":
									if (player.getEquip("baiyin")) {
										return 1.3 + Math.random();
									}
									return Math.random();
								case "rewrite_baiyin":
									return 0.4 + Math.random();
								default:
									return 0;
							}
						})
						.forResult();
					if (!result?.bool || !result?.links?.length) {
						return;
					}
					const cardname = result.links[0][2];
					result = await player.chooseCard("h", `选择一张手牌，将之视为${get.translation(cardname)}然后装备之`).forResult();
					event.result = {
						bool: result?.bool,
						cards: result?.cards,
						cost_data: { cardname: cardname },
					};
				},
				async content(event, trigger, player) {
					const name = event.cost_data.cardname,
						card = {
							name,
							subtypes: [],
							storage: { kud_qiaoshou: true },
						};
					game.log(player, "声明了", "#y" + get.translation(name));
					player.$throw(event.cards);
					await game.delay(0, 300);
					await player.equip(get.autoViewAs(card, event.cards));
					player.addTempSkill("kud_qiaoshou_equip", { player: ["phaseUseEnd", "phaseZhunbeiBegin"] });
					await player.draw();
				},
			},
			backup: {},
			equip: {
				charlotte: true,
				onremove(player, skill) {
					const cards = player.getCards("e", card => card[card.cardSymbol]?.storage?.kud_qiaoshou);
					if (cards.length) {
						player.loseToDiscardpile(cards);
					}
				},
				mark: true,
				intro: {
					markcount: "expansion",
					mark(dialog, storage, player) {
						const cards = player.getCards("e", card => card[card.cardSymbol]?.storage?.kud_qiaoshou);
						if (!cards.length) {
							return "无“巧”";
						} else {
							dialog.addText("当前装备");
							dialog.add(cards);
						}
					},
				},
			},
		},
	},
	kud_buhui: {
		enable: "chooseToUse",
		filter(event, player) {
			return event.type == "dying" && player == event.dying && player.countCards("e") > 0;
		},
		skillAnimation: true,
		limited: true,
		animationColor: "gray",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const cards = player.getCards("e");
			if (cards.length) {
				await player.discard(cards);
				await player.draw(cards.length);
			}
			player.addSkills("kud_chongzhen");
			await player.recoverTo(2);
		},
		derivation: "riki_chongzhen",
		ai: {
			order: 0.5,
			result: { player: 1 },
			save: true,
			skillTagFilter(player, tag, target) {
				return player == target;
			},
		},
	},
	kud_chongzhen: {
		inherit: "riki_chongzhen",
	},
};

export const translate = {
	key_kud: "库特莉亚芙卡",
	kud_qiaoshou: "巧手",
	kud_qiaoshou_equip: "巧手",
	kud_qiaoshou_end: "巧手",
	kud_qiaoshou_backup: "巧手",
	kud_qiaoshou_info: "出牌阶段限一次/结束阶段开始时，若你没有“巧”，则你可以将一张手牌当作任意一张武器牌或进攻坐骑牌/防具牌或防御坐骑牌置入装备区（不占用装备区栏位），称为“巧”。出牌阶段结束时/准备阶段开始时，你将“巧”置入弃牌堆。",
	kud_buhui: "不悔",
	kud_buhui_info: `限定技，当你进入濒死状态时，你可弃置装备区内的所有牌（至少一张）并摸等量的牌，将体力回复至2点，获得技能${get.poptip("riki_chongzhen")}。`,
};

export const rank = "ap";

export const rarity = "legend";
