import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_lukang: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["jsrgzhuwei", "jsrgkuangjian"],
		clans: ["吴郡陆氏"],
	},
};

export const skill = {
	//陆抗
	jsrgzhuwei: {
		enable: "phaseUse",
		filter(event, player) {
			return player.canMoveCard(null, true);
		},
		usable: 1,
		async content(event, trigger, player) {
			let map = {},
				map2 = {};
			game.filterPlayer(target => (map[target.playerid] = game.countPlayer(current => target.inRange(current))));
			await player.moveCard(true).set("nojudge", true);
			game.filterPlayer(target => (map2[target.playerid] = game.countPlayer(current => target.inRange(current))));
			const targets = game.filterPlayer(target => {
				if (typeof map[target.playerid] !== "number" || typeof map2[target.playerid] !== "number") {
					return false;
				}
				return map[target.playerid] > 0 && map2[target.playerid] === 0;
			});
			if (targets.length) {
				const result = await player
					.chooseTarget("是否令一名攻击范围内变为没有角色的角色失去2点体力？", (card, player, target) => {
						return get.event().targets.includes(target);
					})
					.set("targets", targets)
					.set("ai", target => {
						const player = get.player();
						return get.effect(target, { name: "losehp" }, player, player);
					})
					.forResult();
				if (result.bool) {
					const target = result.targets[0];
					player.line(target);
					await target.loseHp(2);
				}
			}
		},
		ai: {
			order: 9,
			result: {
				player(player) {
					return player.canMoveCard(true, true) ? 1 : 0;
				},
			},
		},
	},
	jsrgkuangjian: {
		enable: "chooseToUse",
		filter(event, player) {
			return get
				.inpileVCardList(info => {
					return get.type(info[2]) == "basic";
				})
				.some(card => {
					return player.hasCard(cardx => {
						if (get.type(cardx) !== "equip") {
							return false;
						}
						return event.filterCard({ name: card[2], nature: card[3], storage: { jsrgkuangjian: true }, cards: [cardx] }, player, event);
					}, "hes");
				});
		},
		chooseButton: {
			dialog(event, player) {
				const list = get
					.inpileVCardList(info => {
						return get.type(info[2]) == "basic";
					})
					.filter(card => {
						return player.hasCard(cardx => {
							if (get.type(cardx) !== "equip") {
								return false;
							}
							return event.filterCard({ name: card[2], nature: card[3], storage: { jsrgkuangjian: true }, cards: [cardx] }, player, event);
						}, "hes");
					});
				return ui.create.dialog("匡谏", [list, "vcard"]);
			},
			filter(button, player) {
				const evt = get.event().getParent();
				return evt.filterCard({ name: button.link[2], nature: button.link[3], storage: { jsrgkuangjian: true } }, player, evt);
			},
			check(button) {
				if (get.event().type != "phase") {
					return 1;
				}
				return get.player().getUseValue({ name: button.link[2], nature: button.link[3], storage: { jsrgkuangjian: true } });
			},
			backup(links, player) {
				return {
					audio: "jsrgkuangjian",
					filterCard: { type: "equip" },
					popname: true,
					check(card) {
						return 6 - get.value(card);
					},
					position: "hes",
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
						storage: { jsrgkuangjian: true },
					},
					async precontent(event, trigger, player) {
						player.addTempSkill("jsrgkuangjian_effect");
					},
				};
			},
			prompt(links, player) {
				return "###匡谏###将一张装备牌当作" + (get.translation(links[0][3]) || "") + "【" + get.translation(links[0][2]) + "】使用";
			},
		},
		mod: {
			cardUsable(card, player, num) {
				if (card.storage?.jsrgkuangjian) {
					return Infinity;
				}
			},
			playerEnabled(card, player, target) {
				if (target === player && card.storage?.jsrgkuangjian) {
					return false;
				}
			},
		},
		locked: false,
		hiddenCard(player, name) {
			if (!lib.inpile.includes(name)) {
				return false;
			}
			return (
				get.type(name) == "basic" &&
				player.hasCard(card => {
					if (get.position(card) === "h" && _status.connectMode) {
						return true;
					}
					return get.type(card) === "equip";
				}, "hes")
			);
		},
		ai: {
			fireAttack: true,
			respondSha: true,
			skillTagFilter(player, tag, arg) {
				if (arg == "respond") {
					return false;
				}
				if (
					!player.hasCard(card => {
						if (get.position(card) === "h" && _status.connectMode) {
							return true;
						}
						return get.type(card) === "equip";
					}, "hes")
				) {
					return false;
				}
			},
			order(item, player = _status.event.player) {
				if (player && get.event().type == "phase") {
					let max = 0,
						names = get.inpileVCardList(info => {
							return get.type(info[2]) == "basic";
						});
					names = names.map(namex => {
						return { name: namex[2], nature: namex[3], storage: { jsrgkuangjian: true } };
					});
					names.forEach(card => {
						if (player.getUseValue(card) > 0) {
							let temp = get.order(card);
							if (temp > max) {
								max = temp;
							}
						}
					});
					if (max > 0) {
						max *= 0.9;
					}
					return max;
				}
				return 0.5;
			},
			result: {
				player(player) {
					if (get.event().dying) {
						return get.attitude(player, get.event().dying);
					}
					return 1;
				},
			},
		},
		subSkill: {
			backup: {},
			effect: {
				charlotte: true,
				trigger: { player: "useCardAfter" },
				filter(event, player) {
					if (event.skill !== "jsrgkuangjian_backup" || !event.cards?.filterInD("od").some(card => get.type(card) === "equip")) {
						return false;
					}
					const cards = event.cards.filterInD("od").filter(card => get.type(card) === "equip");
					return event.targets?.some(target => target.isIn() && cards.some(card => target.hasUseTarget(card)));
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					let targets = trigger.targets.slice();
					while (trigger.cards.filterInD("od").some(card => get.type(card) === "equip")) {
						const target = targets.shift();
						if (!target.isIn()) {
							continue;
						}
						while (trigger.cards.filterInD("od").some(card => get.type(card) === "equip" && target.hasUseTarget(card))) {
							const result = await target
								.chooseButton(
									[
										"选择使用其中一张装备牌",
										trigger.cards.filterInD("od").filter(card => {
											return get.type(card) === "equip" && target.hasUseTarget(card);
										}),
									],
									true
								)
								.forResult();
							if (result?.bool && result.links?.length) {
								await target.chooseUseTarget(result.links[0], true);
							} else {
								break;
							}
						}
					}
				},
			},
		},
	},
};

export const translate = {
	jsrg_lukang: "兴陆抗",
	jsrg_lukang_prefix: "兴",
	jsrgzhuwei: "筑围",
	jsrgzhuwei_info: "出牌阶段限一次，你可以移动场上的一张装备牌，然后你可以令一名攻击范围内因此没有角色的角色失去2点体力。",
	jsrgkuangjian: "匡谏",
	jsrgkuangjian_info: "你可以将一张装备牌当作任意基本牌使用（无次数限制但不可指定自己为目标），然后目标角色使用此装备牌。",
};

export const characterTitle = {
	jsrg_lukang: "架海金梁",
};

export const rank = "bm";

export const rarity = "rare";
