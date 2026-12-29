import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhaotongzhaoguang: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["yizan_use", "xinfu_longyuan"],
		names: "赵|统-赵|广",
	},
};

export const skill = {
	yizan_use: {
		audio: "yizan_respond_shan",
		intro: {
			content: "已发动过#次",
		},
		enable: ["chooseToUse", "chooseToRespond"],
		hiddenCard(player, name) {
			if (get.type(name) != "basic") {
				return false;
			}
			if (!player.storage.yizan && player.countCards("hes") < 2) {
				return false;
			}
			return player.hasCard(function (card) {
				return get.type(card) == "basic";
			}, "hs");
		},
		filter(event, player) {
			if (!player.storage.yizan && player.countCards("hes") < 2) {
				return false;
			}
			if (
				!player.hasCard(function (card) {
					return get.type(card) == "basic";
				}, "hs")
			) {
				return false;
			}
			for (var name of lib.inpile) {
				if (get.type(name) != "basic") {
					continue;
				}
				if (event.filterCard(get.autoViewAs({ name }, "unsure"), player, event)) {
					return true;
				}
				if (name == "sha") {
					for (var nature of lib.inpile_nature) {
						if (event.filterCard(get.autoViewAs({ name, nature }, "unsure"), player, event)) {
							return true;
						}
					}
				}
			}
			return false;
		},
		chooseButton: {
			dialog(event, player) {
				var list = [];
				for (var name of lib.inpile) {
					if (get.type(name) != "basic") {
						continue;
					}
					if (event.filterCard(get.autoViewAs({ name }, "unsure"), player, event)) {
						list.push(["基本", "", name]);
					}
					if (name == "sha") {
						for (var nature of lib.inpile_nature) {
							if (event.filterCard(get.autoViewAs({ name, nature }, "unsure"), player, event)) {
								list.push(["基本", "", "sha", nature]);
							}
						}
					}
				}
				return ui.create.dialog("翊赞", [list, "vcard"], "hidden");
			},
			check(button) {
				var player = _status.event.player;
				var card = { name: button.link[2], nature: button.link[3] };
				if (
					_status.event.getParent().type != "phase" ||
					game.hasPlayer(function (current) {
						return player.canUse(card, current) && get.effect(current, card, player, player) > 0;
					})
				) {
					switch (button.link[2]) {
						case "tao":
						case "shan":
							return 5;
						case "jiu": {
							if (player.storage.yizan && player.countCards("hs", { type: "basic" }) > 2) {
								return 3;
							}
							return 0;
						}
						case "sha":
							if (button.link[3] == "fire") {
								return 2.95;
							} else if (button.link[3] == "thunder" || button.link[3] == "ice") {
								return 2.92;
							} else {
								return 2.9;
							}
					}
				}
				return 0;
			},
			backup(links, player) {
				return {
					audio: "yizan_respond_shan",
					filterCard(card, player, target) {
						if (player.storage.yizan) {
							return get.type(card) == "basic";
						} else if (ui.selected.cards.length) {
							if (get.type(ui.selected.cards[0]) == "basic") {
								return true;
							}
							return get.type(card) == "basic";
						}
						return true;
					},
					complexCard: true,
					selectCard() {
						var player = _status.event.player;
						if (player.storage.yizan) {
							return 1;
						}
						return 2;
					},
					check(card, player, target) {
						if (!ui.selected.cards.length && get.type(card) == "basic") {
							return 6;
						} else {
							return 6 - get.value(card);
						}
					},
					viewAs: { name: links[0][2], nature: links[0][3] },
					position: "hes",
					popname: true,
					async precontent(event, trigger, player) {
						player.addMark("yizan_use", 1, false);
					},
				};
			},
			prompt(links, player) {
				var str = player.storage.yizan ? "一张基本牌" : "两张牌(其中至少应有一张基本牌)";
				return "将" + str + "当做" + get.translation(links[0][3] || "") + get.translation(links[0][2]) + "使用或打出";
			},
		},
		ai: {
			order() {
				var player = _status.event.player;
				var event = _status.event;
				if (event.filterCard({ name: "jiu" }, player, event) && get.effect(player, { name: "jiu" }) > 0 && player.storage.yizan && player.countCards("hs", { type: "basic" }) > 2) {
					return 3.3;
				}
				return 3.1;
			},
			skillTagFilter(player, tag, arg) {
				if (tag == "fireAttack") {
					return true;
				}
				if (!player.storage.yizan && player.countCards("hes") < 2) {
					return false;
				}
				if (
					!player.hasCard(function (card) {
						return get.type(card) == "basic";
					}, "hes")
				) {
					return false;
				}
			},
			result: {
				player: 1,
			},
			respondSha: true,
			respondShan: true,
			fireAttack: true,
		},
		subSkill: {
			backup: {},
		},
	},
	yizan_respond_shan: {
		audio: 2,
	},
	xinfu_longyuan: {
		audio: 2,
		forced: true,
		juexingji: true,
		trigger: { player: "phaseZhunbeiBegin" },
		skillAnimation: true,
		animationColor: "orange",
		filter(event, player) {
			return player.countMark("yizan_use") >= 3;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			player.storage.yizan = true;
		},
		derivation: "yizan_rewrite",
		ai: { combo: "yizan_use" },
	},
};

export const translate = {
	yizan_use: "翊赞",
	yizan_use_backup: "翊赞",
	yizan_use_info: "你可以将两张牌（其中至少一张为基本牌）当做任意基本牌使用或打出。",
	yizan_respond_shan: "翊赞",
	yizan_respond_shan_info: "",
	xinfu_longyuan: "龙渊",
	xinfu_longyuan_info: `觉醒技，准备阶段，若你本局游戏内发动过${get.poptip("yizan_use")}的次数大于等于3，则你修改${get.poptip("yizan_use")}。`,
	zhaotongzhaoguang: "手杀赵统赵广",
	zhaotongzhaoguang_prefix: "手杀",
	"#yizan_respond_shan1": "承吾父之勇，翊军立阵。",
	"#yizan_respond_shan2": "继先帝之志，季兴大汉。",
	"#xinfu_longyuan1": "金鳞岂是池中物，一遇风云便化龙。",
	"#xinfu_longyuan2": "忍时待机，今日终于可以建功立业。",
	"#zhaotongzhaoguang:die": "守业死战，不愧初心……",
};

export const dynamicTranslate = {
	yizan_use(player) {
		if (player.storage.yizan) {
			return "你可以将一张基本牌当做任意基本牌使用或打出。";
		}
		return "你可以将两张牌（其中至少一张为基本牌）当做任意基本牌使用或打出。";
	},
};

export const characterTitle = {
	zhaotongzhaoguang: "翊赞季兴",
};

export const rank = "a";

export const rarity = "epic";
