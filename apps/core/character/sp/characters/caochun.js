import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	caochun: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["olshanjia"],
	},
};

export const skill = {
	//OL曹笨
	olshanjia: {
		audio: "shanjia",
		enable: "phaseUse",
		manualConfirm: true,
		prompt() {
			return lib.translate.olshanjia_info.split("③")[1];
		},
		usable: 1,
		async content(event, trigger, player) {
			await player.draw(3);
			const { bool } = await player
				.chooseToUse(
					function (card, player, event) {
						if (get.name(card) !== "sha") {
							return false;
						}
						return lib.filter.cardEnabled.apply(this, arguments);
					},
					get.translation(event.name) + "：是否使用一张【杀】？"
				)
				.set("oncard", () => {
					get.event().player?.chat("雪豹我们走");
				})
				.set("addCount", false)
				.forResult();
			if (!bool) {
				player.chat("雪豹闭嘴");
			}
			player.addTempSkill("olshanjia_effect", { global: ["phaseChange", "phaseBeforeStart", "phaseAfter"] });
			//player.storage["olshanjia_effect"].set(event.getParent("phaseUse"), player.countMark("olshanjia"));
		},
		ai: {
			order: 10,
			result: { player: 1 },
		},
		group: "olshanjia_init",
		intro: {
			name: "损",
			content: "mark",
		},
		subSkill: {
			effect: {
				charlotte: true,
				onremove: true,
				/*init(player, skill) {
					player.storage[skill] = player.storage[skill] || new Map();
				},*/
				audio: "shanjia",
				trigger: { player: ["useCard", "phaseUseEnd"] },
				filter(event, player) {
					/*const storage = player.storage["olshanjia_effect"];
					if (!storage) {
						return false;
					}*/
					if (event.name === "phaseUse") {
						/*if (typeof storage.get(event) !== "number") {
							return false;
						}*/
						return !player.hasHistory("lose", evt => {
							if (evt.type !== "discard" || evt.getParent(3).name !== "olshanjia_effect") {
								return false;
							}
							return evt.cards2.some(card => get.type(card, player) !== "equip");
						});
					}
					if (
						!player.hasHistory("lose", evt => {
							const evtx = evt.relatedEvent || evt.getParent();
							return evtx === event && evt.hs.length > 0;
						})
					) {
						return false;
					}
					return player.countMark("olshanjia_effect") < player.countMark("olshanjia");
				},
				direct: true,
				async content(event, trigger, player) {
					if (trigger.name === "useCard") {
						/*const storage = player.storage["olshanjia_effect"];
						const num = storage.get(trigger.getParent("phaseUse"));
						player.storage["olshanjia_effect"].set(trigger.getParent("phaseUse"), num - 1);*/
						player.addMark(event.name, 1, false);
						await player
							.chooseToDiscard({
								position: "he",
								forced: true,
								prompt: "缮甲：请弃置一张牌",
							})
							.set("logSkill", event.name);
					} else {
						await player
							.chooseUseTarget({
								card: new lib.element.VCard({ name: "sha", isCard: true }),
								addCount: false,
								nodistance: true,
								prompt: "缮甲：是否视为使用一张无距离限制的【杀】？",
							})
							.set("logSkill", event.name);
					}
				},
			},
			init: {
				audio: "shanjia",
				trigger: {
					player: ["enterGame", "loseAfter"],
					global: ["phaseBefore", "loseAsyncAfter", "equipAfter", "addJudgeAfter", "addToExpansionAfter", "gainAfter"],
				},
				getIndex(event, player, name) {
					if (event.name === "phase" || name === "enterGame") {
						return 1;
					}
					return (event.getl?.(player)?.cards2 ?? []).filter(card => get.type(card, player) === "equip");
				},
				filter(event, player, name) {
					if (event.name === "phase" || name === "enterGame") {
						return event.name !== "phase" || game.phaseNumber === 0;
					}
					if (!player.hasMark("olshanjia")) {
						return false;
					}
					const parentEvt = event.relatedEvent || event.getParent();
					if (parentEvt && parentEvt.name === "useCard" && parentEvt.player === player && get.type(parentEvt.card, null, false) === "equip") {
						return false;
					}
					return true;
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					if (trigger.name === "phase" || event.triggername === "enterGame") {
						player.addMark("olshanjia", 3);
					} else {
						player.removeMark("olshanjia", 1);
					}
				},
			},
		},
	},
	shanjia: {
		sync(player) {
			if (game.online) {
				return;
			}
			var history = player.actionHistory;
			var num = 0;
			for (var i = 0; i < history.length; i++) {
				for (var j = 0; j < history[i].useCard.length; j++) {
					if (get.type(history[i].useCard[j].card) == "equip") {
						num++;
					}
				}
			}
			player.storage.shanjia = num;
			if (num > 0) {
				player.markSkill("shanjia");
			}
		},
		audio: 2,
		intro: {
			content(storage) {
				if (storage == 0) {
					return "未使用过装备牌";
				}
				return "已使用过" + storage + "张装备牌";
			},
		},
		group: "shanjia2",
		trigger: { player: "phaseUseBegin" },
		frequent: true,
		filter(event, player) {
			lib.skill.shanjia.sync(player);
			return player.storage.shanjia > 0;
		},
		async content(event, trigger, player) {
			lib.skill.shanjia.sync(player);
			await player.draw(Math.min(7, player.storage.shanjia));
			const result = await player.chooseToDiscard("he", Math.min(7, player.storage.shanjia), true).forResult();
			let useCard = false;
			if (result.bool && result.cards) {
				for (let i = 0; i < result.cards.length; i++) {
					if (result.cards[i].original == "e") {
						useCard = true;
						break;
					}
				}
			}
			if (useCard) {
				await player.chooseUseTarget({ name: "sha" }, false, "是否视为使用一张【杀】？", "nodistance");
			}
		},
		ai: {
			threaten(player, target) {
				if (typeof target.storage.shanjia == "number") {
					return Math.min(2, Math.sqrt(1 + target.storage.shanjia));
				}
			},
		},
	},
	shanjia2: {
		trigger: { player: "useCard" },
		silent: true,
		sourceSkill: "shanjia",
		filter(event, player) {
			return get.type(event.card) == "equip";
		},
		async content(event, trigger, player) {
			lib.skill.shanjia.sync(player);
		},
	},
	zhanyi: {
		enable: "phaseUse",
		usable: 1,
		audio: 2,
		filterCard: true,
		position: "he",
		check(card) {
			var player = _status.event.player;
			if (player.hp < 3) {
				return 0;
			}
			var type = get.type(card, "trick");
			if (type == "trick") {
				return 6 - get.value(card);
			} else if (type == "equip") {
				if (
					player.hasSha() &&
					game.hasPlayer(function (current) {
						return player.canUse("sha", current) && get.attitude(player, current) < 0 && get.effect(current, { name: "sha" }, player, player) > 0;
					})
				) {
					return 6 - get.value(card);
				}
			}
			return 0;
		},
		async content(event, trigger, player) {
			const { cards } = event;
			player.loseHp();
			switch (get.type(cards[0], "trick")) {
				case "basic":
					player.addTempSkill("zhanyi_basic");
					break;
				case "equip":
					player.addTempSkill("zhanyi_equip");
					break;
				case "trick":
					player.addTempSkill("zhanyi_trick");
					player.draw(2);
					break;
			}
		},
		ai: {
			order: 9.1,
			result: {
				player: 1,
			},
		},
	},
	zhanyi_basic: {
		group: ["zhanyi_basic_sha", "zhanyi_basic_jiu", "zhanyi_basic_tao"],
		sourceSkill: "zhanyi",
	},
	zhanyi_basic_tao: {
		enable: "chooseToUse",
		filterCard: { type: "basic" },
		viewAs: { name: "tao" },
		sourceSkill: "zhanyi",
		viewAsFilter(player) {
			if (!player.countCards("h", { type: "basic" })) {
				return false;
			}
		},
		prompt: "将一张基本牌当桃使用",
		check(card) {
			return 8 - get.value(card);
		},
		ai: {
			skillTagFilter(player) {
				if (!player.countCards("h", { type: "basic" })) {
					return false;
				}
			},
			save: true,
		},
	},
	zhanyi_basic_sha: {
		enable: "chooseToUse",
		filterCard: { type: "basic" },
		viewAs: { name: "sha" },
		sourceSkill: "zhanyi",
		viewAsFilter(player) {
			if (!player.countCards("h", { type: "basic" })) {
				return false;
			}
		},
		prompt: "将一张基本牌当杀使用",
		check(card) {
			return 4 - get.value(card);
		},
		ai: {
			skillTagFilter(player) {
				if (!player.countCards("h", { type: "basic" })) {
					return false;
				}
			},
			respondSha: true,
		},
	},
	zhanyi_basic_jiu: {
		enable: "chooseToUse",
		filterCard: { type: "basic" },
		viewAs: { name: "jiu" },
		sourceSkill: "zhanyi",
		viewAsFilter(player) {
			if (!player.countCards("h", { type: "basic" })) {
				return false;
			}
		},
		prompt: "将一张基本牌当酒使用",
		check(card) {
			if (_status.event.type == "dying") {
				return 1;
			}
			return 4 - get.value(card);
		},
		ai: {
			skillTagFilter(player) {
				return player.countCards("h", { type: "basic" }) > 0 && player.hp <= 0;
			},
			save: true,
		},
	},
	zhanyi_equip: {
		trigger: { player: "shaBegin" },
		forced: true,
		sourceSkill: "zhanyi",
		filter(event, player) {
			return event.target.countCards("he") > 0;
		},
		check(event, player) {
			return get.attitude(player, event.target) < 0;
		},
		async content(event, trigger, player) {
			trigger.target.chooseToDiscard({ position: "he", forced: true, selectCard: 2 });
		},
	},
	zhanyi_trick: {
		mod: {
			targetInRange() {
				return true;
			},
		},
	},
};

