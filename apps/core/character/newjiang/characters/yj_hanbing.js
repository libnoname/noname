import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yj_hanbing: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["bingling"],
		names: "null|null",
	},
};

export const skill = {
	bingling: {
		audio: 2,
		trigger: { player: ["useCardToPlayer"] },
		filter(event, player) {
			return event.card.name == "sha" && event.target.countDiscardableCards(player, "he") >= 2;
		},
		logTarget: "target",
		async cost(event, trigger, player) {
			const target = trigger.target;
			event.result = await player.discardPlayerCard(target, "he", get.prompt2(event.skill), 2).set("chooseonly", true).forResult();
		},
		async content(event, trigger, player) {
			await trigger.target.modedDiscard(event.cards, player);
			if (event.cards.length > 1) {
				const card = event.cards[0],
					cardx = event.cards[1];
				let num = 0;
				if (get.type2(card, false) == get.type2(cardx, false)) {
					await player.gain(event.cards, "gain2");
					num++;
				}
				if (get.suit(card, false) == get.suit(cardx, false)) {
					await player.recover();
					num++;
				}
				if (get.cardNameLength(card, false) == get.cardNameLength(cardx, false)) {
					await player.draw(get.cardNameLength(card));
					num++;
				}
				if (get.number(card, false) == get.number(cardx, false)) {
					await trigger.target.loseHp(trigger.target.getHp());
					num++;
				}
				if (num == 0) {
					await player.damage(1, "fire", "nosource");
				}
			}
		},
	},
	renjia: {
		trigger: {
			player: ["damageBegin3", "damageAfter"],
			source: ["damageSource"],
		},
		forced: true,
		filter(event, player, triggername) {
			if (triggername == "damageBegin3") {
				if (!event.hasNature()) {
					return (
						game
							.getRoundHistory(
								"everything",
								evt => {
									return evt.name == "damage" && evt.player == player && !evt.hasNature();
								},
								0,
								false,
								event
							)
							.indexOf(event) < 2
					);
				}
				return event.hasNature("fire");
			}
			return event.hasNature();
		},
		async content(event, trigger, player) {
			if (event.triggername == "damageBegin3") {
				if (trigger.hasNature("fire")) {
					trigger.num++;
				} else {
					trigger.num--;
				}
			} else if (trigger.hasNature()) {
				await player.draw();
			}
		},
		group: ["renjia_gain"],
		subSkill: {
			gain: {
				trigger: { player: ["expandEquipBegin", "enableEquipBegin"] },
				forced: true,
				init(player, skill) {
					player.disableEquip(2);
				},
				onremove(player, skill) {
					player.enableEquip(2);
				},
				filter(event, player) {
					return event.slots.includes("equip2");
				},
				async content(event, trigger, player) {
					trigger.slots.remove("equip2");
					if (trigger.slots.length == 0) {
						trigger.cancel();
					}
				},
			},
		},
		ai: {
			effect: {
				target(card, player, target) {
					if (get.tag(card, "fireDamage")) {
						return [1, 0, 1, -3];
					}
					if (!get.natureList(card).length && target.getRoundHistory("damage", evt => evt.hasNature()).length < 2) {
						return [1, -1];
					}
				},
			},
		},
	},
	yj_yanyu: {
		enable: ["phaseUse"],
		limited: true,
		lose: false,
		discard: false,
		selectCard: 2,
		check(card) {
			if (ui.selected.cards.some(cardx => get.suit(cardx) == get.suit(card))) {
				return 0;
			}
			return 1;
		},
		filterCard: () => true,
		filter(event, player) {
			return player.countCards("h") >= 2;
		},
		filterTarget(card, player, target) {
			return target != player;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.showCards(event.cards);
			const card = get.cardPile2("tengjia"),
				suits = event.cards.map(card => get.suit(card));
			if (card && event.targets[0].canEquip("tengjia", true)) {
				await event.targets[0].equip(card);
			} else {
				player.popup("杯具");
			}
			player.addSkill("yj_yanyu_use");
			const targets = game.filterPlayer(curr => curr != event.targets[0]);
			targets.forEach(curr => {
				curr.markAuto("yj_yanyu_fire", suits);
				const list = curr.getStorage("yj_yanyu_source");
				list.add(player);
				curr.setStorage("yj_yanyu_source", list);
				curr.addSkill("yj_yanyu_fire");
			});
		},
		subSkill: {
			use: {
				forced: true,
				charlotte: true,
				trigger: { global: ["useCardAfter"] },
				filter(event, player) {
					if (!event.player.getStorage("yj_yanyu_source").includes(player)) {
						return false;
					}
					const suits = event.cards.map(card => get.suit(card, false));
					return event.player.getStorage("yj_yanyu_fire").some(suit => suits.includes(suit)) && ["basic", "trick", "equip"].includes(get.type2(event.card, false));
				},
				async content(event, trigger, player) {
					await player.draw();
				},
			},
			fire: {
				marktext: "焰",
				charlotte: true,
				intro: {
					name: "焰狱",
					mark(dialog, storage, player) {
						const str = get.translation(storage).split("、"),
							sources = get.translation(player.getStorage("yj_yanyu_source")).split("、");
						dialog.addText(`${str}花色的手牌遵循:基本牌:火【杀】,锦囊牌:火攻,装备牌:铁索连环且使用后${sources}摸一张牌`);
					},
				},
				mod: {
					cardname(card, player, name) {
						const suits = player.getStorage("yj_yanyu_fire"),
							suit = get.suit(card);
						if (!suits.includes(suit)) {
							return;
						}
						if (get.type(name, null, false) == "basic") {
							return "sha";
						} else if (get.type2(name, false) == "trick") {
							return "huogong";
						} else if (get.type(name, null, false) == "equip") {
							return "tiesuo";
						}
					},
					cardnature(card, player) {
						const suits = player.getStorage("yj_yanyu_fire"),
							suit = get.suit(card, false);
						if (suits.includes(suit) && get.type(card, null, false) == "basic") {
							return "fire";
						}
					},
				},
			},
		},
		ai: {
			order: 10,
			result: {
				player: 1,
				target: -1,
			},
		},
	},
};

