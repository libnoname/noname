import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dm_zhangfei: {
		sex: "male",
		group: "shu",
		hp: 5,
		skills: ["olzhuohun", "olchenshi"],
	},
};

export const skill = {
	//魔张飞
	olzhuohun: {
		audio: 6,
		forced: true,
		mod: {
			cardname(card, player) {
				if (_status.currentPhase == player && card.name == "shan") {
					return "sha";
				}
			},
		},
		trigger: {
			global: ["changeHpAfter", "loseMaxHpAfter", "gainMaxHpAfter"],
		},
		filter(event, player) {
			if (_status.currentPhase != player) {
				return false;
			}
			const curColor = get.hpColor(event.player);
			const prevColor = get.hpColor({ hp: event.originalHp, maxHp: event.originalMaxHp });
			if (curColor == prevColor) {
				return false;
			}
			const list = [];
			for (const evt of _status.globalHistory[_status.globalHistory.length - 1]["everything"]) {
				if (!["changeHp", "gainMaxHp", "loseMaxHp"].includes(evt.name)) {
					continue;
				}
				if (evt.player != event.player) {
					continue;
				}
				const { originalHp, originalMaxHp, changedHp, changedMaxHp } = evt;
				const cur = get.hpColor({ hp: originalHp + changedHp, maxHp: originalMaxHp + changedMaxHp });
				const prev = get.hpColor({ hp: originalHp, maxHp: originalMaxHp });
				if (cur == prev || list.includes(cur)) {
					continue;
				}
				list.add(cur);
				if (cur == curColor && evt == event) {
					return true;
				}
			}
			return false;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const {
				targets: [target],
				name,
			} = event;
			const bool = player.storage[name];
			if (!bool) {
				await player.draw();
			} else {
				await player.drawTo(player.maxHp);
				const color = get.hpColor(trigger.player);
				switch (color) {
					case "green":
						target.addTempSkill(`${name}_draw`);
						break;
					case "yellow":
						target.addTempSkill("fengyin");
						break;
					case "red":
						if (!game.hasPlayer2(i => i.isDying())) {
							await target.loseHp(target.getHp());
						}
						break;
					default:
						break;
				}
			}
		},
		subSkill: {
			draw: {
				charlotte: true,
				forced: true,
				mark: true,
				intro: {
					content: "本回合摸牌改为从牌堆获得等量【杀】",
				},
				trigger: {
					player: "drawBefore",
				},
				async content(event, trigger, player) {
					trigger.cancel();
					const { num } = trigger;
					const cards = [];
					for (let i = 0; i < num; i++) {
						const card = get.cardPile2(card => get.name(card) == "sha" && !cards.includes(card));
						if (card) {
							cards.push(card);
						} else {
							break;
						}
					}
					if (cards.length) {
						await player.gain({ cards, animate: "gain2" });
					} else {
						player.chat("是啊，摸什么");
					}
				},
			},
		},
	},
	olchenshi: {
		audio: 3,
		forced: true,
		trigger: {
			source: "damageSource",
			player: "damageEnd",
		},
		filter(event, player, name) {
			const { card } = event;
			const checkCard = card => {
				return ["sha", "juedou"].includes(get.name(card));
			};
			if (!card || !checkCard(card) || player.hasSkill("olrumo", null, false, false)) {
				return false;
			}
			return (
				player
					.getAllHistory(name == "damageSource" ? "sourceDamage" : "damage", evt => {
						return evt.card && checkCard(evt.card);
					})
					.reduce((sum, evt) => sum + evt.num, 0) >= 3
			);
		},
		skillAnimation: true,
		animationColor: "red",
		async content(event, trigger, player) {
			await player.recover();
			player.setStorage("olzhuohun", true);
			game.log(player, "修改了〖灼魂〗");
			player.addSkill("olrumo");
		},
		group: ["olchenshi_useCard"],
		subSkill: {
			useCard: {
				audio: "olchenshi",
				forced: true,
				trigger: {
					player: ["useCard2"],
					global: ["useCard0"],
				},
				filter(event, player, name) {
					const { card, targets } = event;
					if (get.name(card) != "sha" || get.color(card) != "black") {
						return false;
					}
					if (name == "useCard2") {
						return game.hasPlayer(target => {
							return !targets.includes(target) && get.hpColor(target) != get.hpColor(player) && lib.filter.targetEnabled2(card, player, target);
						});
					}
					return event.player == player ? targets.some(target => get.hpColor(target) == get.hpColor(player)) : get.hpColor(event.player) == get.hpColor(player) && targets.includes(player);
				},
				async content(event, trigger, player) {
					const { card, targets, cards } = trigger;
					if (event.triggername == "useCard2") {
						const result = await player
							.chooseTarget({
								prompt: `瞋视：为${get.translation(card)}增加任意个目标`,
								selectTarget: [1, Infinity],
								filterTarget(card, player, target) {
									return !get.event().targets.includes(target) && get.hpColor(target) != get.hpColor(player) && lib.filter.targetEnabled2(get.event().card, player, target);
								},
								ai(target) {
									return get.effect(target, get.event().card, get.player(), get.player());
								},
							})
							.set("targets", targets)
							.set("card", card)
							.forResult();
						if (result.bool && result.targets?.length) {
							const { targets } = result;
							player.line(targets);
							trigger.targets.addArray(targets);
							game.log(targets, "成为", card, "的额外目标");
						}
					} else {
						if (trigger.addCount !== false) {
							trigger.addCount = false;
							const stat = trigger.player.getStat().card,
								name = card.name;
							if (typeof stat[name] == "number") {
								stat[name]--;
							}
						}
						trigger.card.name = "juedou";
						delete trigger.card.nature;
						for (const node of cards) {
							const clone = node.clone;
							if (clone) {
								ui.create.cardTempName(card, clone);
							}
						}
					}
				},
			},
		},
	},
	olrumo: {
		charlotte: true,
		trigger: { global: "roundEnd" },
		filter(event, player) {
			return !player.getRoundHistory("sourceDamage", evt => evt.num > 0).length;
		},
		forced: true,
		popup: false,
		async content(event, trigger, player) {
			await player.loseHp();
		},
		nopop: true,
		mark: true,
		marktext: "魔",
		intro: { content: "你已入魔" },
	},
};

