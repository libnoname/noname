import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	star_wenchou: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["starlianzhan", "starweiming"],
	},
};

export const skill = {
	//文丑
	starlianzhan: {
		audio: 2,
		trigger: { player: "useCardToPlayer" },
		filter(event, player) {
			if (event.targets.length !== 1) {
				return false;
			}
			return get.is.damageCard(event.card);
		},
		filterx(event, player) {
			const info = get.info(event.card);
			if (info.allowMultiple == false) {
				return false;
			}
			if (event.targets && !info.multitarget) {
				return game.hasPlayer(current => {
					return !event.targets.includes(current) && lib.filter.targetEnabled2(event.card, player, current) && lib.filter.targetInRange(event.card, player, current);
				});
			}
			return false;
		},
		async cost(event, trigger, player) {
			const result = await player
				.chooseButton([
					get.prompt2(event.skill),
					[
						[
							["extraTarget", `使${get.translation(trigger.card)}增加一个目标`],
							["extraEffect", `令${get.translation(trigger.card)}额外结算一次`],
						],
						"textbutton",
					],
				])
				.set("filterButton", button => {
					const { player, evt: event } = get.event();
					if (button.link == "extraTarget") {
						return lib.skill.starlianzhan.filterx(event, player);
					}
					return true;
				})
				.set("ai", button => {
					const { player, evt: event } = get.event();
					if (button.link == "extraTarget") {
						const targets = game.filterPlayer(current => {
							return !event.targets.includes(current) && lib.filter.targetEnabled2(event.card, player, current) && lib.filter.targetInRange(event.card, player, current);
						});
						return Math.max(...targets.map(target => get.effect(target, event.card, player, player)));
					}
					return event.targets.reduce((sum, target) => sum + get.effect(target, event.card, player, player), 0);
				})
				.set("evt", trigger.getParent())
				.forResult();
			event.result = {
				bool: result.bool,
				cost_data: result.links,
			};
		},
		async content(event, trigger, player) {
			const { cost_data } = event;
			player.addTempSkill("starlianzhan_check");
			trigger.getParent().set("starlianzhan_check", true);
			if (cost_data[0] == "extraTarget") {
				const result = await player
					.chooseTarget(
						"请选择" + get.translation(trigger.card) + "的额外目标",
						(card, player, target) => {
							const event = get.event().getTrigger();
							if (event.targets.includes(target)) {
								return false;
							}
							return lib.filter.targetEnabled2(event.card, player, target) && lib.filter.targetInRange(event.card, player, target);
						},
						true
					)
					.set("ai", target => {
						const player = get.player(),
							event = get.event().getTrigger();
						return get.effect(target, event.card, player, player);
					})
					.forResult();
				if (result?.bool && result.targets?.length) {
					player.line(result.targets);
					trigger.targets.addArray(result.targets);
					game.log(result.targets, "成为了", trigger.card, "的额外目标");
				}
			} else {
				trigger.getParent().effectCount++;
				game.log(trigger.card, "额外结算一次");
			}
		},
		subSkill: {
			check: {
				charlotte: true,
				trigger: { player: "useCardAfter" },
				filter(event, player) {
					if (!event.starlianzhan_check) {
						return false;
					}
					const history = player.getHistory("sourceDamage", evt => {
						return event.targets.includes(evt.player) && evt.card == event.card;
					});
					if (history.length == 2) {
						return true;
					}
					if (history.length !== 0) {
						return false;
					}
					const card = new lib.element.VCard({ name: event.card.name, isCard: true });
					return event.targets?.some(target => {
						if (!target?.isIn()) {
							return false;
						}
						return target.canUse(card, player, false);
					});
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const history = player.getHistory("sourceDamage", evt => {
						return trigger.targets.includes(evt.player) && evt.card == trigger.card;
					});
					if (history.length == 0) {
						const card = new lib.element.VCard({ name: trigger.card.name, isCard: true });
						for (const target of trigger.targets || []) {
							if (!target?.isIn()) {
								continue;
							}
							if (target.canUse(card, player, false)) {
								await target.useCard(card, player, false);
							}
						}
					} else if (history.length == 2) {
						const prompt = player.isDamaged() ? "回复1点体力" : "摸两张牌";
						const result = await player.chooseBool(`连战：是否${prompt}？`).forResult();
						const next = player.isDamaged() ? player.recover() : player.draw(2);
						await next;
					}
				},
			},
		},
	},
	starweiming: {
		audio: 2,
		trigger: { global: "useCard" },
		filter(event, player) {
			if (event.player === player || !event.targets?.includes(player)) {
				return false;
			}
			return (
				event.player.getHp() < player.getHp() ||
				player.getRoundHistory("sourceDamage", evt => {
					return event.player == evt.player;
				}).length > 0
			);
		},
		forced: true,
		logTarget: "player",
		async content(event, trigger, player) {
			await trigger.player.randomDiscard("h");
			if (
				trigger.player.getHp() < player.getHp() &&
				player.getRoundHistory("sourceDamage", evt => {
					return trigger.player == evt.player;
				}).length > 0
			) {
				await player.draw();
			}
		},
	},
};

export const translate = {
	star_wenchou: "星文丑",
	star_wenchou_prefix: "星",
	starlianzhan: "连战",
	starlianzhan_info: "当你使用伤害牌指定唯一目标时，你可以选择一项：①为此牌增加一个目标；②令此牌额外结算一次。若如此做，此牌结算完毕后，若此牌造成伤害的次数：为2，你可以回复1点体力（若你未受伤则改为摸两张牌）；为0，目标角色依次视为对你使用同名牌。",
	starweiming: "威名",
	starweiming_info: "锁定技，体力值小于你或本轮受到过你造成伤害的其他角色对你使用牌时，其随机弃置一张手牌，若所有条件同时满足，则你摸一张牌。",
	"#starlianzhan1": "敌虽众，于我如浮云！",
	"#starlianzhan2": "先斩那白马，再擒他公孙瓒！",
	"#starweiming1": "既知本将在此，安敢引兵来犯！",
	"#starweiming2": "前番饶过尔等，此番却又来找死！",
	"#star_wenchou:die": "今日之败，实在是天意弄人啊！",
};

export const characterTitle = {
	star_wenchou: "夔威天下",
};

export const rank = "bp";

export const rarity = "epic";
