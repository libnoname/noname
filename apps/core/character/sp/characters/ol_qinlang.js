import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_qinlang: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["olxianying"],
	},
};

export const skill = {
	//OL秦朗
	olxianying: {
		audio: 2,
		trigger: { player: ["damageEnd", "phaseZhunbeiBegin"] },
		check(event, player) {
			const num = player.getRoundHistory("useSkill", evt => evt.skill == "olxianying").length;
			if (num > 2) {
				const num2 = player.countCards("he");
				return !num2 || num2 > num + 1 || num2 + 2 < num + 1;
			}
			return true;
		},
		async content(event, trigger, player) {
			await player.draw(2);
			const hs = player.getCards("he", card => lib.filter.cardDiscardable(card, player, "olxianying"));
			const record = event.name + "_record",
				effect = event.name + "_effect",
				storage = player.getStorage(record),
				choices = Array.from({ length: hs.length + 1 })
					.map((_, i) => i)
					.filter(i => !storage.includes(i));
			player.addTempSkill(record, "roundStart");
			let result;
			switch (Math.sign(hs.length - Math.min(...choices))) {
				case -1:
					result = { bool: false };
					break;
				case 0:
					result = { bool: true, cards: hs };
					break;
				case 1:
					result = await player
						.chooseToDiscard("he", [0, Infinity], get.prompt(event.name), `你可以弃置任意张牌，若这些牌同名，则本回合结束时你可以视为使用之${storage.length ? `（本轮已弃置过的牌数：${storage}）` : ``}`, true, "allowChooseAll")
						.set("filterOk", () => {
							return !get.event().storage.includes(ui.selected.cards.length);
						})
						.set("chooseonly", true)
						.set("storage", storage)
						.set("choices", choices)
						.set("ai", card => {
							const { player, names, choices } = get.event();
							const list = names.filter(i => i[1] > choices.remove(0)[0]).map(i => i[0]);
							if (list.length) {
								let num = choices.remove(0)[0];
								if (ui.selected.cards.length >= num) {
									return 0;
								}
								if (!list.includes(get.name(card, player))) {
									return 0;
								}
								return 15 - get.value(card);
							} else {
								let num = choices[0];
								if (ui.selected.cards.length >= num) {
									return 0;
								}
								return 6 - get.value(card);
							}
						})
						.set(
							"names",
							(function () {
								const hs = player.getCards("he", card => {
									if (!lib.filter.cardDiscardable(card, player)) {
										return false;
									}
									return player.hasValueTarget(card) && ["basic", "trick"].includes(get.type(card));
								});
								return hs
									.map(i => get.name(i, player))
									.reduce((arr, name) => {
										const index = arr.find(item => item[0] == name);
										if (!index) {
											arr.push([name, 1]);
										} else {
											index[1]++;
										}
										return arr;
									}, [])
									.sort((a, b) => b[1] - a[1]);
							})()
						)
						.forResult();
					break;
			}
			if (result?.bool) {
				const cards = result.cards || [];
				if (cards.length) {
					await player.discard(cards);
				}
				player.markAuto(record, [cards.length]);
				player.storage[record].sort((a, b) => a - b);
				player.addTip(record, [get.translation(record), ...player.storage[record]].join(" "));
				const names = cards.map(card => get.name(card, player)).toUniqued();
				if (names.length !== 1 || !["basic", "trick"].includes(get.type(names[0]))) {
					return;
				}
				player.addTempSkill(effect);
				player.storage[effect].push(names[0]);
				player.markSkill(effect);
			}
		},
		ai: {
			maixie: true,
			maixie_hp: true,
			effect: {
				target(card, player, target) {
					if (get.tag(card, "damage")) {
						if (player.hasSkillTag("jueqing", false, target)) {
							return [1, -2];
						}
						if (!target.hasFriend() || target.getStorage("olxianying_record").length > 3) {
							return;
						}
						if (target.hp >= 4) {
							return [1, 2];
						}
						if (target.hp == 3) {
							return [1, 1.5];
						}
						if (target.hp == 2) {
							return [1, 0.5];
						}
					}
				},
			},
		},
		subSkill: {
			record: {
				charlotte: true,
				onremove(player, skill) {
					delete player.storage[skill];
					player.removeTip(skill);
				},
				intro: { content: "本轮因【贤膺】已经弃置牌数：$" },
			},
			effect: {
				charlotte: true,
				onremove: true,
				init(player, skill) {
					player.storage[skill] ??= [];
				},
				trigger: { global: "phaseEnd" },
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					let cards = player.getStorage(event.name).filter(name => player.hasUseTarget(get.autoViewAs({ name: name, isCard: true })));
					while (cards.length) {
						const { bool, links } = await player
							.chooseButton(["贤膺：是否使用视为其中一张牌？", [cards, "vcard"]])
							.set("filterButton", button => {
								return get.player().hasUseTarget(button.link[2]);
							})
							.set("ai", button => {
								return get.player().getUseValue(button.link[2]);
							})
							.forResult();
						if (bool) {
							const name = links[0][2],
								card = get.autoViewAs({ name: name, isCard: true });
							cards.remove(name);
							await game.delayx();
							await player.chooseUseTarget(true, card, false);
						} else {
							break;
						}
					}
					player.removeSkill(event.name);
				},
				intro: { content: (storage, player) => `本回合结束时可以视为使用牌名：${storage.map(i => get.translation(i)).join("、")}` },
			},
		},
	},
};

export const translate = {
	ol_qinlang: "OL秦朗",
	ol_qinlang_prefix: "OL",
	olxianying: "贤膺",
	olxianying_info: "准备阶段或当你受到伤害后，你可以摸两张牌并弃置任意张牌（不能为本轮以此法弃置过的张数）。然后若你以此法弃置的牌名相同，你可以于本回合结束时视为使用之。",
	"#olxianying1": "古之贤良，不以一己之得失论成败。",
	"#olxianying2": "朗感亚父大恩，纵百死亦衔环相报。",
	"#ol_qinlang:die": "我秦姓人，非属高门。",
};

export const characterTitle = {
	ol_qinlang: "跼高蹐厚",
};

export const rank = "am";

export const rarity = "rare";
