import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_lougui: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["jsrgshacheng", "jsrgninghan"],
	},
};

export const skill = {
	//娄圭
	jsrgshacheng: {
		trigger: { global: "useCardAfter" },
		filter(event, player) {
			if (event.card.name != "sha") {
				return false;
			}
			return event.targets.some(i => i.isIn() && i.hasHistory("lose", evt => evt.cards2.length)) && player.getExpansions("jsrgshacheng").length;
		},
		group: "jsrgshacheng_build",
		async cost(event, trigger, player) {
			const cards = player.getExpansions("jsrgshacheng");
			const targets = trigger.targets.filter(i => i.isIn() && i.hasHistory("lose", evt => evt.cards2.length));
			const map = new Map();
			trigger.targets.forEach(target => {
				if (target.isIn()) {
					const num = Math.min(
						5,
						target
							.getHistory("lose")
							.map(evt => evt.cards2.length)
							.reduce((p, c) => p + c, 0)
					);
					if (num > 0) {
						map.set(target, num);
					}
				}
			});
			const next = player.chooseButtonTarget({
				createDialog: [`###${get.prompt(event.skill)}###移去一张“城”，令一名目标角色摸X张牌（X为该角色本回合失去过的牌数且至多为5）`, cards],
				targets: targets,
				drawMap: map,
				filterButton: true,
				filterTarget(card, player, target) {
					return get.event().targets.includes(target);
				},
				ai2(target) {
					return target == get.event().targetx ? 1 : 0;
				},
				targetx: (() => {
					let info = [];
					targets.filter(target => {
						let att = get.attitude(player, target);
						if (att <= 0) {
							return false;
						}
						if (Math.abs(att) > 1) {
							att = Math.sign(att) * Math.sqrt(Math.abs(att));
						}
						info.push([
							target,
							att *
								target
									.getHistory("lose")
									.map(evt => evt.cards2.length)
									.reduce((p, c) => p + c, 0),
						]);
						return false;
					});
					if (!info.length) {
						return null;
					}
					info = info.sort((a, b) => {
						return b[1] - a[1];
					})[0];
					if (info[1] <= 0) {
						return null;
					}
					return info[0];
				})(),
			});
			next.set(
				"targetprompt2",
				next.targetprompt2.concat([
					target => {
						if (!target.isIn() || !get.event().filterTarget(null, get.player(), target)) {
							return false;
						}
						return `${get.cnNumber(get.event().drawMap.get(target))}张`;
					},
				])
			);
			const result = await next.forResult();
			if (result?.links?.length && result.targets?.length) {
				event.result = {
					bool: true,
					targets: result.targets,
					cost_data: result.links,
				};
			}
		},
		async content(event, trigger, player) {
			const cards = event.cost_data,
				[target] = event.targets;
			await player.loseToDiscardpile(cards);
			await target.draw(
				Math.min(
					5,
					target
						.getHistory("lose")
						.map(evt => evt.cards2.length)
						.reduce((p, c) => p + c, 0)
				)
			);
		},
		marktext: "城",
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
		onremove(player, skill) {
			let cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile(cards);
			}
		},
		subSkill: {
			build: {
				audio: "jsrgshacheng",
				trigger: {
					global: "phaseBefore",
					player: "enterGame",
				},
				forced: true,
				locked: false,
				filter(event, player) {
					return event.name != "phase" || game.phaseNumber == 0;
				},
				async content(event, trigger, player) {
					const next = player.addToExpansion(get.cards(2), "gain2");
					next.gaintag.add("jsrgshacheng");
					await next;
				},
			},
		},
	},
	jsrgninghan: {
		trigger: { global: "damageEnd" },
		filter(event, player) {
			return event.hasNature("ice") && event.cards?.someInD();
		},
		forced: true,
		async content(event, trigger, player) {
			const cards = trigger.cards.filterInD();
			const next = player.addToExpansion(cards, "gain2");
			next.gaintag.add("jsrgshacheng");
			await next;
		},
		global: "jsrgninghan_frozen",
		subSkill: {
			frozen: {
				mod: {
					cardnature(card, player) {
						if (!game.hasPlayer(current => current.hasSkill("jsrgninghan"))) {
							return;
						}
						if (card.name === "sha" && get.suit(card) === "club") {
							return "ice";
						}
					},
					aiOrder(player, card, num) {
						if (!game.hasPlayer(current => current.hasSkill("jsrgninghan"))) {
							return;
						}
						if (num && card.name === "sha" && game.hasNature(card, "ice")) {
							return (
								num +
								0.15 *
									Math.sign(
										game.countPlayer(current => {
											if (!current.hasSkill("jsrgninghan")) {
												return 0;
											}
											return Math.sign(get.attitude(player, current));
										})
									)
							);
						}
					},
				},
			},
		},
		ai: {
			combo: "jsrgshacheng",
		},
	},
};

export const translate = {
	jsrg_lougui: "转娄圭",
	jsrg_lougui_prefix: "转",
	jsrgshacheng: "沙城",
	jsrgshacheng_info: "①游戏开始时，你将牌堆顶的两张牌置于武将牌上，称为“城”。②当一名角色使用【杀】结算结束后，你可以移去一张“城”，令此牌的其中一名目标角色摸X张牌（X为该角色本回合失去过的牌数且至多为5）。",
	jsrgninghan: "凝寒",
	jsrgninghan_info: "锁定技。①所有角色手牌中的♣【杀】均视为冰【杀】。②当一名角色受到冰冻伤害后，你将造成此伤害的牌对应的实体牌置入“城”。",
};

export const characterTitle = {
	jsrg_lougui: "梦梅居士",
};

export const rank = "c";

export const rarity = "rare";
