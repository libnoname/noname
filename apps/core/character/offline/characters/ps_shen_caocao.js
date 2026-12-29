import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ps_shen_caocao: {
		sex: "male",
		group: "shen",
		hp: 3,
		skills: ["psguixin", "psshenzun", "psfeiying"],
	},
};

export const skill = {
	//神曹操
	psguixin: {
		audio: "guixin",
		trigger: {
			global: "roundStart",
			player: "damageEnd",
		},
		filter(event, player) {
			return game.hasPlayer(current => current !== player && current.hasGainableCards(player, "he"));
		},
		logTarget(event, player) {
			return game.filterPlayer(current => current !== player && current.hasGainableCards(player, "he")).sortBySeat();
		},
		async content(event, trigger, player) {
			const targets = event.targets;
			await player.gainMultiple(targets, "he");
		},
		ai: {
			maixie: true,
			maixie_hp: true,
			threaten(player2, target) {
				if (target.hp === 1) {
					return 2.5;
				}
				return 0.5;
			},
			effect: {
				target(card, player2, target) {
					if (!target._psguixin_eff && get.tag(card, "damage") && target.hp > (player2.hasSkillTag("damageBonus", true, { card, target }) ? 2 : 1)) {
						if (player2.hasSkillTag("jueqing", false, target)) {
							return [1, -2];
						}
						target._psguixin_eff = true;
						const gain = game.countPlayer(current => {
							if (target === current) {
								return 0;
							}
							if (get.attitude(target, current) > 0) {
								if (current.hasCard(cardx => lib.filter.canBeGained(cardx, target, current, "psguixin") && get.effect(current, cardx, current, current) < 0, "e")) {
									return 1.3;
								}
								return 0;
							}
							if (current.hasCard(cardx => lib.filter.canBeGained(cardx, target, current, "psguixin") && get.effect(current, cardx, current, current) > 0, "e")) {
								return 1.1;
							}
							if (current.hasCard(cardx => lib.filter.canBeGained(cardx, target, current, "psguixin"), "h")) {
								return 0.9;
							}
							return 0;
						});
						delete target._psguixin_eff;
						return [1, Math.max(0, gain)];
					}
				},
			},
		},
	},
	psshenzun: {
		audio: 2,
		trigger: { source: "damageBegin2" },
		filter(event, player) {
			return event.player?.isIn() && player.group !== event.player.group && player.hasDiscardableCards(player, "he");
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseToDiscard({
					prompt: get.prompt(event.skill),
					prompt2: "弃置一张牌令此伤害+1",
					position: "he",
					ai(card) {
						const { player, target } = get.event();
						if (get.damageEffect(target, player, player) > 0) {
							return 8 - get.value(card);
						}
						return 0;
					},
					chooseonly: true,
				})
				.set("target", trigger.player)
				.forResult();
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const cards = event.cards;
			await player.modedDiscard(cards);
			trigger.num++;
			if (trigger.card && trigger.getParent(2).addCount !== false) {
				trigger.getParent(2).addCount = false;
				const stat = player.getStat("card");
				const name = trigger.card.name;
				if (typeof stat[name] === "number" && stat[name] > 0) {
					stat[name]--;
				}
			}
		},
	},
	psfeiying: {
		locked: true,
		mod: {
			targetInRange: () => true,
		},
	},
};

export const translate = {
	ps_shen_caocao: "★神曹操",
	ps_shen_caocao_prefix: "★|神",
	psguixin: "归心",
	psguixin_info: "每轮开始时或当你受到伤害后，你可以获得所有其他角色各一张牌。",
	psshenzun: "神尊",
	psshenzun_info: "当你造成伤害时，若受伤角色的势力与你不同，你可以弃置一张牌令此伤害+1且不计入次数。",
	psfeiying: "飞影",
	psfeiying_info: "锁定技，你使用牌无距离限制。",
};

export const characterTitle = {
	ps_shen_caocao: "晷月皓冕",
};

export const rank = "bp";

export const rarity = "epic";