export const translate = {
	caochun: "曹纯",
	shanjia: "缮甲",
	shanjia_info: "出牌阶段开始时，你可以摸X张牌，然后弃置等量的牌（X为你于本局游戏内使用过的装备牌数且最大为7）。若你以此法弃置了装备区内的牌，则你可以视为使用一张【杀】。",
	zhanyi: "战意",
	zhanyi_basic_sha: "战杀",
	zhanyi_basic_jiu: "战酒",
	zhanyi_basic_tao: "战桃",
	zhanyi_info: "出牌阶段限一次，你可以弃置一张牌并失去1点体力，然后根据你弃置的牌获得以下效果直到回合结束：基本牌，你可以将一张基本牌当作【杀】、【酒】或【桃】使用；锦囊牌，摸两张牌且你使用的牌无距离限制；装备牌，你使用【杀】指定目标角色后，其弃置两张牌。",
	olshanjia: "缮甲",
	olshanjia_info: "①游戏开始时，你获得3枚“损”标记。②当你不因使用而失去一张装备牌后，你失去1枚“损”标记。③出牌阶段限一次，你可以摸三张牌，然后你可以使用一张【杀】。本阶段你使用下X张手牌时弃置一张牌（X为你拥有的“损”标记数）；本阶段结束时，若你本阶段未因此法弃置过非装备牌，则你可以视为使用一张无距离限制的【杀】。",
	"#shanjia1": "缮甲厉兵，伺机而行。",
	"#shanjia2": "战，当取精锐之兵，而弃驽钝也。",
	"#caochun:die": "银甲在身，竟败于你手！",
};

export const characterTitle = {
	caochun: "虎豹骑首",
};

export const characterIntro = {
	caochun: "字子和，沛国谯（今安徽亳州）人。东汉末年曹操麾下将领，曹仁之弟。曹纯是曹操部下精锐部队“虎豹骑”的统领者之一，因在平定北方的战役中颇有功绩，被加封为高陵亭侯。死后谥曰威侯。曹纯擅战，甚得人心，为人重纲纪，不失理智，好学问，敬爱学士，闻名天下。",
};

export const rank = "bp";

export const rarity = "epic";
