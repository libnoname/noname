import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_lvlingqi: {
		sex: "female",
		group: "qun",
		hp: 4,
		skills: ["stdhuiji"],
	},
};

export const skill = {
	//吕玲绮
	stdhuiji: {
		audio: "guowu",
		trigger: { player: "useCard2" },
		filter(event, player) {
			if (event.card.name != "sha") {
				return false;
			}
			return game.hasPlayer(target => {
				return !event.targets.includes(target) && lib.filter.targetEnabled2(event.card, player, target) && lib.filter.targetInRange(event.card, player, target);
			});
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(
					get.prompt2(event.skill),
					(card, player, target) => {
						const event = get.event().getTrigger();
						return !event.targets.includes(target) && lib.filter.targetEnabled2(event.card, player, target) && lib.filter.targetInRange(event.card, player, target);
					},
					[1, 2]
				)
				.set("ai", target => {
					const player = get.event().player,
						event = get.event().getTrigger();
					return get.effect(target, event.card, player);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			trigger.targets.addArray(event.targets);
			player.addTempSkill("stdhuiji_effect");
			trigger.card.stdhuiji = true;
		},
		subSkill: {
			effect: {
				charlotte: true,
				trigger: { global: "chooseToUseBegin" },
				filter(event, player) {
					if (event._stdhuiji_effect) {
						return false;
					}
					const evt = event.getParent(2);
					return evt.card?.stdhuiji;
				},
				forced: true,
				popup: false,
				forceDie: true,
				async content(event, trigger, player) {
					trigger._stdhuiji_effect = true;
					const targets = trigger
						.getParent(2)
						.targets.filter(i => {
							return i != trigger.player;
						})
						.sortBySeat();
					if (targets.length) {
						for (const target of targets) {
							if (!target.isIn()) {
								continue;
							}
							const next = target.chooseToUse("挥战：是否替" + get.translation(trigger.player) + "使用一张【闪】？", function (card) {
								if (get.name(card) != "shan") {
									return false;
								}
								return lib.filter.filterCard.apply(this, arguments);
							});
							next.set("ai", () => {
								const event = _status.event;
								return get.attitude(event.player, event.source) - 2;
							});
							next.set("skillwarn", "替" + get.translation(player) + "使用一张闪");
							next.autochoose = lib.filter.autoRespondShan;
							next.set("source", player);
							const result = await next.forResult();
							if (result.bool) {
								trigger.result = {
									bool: true,
									card: { name: "shan", isCard: true, cards: result.cards.slice() },
									cards: result.cards.slice(),
								};
								trigger.responded = true;
								trigger.animate = false;
								break;
							}
						}
					}
				},
			},
		},
	},
};

export const translate = {
	std_lvlingqi: "标吕玲绮",
	std_lvlingqi_prefix: "标",
	stdhuiji: "挥戟",
	stdhuiji_info: "你使用【杀】可以额外指定至多两个目标。若如此做，目标角色响应此【杀】时，其他目标角色可以代替其使用【闪】。",
};

export const characterTitle = {
	std_lvlingqi: "飞花惊武",
};

export const rank = "bp";

export const rarity = "rare";
