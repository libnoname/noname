import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yangxiu: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["jilei", "danlao"],
		clans: ["弘农杨氏"],
	},
};

export const skill = {
	jilei: {
		trigger: { player: "damageEnd" },
		audio: 2,
		audioname2: { sxrm_caocao: "jilei_sxrm_caocao", tw_sxrm_caocao: "jilei_sxrm_caocao" },
		filter(event) {
			return event.source && event.source.isIn();
		},
		async cost(event, trigger, player) {
			const types = ["basic", "trick", "equip"].map(i => `caoying_${i}`);
			const { bool, links } = await player
				.chooseButton([get.prompt2(event.skill, trigger.source), [types, "vcard"]])
				.set("ai", button => {
					const type = button.link[2].slice(8),
						{ player, source } = get.event();
					if (get.attitude(player, source) > 0) {
						return 0;
					}
					if (source.getStorage("jilei2").includes(type)) {
						return 0;
					}
					if (
						type == "trick" &&
						source.countCards("h", card => {
							return get.type(card, null, source) == "trick" && source.hasValueTarget(card);
						})
					) {
						return 3;
					}
					return ["equip", "trick", "basic"].indexOf(type);
				})
				.set("source", trigger.source)
				.forResult();
			event.result = {
				bool: bool,
				targets: [trigger.source],
				cost_data: links,
			};
		},
		async content(event, trigger, player) {
			const type = event.cost_data[0][2].slice(8);
			player.popup(get.translation(type) + "牌");
			trigger.source.addTempSkill("jilei2", { player: "phaseBegin" });
			trigger.source.markAuto("jilei2", type);
		},
		ai: {
			maixie_defend: true,
			threaten: 0.7,
		},
	},
	jilei2: {
		charlotte: true,
		intro: {
			content(storage) {
				return "不能使用、打出或弃置" + get.translation(storage) + "牌";
			},
		},
		init(player, skill) {
			if (!player.storage[skill]) {
				player.storage[skill] = [];
			}
		},
		mark: true,
		onremove: true,
		mod: {
			cardDiscardable(card, player) {
				if (player.storage.jilei2.includes(get.type(card, "trick"))) {
					return false;
				}
			},
			cardEnabled(card, player) {
				if (player.storage.jilei2.includes(get.type(card, "trick"))) {
					var hs = player.getCards("h"),
						cards = [card];
					if (Array.isArray(card.cards)) {
						cards.addArray(card.cards);
					}
					for (var i of cards) {
						if (hs.includes(i)) {
							return false;
						}
					}
				}
			},
			cardRespondable(card, player) {
				if (player.storage.jilei2.includes(get.type(card, "trick"))) {
					var hs = player.getCards("h"),
						cards = [card];
					if (Array.isArray(card.cards)) {
						cards.addArray(card.cards);
					}
					for (var i of cards) {
						if (hs.includes(i)) {
							return false;
						}
					}
				}
			},
			cardSavable(card, player) {
				if (player.storage.jilei2.includes(get.type(card, "trick"))) {
					var hs = player.getCards("h"),
						cards = [card];
					if (Array.isArray(card.cards)) {
						cards.addArray(card.cards);
					}
					for (var i of cards) {
						if (hs.includes(i)) {
							return false;
						}
					}
				}
			},
		},
	},
	danlao: {
		audio: 2,
		filter(event, player) {
			return (event.card.name == "sha" || get.type(event.card) == "trick") && event.targets && event.targets.length > 1;
		},
		check(event, player) {
			return event.getParent().excluded.includes(player) || get.tag(event.card, "multineg") || get.effect(player, event.card, event.player, player) <= 0;
		},
		trigger: { target: "useCardToTargeted" },
		async content(event, trigger, player) {
			trigger.getParent().excluded.add(player);
			player.draw();
		},
		ai: {
			effect: {
				target(card) {
					if (get.type(card) != "trick") {
						return;
					}
					if (card.name == "tiesuo") {
						return [0, 0];
					}
					if (card.name == "yihuajiemu") {
						return [0, 1];
					}
					if (get.tag(card, "multineg")) {
						return [0, 2];
					}
				},
			},
		},
	},
	taichen: {
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return player.canUse("sha", target);
		},
		async content(event, trigger, player) {
			await player.loseHp();
			await player.useCard({ name: "sha", isCard: true }, event.target, false);
		},
		ai: {
			order: 1,
			result: {
				target(player, target) {
					if (player.hp > 2 && player.hp > target.hp && target.countCards("he") < 4) {
						return get.effect(target, { name: "sha" }, player, target);
					}
					return 0;
				},
			},
		},
	},
	naman: {
		audio: 2,
		trigger: { global: "respondAfter" },
		filter(event, player) {
			if (event.card.name != "sha") {
				return false;
			}
			if (event.player == player) {
				return false;
			}
			if (event.cards) {
				for (var i = 0; i < event.cards.length; i++) {
					if (get.position(event.cards[i], true) == "o") {
						return true;
					}
				}
			}
			return false;
		},
		frequent: true,
		async content(event, trigger, player) {
			const cards = trigger.cards.slice(0);
			for (let i = 0; i < cards.length; i++) {
				if (get.position(cards[i], true) !== "o") {
					cards.splice(i--, 1);
				}
			}
			game.delay(0.5);
			player.gain({ cards, animate: "gain2" });
		},
	},
	xiemu: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.countCards("h", "sha") > 0;
		},
		filterCard: { name: "sha" },
		check(card) {
			return 6 - get.value(card);
		},
		async content(event, trigger, player) {
			let list = game
				.filterPlayer()
				.map(current => current.group)
				.unique();
			if (player.storage.xiemu2) {
				list.removeArray(player.storage.xiemu2);
			}
			const list2 = list.slice(0);
			list2.sort(function (a, b) {
				return lib.skill.xiemu.count(b) - lib.skill.xiemu.count(a);
			});
			const result = await player
				.chooseControl(list)
				.set("prompt", "请选择一个势力")
				.set("ai", function () {
					return _status.event.group;
				})
				.set("group", list2[0])
				.forResult();
			player.popup(result.control + 2, get.groupnature(result.control));
			game.log(player, "选择了", "#g" + get.translation(result.control + 2));
			player.addTempSkill("xiemu2", { player: "phaseBegin" });
			player.storage.xiemu2.add(result.control);
			player.updateMarks("xiemu2");
		},
		ai: {
			order: 1,
			result: { player: 1 },
		},
		count(group) {
			var player = _status.event.player;
			return game.countPlayer(function (current) {
				return current != player && current.group == group && get.attitude(current, player) < 0;
			});
		},
	},
	xiemu2: {
		onremove: true,
		mark: true,
		forced: true,
		audio: "xiemu",
		sourceSkill: "xiemu",
		intro: {
			content(storage) {
				return "已指定" + get.translation(storage) + "势力";
			},
		},
		trigger: {
			target: "useCardToTargeted",
		},
		init(player) {
			if (!player.storage.xiemu2) {
				player.storage.xiemu2 = [];
			}
		},
		filter(event, player) {
			if (!player.storage.xiemu2) {
				return false;
			}
			if (get.color(event.card) != "black") {
				return false;
			}
			if (!event.player) {
				return false;
			}
			if (event.player == player || !player.storage.xiemu2.includes(event.player.group)) {
				return false;
			}
			return true;
		},
		async content(event, trigger, player) {
			player.draw(2);
		},
	},
	oldxiemu: {
		audio: "xiemu",
		trigger: { target: "useCardToTargeted" },
		filter(event, player) {
			if (get.color(event.card) != "black") {
				return false;
			}
			if (!event.player) {
				return false;
			}
			if (event.player == player) {
				return false;
			}
			if (get.mode() != "guozhan") {
				return false;
			}
			return player.countCards("h", "sha") > 0;
		},
		direct: true,
		async content(event, trigger, player) {
			const next = player.chooseToDiscard("协穆：是否弃置一张杀并摸两张牌？", { name: "sha" });
			next.set("ai", function (card) {
				return 9 - get.value(card);
			});
			next.logSkill = "xiemu";
			const result = await next.forResult();
			if (result.bool) {
				await player.draw(2);
			}
		},
		ai: {
			effect: {
				target_use(card, player, target) {
					if (get.color(card) == "black" && target.countCards("h") > 0) {
						return [1, 0.5];
					}
				},
			},
		},
	},
	spmengjin: {
		trigger: { player: "shaBegin" },
		filter(event, player) {
			return event.target.countCards("he") > 0;
		},
		direct: true,
		async content(event, trigger, player) {
			const att = get.attitude(player, trigger.target);
			const next = player.choosePlayerCard(get.prompt("spmengjin", trigger.target), "he", trigger.target);
			next.ai = function (button) {
				var val = get.buttonValue(button);
				if (att > 0) {
					return -val;
				}
				return val;
			};
			const result = await next.forResult();
			if (result.bool) {
				const discardNext = trigger.target.discard(result.links);
				player.logSkill("spmengjin", trigger.target);
				trigger.target.addTempSkill("mengjin2", "shaAfter");
				await discardNext;
			}
		},
		ai: {
			expose: 0.2,
		},
	},
	fenxun_old: {
		audio: 2,
		trigger: { player: "shaBefore" },
		direct: true,
		filter(event, player) {
			return event.targets.length == 1;
		},
		position: "he",
		async content(event, trigger, player) {
			const result = await player
				.chooseCardTarget({
					filterCard: lib.filter.cardDiscardable,
					filterTarget(card, player, target) {
						var trigger = _status.event.getTrigger();
						return lib.filter.targetEnabled(trigger.card, player, target) && target != trigger.targets[0];
					},
					ai1(card) {
						return 6 - get.value(card);
					},
					ai2(target) {
						var trigger = _status.event.getTrigger();
						var player = _status.event.player;
						return get.effect(target, trigger.card, player, player);
					},
					prompt: get.prompt2("fenxun"),
				})
				.forResult();
			if (result.bool) {
				const discardNext = player.discard(result.cards);
				trigger.targets.push(result.targets[0]);
				player.logSkill("fenxun", result.targets);
				await discardNext;
			}
		},
	},
};

