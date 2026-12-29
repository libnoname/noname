import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sunhao: {
		sex: "male",
		group: "wu",
		hp: 5,
		skills: ["recanshi", "rechouhai", "guiming"],
		isZhugong: true,
	},
};

export const skill = {
	guiming: {
		audio: 2,
		zhuSkill: true,
		locked: true,
		ai: { combo: "recanshi" },
	},
	canshi: {
		audio: 2,
		trigger: { player: "phaseDrawBegin1" },
		check(event, player) {
			var num = game.countPlayer(function (current) {
				if (player.hasZhuSkill("guiming") && current.group == "wu") {
					return true;
				}
				return current.isDamaged();
			});
			return num > 3;
		},
		prompt(event, player) {
			var num = game.countPlayer(function (current) {
				if (player.hasZhuSkill("guiming") && current.group == "wu" && current != player) {
					return true;
				}
				return current.isDamaged();
			});
			return "残蚀：是否改为摸" + get.cnNumber(num) + "张牌？";
		},
		filter(event, player) {
			return !event.numFixed;
		},
		async content(event, trigger, player) {
			trigger.changeToZero();
			const num = game.countPlayer(current => {
				if (player.hasZhuSkill("guiming") && current.group === "wu" && current !== player) {
					return true;
				}
				return current.isDamaged();
			});
			if (num > 0) {
				player.draw(num);
			}
			player.addTempSkill("canshi_effect");
		},
		subSkill: {
			effect: {
				audio: "canshi",
				mod: {
					aiOrder(player, card, num) {
						if (!["basic", "trick"].includes(get.type2(card))) {
							return;
						}
						if (!player.needsToDiscard()) {
							return 0.1;
						}
					},
				},
				trigger: { player: "useCard" },
				forced: true,
				filter(event, player) {
					if (player.countCards("he") == 0) {
						return false;
					}
					let type = get.type(event.card, "trick");
					return type == "basic" || type == "trick";
				},
				autodelay: true,
				async content(event, trigger, player) {
					await player
						.chooseToDiscard(true, "he", card => {
							const { player, usefulCards } = get.event();
							if (usefulCards.includes(card)) {
								return 0.1;
							}
							return 20 - get.value(card);
						})
						.set(
							"usefulCards",
							player.getDiscardableCards(player, "h", card => player.getUseValue(card))
						);
				},
			},
		},
	},
	chouhai: {
		audio: 2,
		trigger: { player: "damageBegin3" },
		forced: true,
		check() {
			return false;
		},
		filter(event, player) {
			return player.countCards("h") == 0;
		},
		async content(event, trigger, player) {
			trigger.num++;
		},
		ai: {
			neg: true,
			effect: {
				target(card, player, target, current) {
					if (get.tag(card, "damage") && target.countCards("h") == 0) {
						return [1, -2];
					}
				},
			},
		},
	},
	recanshi: {
		audio: "canshi",
		trigger: { player: "phaseDrawBegin2" },
		check(event, player) {
			if (
				player.skipList.includes("phaseUse") ||
				!player.countCards("h", function (card) {
					return get.type(card, "trick") == "trick" && player.hasUseTarget(card);
				})
			) {
				return true;
			}
			let num = game.countPlayer(current => {
				if (player.hasZhuSkill("guiming") && current.group == "wu") {
					return true;
				}
				return current.isDamaged();
			});
			return num > 1;
		},
		prompt(event, player) {
			let num = game.countPlayer(current => {
				if (player.hasZhuSkill("guiming") && current.group == "wu" && current != player) {
					return true;
				}
				return current.isDamaged();
			});
			return "残蚀：是否多摸" + get.cnNumber(num) + "张牌？";
		},
		filter(event, player) {
			return (
				!event.numFixed &&
				game.hasPlayer(current => {
					if (player.hasZhuSkill("guiming") && current.group == "wu" && current != player) {
						return true;
					}
					return current.isDamaged();
				})
			);
		},
		async content(event, trigger, player) {
			let num = game.countPlayer(current => {
				if (player.hasZhuSkill("guiming") && current.group == "wu" && current != player) {
					return true;
				}
				return current.isDamaged();
			});
			if (num > 0) {
				trigger.num += num;
			}
			player.addTempSkill("recanshi2");
		},
	},
	recanshi2: {
		sourceSkill: "recanshi",
		mod: {
			aiOrder(player, card, num) {
				if (!get.type(card) == "trick" && get.name(card, player) != "sha") {
					return;
				}
				if (!player.needsToDiscard()) {
					return 0.1;
				}
			},
		},
		trigger: { player: "useCard" },
		forced: true,
		filter(event, player) {
			if (player.countCards("he") == 0) {
				return false;
			}
			if (event.card.name == "sha") {
				return true;
			}
			return get.type(event.card) == "trick";
		},
		autodelay: true,
		async content(event, trigger, player) {
			await player.chooseToDiscard({
				forced: true,
				position: "he",
				ai(card) {
					const player = get.player();
					if (player.hasUseTarget(card)) return 0.1;
					return 20 - get.value(card);
				},
			});
		},
	},
	rechouhai: {
		audio: "chouhai",
		trigger: { player: "damageBegin3" },
		forced: true,
		check() {
			return false;
		},
		filter(event, player) {
			return event.card && event.card.name == "sha" && player.countCards("h") == 0;
		},
		async content(event, trigger, player) {
			trigger.num++;
		},
		ai: {
			neg: true,
			effect: {
				target(card, player, target, current) {
					if (card.name == "sha" && target.countCards("h") == 0) {
						return [1, -2];
					}
				},
			},
		},
	},
};

export const translate = {
	sunhao: "孙皓",
	chouhai: "仇海",
	chouhai_info: "锁定技，当你受到伤害时，若你没有手牌，此伤害+1。",
	rechouhai: "仇海",
	rechouhai_info: "锁定技，当你受到渠道为【杀】的伤害时，若你没有手牌，此伤害+1。",
	guiming: "归命",
	guiming_info: `主公技，锁定技，你将${get.poptip("recanshi")}描述中的“已受伤角色”改为“已受伤角色或其他吴势力角色”。`,
	canshi: "残蚀",
	canshi_info: "摸牌阶段开始时，你可以改为摸X张牌（X为已受伤的角色数），若如此做，当你于此回合内使用基本牌或锦囊牌时，你弃置一张牌。",
	recanshi: "残蚀",
	recanshi2: "残蚀",
	recanshi_info: "摸牌阶段开始时，你可以多摸X张牌（X为已受伤的角色数），若如此做，当你于此回合内使用【杀】或普通锦囊牌时，你弃置一张牌。",
	"#canshi1": "众人与蝼蚁何异？哈哈哈……",
	"#canshi2": "难道一切不在朕手中？",
	"#chouhai1": "哼，树敌三千又如何？",
	"#chouhai2": "不发狂，就灭亡！",
	"#guiming1": "这就是末世皇帝的不归路！",
	"#guiming2": "这是要我命归黄泉吗？",
	"#sunhao:die": "命啊！命！",
};

export const characterTitle = {
	sunhao: "时日曷丧",
};

export const characterIntro = {
	sunhao: "孙权之孙，孙和之子，东吴的末代君主。在位初期虽施行过明政，但不久即沉溺酒色，专于杀戮，变得昏庸暴虐，嗜用挖眼、剥皮等酷刑。280年，吴国被西晋所灭，孙皓投降西晋，被封为归命侯。",
};

export const rank = "bp";

export const rarity = "epic";
