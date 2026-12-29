import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sxrm_lvmeng: {
		sex: "male",
		group: "wu",
		hp: 3,
		maxHp: 4,
		skills: ["sxrmkongzhi", "sxrmbizha"],
	},
};

export const skill = {
	//吕蒙
	sxrmkongzhi: {
		audio: 2,
		trigger: {
			player: "useCardToPlayered",
			global: "useCard",
		},
		filter(event, player, name) {
			if (name == "useCard") {
				return player.isDamaged() && get.type(event.card) == "trick" && event.targets?.includes(player);
			}
			return event.card?.name == "sha" && event.targets?.length === 1 && event.target.countGainableCards(player, "he");
		},
		forced: true,
		async content(event, trigger, player) {
			if (event.triggername == "useCard") {
				trigger.excluded.add(player);
				await game.delayx();
			} else {
				await player.gainPlayerCard(trigger.target, "he", [1, 3], true);
			}
		},
		mod: {
			cardname(card, player) {
				if (player.isDamaged() && lib.card[card.name].type == "basic") {
					return "shan";
				}
			},
		},
		ai: {
			effect: {
				target(card, player, target) {
					if (!target.isDamaged()) {
						return;
					}
					if (get.type(card) == "trick") {
						return "zeroplayertarget";
					}
					if (get.name(card) == "sha") {
						return 0.3;
					}
				},
			},
		},
	},
	sxrmbizha: {
		audio: 2,
		trigger: {
			player: "phaseJieshuBegin",
		},
		async content(event, trigger, player) {
			await player.draw();
			const targets = game.filterPlayer(current => player.canCompare(current));
			if (!targets.length) {
				return;
			}
			const result =
				targets.length > 1
					? await player
							.chooseTarget("鄙诈：与一名角色拼点", true, (card, player, target) => player.canCompare(target))
							.set("ai", target => {
								return -get.attitude(get.player(), target);
							})
							.forResult()
					: {
							bool: true,
							targets: targets,
						};
			if (result?.bool) {
				const target = result.targets[0];
				const result2 = await player.chooseToCompare(target).forResult();
				if (result2?.winner != target) {
					await target.loseHp(2);
					let num = 0;
					while (num < 2 && target?.isIn() && target.countCards("h")) {
						const result3 = await player
							.chooseButton([`鄙诈：是否使用其中一张点数小于${result2.num2}的牌？（${num}/2）`, target.getCards("h")])
							.set("filterButton", button => {
								const { player, maxNum } = get.event(),
									card = button.link;
								if (get.number(card) >= maxNum) {
									return false;
								}
								return player.hasUseTarget(card);
							})
							.set("maxNum", result2.num2)
							.set("ai", button => {
								const { player } = get.event();
								return player.getUseValue(button.link);
							})
							.forResult();
						if (result3?.bool) {
							await player.chooseUseTarget(result3.links[0], true);
						} else {
							break;
						}
						num++;
					}
				}
				if (result2?.winner != player) {
					await player.loseMaxHp();
				}
			}
		},
	},
};

export const translate = {
	sxrm_lvmeng: "慢吕蒙",
	sxrm_lvmeng_prefix: "慢",
	sxrmkongzhi: "空志",
	sxrmkongzhi_info: "锁定技，你使用【杀】指定唯一目标后，获得其至多三张牌；若你已受伤，普通锦囊牌对你无效且你的基本牌均视为【闪】。",
	sxrmbizha: "鄙诈",
	sxrmbizha_info: "结束阶段，你可以摸一张牌并拼点：若其没赢，其失去2点体力并令你观看其手牌，你可使用其中至多两张点数小于其拼点牌的牌；若你没赢，你减少1点体力上限。",
};

export const characterTitle = {
	sxrm_lvmeng: "病入膏肓",
};

export const rank = "a";

export const rarity = "epic";
