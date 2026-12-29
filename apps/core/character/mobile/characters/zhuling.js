import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhuling: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["xinzhanyi"],
	},
};

export const skill = {
	xinzhanyi: {
		audio: "zhanyi",
		enable: "phaseUse",
		usable: 1,
		filterCard: lib.filter.cardDiscardable,
		position: "he",
		check(card) {
			const player = get.player();
			const type = get.type2(card);
			if (!["basic", "equip", "trick"].includes(type)) {
				return 0;
			}
			if (get.effect(player, { name: "losehp" }, player, player) < 0 && player.hp <= 2) {
				return 0;
			}
			if (type == "basic") {
				if (player.hasCards("hs", cardx => cardx != card && get.type(cardx) == "basic") && (player.isDamaged() || player.countCards("h") >= 7)) {
					if (!player.hasValueTarget(card)) {
						return 10;
					}
					return 6.5 - get.value(card);
				}
			} else if (type == "trick") {
				if (!player.hasValueTarget(card)) {
					return 10;
				}
				return 7 - get.value(card);
			} else if (type == "equip") {
				if (
					player.hasSha() &&
					game.hasPlayer(current => {
						return player.canUse({ name: "sha" }, current) && get.attitude(player, current) < 0 && get.effect(current, { name: "sha" }, player, player) > 0 && current.hasCards("he");
					})
				) {
					return 7 - get.value(card);
				}
			}
			return 0;
		},
		async content(event, trigger, player) {
			const { cards } = event;
			const type = get.type(cards[0], "trick", cards[0].original == "h" ? player : false);
			await player.loseHp();
			if (["basic", "equip", "trick"].includes(type)) {
				player.addTempSkill(`${event.name}_${type}`, "phaseUseAfter");
				if (type == "basic") {
					player.addTempSkill(`${event.name}_effect`, "phaseUseAfter");
				}
				if (type == "trick") {
					await player.draw(3);
				}
			}
		},
		ai: {
			order: 9.1,
			result: {
				player(player) {
					if (get.effect(player, { name: "losehp" }, player, player) < 0 && player.hp <= 2) {
						return 0;
					}
					if (
						player.hasCards("he", card => {
							if (!lib.filter.cardDiscardable(card, player, "xinzhanyi")) {
								return false;
							}
							const type = get.type2(card);
							if (["equip", "trick"].includes(type)) {
								return true;
							}
							if (type == "basic" && player.hasCards("hs", cardx => cardx != card && get.type(cardx) == "basic")) {
								return true;
							}
							return false;
						})
					) {
						return 1;
					}
					return 0;
				},
			},
		},
		subSkill: {
			basic: {
				charlotte: true,
				audio: "zhanyi",
				hiddenCard(player, name) {
					return get.type(name) == "basic" && player.hasCards("hs", { type: "basic" });
				},
				enable: "chooseToUse",
				filter(event, player) {
					if (
						!_status.connectMode &&
						!player.hasCards("hs", card => {
							return get.type(card) == "basic";
						})
					) {
						return false;
					}
					return get.inpileVCardList(info => {
						if (info[0] != "basic") {
							return false;
						}
						return event.filterCard(get.autoViewAs({ name: info[2], nature: info[3] }, "unsure"), player, event);
					}).length;
				},
				chooseButton: {
					dialog(event, player) {
						const vcards = get.inpileVCardList(info => {
							if (info[0] != "basic") {
								return false;
							}
							return event.filterCard(get.autoViewAs({ name: info[2], nature: info[3] }, "unsure"), player, event);
						});
						return ui.create.dialog("战意", [vcards, "vcard"], "hidden");
					},
					check(button) {
						if (get.event().getParent().type != "phase") {
							return 1;
						}
						return get.player().getUseValue({ name: button.link[2], nature: button.link[3] });
					},
					backup(links, player) {
						return {
							audio: "zhanyi",
							filterCard(card, player, target) {
								return get.type(card) == "basic";
							},
							check(card) {
								return 9 - get.value(card);
							},
							viewAs: { name: links[0][2], nature: links[0][3] },
							position: "hs",
							popname: true,
						};
					},
					prompt(links, player) {
						return "将一张基本牌当" + (get.translation(links[0][3]) || "") + get.translation(links[0][2]) + "使用";
					},
				},
				hiddenCard(player, name) {
					return get.type(name) == "basic" && player.countCards("hs") > 0;
				},
				order: 6,
				respondSha: true,
				skillTagFilter(player, tag, arg) {
					if (player.hasCards("hs", card => get.type(card) == "basic")) {
						if (tag == "respondSha") {
							if (arg === "respond") {
								return false;
							}
						}
					} else {
						return false;
					}
				},
				result: {
					player(player) {
						if (get.event().dying) {
							return get.attitude(player, get.event().dying);
						}
						return 1;
					},
				},
				mark: true,
				intro: { content: "本阶段可以将一张基本牌当成任意基本牌使用" },
			},
			basic_backup: {},
			effect: {
				trigger: { player: "useCard1" },
				filter(event, player) {
					return get.type(event.card, null, false) == "basic";
				},
				forced: true,
				popup: false,
				firstDo: true,
				async content(event, trigger, player) {
					player.removeSkill(event.name);
					player.addTempSkill("xinzhanyi_buff");
					trigger.card.storage ??= {};
					trigger.card.storage.xinzhanyi_buff = true;
				},
				mark: true,
				intro: { content: "本阶段下一张使用的基本牌造成的回复值/伤害值+1" },
			},
			buff: {
				charlotte: true,
				trigger: {
					source: "damageBegin1",
					global: "recoverBegin",
				},
				filter(event, player) {
					const card = event.card;
					const evt = event.getParent();
					if (evt.player != player || !card?.storage?.xinzhanyi_buff) {
						return false;
					}
					return true;
				},
				forced: true,
				popup: false,
				firstDo: true,
				async content(event, trigger, player) {
					trigger.num++;
				},
			},
			equip: {
				charlotte: true,
				audio: "zhanyi",
				trigger: { player: "useCardToPlayered" },
				filter(event, player) {
					return event.card.name == "sha" && event.target.hasCards("he") && event.targets.length == 1;
				},
				forced: true,
				check(event, player) {
					return get.attitude(player, event.target) < 0;
				},
				logTarget: "target",
				async content(event, trigger, player) {
					const { target } = trigger;
					let result = await target.chooseToDiscard("he", true, 2).forResult();
					if (result?.cards?.someInD("d")) {
						const cards = result.cards.filterInD("d");
						result = await player
							.chooseButton(["战意：选择获得其中的一张牌", cards], true)
							.set("ai", button => {
								return get.value(button.link);
							})
							.set("direct", true)
							.forResult();
						if (result?.links?.length) {
							await player.gain(result.links, "gain2");
						}
					}
				},
				mark: true,
				intro: { content: "本阶段使用【杀】指定唯一一名角色为目标后，其须弃置两张牌，然后你选择其中一张获得之" },
			},
			trick: {
				charlotte: true,
				mod: {
					wuxieRespondable() {
						return false;
					},
				},
				mark: true,
				intro: { content: "本阶段使用的锦囊牌不能被【无懈可击】响应" },
			},
		},
	},
};

export const translate = {
	xinzhanyi: "战意",
	xinzhanyi_info: "出牌阶段限一次，你可以弃置一张牌并失去1点体力，然后根据你弃置的牌获得对应效果直到此阶段结束：基本牌，你可以将一张基本牌当作任意基本牌使用，且你此阶段下一张使用的基本牌获得以下效果：{当你因执行你使用此牌的效果而造成伤害时，此伤害值+1；当一名角色因执行你使用此牌的效果而回复体力时，此回复值+1。}；锦囊牌，摸三张牌且你使用的牌不能被【无懈可击】响应；装备牌，你使用【杀】指定唯一目标后，其弃置两张牌，然后你获得其中的一张。",
	"#zhuling:die": "此生得遇曹公，再无他求……",
	"#zhanyi1": "以战养战，视敌而战。",
	"#zhanyi2": "战，可以破敌。意，可以守御。",
};

export const rank = "bp";

export const rarity = "legend";
