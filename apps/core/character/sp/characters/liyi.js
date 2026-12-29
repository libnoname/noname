import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	liyi: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["olchanshuang", "olzhanjin"],
	},
};

export const skill = {
	//李异
	olchanshuang: {
		audio: 2,
		enable: "phaseUse",
		filterTarget: lib.filter.notMe,
		usable: 1,
		async content(event, trigger, player) {
			const { target } = event;
			const choiceList = ["重铸一张牌", "使用一张【杀】", "弃置两张牌"],
				list = ["重铸", "出杀", "弃牌", "无法选择"];
			let result = [];
			for (let current of [player, target]) {
				let list1 = list.slice(),
					choiceList1 = choiceList.slice();
				list1 = list1.filter(control => {
					if (control == "无法选择") {
						return false;
					}
					if (control == "重铸") {
						return current.countCards("he", card => current.canRecast(card));
					}
					if (control == "出杀") {
						return current.countCards("he", card => card.name == "sha" && current.hasUseTarget(card));
					}
					if (control == "弃牌") {
						return current.countCards("he", card => lib.filter.cardDiscardable(card, current)) > 1;
					}
				});
				choiceList1 = choiceList.filter(control => {
					if (choiceList.indexOf(control) == 0) {
						return current.countCards("he", card => current.canRecast(card));
					}
					if (choiceList.indexOf(control) == 1) {
						return current.countCards("he", card => card.name == "sha" && current.hasUseTarget(card));
					}
					if (choiceList.indexOf(control) == 2) {
						return current.countCards("he", card => lib.filter.cardDiscardable(card, current)) > 1;
					}
				});
				if (list1.length) {
					if (list1.length == 1) {
						result.push(list.indexOf(list1[0]));
					} else {
						let result1 = await current
							.chooseControl(list1)
							.set("ai", () => {
								const current = _status.event.player;
								const controls = _status.event.controls.slice();
								if (controls.includes("出杀") && current.countCards("hs", card => card.name == "sha" && current.hasValueTarget(card))) {
									return "出杀";
								}
								if (controls.includes("重铸")) {
									return "重铸";
								}
								return "弃牌";
							})
							.set("choiceList", choiceList1)
							.forResult();
						if (result1?.control) {
							result.push(list.indexOf(result1.control));
						}
					}
				} else {
					result.push(3);
				}
			}
			player.popup(list[result[0]]);
			target.popup(list[result[1]]);
			for (let current of [player, target]) {
				if (!current.isIn()) {
					continue;
				}
				switch (list[result[current == player ? 0 : 1]]) {
					case "重铸": {
						if (current.countCards("he", card => current.canRecast(card))) {
							let result2 = await current.chooseCard("he", "请重铸一张牌", (card, player) => player.canRecast(card), true).forResult();
							if (result2?.bool && result2?.cards?.length) {
								await current.recast(result2.cards);
							}
						}
						break;
					}
					case "出杀": {
						if (current.hasUsableCard("sha")) {
							await current.chooseToUse({
								prompt: "请使用一张【杀】",
								filterCard(card, player) {
									if (card.name != "sha") {
										return false;
									}
									return lib.filter.filterCard.apply(this, arguments);
								},
								forced: true,
								ai1(card) {
									return _status.event.player.getUseValue(card);
								},
								addCount: false,
							});
						}
						break;
					}
					case "弃牌": {
						if (current.countCards("he", card => lib.filter.cardDiscardable(card, current))) {
							await current.chooseToDiscard("he", 2, true);
						}
						break;
					}
				}
			}
		},
		ai: {
			order(item, player) {
				return get.order({ name: "sha" }, player) - 0.1;
			},
			result: {
				target(player, target) {
					const att = get.attitude(player, target);
					if (
						target.countCards("hs", card => {
							return (
								card.name == "sha" &&
								game.hasPlayer(current => {
									return target.canUse(card, current) && get.effect(current, card, target, target) > 0 && get.effect(current, card, target, player) > 0;
								})
							);
						})
					) {
						return 3;
					}
					if (att > 0) {
						return 2;
					}
					if (!target.countCards("h")) {
						return get.sgn(att) + (att == 0 ? 1 : 0);
					}
					return 0;
				},
			},
		},
		group: "olchanshuang_end",
		subSkill: {
			end: {
				audio: "olchanshuang",
				trigger: { player: "phaseJieshuBegin" },
				filter(event, player) {
					return (
						player.hasHistory("lose", evt => {
							if (evt.type == "discard") {
								var evtx = evt.getl(player);
								return evtx && evtx.cards2.length == 2;
							}
							return evt.getParent(2).name == "recast";
						}) || player.hasHistory("useCard", evt => evt.card.name == "sha")
					);
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					let num = 0;
					if (player.hasHistory("lose", evt => evt.getParent(2).name == "recast")) {
						num++;
					}
					if (player.hasHistory("useCard", evt => evt.card.name == "sha")) {
						num++;
					}
					if (
						player.hasHistory("lose", evt => {
							if (evt.type == "discard") {
								var evtx = evt.getl(player);
								return evtx && evtx.cards2.length == 2;
							}
						})
					) {
						num++;
					}
					if (num && player.countCards("he", card => player.canRecast(card))) {
						let result = await player.chooseCard("he", "请重铸一张牌", (card, player) => player.canRecast(card), true).forResult();
						if (result?.bool && result?.cards?.length) {
							await player.recast(result.cards);
						}
					}
					if (num > 1 && player.countCards("he", card => card.name == "sha" && player.hasUseTarget(card))) {
						await player.chooseToUse({
							prompt: "请使用一张【杀】",
							filterCard(card, player) {
								if (card.name != "sha") {
									return false;
								}
								return lib.filter.filterCard.apply(this, arguments);
							},
							forced: true,
							ai1(card) {
								return _status.event.player.getUseValue(card);
							},
						});
					}
					if (num > 2 && player.countCards("he", card => lib.filter.cardDiscardable(card, player))) {
						await player.chooseToDiscard("he", 2, true);
					}
				},
			},
		},
	},
	olzhanjin: {
		audio: 2,
		locked: true,
		init(player, skill) {
			player.addExtraEquip(skill, "guanshi", true, player => player.hasEmptySlot(1) && lib.card.guanshi);
		},
		onremove(player, skill) {
			player.removeExtraEquip(skill);
		},
		group: "olzhanjin_guanshi",
		subSkill: {
			guanshi: {
				audio: "olzhanjin",
				nobracket: true,
				equipSkill: true,
				trigger: { player: ["shaMiss", "eventNeutralized"] },
				filter(event, player) {
					if (!player.hasEmptySlot(1) || !lib.card.guanshi || player.hasSkillTag("unequip_equip1")) {
						return false;
					}
					if (event.type != "card" || event.card.name != "sha" || !event.target.isIn()) {
						return false;
					}
					return player.countCards("he") >= 2;
				},
				direct: true,
				locked: false,
				async content(event, trigger, player) {
					const next = player
						.chooseToDiscard(get.prompt("olzhanjin_guanshi"), "弃置两张牌，令" + get.translation(trigger.card) + "强制命中", 2, "he")
						.set("ai", function (card) {
							var evt = _status.event.getTrigger();
							if (get.attitude(evt.player, evt.target) < 0) {
								if (player.needsToDiscard()) {
									return 15 - get.value(card);
								}
								if (evt.baseDamage + evt.extraDamage >= Math.min(2, evt.target.hp)) {
									return 8 - get.value(card);
								}
								return 5 - get.value(card);
							}
							return -1;
						})
						.set("complexCard", true);
					next.logSkill = "olzhanjin_guanshi";
					const result = await next.forResult();
					if (result.bool) {
						if (event.triggername == "shaMiss") {
							trigger.untrigger();
							trigger.trigger("shaHit");
							trigger._result.bool = false;
							trigger._result.result = null;
						} else {
							trigger.unneutralize();
						}
					}
				},
				mod: {
					attackRangeBase(player) {
						var num = lib.card?.guanshi?.distance?.attackFrom;
						if (typeof num != "number" || !player.hasEmptySlot(1)) {
							return;
						}
						return Math.max(player.getEquipRange(player.getCards("e")), 1 - num);
					},
				},
				ai: {
					directHit_ai: true,
					skillTagFilter(player, tag, arg) {
						if (player._olzhanjin_guanshi_temp || !player.hasEmptySlot(1) || !lib.card.guanshi || player.hasSkillTag("unequip_equip1")) {
							return;
						}
						player._olzhanjin_guanshi_temp = true;
						var bool =
							get.attitude(player, arg.target) < 0 &&
							arg.card &&
							arg.card.name == "sha" &&
							player.countCards("he", card => {
								return card != arg.card && (!arg.card.cards || !arg.card.cards.includes(card)) && get.value(card) < 5;
							}) > 1;
						delete player._olzhanjin_guanshi_temp;
						return bool;
					},
					effect: {
						target(card, player, target) {
							if (player.hasSkillTag("unequip_equip1")) {
								return;
							}
							if (player == target && get.subtype(card) == "equip1") {
								if (get.equipValue(card) <= get.equipValue({ name: "guanshi" })) {
									return 0;
								}
							}
						},
					},
				},
			},
		},
	},
};

