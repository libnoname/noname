import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jy_zhangzhao: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["jyboyan", "jymushi"],
	},
};

export const skill = {
	// 张昭
	jyboyan: {
		enable: "phaseUse",
		usable: 2,
		filter(event, player) {
			return game.hasPlayer(target => get.info("jyboyan").filterTarget(null, player, target));
		},
		filterTarget(card, player, target) {
			return player.canCompare(target);
		},
		async content(event, trigger, player) {
			const { target } = event;
			const result = await player.chooseToCompare(target).forResult();
			const list = [player, target];
			if (result?.winner) {
				list.remove(result.winner);
			}
			for (const loser of list) {
				loser.addTempSkill(`${event.name}_effect`);
				await loser.draw(2);
			}
		},
		ai: {
			order: 7,
			result: {
				target(player, target) {
					const hs = player.getCards("h").sort((a, b) => get.number(b) - get.number(a));
					const ts = target.getCards("h").sort((a, b) => get.number(b) - get.number(a));
					if (!hs.length || !ts.length) {
						return 0;
					}
					if (get.number(hs[0]) > get.number(ts[0]) || get.number(hs[0]) - ts.length >= 9 + Math.min(2, player.hp / 2)) {
						return get.sgnAttitude(player, target) * get.damageEffect(target, player, player);
					}
					return 0;
				},
			},
		},
		subSkill: {
			effect: {
				charlotte: true,
				mod: {
					cardEnabled(card, player) {
						if ([card].concat(card.cards || []).some(cardx => get.itemtype(cardx) === "card" && get.position(cardx) === "h")) {
							return false;
						}
					},
					cardSavable(card, player) {
						if ([card].concat(card.cards || []).some(cardx => get.itemtype(cardx) === "card" && get.position(cardx) === "h")) {
							return false;
						}
					},
				},
				mark: true,
				intro: { content: "本回合不能使用手牌" },
			},
		},
	},
	jymushi: {
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			const targets = get.info("jymushi").logTarget(event, player);
			return targets.length && targets.every(current => current.countCards("h") >= current.getHp());
		},
		async cost(event, trigger, player) {
			const targets = get.info(event.skill).logTarget(trigger, player);
			const choices = [];
			const choiceList = [`获得${get.translation(targets)}${targets.length > 1 ? "各" : ""}一张牌`, `令${get.translation(targets)}将手牌数调整至其体力值`];
			if (targets.some(current => current.countGainableCards(player, "he"))) {
				choices.push("选项一");
			} else {
				choiceList[0] = `<span style="opacity:0.5">${choiceList[0]}</span>`;
			}
			if (targets.some(current => current.countCards("h") !== current.getHp())) {
				choices.push("选项二");
			} else {
				choiceList[1] = `<span style="opacity:0.5">${choiceList[1]}</span>`;
			}
			const result = await player
				.chooseControl(choices, "cancel2")
				.set("choiceList", choiceList)
				.set("prompt", get.prompt(event.skill))
				.set("ai", () => {
					const { player, targets, controls } = get.event();
					const eff1 = targets.reduce((sum, current) => sum + get.effect(current, { name: "shunshou_copy2" }, player, player), 0);
					const eff2 = targets.reduce((sum, current) => sum + 2 * get.effect(current, { name: "guohe_copy", position: "h" }, player, player) * (current.countCards("h") - current.getHp()), 0);
					if (eff1 <= 0 && eff2 <= 0) {
						return "cancel2";
					}
					if (controls.includes("选项一") && eff1 > 0 && eff1 >= eff2) {
						return "选项一";
					}
					if (controls.includes("选项二") && eff2 > 0) {
						return "选项二";
					}
					return "cancel2";
				})
				.set("targets", targets)
				.forResult();
			event.result = {
				bool: result?.control !== "cancel2",
				cost_data: result?.control,
			};
		},
		logTarget(event, player) {
			return game.filterPlayer(current => current !== player).sortBySeat();
		},
		async content(event, trigger, player) {
			const { cost_data, targets } = event;
			for (const target of targets) {
				if (!target.isIn()) {
					continue;
				}
				if (cost_data === "选项一" && target.countDiscardableCards(player, "he")) {
					await player.gainPlayerCard(target, "he", true);
				} else if (cost_data === "选项二" && target.countCards("h") !== target.getHp()) {
					const num = target.getHp() - target.countCards("h");
					if (num > 0) {
						await target.draw(num);
					} else if (target.countDiscardableCards(target, "h")) {
						await target.chooseToDiscard(target.countCards("h") - target.getHp(), true, "allowChooseAll");
					}
				}
			}
		},
	},
};

export const translate = {
	jy_zhangzhao: "荆扬张昭",
	jy_zhangzhao_prefix: "荆扬",
	jyboyan: "驳言",
	jyboyan_info: "出牌阶段限两次，你可以与一名角色拼点，没赢的角色本回合不能使用手牌并摸两张牌。",
	jymushi: "慕势",
	jymushi_info: "结束阶段，若所有其他角色的手牌数均不小于其体力值，你可以选择一项：1.获得所有其他角色各一张牌；2.令所有其他角色将手牌数调整至其体力值。",
};

export const characterTitle = {
	jy_zhangzhao: "锦运绵长",
};

export const rank = "c";

export const rarity = "rare";
