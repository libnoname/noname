import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_jiling: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["dcshuangren"],
		dieAudios: ["jiling"],
	},
};

export const skill = {
	//纪灵
	dcshuangren: {
		audio: "shuangren",
		trigger: { player: "phaseUseBegin" },
		direct: true,
		preHidden: true,
		filter(event, player) {
			return (
				player.countCards("h") > 0 &&
				game.hasPlayer(function (current) {
					return current != player && player.canCompare(current);
				})
			);
		},
		async content(event, trigger, player) {
			var goon;
			if (player.needsToDiscard() > 1) {
				goon = player.hasCard(function (card) {
					return card.number > 10 && get.value(card) <= 5;
				});
			} else if (player.hasSha()) {
				goon = player.hasCard(function (card) {
					return (card.number >= 9 && get.value(card) <= 5) || get.value(card) <= 3;
				});
			} else {
				goon = player.hasCard(function (card) {
					return get.value(card) <= 5;
				});
			}
			const compareTargetResult = await player
				.chooseTarget(get.prompt2("dcshuangren"), function (card, player, target) {
					return player.canCompare(target);
				})
				.set("ai", function (target) {
					var player = _status.event.player;
					if (_status.event.goon && get.attitude(player, target) < 0) {
						return get.effect(target, { name: "sha" }, player, player);
					}
					return 0;
				})
				.set("goon", goon)
				.setHiddenSkill(event.name)
				.forResult();
			if (!compareTargetResult.bool) {
				return;
			}
			const target = compareTargetResult.targets[0];
			player.logSkill("dcshuangren", target);
			const compareResult = await player.chooseToCompare(target).forResult();
			if (!compareResult.bool) {
				player.addTempSkill("dcshuangren_debuff", "phaseUseAfter");
				return;
			}
			if (
				game.hasPlayer(function (current) {
					if (target == current || target.group != current.group) {
						return false;
					}
					return player.canUse("sha", current, false);
				})
			) {
				var str = "请选择视为使用【杀】的目标";
				var str2 = "操作提示：选择一名角色B，或选择包含A（" + get.translation(target) + "）在内的两名角色A和B（B的势力需为" + get.translation(target.group) + "势力）";
				const useResult = await player
					.chooseTarget([1, 2], str, str2, true, function (card, player, target) {
						if (!player.canUse("sha", target, false)) {
							return false;
						}
						var current = _status.event.target;
						if (target == current) {
							return true;
						}
						if (target.group != current.group) {
							return false;
						}
						if (!ui.selected.targets.length) {
							return true;
						}
						return ui.selected.targets[0] == current;
						//return current==target;
					})
					.set("ai", function (target) {
						var player = _status.event.player;
						return get.effect(target, { name: "sha" }, player, player);
					})
					.set("target", target)
					.set("complexTarget", true)
					.forResult();
				if (useResult.bool && useResult.targets && useResult.targets.length) {
					await player.useCard({ name: "sha", isCard: true }, useResult.targets, false);
				}
			} else {
				await player.useCard({ name: "sha", isCard: true }, target, false);
			}
		},
		subSkill: {
			debuff: {
				charlotte: true,
				mod: {
					cardEnabled(card) {
						if (card.name == "sha") {
							return false;
						}
					},
				},
			},
		},
	},
};

export const translate = {
	dc_jiling: "纪灵",
	dcshuangren: "双刃",
	dcshuangren_info: "出牌阶段开始时，你可以和一名其他角色A进行拼点。若你赢，你选择一名角色B，或选择包含A在内的两名角色A和B（B的势力需与A相同），然后视为对被选择的角色使用一张【杀】（不计入次数限制）；若你没赢，则你本阶段内不能使用【杀】。",
};

export const characterTitle = {
	dc_jiling: "仲家的主将",
};

export const rank = "b";

export const rarity = "rare";
