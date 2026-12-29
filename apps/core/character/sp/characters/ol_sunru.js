import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_sunru: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["olchishi", "olweimian"],
	},
};

export const skill = {
	//OL孙茹
	//持室神将
	olchishi: {
		audio: 2,
		trigger: { global: ["loseAfter", "equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"] },
		filter(event, player) {
			const target = _status.currentPhase;
			if (!target || !target.isIn()) {
				return false;
			}
			const evt = event.getl(target);
			return evt && ["h", "e", "j"].some(pos => (evt[pos + "s"] || []).length > 0 && !target.countCards(pos));
		},
		check(event, player) {
			return get.effect(_status.currentPhase, { name: "draw" }, player, player) > 0;
		},
		usable: 1,
		logTarget: () => _status.currentPhase,
		async content(event, trigger, player) {
			const target = _status.currentPhase;
			await target.draw(2);
			target.addTempSkill("olchishi_effect");
			target.addMark("olchishi_effect", 2, false);
		},
		subSkill: {
			effect: {
				charlotte: true,
				onremove: true,
				markimage: "image/card/handcard.png",
				intro: { content: "手牌上限+#" },
				mod: {
					maxHandcard(player, num) {
						return num + player.countMark("olchishi_effect");
					},
				},
			},
		},
	},
	olweimian: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return player.hasEnabledSlot();
		},
		usable: 1,
		chooseButton: {
			dialog(event, player) {
				let dialog = ui.create.dialog("###" + get.translation("olweimian") + "###" + lib.translate.olweimian_info, "hidden");
				let equips = [];
				for (let i = 1; i < 6; i++) {
					if (!player.hasEnabledSlot(i)) {
						continue;
					}
					for (let j = 1; j <= player.countEnabledSlot(i); j++) {
						equips.push(["equip" + i, get.translation("equip" + i)]);
					}
				}
				if (equips.length > 0) {
					dialog.add([equips, "tdnodes"]);
				}
				return dialog;
			},
			check(button) {
				const player = get.event().player;
				if (player.countCards("e") <= 3 && _status.currentPhase === player && ((player.storage.counttrigger || {}).olchishi || 0) <= 0) {
					if (
						player
							.getCards("e")
							.slice()
							.map(i => get.subtype(i))
							.includes(button.link)
					) {
						return 10;
					}
				}
				if (
					ui.selected.buttons.length >=
					Math.max(
						...game.filterPlayer().map(target => {
							let max = 0;
							if (get.attitude(player, target) > 0 && (target == player || target.hasDisabledSlot())) {
								max++;
							}
							if (get.recoverEffect(target, player, player) > 0) {
								max++;
							}
							if (
								target.countCards("h") > 0 &&
								target
									.getCards("h", card => {
										return lib.filter.cardDiscardable(card, target);
									})
									.reduce((sum, card) => {
										return sum + get.value(card, target);
									}, 0) <=
									get.effect(target, { name: "draw" }, player, player) * 4
							) {
								max++;
							}
							return max;
						})
					)
				) {
					return 0;
				}
				return [2, 1, 4, 3, 5].indexOf(parseInt(button.link.slice("equip".length))) + 1;
			},
			select: [1, 3],
			backup(links, player) {
				return {
					audio: "olweimian",
					types: links.slice().sort((a, b) => parseInt(a.slice("equip".length)) - parseInt(b.slice("equip".length))),
					filterTarget(card, player, target) {
						return true;
					},
					async content(event, trigger, player) {
						const target = event.target,
							types = lib.skill.olweimian_backup.types;
						for (const t of types) {
							await player.disableEquip(t);
						}
						const num = Math.min(target.hasDisabledSlot() + target.isDamaged() + 1, types.length),
							selected = [];
						while (selected.length < num) {
							const result = await target
								.chooseButton([
									"慰勉：是否执行其中一项？",
									[
										[
											["equip", "恢复一个装备栏"],
											["recover", "回复1点体力"],
											["discard", "弃置所有手牌，然后摸四张牌"],
										],
										"textbutton",
									],
								])
								.set("forceAuto", true)
								.set("filterButton", button => {
									const player = get.event().player;
									if (get.event().selected.includes(button.link)) {
										return false;
									}
									switch (button.link) {
										case "equip":
											return player.hasDisabledSlot();
										case "recover":
											return player.isDamaged();
										case "discard":
											return true;
									}
								})
								.set("ai", button => {
									const player = get.event().player;
									switch (button.link) {
										case "equip":
											return 1;
										case "recover":
											return get.recoverEffect(player, player, player);
										case "discard":
											return (
												get.effect(player, { name: "draw" }, player, player) * 4 -
												player
													.getCards("h", card => {
														return lib.filter.cardDiscardable(card, player);
													})
													.reduce((sum, card) => {
														return sum + get.value(card, player);
													}, 0)
											);
									}
								})
								.set("selected", selected)
								.forResult();
							if (result.bool) {
								selected.addArray(result.links);
								if (result.links.includes("equip")) {
									await target.chooseToEnable();
								}
								if (result.links.includes("recover")) {
									await target.recover();
								}
								if (result.links.includes("discard")) {
									const cards = target.getDiscardableCards(target, "h");
									if (cards.length) {
										await target.discard(cards);
									}
									await target.draw(4);
								}
							} else {
								break;
							}
						}
					},
					ai1: () => 1,
					ai2(target) {
						game.log(target);
						let max = 0,
							player = get.player();
						if (get.attitude(player, target) > 0 && (target == player || target.hasDisabledSlot())) {
							max++;
						}
						if (get.recoverEffect(target, player, player) > 0) {
							max++;
						}
						if (
							target.countCards("h") > 0 &&
							target
								.getCards("h", card => {
									return lib.filter.cardDiscardable(card, target);
								})
								.reduce((sum, card) => {
									return sum + get.value(card, target);
								}, 0) <=
								get.effect(target, { name: "draw" }, player, player) * 4
						) {
							max++;
						}
						return max;
					},
				};
			},
			prompt(links, player) {
				const types = links.slice().sort((a, b) => parseInt(a.slice("equip".length)) - parseInt(b.slice("equip".length)));
				return "废除" + types.map(i => get.translation(i) + "栏").join("、") + "，令一名角色选择执行等量项";
			},
		},
		ai: {
			order: 7,
			result: { player: 1 },
		},
		subSkill: {
			backup: {},
		},
	},
};

export const translate = {
	ol_sunru: "OL孙茹",
	ol_sunru_prefix: "OL",
	olchishi: "持室",
	olchishi_info: "每回合限一次，当前回合角色失去其一个区域内的最后一张牌后，你可以令其摸两张牌且本回合手牌上限+2。",
	olweimian: "慰勉",
	olweimian_info: "出牌阶段限一次，你可以废除至多三个装备栏，然后令一名角色选择至多等量项：①恢复一个已废除的装备栏；②回复1点体力；③弃置所有手牌，然后摸四张牌。",
	"#olchishi1": "柴米油盐之细，不逊兵家之谋。",
	"#olchishi2": "治大家如烹小鲜，须面面俱到。",
	"#olweimian1": "不过二三小事，夫君何须烦恼。",
	"#olweimian2": "宦海疾风大浪，家为避风之塘。",
	"#ol_sunru:die": "从来无情者，皆出帝王家。",
};

export const characterTitle = {
	ol_sunru: "淑慎温良",
};

export const rank = "bp";

export const rarity = "epic";
