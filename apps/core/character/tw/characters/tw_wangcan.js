import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_wangcan: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["twdianyi", "twyingji", "twshanghe"],
	},
};

export const skill = {
	//王粲
	twdianyi: {
		audio: 2,
		trigger: { player: "phaseEnd" },
		forced: true,
		filter(event, player) {
			if (!player.getHistory("sourceDamage").length) {
				return player.countCards("h") != 4;
			}
			return player.countCards("h") > 0;
		},
		async content(event, trigger, player) {
			const num = player.countCards("h");
			if (player.getHistory("sourceDamage").length) {
				player.chooseToDiscard({ position: "h", forced: true, selectCard: num });
			} else if (num > 4) {
				player.chooseToDiscard({ position: "h", forced: true, selectCard: num - 4, allowChooseAll: true });
			} else {
				player.drawTo(4);
			}
		},
	},
	twyingji: {
		audio: 2,
		enable: ["chooseToUse", "chooseToRespond"],
		hiddenCard(player, name) {
			return player != _status.currentPhase && lib.inpile.includes(name) && player.countCards("h") == 0;
		},
		filter(event, player) {
			if (player == _status.currentPhase || player.countCards("h") > 0) {
				return false;
			}
			for (var i of lib.inpile) {
				if (i == "wuxie") {
					continue;
				}
				var type = get.type(i);
				if ((type == "basic" || type == "trick") && event.filterCard({ name: i, isCard: true }, player, event)) {
					return true;
				}
				if (i == "sha") {
					for (var j of lib.inpile_nature) {
						if (event.filterCard({ name: i, nature: j, isCard: true }, player, event)) {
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
				for (var i of lib.inpile) {
					if (i == "wuxie") {
						continue;
					}
					var type = get.type(i);
					if (type == "basic" || type == "trick") {
						var card = { name: i, isCard: true };
						if (event.filterCard(card, player, event)) {
							list.push([type, "", i]);
						}
						if (i == "sha") {
							for (var j of lib.inpile_nature) {
								card.nature = j;
								if (event.filterCard(card, player, event)) {
									list.push(["基本", "", "sha", j]);
								}
							}
						}
					}
				}
				return ui.create.dialog("应机", [list, "vcard"]);
			},
			check(button) {
				var player = _status.event.player;
				var card = { name: button.link[2], nature: button.link[3] };
				var val = _status.event.getParent().type == "phase" ? player.getUseValue(card) : 1;
				return val;
			},
			backup(links, player) {
				return {
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
						isCard: true,
					},
					filterCard: () => false,
					selectCard: -1,
					log: false,
					async precontent(event, trigger, player) {
						player.logSkill("twyingji");
						player.draw("nodelay");
					},
				};
			},
			prompt(links) {
				return "将一张手牌当做" + (get.translation(links[0][3]) || "") + get.translation(links[0][2]) + "使用";
			},
		},
		ai: {
			fireAttack: true,
			respondShan: true,
			respondSha: true,
			skillTagFilter(player) {
				if (player == _status.currentPhase || player.countCards("h") > 0) {
					return false;
				}
			},
			order: 10,
			result: {
				player(player) {
					if (_status.event.dying) {
						return get.attitude(player, _status.event.dying) > 0;
					}
					return 1;
				},
			},
		},
		group: ["twyingji_wuxie"],
	},
	twyingji_wuxie: {
		enable: "chooseToUse",
		viewAs: {
			name: "wuxie",
			isCard: true,
		},
		sourceSkill: "twyingji",
		viewAsFilter(player) {
			return player != _status.currentPhase && player.countCards("h") == 0;
		},
		filterCard: () => false,
		prompt: "视为使用【无懈可击】并摸一张牌",
		selectCard: [0, 1],
		check: () => 1,
		log: false,
		async precontent(event, trigger, player) {
			player.logSkill("twyingji");
			player.draw("nodelay");
		},
		ai: { order: 4 },
	},
	twshanghe: {
		trigger: { player: "dying" },
		limited: true,
		audio: 2,
		filter(event, player) {
			return game.hasPlayer(current => current !== player && current.hasCards("he"));
		},
		prompt: "是否发动【觞贺】？",
		skillAnimation: true,
		animationColor: "soil",
		logTarget: (event, player) => game.filterPlayer(current => current !== player),
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			event.targets = game.filterPlayer(current => current !== player);
			let hasJiu = false;
			for (const current of event.targets) {
				if (!current.hasCards("he")) {
					continue;
				}
				const result = await current
					.chooseCard({
						prompt: `交给${get.translation(player)}一张牌`,
						position: "he",
						forced: true,
						ai: card => 100 - get.value(card),
					})
					.forResult();
				if (!result.bool || !result.cards?.length) {
					continue;
				}
				if (!hasJiu && get.name(result.cards[0], player) === "jiu") {
					hasJiu = true;
				}
				await current.give(result.cards, player);
			}
			if (!hasJiu && player.hp < 1) {
				await player.recover(1 - player.hp);
			}
		},
	},
};

export const translate = {
	tw_wangcan: "TW王粲",
	tw_wangcan_prefix: "TW",
	twdianyi: "典仪",
	twdianyi_info: "锁定技，你的回合结束时，若你本回合内：造成过伤害，你弃置所有手牌；未造成过伤害，你将手牌数调整至四张。",
	twyingji: "应机",
	twyingji_wuxie: "应机",
	twyingji_info: "当你于回合外需要使用或打出一张基本牌或普通锦囊牌时，若你没有手牌，则你可摸一张牌，然后视为使用或打出此牌。",
	twshanghe: "觞贺",
	twshanghe_info: "限定技，当你进入濒死状态时，你可令所有其他角色依次交给你一张牌；若这些牌中没有【酒】，则你将体力回复至1点。",
	"#twdianyi1": "旧仪废弛，兴造制度。",
	"#twdianyi2": "礼仪卒度，笑语卒获。",
	"#twyingji1": "辩适于世，论合于时。",
	"#twyingji2": "辩言出于口，不失思忖心。",
	"#twshanghe1": "今使海内回心，望风而愿治，皆明公之功也。",
	"#twshanghe2": "明公平定兵乱，使百姓可安，粲当奉觞以贺之。",
	"#tw_wangcan:die": "虽无铅刀用，庶几奋薄身……",
};

export const characterTitle = {
	tw_wangcan: "溢才捷密",
};

export const rank = "ap";

export const rarity = "legend";
