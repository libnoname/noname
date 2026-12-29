import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	clan_chentai: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["clanfenjian", "clandongxu", "clanshize"],
		clans: ["颍川陈氏"],
	},
};

export const skill = {
	//族陈泰
	clanfenjian: {
		audio: 2,
		onChooseToUse(event) {
			const { player } = event;
			if (!game.online && !event.clanfenjian) {
				event.set("clanfenjian", true);
				event.targetprompt2.push(target => {
					if (!target.classList.contains("selectable") || event.skill !== "clanfenjian") {
						return false;
					}
					const num = target.getAttackRange() - get.event().player.getAttackRange();
					if (num < 0) {
						return "小于你";
					} else if (num > 0) {
						return "大于你";
					} else {
						return "等于你";
					}
				});
			}
		},
		enable: "phaseUse",
		filter(event, player) {
			if (!player.hasCards("he")) {
				return false;
			}
			const name = "clanfenjian_used";
			const card = get.autoViewAs({ name: "sha", isCard: true });
			return game.hasPlayer(target => {
				return !player.getStorage(name).includes(Math.sign(target.getAttackRange() - player.getAttackRange())) && player.canUse(card, target, void 0, false);
			});
		},
		filterTarget(card, player, target) {
			return !player.getStorage("clanfenjian_used").includes(Math.sign(target.getAttackRange() - player.getAttackRange())) && lib.filter.targetEnabled2(get.autoViewAs(get.info("clanfenjian").viewAs), player, target);
		},
		viewAs: {
			name: "sha",
			isCard: true,
			number: void 0,
			suit: "none",
			color: "none",
			storage: {
				clanfenjian: true,
			},
		},
		ignoreMod: true,
		filterCard: lib.filter.cardDiscardable,
		position: "he",
		check(card) {
			return 7 - get.value(card);
		},
		log: false,
		async precontent(event, trigger, player) {
			const name = event.name.slice(4);
			player.logSkill(name, event.result.targets);
			const {
				targets: [target],
				cards,
			} = event.result;
			const num = Math.sign(target.getAttackRange() - player.getAttackRange());
			player.addTempSkill(`${name}_used`, "phaseChange");
			player.markAuto(`${name}_used`, num);
			await player.discard({ cards });
			event.result.card.cards = [];
			event.result.cards = [];
			event.getParent().addCount = false;
		},
		ai: {
			order: 3,
		},
		locked: false,
		mod: {
			cardUsable(card, player) {
				if (card.storage?.clanfenjian) {
					return Infinity;
				}
			},
			targetInRange(card, player, target) {
				if (card.storage?.clanfenjian) {
					return true;
				}
			},
		},
		group: ["clanfenjian_effect"],
		subSkill: {
			effect: {
				forced: true,
				locked: false,
				trigger: { source: "damageSource" },
				filter(event, player) {
					return event.card?.storage?.clanfenjian && player.getAttackRange() > 0;
				},
				async content(event, trigger, player) {
					player.addTempSkill("clanfenjian_debuff");
					player.addMark("clanfenjian_debuff", 1, false);
				},
			},
			debuff: {
				charlotte: true,
				onremove: true,
				markimage: "image/card/attackRange.png",
				intro: {
					markcount: storage => -storage,
					content: "攻击范围-#",
				},
				mod: {
					attackRange(player, num) {
						return num - player.countMark("clanfenjian_debuff");
					},
				},
			},
			used: {
				charlotte: true,
				onremove: true,
			},
		},
	},
	clandongxu: {
		audio: 2,
		zhuanhuanji: true,
		mark: true,
		marktext: "☯",
		intro: {
			content(storage) {
				return (!storage ? "你可以将一张装备牌置于其他角色装备区（替换原装备）" : "你可以将手牌摸至X（X为你的攻击范围且至多为5）") + "，然后视为使用一张【闪】或令你被抵消的【杀】依然造成伤害。";
			},
		},
		enable: "chooseToUse",
		viewAs: {
			name: "shan",
			isCard: true,
			number: void 0,
			suit: "none",
			color: "none",
		},
		ignoreMod: true,
		viewAsFilter(player) {
			return !player.storage.clandongxu ? player.hasCards("he", { type: "equip" }) : player.countCards("h") < Math.min(player.getAttackRange(), 5);
		},
		log: false,
		filterCard(card, player) {
			if (!player.storage.clandongxu) {
				return get.type(card) == "equip";
			}
			return false;
		},
		selectCard() {
			if (!get.player().storage.clandongxu) {
				return 1;
			}
			return -1;
		},
		position: "he",
		selectTarget() {
			if (!get.player().storage.clandongxu) {
				return 1;
			}
			return -1;
		},
		filterTarget(card, player, target) {
			const vcard = get.autoViewAs(get.info("clandongxu").viewAs);
			if (player.storage.clandongxu) {
				return true;
			}
			const {
				cards: [cardx],
			} = ui.selected;
			if (!cardx) {
				return;
			}
			return target != player && target.canEquip(cardx, true);
		},
		async precontent(event, trigger, player) {
			const name = event.name.slice(4);
			const bool = player.storage[name];
			player.logSkill(name);
			player.changeZhuanhuanji(name);
			if (!bool) {
				const [card] = event.result.cards;
				const [target] = event.result.targets;
				event.result.cards = [];
				event.result.card = { name: "shan", isCard: true };
				event.result.targets = [];
				player.$give(card, target, false);
				await target.equip(card);
				await game.delayx(2);
			} else {
				await player.drawTo(Math.min(player.getAttackRange(), 5));
			}
		},
		ai: {
			respondShan: true,
			skillTagFilter(player, tag, arg) {
				if (tag == "respond") {
					return false;
				}
				const bool = player.storage.clandongxu;
				if (tag == "respondShan" && ((!bool && !player.hasCards("he", card => get.type(card) == "equip")) || (bool && player.countCards("h") >= Math.min(player.getAttackRange(), 5)))) {
					return false;
				}
			},
		},
		group: ["clandongxu_guanshi"],
		subSkill: {
			guanshi: {
				audio: "clandongxu",
				trigger: {
					player: ["shaMiss", "eventNeutralized"],
				},
				filter(event, player) {
					if (event.type !== "card" || event.card.name !== "sha" || !event.target.isIn()) {
						return false;
					}
					const bool = player.storage.clandongxu;
					if (!bool) {
						return player.hasCards("he", { type: "equip" });
					} else {
						return player.countCards("h") < Math.min(player.getAttackRange(), 5);
					}
				},
				async cost(event, trigger, player) {
					const bool = player.storage.clandongxu;
					const { target, card } = trigger;
					if (!bool) {
						event.result = await player
							.chooseCardTarget({
								prompt: get.prompt(event.skill, target),
								prompt2: `将一张装备牌置于其他角色装备区（替换原装备），然后此杀依然造成伤害`,
								filterCard(card, player) {
									return get.type(card) == "equip";
								},
								filterTarget(card, player, target) {
									return target != player && target.canEquip(ui.selected.cards[0], true);
								},
								position: "he",
								ai1(card) {
									if (!get.event().goon) {
										return 0;
									}
									return 7 - get.value(card);
								},
								ai2(target) {
									return get.equipValue(ui.selected.cards[0], target);
								},
							})
							.set("goon", get.effect(target, card, player, player) > 0)
							.forResult();
					} else {
						const num = Math.min(player.getAttackRange(), 5);
						event.result = await player
							.chooseBool({
								prompt: get.prompt(event.skill, target),
								prompt2: `将手牌摸至${num}，然后此杀依然造成伤害`,
								choice: get.effect(target, card, player, player) > 0,
							})
							.forResult();
					}
				},
				async content(event, trigger, player) {
					const bool = player.storage.clandongxu;
					player.changeZhuanhuanji("clandongxu");
					if (!bool) {
						const {
							cards: [card],
							targets: [target],
						} = event;
						player.$give(card, target, false);
						await target.equip(card);
						await game.delayx(2);
					} else {
						await player.drawTo(Math.min(player.getAttackRange(), 5));
					}
					if (event.triggername === "shaMiss") {
						trigger.untrigger();
						trigger.trigger("shaHit");
						trigger._result.bool = false;
						trigger._result.result = null;
					} else {
						trigger.unneutralize();
					}
				},
			},
		},
	},
	clanshize: {
		audio: 2,
		clanSkill: true,
		audioname: ["clan_chenqun", "clan_chentai"],
		trigger: {
			global: ["useCard", "respond"],
		},
		locked: true,
		filter(event, player) {
			if (_status.currentPhase !== player) {
				return false;
			}
			const history = game.getGlobalHistory("everything", evt => {
				if (!["useCard", "respond"].includes(evt.name)) {
					return false;
				}
				return evt.respondTo?.[0] == player;
			});
			return history.indexOf(event) == 0 && game.hasPlayer(target => target.hasClan("颍川陈氏") || target == player);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(`###${get.translation(event.skill)}###${get.skillInfoTranslation(event.skill, player)}`, true, (card, player, target) => {
					return target.hasClan("颍川陈氏") || target == player;
				})
				.set("ai", target => {
					const player = get.player();
					const att = get.attitude(player, target);
					if (att > 0) {
						return game.countPlayer(i => !i.inRangeOf(target)) + 1;
					}
					return 0;
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const [target] = event.targets;
			game.log(target, "的攻击范围", "#g+1");
			target.addSkill(`${event.name}_effect`);
			target.addMark(`${event.name}_effect`, 1, false);
		},
		subSkill: {
			effect: {
				charlotte: true,
				onremove: true,
				trigger: { player: "damage" },
				filter(event, player) {
					return player.hasMark("clanshize_effect");
				},
				silent: true,
				async content(event, trigger, player) {
					player.removeSkill(event.name);
				},
				mod: {
					attackRange(player, num) {
						return num + player.countMark("clanshize_effect");
					},
				},
				markimage: "image/card/attackRange.png",
				intro: {
					content(num, player) {
						let str = "<li>攻击范围+";
						str += num;
						str += "<br><li>当前攻击范围：";
						str += player.getAttackRange(false);
						return str;
					},
				},
			},
		},
	},
};

export const translate = {
	clanshize: "士则",
	clanshize_info: "宗族技，锁定技，你于回合内使用牌首次被响应后，你令你或一名颍川陈氏角色攻击范围+1，直到其下次受到伤害。",
	clan_chentai: "族陈泰",
	clan_chentai_prefix: "族",
	clanfenjian: "奋剑",
	clanfenjian_info: "出牌阶段每项限一次，你可以弃置一张牌，视为对一名角色使用一张无距离和次数限制的【杀】。该角色攻击范围须：1.小于你；2.等于你；3.大于你的角色。此【杀】造成伤害后，你本回合攻击范围-1（至多减至0）。",
	clandongxu: "动虚",
	clandongxu_info: "转换技，阳：你可以将一张装备牌置于其他角色装备区（替换原装备）；阴：你可以将手牌摸至X（X为你的攻击范围且至多为5）。然后视为使用一张【闪】或令你被抵消的【杀】依然造成伤害。",
	"#clanfenjian1": "削毛竹为剑，君子刚韧有襟怀。",
	"#clanfenjian2": "铸紫金为剑，君子守正而藏锋。",
	"#clandongxu1": "吾常佩剑有三，今方示其一。",
	"#clandongxu2": "伏剑，示之以虚，虚声动天下。",
	"#clan_chentai:die": "腹蕴忠毅，剑剑诛心泣血，君子唯一死……",
	"#clanshize_clan_chentai1": "士必行其则，谋士竭虑，智士尽知，勇士轻死。",
	"#clanshize_clan_chentai2": "为士之人不移节，不可时不可不弘毅。",
};

export const dynamicTranslate = {
	clandongxu(player, skill) {
		const bool = player.storage[skill];
		let yang = "你可以将一张装备牌置于其他角色装备区（替换原装备）",
			yin = "你可以将手牌摸至X（X为你的攻击范围且至多为5）";
		if (bool) {
			yin = `<span class='bluetext'>${yin}</span>`;
		} else {
			yang = `<span class='firetext'>${yang}</span>`;
		}
		let start = "转换技，",
			end = "。然后视为使用一张【闪】或令你被抵消的【杀】依然造成伤害。";
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
};

export const characterTitle = {
	clan_chentai: "弘济简至",
};

export const rank = "b";

export const rarity = "rare";
