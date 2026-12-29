import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_huaxin: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["caozhao", "olxibing"],
	},
};

export const skill = {
	caozhao: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			if (!player.hasCards() || !game.hasPlayer(current => current !== player && current.hp <= player.hp)) {
				return false;
			}
			const cardNames = player.getStorage("caozhao");
			for (const name of lib.inpile) {
				if (!cardNames.includes(name) && ["basic", "trick"].includes(get.type(name))) {
					return true;
				}
			}
			return false;
		},
		chooseButton: {
			dialog(event, player) {
				const cardNames = player.getStorage("caozhao");
				const vcards = [];
				for (const name of lib.inpile) {
					if (!cardNames.includes(name)) {
						const type = get.type(name);
						if (type == "basic" || type == "trick") {
							vcards.push([type, "", name]);
						}
					}
				}
				return ui.create.dialog("草诏", [vcards, "vcard"]);
			},
			check(button) {
				return _status.event.player.getUseValue({ name: button.link[2], isCard: true }, undefined, true);
			},
			backup(links, player) {
				return {
					audio: "caozhao",
					cardname: links[0][2],
					filterCard: true,
					position: "h",
					check(card) {
						return player.getUseValue({ name: lib.skill.caozhao_backup.cardname }) - (player.getUseValue(card, undefined, true) + 0.1) / (get.value(card) / 6);
					},
					filterTarget(card, player, target) {
						return target != player && target.hp <= player.hp;
					},
					discard: false,
					lose: false,
					async content(event, trigger, player) {
						const { cards, target } = event;
						if (cards[0].cardid == null) {
							return;
						}
						await player.showCards(cards, `${get.translation(player)}发动【草诏】，声明${get.translation(lib.skill.caozhao_backup.cardname)}`);
						player.storage.caozhao ??= [];
						player.storage.caozhao.push(lib.skill.caozhao_backup.cardname);
						const controlResult = await target
							.chooseControl({
								choiceList: [`令${get.translation(player)}将${get.translation(cards[0])}的牌名改为${get.translation(lib.skill.caozhao_backup.cardname)}`, "失去1点体力"],
								ai(event, player) {
									const evt = get.event().getParent();
									if (evt == null) {
										return 0;
									}
									const target = evt.player;
									if (get.attitude(player, target) > 0) {
										return 0;
									}
									if (player.hp > 3 || (player.hp > 1 && player.hasSkill("zhaxiang"))) {
										return 1;
									}
									if (player.hp > 2) {
										return [0, 1].randomGet();
									}
									return 0;
								},
							})
							.forResult();
						if (controlResult.index == 1) {
							target.addExpose(0.2);
							await target.loseHp();
							return;
						}
						const targetResult = await player
							.chooseTarget({
								prompt: `是否将${get.translation(lib.skill.caozhao_backup.cardname)}（${get.translation(cards[0])}）交给一名其他角色？`,
								filterTarget: lib.filter.notMe,
								ai() {
									return -1;
								},
							})
							.forResult();
						if (targetResult.bool && targetResult.targets?.length) {
							const target = targetResult.targets[0];
							player.line(target, "green");
							target.storage.caozhao_info ??= {};
							target.storage.caozhao_info[cards[0].cardid] = lib.skill.caozhao_backup.cardname;
							target.addSkill("caozhao_info");
							const next = player.give(cards, target, true);
							next.gaintag.add("caozhao");
							await next;
						} else {
							player.storage.caozhao_info ??= {};
							player.storage.caozhao_info[cards[0].cardid] = lib.skill.caozhao_backup.cardname;
							player.addGaintag(cards, "caozhao");
							player.addSkill("caozhao_info");
						}
					},
					ai: {
						result: {
							player: 2,
							target: 0.1,
						},
					},
				};
			},
			prompt(links, player) {
				return `将一张手牌声明为${get.translation(links[0][2])}`;
			},
		},
		ai: {
			order: 1,
			result: {
				player: 1,
			},
		},
	},
	caozhao_info: {
		charlotte: true,
		mod: {
			cardname(card, player) {
				if (card.cardid == null) {
					return;
				}
				const map = player.storage.caozhao_info;
				if (map && map[card.cardid] && get.itemtype(card) === "card" && card.hasGaintag("caozhao")) {
					return map[card.cardid];
				}
			},
			cardnature(card, player) {
				if (card.cardid == null) {
					return;
				}
				const map = player.storage.caozhao_info;
				if (map && map[card.cardid] && get.itemtype(card) === "card" && card.hasGaintag("caozhao")) {
					return false;
				}
			},
		},
	},
	olxibing: {
		audio: 2,
		trigger: { player: "damageEnd" },
		filter(event, player) {
			return event.player && event.source && event.player !== event.source && event.player.isAlive() && event.source.isAlive() && (event.player.countCards("he") > 0 || event.source.countCards("he") > 0);
		},
		async cost(event, trigger, player) {
			const source = trigger.source;
			event.result = await player
				.chooseTarget({
					prompt: get.prompt("olxibing"),
					prompt2: `弃置自己或${get.translation(source)}的两张牌，然后手牌数较少的角色摸两张牌且不能对你使用牌直到回合结束`,
					filterTarget(card, player, target) {
						const source = get.event().source;
						if (target !== player && target !== source) {
							return false;
						}
						return target.hasCards("he");
					},
					ai(target) {
						const { player, source } = get.event();
						if (source === target) {
							if (get.attitude(player, source) > 0) {
								return 0;
							}
							const cards = source
								.iterableGetCards("he", card => lib.filter.canBeDiscarded(card, player, source))
								.map(card => ({ link: card }))
								.toArray()
								.sort((a, b) => get.buttonValue(b) - get.buttonValue(a))
								.map(button => button.link);
							if (
								source.countCards("h") - player.countCards("h") >=
								Math.max(
									0,
									Math.min(2, cards.length) -
										source.countCards("e", card => {
											const index = cards.indexOf(card);
											return index !== -1 && index < 2;
										})
								)
							) {
								return 1;
							}
							return 0;
						}
						const cards = player.getCards("he", card => lib.filter.cardDiscardable(card, player, "olxibing")).sort((a, b) => get.useful(a) - get.useful(b));
						if (
							player.countCards("h") - source.countCards("h") <
								Math.max(
									0,
									Math.min(cards.length, 2) -
										player.countCards("e", card => {
											const index = cards.indexOf(card);
											return index !== -1 && index < 2;
										})
								) &&
							(cards.length < 2 || get.value(cards[1]) < 5.5)
						) {
							return 0.8;
						}
						return 0;
					},
				})
				.set("source", source)
				.forResult();
		},
		logTarget: "source",
		async content(event, trigger, player) {
			const source = trigger.source;
			const target = event.targets[0];
			if (target === player) {
				await player.chooseToDiscard({
					selectCard: 2,
					position: "he",
					forced: true,
				});
			} else {
				await player.discardPlayerCard({
					target,
					selectButton: 2,
					position: "he",
					forced: true,
				});
			}
			if (!player.isIn() || !source.isIn()) {
				return;
			}
			const playerHandCount = player.countCards("h");
			const sourceHandCount = source.countCards("h");
			if (playerHandCount === sourceHandCount) {
				return;
			}
			const drawer = playerHandCount > sourceHandCount ? source : player;
			await drawer.draw(2);
			player.addTempSkill("olxibing2");
			player.markAuto("olxibing2", [drawer]);
		},
	},
	olxibing2: {
		mod: {
			targetEnabled(card, player, target) {
				if (target.getStorage("olxibing2").includes(player)) {
					return false;
				}
			},
			cardSavable(card, player, target) {
				if (target.getStorage("olxibing2").includes(player)) {
					return false;
				}
			},
		},
		onremove: true,
	},
};

export const translate = {
	ol_huaxin: "OL华歆",
	ol_huaxin_prefix: "OL",
	caozhao: "草诏",
	caozhao_backup: "草诏",
	caozhao_info: "出牌阶段限一次，你可展示一张手牌并声明一种未以此法声明过的基本牌或普通锦囊牌，令一名体力不大于你的其他角色选择一项：令此牌视为你声明的牌，或其失去1点体力。然后若此牌声明成功，然后你可将其交给一名其他角色。",
	olxibing: "息兵",
	olxibing_info: "当你受到其他角色造成的伤害后，你可弃置你或该角色两张牌，然后你们中手牌少的角色摸两张牌，以此法摸牌的角色不能使用牌指定你为目标直到回合结束。",
	"#caozhao1": "草诏所宣，密勿从事。",
	"#caozhao2": "惩恶扬功，四方之纲。",
	"#olxibing1": "讲信修睦，息兵不功。",
	"#olxibing2": "天时未至，周武还师。",
	"#ol_huaxin:die": "死国，甚无谓也！",
};

export const characterTitle = {
	ol_huaxin: "渊清玉洁",
};

export const rank = "bp";

export const rarity = "epic";
