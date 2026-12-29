import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_menghuo: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["spmanwang"],
	},
};

export const skill = {
	//SP孟获
	spmanwang: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return player.countCards("he") > 0;
		},
		filterCard: lib.filter.cardDiscardable,
		position: "he",
		selectCard: [1, Infinity],
		check(card) {
			var player = _status.event.player;
			var max = Math.min(player.isDamaged() ? 3 : 2, 4 - player.countMark("spmanwang"));
			if (!max && !player.hasSkill("sppanqin")) {
				return 0;
			}
			if (max == 0 && ui.selected.length > 0) {
				return 0;
			}
			return 7 - ui.selected.cards.length - get.value(card);
		},
		allowChooseAll: true,
		async content(event, trigger, player) {
			const { cards } = event;
			const num = Math.min(cards.length, 4 - player.countMark("spmanwang"));
			if (num >= 1) {
				player.addSkills("sppanqin");
			}
			if (num >= 2) {
				player.draw();
			}
			if (num >= 3) {
				player.recover();
			}
			if (num >= 4) {
				player.draw(2);
				player.removeSkills("sppanqin");
			}
		},
		intro: { content: "已经移去过#个选项" },
		ai: {
			order: 2,
			result: {
				player(player, target) {
					if (player.getUseValue({ name: "nanman" }) <= 0) {
						return 0;
					}
					if (player.getStat("skill").spmanwang && player.hasSkill("sppanqin")) {
						return 0;
					}
					return 1;
				},
			},
		},
		derivation: "sppanqin",
	},
	sppanqin: {
		audio: 2,
		trigger: { player: ["phaseUseEnd", "phaseDiscardEnd"] },
		filter(event, player) {
			var cards = [],
				bool = true;
			player.getHistory("lose", function (evt) {
				if (!bool || evt.type != "discard" || evt.getParent(event.name) != event) {
					return false;
				}
				for (var i of evt.cards2) {
					if (get.position(i, true) == "d") {
						cards.add(i);
						if (!game.checkMod(i, player, "unchanged", "cardEnabled2", player)) {
							bool = false;
						}
					}
				}
			});
			if (!bool || !cards.length) {
				return false;
			}
			return player.hasUseTarget(get.autoViewAs({ name: "nanman" }, cards));
		},
		prompt2(event, player) {
			var cards = [];
			player.getHistory("lose", function (evt) {
				if (evt.type != "discard" || evt.getParent(event.name) != event) {
					return false;
				}
				for (var i of evt.cards2) {
					if (get.position(i, true) == "d") {
						cards.add(i);
					}
				}
			});
			return "将" + get.translation(cards) + "（共计" + get.cnNumber(cards.length) + "张牌）当做【南蛮入侵】使用";
		},
		check(event, player) {
			var cards = [],
				bool = true;
			player.getHistory("lose", function (evt) {
				if (!bool || evt.type != "discard" || evt.getParent(event.name) != event) {
					return false;
				}
				for (var i of evt.cards2) {
					if (get.position(i, true) == "d") {
						cards.add(i);
						if (!game.checkMod(i, player, "unchanged", "cardEnabled2", player)) {
							bool = false;
						}
					}
				}
			});
			if (!bool || !cards.length) {
				return false;
			}
			return player.hasValueTarget(get.autoViewAs({ name: "nanman" }, cards));
		},
		async content(event, trigger, player) {
			const cards = [];
			player.getHistory("lose", function (evt) {
				if (evt.type != "discard" || evt.getParent(trigger.name) != trigger) {
					return false;
				}
				for (var i of evt.cards2) {
					if (get.position(i, true) == "d") {
						cards.add(i);
					}
				}
			});
			const next = player.chooseUseTarget(true, { name: "nanman" }, cards);
			player.addTempSkill("sppanqin_eff");
			await next;
		},
		subSkill: {
			eff: {
				trigger: { player: "useCard" },
				charlotte: true,
				forced: true,
				popup: false,
				filter(event, player) {
					return event.card.name == "nanman" && event.getParent(2).name == "sppanqin" && player.countMark("spmanwang") < 4 && player.hasSkill("spmanwang", null, null, false) && event.cards.length <= event.targets.length;
				},
				async content(event, trigger, player) {
					player.addMark("spmanwang", 1, false);
					switch (player.countMark("spmanwang")) {
						case 1:
							player.draw(2);
							player.removeSkills("sppanqin");
							break;
						case 2:
							player.recover();
							break;
						case 3:
							player.draw();
							break;
						case 4:
							player.addSkills("sppanqin");
							break;
					}
				},
			},
		},
	},
};

export const translate = {
	sp_menghuo: "SP孟获",
	sp_menghuo_prefix: "SP",
	spmanwang: "蛮王",
	spmanwang_info: `出牌阶段，你可以弃置任意张牌。然后你依次执行以下选项中的前等量项：⒈获得${get.poptip("sppanqin")}。⒉摸一张牌。⒊回复1点体力。⒋摸两张牌并失去${get.poptip("sppanqin")}。`,
	sppanqin: "叛侵",
	sppanqin_info: `出牌阶段或弃牌阶段结束时，你可将你于本阶段内弃置且位于弃牌堆的所有牌当做【南蛮入侵】使用。然后若此牌被使用时对应的实体牌数不大于此牌的目标数，则你执行并移除${get.poptip("spmanwang")}中的最后一个选项。`,
	"#spmanwang1": "不服王命，纵兵凶战危，也应以血相偿！",
	"#spmanwang2": "夷汉所服，据南中诸郡，当以蛮王为号！",
	"#sp_menghuo:die": "有材而得生，无材而得纵……",
	"#sppanqin1": "百兽嘶鸣筋骨振，蛮王起兮万人随！",
	"#sppanqin2": "呼勒格诗惹之民，召南中群雄复起！",
};

export const dynamicTranslate = {
	spmanwang(player) {
		var num = 4 - player.countMark("spmanwang");
		var str = "出牌阶段，你可以弃置任意张牌。然后你依次执行以下选项中的前等量项：";
		var list = [`⒈获得${get.poptip("sppanqin")}。`, "⒉摸一张牌。", "⒊回复1点体力。", `⒋摸两张牌并失去${get.poptip("sppanqin")}。`];
		for (var i = 0; i < 4; i++) {
			if (i == num) {
				str += '<span style="text-decoration: line-through;">';
			}
			str += list[i];
		}
		if (num < 4) {
			str += "</span>";
		}
		return str;
	},
};

export const characterTitle = {
	sp_menghuo: "夷汉并服",
};

export const rank = "bp";

export const rarity = "rare";