export const translate = {
	liyi: "李异",
	olchanshuang: "缠双",
	olchanshuang_info: "①出牌阶段限一次，你可以选择一名其他角色。你与其依次选择〖缠双③〗的一项，然后你与其依次执行各自选择的项。②结束阶段，若X大于0，你执行〖缠双③〗的前X项（X为你本回合以任意形式执行过的〖缠双③〗的选项数）。③选项：1.重铸一张牌；2.使用一张【杀】；3.弃置两张牌。",
	olzhanjin: "蘸金",
	olzhanjin_info: "锁定技，若你有空置的武器栏，则你视为装备【贯石斧】。",
	"#olchanshuang1": "武艺精熟，勇冠三军。",
	"#olchanshuang2": "以一敌二，易如反掌。",
	"#olzhanjin1": "寒光纵横，血战八方！",
	"#olzhanjin2": "蘸金霜刃，力贯山河！",
	"#liyi:die": "此人竟如此勇猛……",
};

export const characterTitle = {
	liyi: "兼人之勇",
};

export const characterIntro = {
	liyi: "李异（生卒年不详），三国时期东吴将领。建安末，与谢旌率水陆三千，击破刘备军将领詹晏、陈凤。刘备领兵攻孙权时，李异与陆逊等人屯巫、秭归，为蜀将所破。黄武元年（222年），陆逊破刘备于猇亭，李异追踪蜀军，屯驻南山。清代学者赵一清认为此李异与刘璋部将李异为同一人。",
};

export const rank = "b";

export const rarity = "rare";
