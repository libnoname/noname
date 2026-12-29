import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_jiling: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["twshuangren"],
		dieAudios: ["jiling"],
	},
};

export const skill = {
	//纪灵
	twshuangren: {
		audio: "shuangren",
		trigger: { player: "phaseUseBegin" },
		filter(event, player, name) {
			if (!player.hasCards("h")) {
				return false;
			}
			if (name === "phaseUseEnd") {
				return !player.hasHistory("sourceDamage", evt => {
					return evt.card.name === "sha" && event.getParent("phaseUse") === evt;
				});
			}
			return true;
		},
		direct: true,
		group: "twshuangren_end",
		preHidden: true,
		async content(event, trigger, player) {
			const forced = event.getParent(2).name === "twshuangren_end" && game.hasPlayer(current => player.canCompare(current));
			const goon = event.triggername !== "phaseUseBegin" || (player.hasCards("hs", "sha") && player.hasValueTarget({ name: "sha" }));
			const targetResult = await player
				.chooseTarget({
					prompt: forced ? "双刃：选择一名角色" : get.prompt("twshuangren"),
					prompt2: "与一名角色拼点，若你：赢，你可以视为对至多两名至其的距离不大于1的角色使用一张【杀】；没赢，其可以视为对你使用一张【杀】",
					forced,
					filterTarget: (card, player, target) => player.canCompare(target),
					ai: target => {
						if (_status.event.goon) {
							return get.effect(target, { name: "sha" }, _status.event.player);
						}
						return 0;
					},
				})
				.set("goon", goon)
				.forResult();
			if (!targetResult.bool) {
				return;
			}

			const target = targetResult.targets[0];
			player.logSkill("twshuangren", target);
			if (!player.canCompare(target)) {
				return;
			}
			const compareResult = await player.chooseToCompare(target).forResult();
			if (compareResult.bool) {
				const shaResult = await player
					.chooseTarget({
						selectTarget: [1, 2],
						prompt: "请选择【杀】的目标",
						forced: true,
						filterTarget: (card, player, current) => {
							if (!player.canUse("sha", current, false, false)) {
								return false;
							}
							return get.distance(current, target) <= 1;
						},
						ai: current => get.effect(current, { name: "sha" }, player, player),
					})
					.forResult();
				if (!shaResult.bool) {
					return;
				}
				shaResult.targets.sortBySeat();
				for (const current of shaResult.targets) {
					await player.useCard({
						card: { name: "sha", isCard: true },
						targets: [current],
						addCount: false,
					});
				}
				return;
			}

			const shaResult = await target
				.chooseBool({
					prompt: `双刃：是否视为对${get.translation(player)}使用一张杀？`,
					choice: get.effect(player, { name: "sha" }, target, target) > 0,
				})
				.forResult();
			if (shaResult.bool) {
				await target.useCard({
					card: { name: "sha", isCard: true },
					targets: [player],
					addCount: false,
				});
			}
		},
		subSkill: {
			end: {
				audio: "shuangren",
				trigger: { player: "phaseUseEnd" },
				filter(event, player, name) {
					if (!player.hasCards("h")) {
						return false;
					}
					return (
						!player.hasHistory("useSkill", evt => {
							return evt.skill === "twshuangren";
						}) &&
						!player.hasHistory("sourceDamage", evt => {
							return evt.card && evt.card.name === "sha";
						})
					);
				},
				direct: true,
				preHidden: true,
				async content(event, trigger, player) {
					const goon = player.hasCard(card => {
						if (player.needsToDiscard() > 1) {
							return card.number > 10 && get.value(card) <= 5;
						}
						return (card.number >= 9 && get.value(card) <= 5) || get.value(card) <= 3;
					});
					const result = await player
						.chooseToDiscard({
							prompt: get.prompt("twshuangren"),
							prompt2: "弃置一张牌发动〖双刃〗",
							position: "he",
							ai: card => {
								if (_status.event.goon) {
									return 5 - get.value(card);
								}
								return 0;
							},
						})
						.set("goon", goon)
						.setHiddenSkill("twshuangren")
						.set("logSkill", "twshuangren")
						.forResult();
					if (result.bool) {
						await player.useSkill({ skill: "twshuangren" });
					}
				},
			},
		},
	},
};

export const translate = {
	tw_jiling: "TW纪灵",
	tw_jiling_prefix: "TW",
	twshuangren: "双刃",
	twshuangren_info: "①出牌阶段开始时，你可以与一名角色拼点。若你：赢，你可以视为对至多两名至其的距离不大于1的角色依次使用一张【杀】；没赢，其可以视为对你使用一张【杀】。②出牌阶段结束时，若你本回合未发动过〖双刃①〗且未造成过渠道为【杀】的伤害，你可以弃置一张牌发动〖双刃①〗。",
};

export const characterTitle = {
	tw_jiling: "仲家的主将",
};

export const rank = "ap";

export const rarity = "legend";
