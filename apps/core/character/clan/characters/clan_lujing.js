import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	clan_lujing: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["clantanfeng", "clanjuewei", "clanzelie"],
		clans: ["吴郡陆氏"],
	},
};

export const skill = {
	//族陆景
	clantanfeng: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		viewAs: {
			name: "sha",
			isCard: true,
			storage: {
				tanfeng: true,
			},
		},
		mod: {
			cardUsable(card, player) {
				if (card?.storage?.tanfeng) {
					return Infinity;
				}
			},
		},
		async precontent(event, trigger, player) {
			if (event.getParent().addCount !== false) {
				event.getParent().addCount = false;
			}
			const target = event.result.targets[0];
			player
				.when({ player: "useCardAfter" })
				.filter(evt => evt.getParent() == event.getParent())
				.assign({
					ai: {
						unequip: true,
						unequip_ai: true,
						skillTagFilter(player, tag, arg) {
							const card = tag == "unequip_ai" ? arg : arg?.card;
							if (!card?.storage?.tanfeng) {
								return false;
							}
						},
					},
				})
				.step(async (event, trigger, player) => {
					if (player.getHistory("sourceDamage", evt => evt.card == trigger.card).length) {
						const num = Math.abs(player.countCards("e") - target.countCards("e"));
						if (num > 0) {
							await player.draw(num);
						}
					} else {
						const sha = get.autoViewAs({ name: "sha", isCard: true });
						if (!target.canUse(sha, player, false)) {
							return;
						}
						const { bool } = await target
							.chooseBool("探锋", `是否视为对${get.translation(player)}使用一张【杀】？`)
							.set("choice", get.effect(player, sha, target, target) > 0)
							.forResult();
						if (bool) {
							await target.useCard(sha, player, false);
						}
					}
				});
		},
		selectCard: -1,
		filterCard: () => false,
		selectTarget: 1,
		ai: {
			order() {
				return get.order({ name: "sha" }) + 0.1;
			},
		},
	},
	clanjuewei: {
		audio: 2,
		trigger: {
			player: "useCardToPlayered",
			target: "useCardToTargeted",
		},
		filter(event, player, name) {
			if (!event.card || !get.is.damageCard(event.card)) {
				return false;
			}
			if (name == "useCardToPlayered" && !event.isFirstTarget) {
				return false;
			}
			return player.countCards("he", card => {
				if (get.type(card, player) != "equip") {
					return false;
				}
				return lib.filter.cardDiscardable(card, player, "clanjuewei") || lib.filter.cardRecastable(card, player);
			});
		},
		usable: 1,
		async cost(event, trigger, player) {
			const prompt1 = `重铸一张装备牌，于${get.translation(trigger.card)}结算完成后视为对一名不为你的角色使用此牌`,
				prompt2 = `弃置一张装备牌，令${get.translation(trigger.card)}无效`;
			const result = await player
				.chooseButton([
					get.prompt(event.skill),
					[
						[
							["Recast", prompt1],
							["Discard", prompt2],
						],
						"textbutton",
					],
				])
				.set("filterButton", button => {
					const player = get.player(),
						source = button.link == "Recast" ? null : "clanjuewei";
					return player.countCards("he", card => {
						if (get.type(card, player) != "equip") {
							return false;
						}
						return lib.filter[`card${button.link}able`](card, player, source);
					});
				})
				.set("ai", button => {
					const player = get.player(),
						trigger = get.event().getTrigger();
					if (button.link == "Recast") {
						if (!trigger.targets || trigger.targets.every(target => target == player)) {
							return 0;
						}
						const target = trigger.targets.maxBy(
							target => {
								return get.effect(target, trigger.card, player, player);
							},
							target => target != player
						);
						return get.effect(target, trigger.card, player, player);
					}
					return (
						trigger.targets.reduce((sum, target) => {
							sum -= get.effect(target, trigger.card, trigger.player, player);
						}, 0) - 2
					);
				})
				.forResult();
			if (!result.bool) {
				return;
			}
			const link = result.links[0],
				type = `card${link}able`;
			event.result = await player
				.chooseCard(
					"绝围",
					link == "Recast" ? prompt1 : prompt2,
					card => {
						const { player, actType: type } = get.event(),
							source = type == "Recast" ? null : "clanjuewei";
						return get.type(card, player) == "equip" && lib.filter[type](card, player, source);
					},
					"he"
				)
				.set("actType", type)
				.set("ai", card => {
					return 8 - get.value(card);
				})
				.forResult();
			event.result.cost_data = link;
		},
		async content(event, trigger, player) {
			if (event.cost_data == "Recast") {
				await player.recast(event.cards);
				player
					.when({ global: "useCardAfter" })
					.filter(evt => evt == trigger.getParent())
					.step(async (event, trigger, player) => {
						const targets = trigger.targets.filter(target => target != player && target.isIn());
						if (targets?.length) {
							await player.chooseUseTarget(trigger.card, false, true, targets, 1);
						}
					});
			} else {
				await player.discard(event.cards);
				trigger.getParent().all_excluded = true;
			}
		},
	},
};

export const translate = {
	clan_lujing: "族陆景",
	clan_lujing_prefix: "族",
	clantanfeng: "探锋",
	clantanfeng_info: "出牌阶段限一次，你可以视为对一名角色使用一张无视防具且不计次数的【杀】。若此【杀】造成伤害，你摸X张牌（X为你与其装备区牌数之差）；否则其可视为对你使用一张【杀】。",
	clanjuewei: "绝围",
	clanjuewei_info: "每回合限一次，你使用伤害牌指定目标后，或你成为伤害牌的目标后，你可选择一项：1.重铸一张装备牌，于此牌结算完成后视为对一名不为你的目标角色使用此牌；2.弃置一张装备牌，令此牌无效。",
	"#clantanfeng1": "轻身涉险地，探敌锋芒，利刃出鞘斩乱局。",
	"#clantanfeng2": "仗剑探虎穴，寻其破绽，当凭此刃破万军。",
	"#clanjuewei1": "今老贼入彀，徒做困兽而斗。",
	"#clanjuewei2": "围虽固，然凭吾之勇毅可决。",
	"#clan_lujing:die": "阿童复阿童，不畏岸兽，畏蛟龙……",
	"#clanzelie_clan_lujing1": "曹贼之强，跨险南北，终止濡须铁壁。",
	"#clanzelie_clan_lujing2": "伪备之盛，泽身白帝，胆裂江东风雷。",
};

export const characterTitle = {
	clan_lujing: "烈泽吴土",
};
