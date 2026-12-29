import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_tengfanglan: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["dcluochong", "dcaichen"],
	},
};

export const skill = {
	//滕芳兰
	dcluochong: {
		audio: 2,
		trigger: { global: "roundStart" },
		filter(event, player) {
			return game.hasPlayer(current => current.countDiscardableCards(player, "hej") > 0);
		},
		direct: true,
		async content(event, trigger, player) {
			if (_status.connectMode) {
				game.broadcastAll(() => {
					_status.noclearcountdown = true;
				});
			}
			const lose_list = [];
			let num = 4 - player.countMark("dcluochong");
			let log = false;
			while (num > 0) {
				const result = await player
					.chooseTarget(get.prompt("dcluochong"), `弃置任意名角色区域内的累计至多${num}张牌`, (card, player, target) => {
						return target.hasCard(card => {
							return lib.filter.canBeDiscarded(card, player, target, "dcluochong");
						}, "hej");
					})
					.set("ai", target => {
						const player = _status.event.player;
						const discarded = _status.event.lose_list.find(item => item[0] === target);
						if (discarded) {
							if (target === player) {
								return 0;
							}
							const num = discarded[1].length;
							if (num > 1 && player.hp + player.hujia > 2) {
								return 0;
							}
						}
						if (target === player) {
							if (ui.cardPile.childNodes.length > 80 && player.hasCard(card => get.value(card) < 8)) {
								return 20;
							}
							return 0;
						}
						return get.effect(target, { name: "guohe_copy2" }, player, player);
					})
					.set("lose_list", lose_list)
					.forResult();
				if (result.bool) {
					if (!log) {
						player.logSkill("dcluochong");
						log = true;
					}
					const target = result.targets[0];
					const { cards } = await player
						.choosePlayerCard(target, true, "hej", [1, num], `选择弃置${get.translation(target)}区域内的牌`, "allowChooseAll")
						.set("filterButton", button => {
							const card = button.link;
							const target = _status.event.target;
							const player = get.player();
							return lib.filter.canBeDiscarded(card, player, target, "dcluochong");
						})
						.set("lose_list", lose_list)
						.set("ai", button => {
							if (ui.selected.buttons.length > 0) {
								return false;
							}
							const val = get.buttonValue(button);
							if (get.attitude(_status.event.player, _status.event.target) > 0) {
								return -val;
							}
							return val;
						})
						.forResult();
					num -= cards.length;
					const index = lose_list.find(item => item[0] === target);
					if (!index) {
						lose_list.push([target, cards]);
					} else {
						index[1].addArray(cards);
					}
					await target.modedDiscard(cards, player);
				} else {
					break;
				}
			}
			if (_status.connectMode) {
				game.broadcastAll(() => {
					delete _status.noclearcountdown;
					game.stopCountChoose();
				});
			}
			if (lose_list.length > 0 && lose_list.some(i => i[1].length > 2)) {
				game.log(player, "可弃置牌数", "#g-1");
				player.addMark("dcluochong", 1, false);
			}
		},
		ai: {
			threaten: 2.5,
			effect: {
				target(card, player, target, current) {
					if (get.type(card) === "delay" && current < 0) {
						const current2 = _status.currentPhase;
						if (current2 && current2.getSeatNum() > target.getSeatNum()) {
							return 0.1;
						}
					}
				},
			},
		},
	},
	dcaichen: {
		audio: 2,
		init(player) {
			game.addGlobalSkill("dcaichen_hit");
		},
		onremove(player) {
			if (!game.hasPlayer(current => current.hasSkill("dcaichen", null, null, false), true)) {
				game.removeGlobalSkill("dcaichen_hit");
			}
		},
		trigger: {
			player: ["loseAfter", "phaseDiscardBefore"],
			target: "useCardToTargeted",
		},
		filter(event, player, name) {
			if (event.name === "phaseDiscard") {
				return ui.cardPile.childNodes.length > 40;
			}
			if (name === "useCardToTargeted") {
				return ui.cardPile.childNodes.length < 40 && get.suit(event.card) === "spade";
			}
			const evt = event.getParent(2);
			if (evt.name !== "dcluochong" || evt.player !== player || player.hasHistory("lose", evtx => evtx.getParent("dcluochong", true) === evt && evtx !== event)) {
				return false;
			}
			if (!event.getl(player).cards.length) {
				return false;
			}
			return ui.cardPile.childNodes.length > 80;
		},
		forced: true,
		async content(event, trigger, player) {
			if (trigger.name.indexOf("lose") === 0) {
				player.draw(2);
			} else if (trigger.name === "phaseDiscard") {
				trigger.cancel();
				game.log(player, "跳过了弃牌阶段");
			} else {
				trigger.directHit.add(player);
				game.log(player, "不可响应", trigger.card);
			}
		},
		subSkill: {
			hit: {
				trigger: { player: "dieAfter" },
				filter(event, player) {
					return !game.hasPlayer(current => current.hasSkill("dcaichen", null, null, false), true);
				},
				silent: true,
				forceDie: true,
				async content(event, trigger, player) {
					game.removeGlobalSkill("dcaichen_hit");
				},
				ai: {
					directHit_ai: true,
					skillTagFilter(player, tag, arg) {
						return arg && arg.card && arg.target && arg.target.hasSkill("dcaichen") && ui.cardPile.childNodes.length < 40 && get.suit(arg.card) === "spade";
					},
				},
			},
		},
	},
};

export const translate = {
	dc_tengfanglan: "滕芳兰",
	dcluochong: "落宠",
	dcluochong_info: "每轮开始时，你可以弃置任意名角色区域里的共计至多[4]张牌，然后若你以此法弃置了一名角色的至少三张牌，则你方括号内的数字-1。",
	dcaichen: "哀尘",
	dcaichen_info: `锁定技，若牌堆剩余数：大于80，当你每次发动${get.poptip("dcluochong")}第一次弃置你区域内的牌后，你摸两张牌；大于40，你跳过弃牌阶段；小于40，你不能响应♠牌。`,
	"#dcluochong1": "陛下独宠她人，奈何雨露不均。",
	"#dcluochong2": "妾贵于佳丽，然宠不及三千。",
	"#dcaichen1": "君可负妾，然妾不负君。",
	"#dcaichen2": "所思所想，皆系陛下。",
	"#dc_tengfanglan:die": "今生缘尽，来世两宽……",
};

export const dynamicTranslate = {
	dcluochong(player) {
		return "每轮开始时，你可以弃置任意名角色区域里的共计至多[" + (4 - player.countMark("dcluochong")) + "]张牌，然后若你以此法弃置了一名角色的至少三张牌，则你方括号内的数字-1。";
	},
};

export const characterTitle = {
	dc_tengfanglan: "铃兰零落",
};

export const rank = "bp";

export const rarity = "epic";