export const translate = {
	yangxiu: "杨修",
	spmengjin: "猛进",
	xiemu: "协穆",
	xiemu2: "协穆",
	oldxiemu: "协穆",
	naman: "纳蛮",
	taichen: "抬榇",
	jilei: "鸡肋",
	jilei2: "鸡肋",
	jilei2_bg: "肋",
	jilei_info: "当你受到有来源的伤害后，你可以声明一种牌的类别。若如此做，你令伤害来源不能使用、打出或弃置此类别的手牌直到其下个回合开始。",
	danlao: "啖酪",
	danlao_info: "当你成为【杀】或普通锦囊牌的目标后，若此牌的目标数大于1，则你可以摸一张牌，令此牌对你无效。",
	taichen_info: "出牌阶段限一次，你可以失去1点体力，视为对一名角色使用一张不计入使用次数限制的【杀】。",
	naman_info: "当其他角色打出的【杀】结算结束后，你可以获得此牌对应的所有实体牌。",
	xiemu_info: "出牌阶段限一次，你可以弃置一张【杀】并选择一个势力。若如此做，直到你的下回合开始时，当你成为该势力的其他角色使用的黑色牌的目标后，你摸两张牌。",
	oldxiemu_info: "当你成为其他角色使用的黑色牌的目标后，你可以弃置一张【杀】，然后摸两张牌。",
	spmengjin_info: "当你使用【杀】指定目标后，你可以弃置目标角色的一张牌。",
	"#jilei1": "食之无肉，弃之有味。",
	"#jilei2": "曹公之意我已了然！",
	"#danlao1": "我喜欢！",
	"#danlao2": "来来，一人一口！",
	"#yangxiu:die": "我固自以死之晚也……",
};

export const characterTitle = {
	yangxiu: "恃才放旷",
};

export const characterIntro = {
	yangxiu: "字德祖，今陕西华阴人，是东汉末年的文学家。杨修学问渊博，极聪慧，任丞相府主簿。史载，“是时，军国多事，修总知外内，事皆称意”。",
};

export const rank = "bp";

export const rarity = "epic";
