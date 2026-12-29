import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_hansui: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["jsrgniluan", "jsrghuchou", "jsrgjiemeng"],
		isZhugong: true,
	},
};

export const skill = {
	//韩遂
	jsrgniluan: {
		audio: "niluan",
		trigger: { player: "phaseZhunbeiBegin" },
		async cost(event, trigger, player) {
			const damaged = game.filterPlayer(current => {
					return current.hasAllHistory("sourceDamage", evt => evt.player == player);
				}),
				undamaged = game.filterPlayer().removeArray(damaged);
			const result = await player
				.chooseButton(
					[
						`###${get.prompt(event.skill)}###选择至多两项执行`,
						[
							[
								["damage", "弃置一张牌，对一名未对你造成过伤害的角色造成1点伤害"],
								["draw", "令一名对你造成过伤害的角色摸两张牌"],
							],
							"textbutton",
						],
					],
					[1, 2]
				)
				.set("filterButton", button => {
					const { player, damaged, undamaged } = get.event();
					if (button.link == "damage") {
						return player.countDiscardableCards(player, "he") && undamaged.length;
					}
					return damaged.length;
				})
				.set("ai", button => {
					const { player, damaged, undamaged } = get.event();
					if (button.link == "damage") {
						if (undamaged.some(current => get.damageEffect(current, player, player) > 0)) {
							return 1;
						}
						return 0;
					}
					if (damaged.some(current => get.effect(current, { name: "draw" }, player, player) > 0)) {
						return 1;
					}
					return 0;
				})
				.set("damaged", damaged)
				.set("undamaged", undamaged)
				.forResult();
			if (result?.bool && result.links?.length) {
				event.result = {
					bool: true,
					cost_data: result.links,
				};
			}
		},
		async content(event, trigger, player) {
			const damaged = game.filterPlayer(current => {
					return current.hasAllHistory("sourceDamage", evt => evt.player == player);
				}),
				undamaged = game.filterPlayer().removeArray(damaged),
				list = event.cost_data;
			if (list.includes("damage") && undamaged.length) {
				const result = await player
					.chooseCardTarget({
						prompt: "逆乱：弃置一张牌并选择一名未对你造成过伤害的角色，对其造成1点伤害",
						forced: true,
						filterCard: lib.filter.cardDiscardable,
						filterTarget(card, player, target) {
							const targets = get.event().undamaged;
							return targets.includes(target);
						},
						undamaged: undamaged,
						ai1(card) {
							return 6 - get.value(card);
						},
						ai2(target) {
							const player = get.player();
							return get.damageEffect(target, player, player);
						},
					})
					.forResult();
				if (result?.bool) {
					const {
						cards,
						targets: [target],
					} = result;
					player.line(target);
					await player.modedDiscard(cards);
					await target.damage();
				}
			}
			if (list.includes("draw") && damaged.length) {
				const result = await player
					.chooseTarget("逆乱：令一名对你造成过伤害的角色摸两张牌", true, (card, player, target) => {
						return get.event().damaged.includes(target);
					})
					.set("damaged", damaged)
					.set("ai", target => {
						const player = get.player();
						return get.effect(target, { name: "draw" }, player, player);
					})
					.forResult();
				if (result?.bool) {
					const {
						targets: [target],
					} = result;
					player.line(target);
					await target.draw(2);
				}
			}
		},
	},
	jsrghuchou: {
		trigger: { source: "damageBegin1" },
		filter(event, player) {
			const history = _status.globalHistory;
			for (let i = history.length - 1; i >= 0; i--) {
				let evts = history[i]["useCard"];
				for (let j = evts.length - 1; j >= 0; j--) {
					let evt = evts[j];
					let card = evt.card,
						targets = evt.targets;
					if (!get.is.damageCard(card) || !targets.includes(player)) {
						continue;
					}
					return event.player == evt.player;
				}
			}
			return false;
		},
		forced: true,
		async content(event, trigger, player) {
			trigger.num++;
		},
		init(player) {
			player.addSkill("jsrghuchou_tip");
		},
		onremove(player) {
			player.removeSkill("jsrghuchou_tip");
		},
		subSkill: {
			tip: {
				trigger: { target: "useCardToTarget" },
				charlotte: true,
				init(player, skill) {
					const history = _status.globalHistory || [];
					round: for (let i = history.length - 1; i >= 0; i--) {
						let evts = history[i]["useCard"];
						for (let j = evts.length - 1; j >= 0; j--) {
							let evt = evts[j];
							let card = evt.card,
								targets = evt.targets;
							if (!get.is.damageCard(card) || !targets.includes(player)) {
								continue;
							}
							player.addTip(skill, `互雠 ${get.translation(evt.player)}`);
							break round;
						}
					}
				},
				onremove(player, skill) {
					player.removeTip(skill);
				},
				filter(event, player) {
					if (get.tag(event.card, "damage")) {
						lib.skill.jsrghuchou_tip.init(player, "jsrghuchou_tip");
					}
					return false;
				},
				async content(event, trigger, player) {},
			},
		},
		ai: {
			damageBonus: true,
			skillTagFilter: (player, tag, arg) => {
				if (tag === "damageBonus" && arg && arg.target) {
					const history = _status.globalHistory;
					for (let i = history.length - 1; i >= 0; i--) {
						let evts = history[i]["useCard"];
						for (let j = evts.length - 1; j >= 0; j--) {
							let evt = evts[j];
							let card = evt.card,
								targets = evt.targets;
							if (!get.tag(card, "damage") || !targets.includes(player)) {
								continue;
							}
							return arg.target === evt.player;
						}
					}
					return false;
				}
			},
			effect: {
				player: (card, player, target) => {
					if (
						get.tag(card, "damage") &&
						target &&
						lib.skill.jsrghuchou.ai.skillTagFilter(player, "damageBonus", {
							card: card,
							target: target,
						}) &&
						!target.hasSkillTag("filterDamage", null, {
							player: player,
							card: card,
						})
					) {
						return [1, 0, 2, 0];
					}
				},
			},
		},
	},
	jsrgjiemeng: {
		zhuSkill: true,
		locked: true,
		init: () => {
			game.addGlobalSkill("jsrgjiemeng_effect");
		},
		onremove: () => {
			if (!game.hasPlayer(i => i.hasSkill("jsrgjiemeng", null, null, false), true)) {
				game.removeGlobalSkill("jsrgjiemeng_effect");
			}
		},
		subSkill: {
			effect: {
				mod: {
					globalFrom(from, to, distance) {
						if (from.group != "qun") {
							return;
						}
						if (to.hasZhuSkill("jsrgjiemeng")) {
							return;
						}
						return distance - game.countPlayer(current => current.group == "qun");
					},
				},
				trigger: { player: "dieAfter" },
				filter: () => {
					return !game.hasPlayer(i => i.hasSkill("jsrgjiemeng", null, null, false), true);
				},
				silent: true,
				forceDie: true,
				async content(event, trigger, player) {
					game.removeGlobalSkill("jsrgjiemeng_effect");
				},
			},
		},
	},
};

export const translate = {
	jsrg_hansui: "转韩遂",
	jsrg_hansui_prefix: "转",
	jsrgniluan: "逆乱",
	jsrgniluan_info: "准备阶段，你可以选择任意项：1.弃置一张牌，对一名未对你造成过伤害的角色造成1点伤害；2.令一名对你造成过伤害的角色摸两张牌。",
	jsrghuchou: "互雠",
	jsrghuchou_info: "锁定技，当你对最后对你使用伤害类牌的角色造成伤害时，此伤害+1。",
	jsrgjiemeng: "皆盟",
	jsrgjiemeng_info: "主公技，锁定技。所有群势力角色至其他角色的距离-X（X为群势力角色数）。",
};

export const characterTitle = {
	jsrg_hansui: "雄踞北疆",
};

export const rank = "c";

export const rarity = "rare";
