import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_taoqian: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["zhaohuo", "reyixiang", "reyirang"],
	},
};

export const skill = {
	//陶谦和曹嵩
	reyirang: {
		audio: "yirang",
		audioname: ["re_taoqian"],
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			if (!player.hasCards("he", card => get.type(card) !== "basic")) {
				return false;
			}
			return game.hasPlayer(current => current !== player);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					filterTarget: (_card, player, target) => target !== player,
					ai: target => (get.attitude(_status.event.player, target) - 2) * target.maxHp,
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const cards = player.getCards("he", card => get.type(card) !== "basic");
			const target = event.targets[0];
			await player.give(cards, target, "give");
			if (target.maxHp <= player.maxHp) {
				return;
			}
			await player.gainMaxHp({
				num: target.maxHp - player.maxHp,
				forced: true,
			});
			await player.recover(cards.length);
		},
	},
	reyixiang: {
		audio: "yixiang",
		audioname: ["re_taoqian"],
		trigger: { player: "damageBegin1" },
		forced: true,
		filter(event, player) {
			const evt = event.getParent(2);
			if (evt.name !== "useCard" || evt.card !== event.card) {
				return false;
			}
			const source = evt.player;
			const phsu = evt.getParent("phaseUse");
			if (!source || source === player || source !== phsu.player) {
				return false;
			}
			return source.getHistory("useCard", evt2 => evt2.getParent("phaseUse") === phsu)[0] === evt;
		},
		async content(event, trigger, player) {
			trigger.num--;
		},
		group: "reyixiang_card",
		subSkill: {
			card: {
				audio: "yixiang",
				audioname: ["re_taoqian"],
				trigger: { target: "useCardToTargeted" },
				forced: true,
				filter(event, player) {
					if (get.color(event.card) !== "black") {
						return false;
					}
					const evt = event.getParent();
					const source = evt.player;
					const phsu = evt.getParent("phaseUse");
					if (!source || source === player || source !== phsu.player) {
						return false;
					}
					return source.getHistory("useCard", evt2 => evt2.getParent("phaseUse") === phsu).indexOf(evt) === 1;
				},
				async content(event, trigger, player) {
					trigger.excluded.add(player);
				},
			},
		},
		ai: {
			effect: {
				target(card, player, target, current, isLink) {
					if (isLink || typeof card !== "object" || !player.isPhaseUsing()) {
						return;
					}
					let num;
					const evt = _status.event.getParent("useCard");
					const evt2 = _status.event.getParent("phaseUse");
					if (evt.card === card) {
						num = player.getHistory("useCard", evt => evt.getParent("phaseUse") === evt2).indexOf(evt);
					} else {
						num = player.getHistory("useCard", evt => evt.getParent("phaseUse") === evt2).length;
					}
					if (num < 0 || num > 1) {
						return;
					}
					if (num === 0 && get.tag(card, "damage")) {
						if (
							target.hasSkillTag("filterDamage", null, {
								player: player,
								card: card,
							}) ||
							!player.hasSkillTag("damageBonus", true, {
								target: target,
								card: card,
							})
						) {
							return "zeroplayertarget";
						}
						return [0.5, 0, 0.5, 0];
					}
					if (num === 1 && get.color(card) === "black") {
						return "zeroplayertarget";
					}
				},
			},
		},
	},
};

export const translate = {
	re_taoqian: "陶谦",
	reyixiang: "义襄",
	reyixiang_info: "锁定技，其他角色于其出牌阶段内使用的第一张牌对你的伤害-1；其使用的第二张牌若为黑色，则对你无效。",
	reyirang: "揖让",
	reyirang_info: "出牌阶段开始时，你可以将所有非基本牌交给一名其他角色。若其体力上限大于你，则你将体力上限调整至与其相同并回复X点体力（X为你以此法交给其的牌数）。",
	"#re_taoqian:die": "原知万事空，谁解托州意？",
	"#zhaohuo_re_taoqian1": "覆巢之下，安有完卵。",
	"#zhaohuo_re_taoqian2": "四战之地，兵连祸结。",
	"#yixiang_re_taoqian1": "阿瞒！你可攻的下这徐州城！",
	"#yixiang_re_taoqian2": "得道多助，失道寡助！",
	"#yirang_re_taoqian1": "百万黎庶，尽嘱明公！",
	"#yirang_re_taoqian2": "徐州之主，舍君其谁！",
};

export const characterTitle = {
	re_taoqian: "膺秉温仁",
};

export const rank = "b";

export const rarity = "epic";
