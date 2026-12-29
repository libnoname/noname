import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	wuyi: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["olbenxi"],
		clans: ["陈留吴氏"],
	},
};

export const skill = {
	//OL51
	olbenxi: {
		audio: "benxi",
		trigger: { player: "useCard2" },
		filter(trigger, player) {
			return _status.currentPhase === player && trigger.targets?.length === 1 && (trigger.card.name === "sha" || get.type(trigger.card) === "trick") && !game.hasPlayer(current => get.distance(player, current) > 1);
		},
		filterx(event, player) {
			const info = get.info(event.card);
			if (!event.targets?.length || info.multitarget || info.allowMultiple === false) {
				return false;
			}
			return game.hasPlayer(current => {
				return lib.filter.targetEnabled2(event.card, player, current) && !event.targets.includes(current);
			});
		},
		forced: true,
		async content(event, trigger, player) {
			const str = get.translation(trigger.card);
			const list = ["为" + str + "多选择一个目标", "　令" + str + "无视防具牌　", "　令" + str + "不可被抵消　", "令" + str + "造成伤害后摸牌"].map((item, i) => [i, item]);
			const next = player.chooseButton({
				createDialog: ["奔袭：请选择至多两项", [list.slice(0, 2), "tdnodes"], [list.slice(2, 4), "tdnodes"]],
				filterButton(button) {
					return button.link !== 0 || get.event().bool1;
				},
				selectButton: [1, 2],
				ai(button) {
					const player = get.player();
					const event = get.event().getTrigger();
					switch (button.link) {
						case 0: {
							if (
								game.hasPlayer(current => {
									return lib.filter.targetEnabled2(event.card, player, current) && !event.targets.includes(current) && get.effect(current, event.card, player, player) > 0;
								})
							) {
								return 1.6 + Math.random();
							}
							return 0;
						}
						case 1: {
							if (
								event.targets.filter(current => {
									const eff1 = get.effect(current, event.card, player, player);
									player._olbenxi_ai = true;
									const eff2 = get.effect(current, event.card, player, player);
									delete player._olbenxi_ai;
									return eff1 > eff2;
								}).length
							) {
								return 1.9 + Math.random();
							}
							return Math.random();
						}
						case 2: {
							let num = 1.3;
							if (
								event.card.name === "sha" &&
								event.targets.filter(current => {
									if (current.mayHaveShan(player, "use") && get.attitude(player, current) <= 0) {
										if (current.hasSkillTag("useShan", null, "use")) {
											num = 1.9;
										}
										return true;
									}
									return false;
								}).length
							) {
								return num + Math.random();
							}
							return 0.5 + Math.random();
						}
						case 3: {
							return (get.tag(event.card, "damage") || 0) + Math.random();
						}
					}
				},
			});
			next.set("bool1", get.info("olbenxi").filterx(trigger, player));

			const { bool, links } = await next.forResult();
			if (!bool || !links?.length) {
				return;
			}
			for (const num of links.sort((a, b) => a - b)) {
				switch (num) {
					case 0: {
						const result2 = await player
							.chooseTarget("请选择" + get.translation(trigger.card) + "的额外目标", true, (card, player, target) => {
								const event = get.event().getTrigger();
								if (event.targets.includes(target)) {
									return false;
								}
								return lib.filter.targetEnabled2(event.card, player, target) && lib.filter.targetInRange(event.card, player, target);
							})
							.set("ai", target => {
								const player = get.player();
								const event = get.event().getTrigger();
								return get.effect(target, event.card, player, player);
							})
							.forResult();
						if (result2?.targets?.length) {
							player.line(result2.targets);
							trigger.targets.addArray(result2.targets);
							game.log(result2.targets, "成为了", trigger.card, "的额外目标");
						}
						break;
					}
					case 2:
						trigger.nowuxie = true;
						trigger.customArgs.default.directHit2 = true;
					// [falls through]
					default:
						player.addTempSkill("olbenxi_effect");
						player.storage.olbenxi_effect[num - 1].add(trigger.card);
						break;
				}
			}
		},
		ai: {
			unequip_ai: true,
			directHit_ai: true,
			skillTagFilter(player, tag, arg) {
				if (_status.currentPhase !== player || game.hasPlayer(current => get.distance(player, current) > 1)) {
					return false;
				}
				if (tag === "directHit_ai") {
					return arg.card.name === "sha";
				}
				if (!arg || !arg.card || (arg.card.name != "sha" && arg.card.name !== "chuqibuyi")) {
					return false;
				}
				var card = arg.target.getEquip(2);
				if (card && card.name.indexOf("bagua") != -1) {
					return true;
				}
				if (player._olbenxi_ai) {
					return false;
				}
			},
		},
		group: "olbenxi_summer",
		subSkill: {
			effect: {
				charlotte: true,
				init(player, skill) {
					if (!player.storage[skill]) {
						player.storage[skill] = [[], [], []];
					}
				},
				audio: "benxi",
				trigger: { global: "damageSource" },
				filter(event, player) {
					return event.card && player.storage.olbenxi_effect[2].includes(event.card);
				},
				forced: true,
				async content(event, trigger, player) {
					await player.draw();
				},
				ai: {
					unequip: true,
					unequip_ai: true,
					skillTagFilter(player, tag, arg) {
						return player.storage.olbenxi_effect[0].includes(arg?.card);
					},
				},
				mod: {
					wuxieRespondable(card, player) {
						if (player.storage.olbenxi_effect[1].includes(card)) {
							return false;
						}
					},
				},
			},
			summer: {
				//audio: "benxi",
				trigger: { player: "useCard" },
				filter(event, player) {
					return player === _status.currentPhase;
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					player.addTempSkill("olbenxi_dist");
					player.addMark("olbenxi_dist", 1, false);
				},
			},
			dist: {
				charlotte: true,
				onremove: true,
				mod: {
					globalFrom(from, to, distance) {
						return distance - from.countMark("olbenxi_dist");
					},
				},
				intro: { content: "距离与其他角色的距离-#" },
			},
		},
	},
	benxi: {
		audio: 2,
		trigger: { player: "useCard2" },
		forced: true,
		filter(event, player) {
			return player.isPhaseUsing();
		},
		async content(event, trigger, player) {},
		mod: {
			globalFrom(from, to, distance) {
				if (_status.currentPhase == from) {
					return distance - from.countUsed();
				}
			},
			selectTarget(card, player, range) {
				if (_status.currentPhase == player) {
					if (card.name == "sha" && range[1] != -1) {
						if (
							!game.hasPlayer(function (current) {
								return get.distance(player, current) > 1;
							})
						) {
							range[1]++;
						}
					}
				}
			},
		},
		ai: {
			unequip: true,
			skillTagFilter(player) {
				if (
					game.hasPlayer(function (current) {
						return get.distance(player, current) > 1;
					})
				) {
					return false;
				}
			},
		},
	},
};