export const translate = {
	dm_zhangfei: "魔张飞",
	dm_zhangfei_prefix: "魔",
	olzhuohun: "灼魂",
	olzhuohun_info: `锁定技，你的回合内：你的【闪】均视为【杀】；一名角色的${get.poptip("olzhuohun_hpcolor")}首次变为一个颜色后，你摸一张牌。`,
	olchenshi: "瞋视",
	olchenshi_info: `锁定技，若其他角色的${get.poptip({
		id: "olzhuohun_hpcolor",
		name: "勾玉颜色",
		type: "character",
		info: `根据体力值与体力上限的关系：<li>大于1/2（四舍五入）或满血：<span class="greentext">绿色</span><li>更低但大于1/3（向下取整）：<span class="yellowtext">黄色</span><li>更低：<span style="color:red;">红色</span>`,
	})}与你：不同，你使用黑色【杀】能额外指定其为目标；相同，你对其，或其对你使用的黑色【杀】改为【决斗】。你因【杀】和【决斗】首次造成了或受到了至少3点伤害后，你回复1点体力，${get.poptip({
		id: "olzhuohun_rewrite",
		name: "修改〖灼魂〗",
		type: "character",
		info: "你的回合内：你的【闪】均视为【杀】；一名角色的勾玉首次变为一个颜色后，你将手牌摸至体力上限，并执行对应效果：绿色，其本回合摸牌改为从牌堆获得等量【杀】；黄色，其本回合非锁定技失效；红色，若无角色处于濒死状态，其失去所有体力。",
	})}并${get.poptip("olrumo")}。`,
	olrumo: "入魔",
	olrumo_info: "每局游戏限一次，当你满足条件后，可入魔。入魔后，每轮结束时，若本轮你未造成过伤害，你失去1点体力。",
	"#olzhuohun1": "炼狱灼魂虽痛，不及丧兄之痛！",
	"#olzhuohun2": "前方游魂，可曾见过红面长髯之人！",
	"#olzhuohun3": "既已身堕在此，再无退路！",
	"#olzhuohun4": "无论往哪看，眼里只剩下肃杀！",
	"#olzhuohun5": "逃得出地狱，逃不出困锁！",
	"#olzhuohun6": "纵是永堕地狱，此恨，难忘难解！",
	"#olchenshi1": "来来，与我练练身手！",
	"#olchenshi2": "阻我复仇，那便一齐受死！",
	"#olchenshi3": "复仇之怒，为蛇矛淬火！",
	"#dm_zhangfei:die": "夙仇得报，魂飞魄散又何妨！",
};

export const dynamicTranslate = {
	olzhuohun(player, skill) {
		const bool = player.storage[skill];
		if (bool) {
			return `你的回合内：你的【闪】均视为【杀】；一名角色的勾玉首次变为一个颜色后，你将手牌摸至体力上限，并执行对应效果：绿色，其本回合摸牌改为从牌堆获得等量【杀】；黄色，其本回合非锁定技失效；红色，若无角色处于濒死状态，其失去所有体力。`;
		}
		return lib.translate[skill + "_info"];
	},
};

export const characterTitle = {
	dm_zhangfei: "祭命的战神",
};

export const rank = "a";

export const rarity = "epic";