export const translate = {
	yj_hanbing: "寒冰剑少女",
	bingling: "冰伶",
	bingling_info: "当你使用【杀】指定目标时，你可弃置目标角色两张牌。若这两张牌类别/花色/牌名字数/点数相同，则你获得这两张牌/回复1点体力/摸X张牌/令其失去所有体力（X为其中一张牌的牌名字数）；若皆不同，则你受到1点无来源的火焰伤害。",
	renjia: "韧甲",
	renjia_info: "锁定技，你没有防具区；你每轮前两次受到的非属性伤害-1，受到的火焰伤害+1，且你造成或受到属性伤害后摸一张牌。",
	yj_yanyu: "焰狱",
	yj_yanyu_info: "限定技，出牌阶段，你可以展示两张手牌然后选择一名其他角色A，将牌堆中的一张【藤甲】置入其防具区内（顶替原装备），若如此做，你与所有其他不为A的角色手牌中与这两张牌花色相同的基本牌视为火【杀】、锦囊牌视为【火攻】、装备牌视为【铁索连环】，且这些牌被使用后你摸一张牌。",
	"#bingling1": "身如冰上雪，剑如雪上霜。",
	"#bingling2": "一点霜痕，万里寒生。",
	"#yj_hanbing:die": "山中无甲子，寒尽不知年。",
};

export const characterTitle = {
	yj_hanbing: "霜华凝锋",
};

export const characterIntro = {
	yj_hanbing: "轻挥寒光冷，踽闻叶落声。",
};

export const rank = "a";

export const rarity = "rare";