export const translate = {
	wuyi: "吴懿",
	benxi: "奔袭",
	benxi_info: "锁定技，你的回合内，你每使用一次牌后，你的进攻距离+1直到回合结束；你的回合内，若你与所有角色的距离均为1，你无视其他角色的防具，且你使用的【杀】可额外指定一个目标。",
	olbenxi: "奔袭",
	olbenxi_info: "锁定技。①当你于回合内使用牌时，你本回合计算与其他角色的距离-1。②当你于回合内使用指定唯一目标【杀】或普通锦囊牌时，若你至场上所有其他角色的距离均不大于1，则你选择至多两项：1.为此牌额外指定一个目标；2.令此牌无视防具；3.令此牌不可被抵消；4.此牌造成伤害后，你摸一张牌。",
	"#benxi1": "奔战万里，袭关斩将。",
	"#benxi2": "袭敌千里，溃敌百步！",
	"#wuyi:die": "奔波已疲，难以，再战……",
};

export const characterTitle = {
	wuyi: "建兴鞍辔",
};

export const characterIntro = {
	wuyi: "初为益州牧刘璋的部将，刘备进攻益州时，泠苞在雒城大败，吴懿自告奋勇，领兵前往救援。不料被赵云和张飞生擒，吴懿于是归降。刘备自称汉中王，迎娶吴懿之妹。诸葛亮出师北伐，吴懿以左将军、高阳侯的身份跟随出征，屡立战功。诸葛亮逝世后，吴懿随姜维一并镇守汉中。",
};

export const rank = "bp";

export const rarity = "rare";
