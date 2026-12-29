import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	lx_wenqin: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["lxbeiming", "lxchoumang"],
		dieAudios: ["mb_wenqin"],
	},
};

export const skill = {
	//文钦
	lxbeiming: {
		audio: "mbbeiming",
		enable: "phaseUse",
		usable: 1,
		manualConfirm: true,
		filter(event, player) {
			return Array.from(ui.discardPile.childNodes).some(card => get.type(card) == "equip");
		},
		async content(event, trigger, player) {
			const cards = Array.from(ui.discardPile.childNodes).filter(card => get.type(card) == "equip");
			const card = cards[cards.length - 1];
			let result;
			if (card) {
				player.addSkill("lxbeiming_use");
				await player.gain({ cards: [card], animate: "gain2" });
				player.addGaintag(card, "lxbeiming_use");
				result = await player
					.chooseTarget({
						prompt: `孛明：你可以将${get.translation(card)}置于一名其他角色的装备区内`,
						filterTarget(card, player, target) {
							const { cardx } = get.event();
							return target.canEquip(cardx, true) && target != player;
						},
						ai(target) {
							return get.attitude(get.player(), target);
						},
					})
					.set("cardx", card)
					.forResult();
				if (result?.bool && result.targets?.length) {
					const target = result.targets[0];
					target.addSkill("lxbeiming_use");
					player.line(target);
					player.$give(card, target);
					await target.equip(card);
					game.broadcastAll(card => {
						card.addGaintag("lxbeiming_use");
					}, card);
					result = await player
						.chooseBool({
							prompt: `孛明：你可再从弃牌堆获得一张装备牌`,
							ai: () => 1,
						})
						.forResult();
					if (result?.bool) {
						const cards = Array.from(ui.discardPile.childNodes).filter(card => get.type(card) == "equip");
						const card = cards[cards.length - 1];
						if (card) {
							await player.gain({ cards: [card], animate: "gain2" });
							player.addGaintag(card, "lxbeiming_use");
						} else {
							player.popup("杯具");
						}
					}
				}
			}
		},
		ai: {
			order: 5,
			result: {
				player: 1,
			},
		},
		subSkill: {
			use: {
				charlotte: true,
				onremove(player, skill) {
					player.removeGaintag(skill);
				},
				enable: "chooseToUse",
				mod: {
					targetInRange(card) {
						if (card?.storage?.lxbeiming_use) {
							return true;
						}
					},
				},
				filter(event, player) {
					return player.hasCards("he", card => {
						if (!card.hasGaintag("lxbeiming_use")) {
							return false;
						}
						return get.inpileVCardList(info => {
							if (!["sha", "jiu"].includes(info[2]) || info[3]) {
								return false;
							}
							const cardx = get.autoViewAs({ name: info[2], storage: { lxbeiming_use: true } }, [card]);
							return event.filterCard(cardx, player, event);
						}).length;
					});
				},
				chooseButton: {
					dialog(event, player) {
						const list = get.inpileVCardList(info => {
							if (!["sha", "jiu"].includes(info[2]) || info[3]) {
								return false;
							}
							return player.hasCards("he", card => {
								if (!card.hasGaintag("lxbeiming_use")) {
									return false;
								}
								const cardx = get.autoViewAs({ name: info[2], storage: { lxbeiming_use: true } }, [card]);
								return event.filterCard(cardx, player, event);
							});
						});
						return ui.create.dialog("孛明", [list, "vcard"]);
					},
					check(button) {
						if (_status.event.getParent().type != "phase") {
							return 1;
						}
						const player = get.player();
						return player.getUseValue({
							name: button.link[2],
						});
					},
					backup(links, player) {
						return {
							filterCard(card) {
								return card.hasGaintag("lxbeiming_use");
							},
							audio: "lxbeiming",
							popname: true,
							check(card) {
								return 10 - get.value(card);
							},
							position: "he",
							viewAs: {
								name: links[0][2],
								storage: { lxbeiming_use: true },
							},
						};
					},
					prompt(links, player) {
						return "将一张“孛明”牌当做" + get.translation(links[0][2]) + "使用";
					},
				},
				hiddenCard(player, name) {
					if (!lib.inpile.includes(name)) {
						return false;
					}
					return player.hasCards("he", card => card.hasGaintag("lxbeiming_use")) && ["jiu", "sha"].includes(name);
				},
				ai: {
					respondSha: true,
					unequip: true,
					skillTagFilter(player, tag, arg) {
						if (tag == "unequip") {
							if (!arg?.card?.storage?.lxbeiming_use) {
								return false;
							}
							return true;
						}
						if (arg == "respond") {
							return false;
						}
						return lib.skill["lxbeiming_use"].hiddenCard(player, "sha");
					},
					order: 7,
					result: {
						player(player) {
							if (_status.event.dying) {
								return get.attitude(player, _status.event.dying);
							}
							return 1;
						},
					},
				},
			},
		},
	},
	lxchoumang: {
		audio: "mbchoumang",
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			return event.card.name == "sha" && event.isFirstTarget;
		},
		async cost(event, trigger, player) {
			const targets = trigger.targets,
				card = trigger.card;
			const controls = ["选项一"],
				choiceList = ["令此【杀】伤害+1", "令一名其他角色成为此【杀】的额外目标", "执行上述全部效果并废除一个装备栏"];
			if (game.hasPlayer(current => !targets.includes(current) && player != current && player.canUse(card, current, true, false))) {
				controls.push("选项二");
			} else {
				choiceList[1] = `<span style="opacity:0.5">` + choiceList[1] + "</span>";
			}
			if (player.hasEnabledSlot()) {
				controls.push("背水！");
			} else {
				choiceList[2] = `<span style="opacity:0.5">` + choiceList[2] + "</span>";
			}
			controls.push("cancel2");
			const result = await player
				.chooseControl({
					controls,
					choiceList,
					prompt: "仇铓：你可以选择一项",
					ai() {
						const { player, controls, card, targets } = get.event();
						if (game.hasPlayer(current => !targets.includes(current) && current != player && player.canUse(card, current, void 0, false) && get.attitude(player, current) < 0)) {
							if (controls.length >= 4 && controls.includes("背水！")) {
								return "背水！";
							}
							if (controls.includes("选项二")) {
								return "选项二";
							}
						}
						if (!targets.some(target => get.attitude(player, target) > 0)) {
							return "选项一";
						}
						return "cancel2";
					},
				})
				.set("card", card)
				.set("targets", targets)
				.forResult();
			if (typeof result?.control == "string" && result.control != "cancel2") {
				event.result = {
					bool: true,
					cost_data: result.control,
				};
			}
		},
		async content(event, trigger, player) {
			const link = event.cost_data;
			const targets = trigger.targets,
				card = trigger.card;
			if (["背水！", "选项一"].includes(link)) {
				trigger.getParent().baseDamage ??= 1;
				trigger.getParent().baseDamage++;
			}
			if (["背水！", "选项二"].includes(link) && game.hasPlayer(current => !targets.includes(current) && player != current && player.canUse(card, current, true, false))) {
				const result = await player
					.chooseTarget({
						prompt: `仇铓：选择一名其他角色成为${get.translation(card)}的额外目标`,
						forced: true,
						filterTarget(card, player, target) {
							const { targets, cardx } = get.event();
							return target != player && !targets.includes(target) && player.canUse(cardx, target, true, false);
						},
						ai(target) {
							const { player, cardx } = get.event();
							return get.effect(target, cardx, player, player);
						},
					})
					.set("cardx", card)
					.set("targets", targets)
					.forResult();
				if (result?.bool && result.targets?.length) {
					const target = result.targets[0];
					player.line(target);
					trigger.targets.push(target);
				}
			}
			if (link == "背水！") {
				await player.chooseToDisable();
			}
		},
	},
};

export const translate = {
	lx_wenqin: "PE文钦",
	lx_wenqin_prefix: "PE",
	lxbeiming: "孛明",
	lxbeiming_info: "出牌阶段限一次，你可以获得上一张进入弃牌堆中的装备牌，然后你可将此牌置入一名其他角色的装备区内。若如此做，你可再以此法获得一张装备牌。因此获得装备牌的角色，可以将此牌当做【酒】或无距离限制且无视防具的【杀】使用。",
	lxchoumang: "仇铓",
	lxchoumang_info: `你使用【杀】指定目标后，你可选择一项：1.令此【杀】伤害+1；2.选择一名其他角色成为此【杀】的额外目标。${get.poptip("rule_beishui")}：你废除一个装备栏。`,
};

export const characterTitle = {
	lx_wenqin: "淮山骄腕",
};

export const rank = "bp";

export const rarity = "rare";
