import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mb_jiachong: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["mbbeini", "mbdingfa"],
		groupBorder: "jin",
		dieAudios: ["jiachong"],
	},
};

export const skill = {
	//贾充
	mbbeini: {
		audio: "beini",
		inherit: "beini",
		filterTarget(card, player, target) {
			return target.hp >= player.hp && player != target;
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const str = get.translation(target);
			const { index } = await player
				.chooseControl()
				.set("choiceList", [`摸两张牌，然后令${str}视为对自己使用【杀】或获得自己场上一张牌`, `令${str}摸两张牌，然后视为对其使用【杀】或获得其场上一张牌`])
				.set("ai", () => {
					const evt = _status.event.getParent(),
						player = evt.player,
						target = evt.target;
					const card = { name: "sha", isCard: true },
						att = get.attitude(player, target) > 0;
					if (!target.canUse(card, player, false) || get.effect(player, card, target, player) >= 0) {
						return 0;
					}
					if (att && (!player.canUse(card, target, false) || get.effect(target, card, player, player) >= 0)) {
						return 1;
					}
					if (target.hasSkill("nogain") && player.canUse(card, target, false) && get.effect(target, card, player, player) > 0) {
						return 1;
					}
					if (player.hasShan()) {
						return 0;
					}
					if (att && target.hasShan()) {
						return 1;
					}
					return 0;
				})
				.forResult();
			const list = [player, target];
			if (index == 1) {
				list.reverse();
			}
			await list[0].draw(2);
			const sha = get.autoViewAs({ name: "sha", isCard: true });
			const choices = [];
			const choiceList = [`视为对${get.translation(list[0])}使用一张【杀】`, `弃置${get.translation(list[0])}场上一张牌`];
			if (list[1].canUse("sha", list[0], false)) {
				choices.push("选项一");
			} else {
				choiceList[0] = '<span style="opacity:0.5">' + choiceList[0] + "</span>";
			}
			if (list[0].countGainableCards(list[1], "ej")) {
				choices.push("选项二");
			} else {
				choiceList[1] = '<span style="opacity:0.5">' + choiceList[1] + "</span>";
			}
			if (!choices.length) {
				return;
			}
			const control =
				choices.length == 1
					? choices[0]
					: (
							await list[1]
								.chooseControl(choices)
								.set("choiceList", choiceList)
								.set("prompt", "悖逆：请选择一项")
								.set("ai", () => {
									const player = get.player(),
										target = get.event().target;
									const eff2 = get.effect(target, { name: "sha" }, player, player),
										eff1 = get.effect(target, { name: "guohe_copy2" }, player, player);
									return eff1 > eff2 ? "选项一" : "选项二";
								})
								.set("target", list[0])
								.forResult()
						).control;
			if (control == "选项一") {
				await list[1].useCard(sha, list[0], false, "noai");
			} else {
				await list[1].gainPlayerCard(list[0], "ej", true);
			}
		},
	},
	mbdingfa: {
		audio: "dingfa",
		trigger: { player: "phaseDiscardAfter" },
		filter(event, player) {
			let num = 0;
			player.getHistory("lose", evt => {
				num += evt.cards2.length;
			});
			return num >= 4 && (player.isDamaged() || game.hasPlayer(current => current.hasDiscardableCards(player, "he")));
		},
		async cost(event, trigger, player) {
			const choices = [];
			const choiceList = ["回复1点体力", "弃置一名角色至多两张牌"];
			if (player.isDamaged()) {
				choices.push("选项一");
			} else {
				choiceList[0] = '<span style="opacity:0.5">' + choiceList[0] + "</span>";
			}
			if (game.hasPlayer(current => current.hasDiscardableCards(player, "he"))) {
				choices.push("选项二");
			} else {
				choiceList[1] = '<span style="opacity:0.5">' + choiceList[1] + "</span>";
			}
			const { control } = await player
				.chooseControl(choices, "cancel2")
				.set("choiceList", choiceList)
				.set("prompt", get.prompt(event.name.slice(0, -5)))
				.set("ai", () => {
					const player = get.player();
					const choices = get.event().controls.slice().remove("cancel2");
					const eff = get.recoverEffect(player, player, player);
					if (!game.hasPlayer(current => get.effect(current, { name: "guohe_copy2" }, player, player) > eff)) {
						choices.remove("选项二");
					} else if (choices.includes("选项二")) {
						return "选项二";
					}
					if (eff <= 0) {
						choices.remove("选项一");
					}
					if (!choices.length) {
						return "cancel2";
					}
					return choices.randomGet();
				})
				.forResult();
			event.result = {
				bool: control != "cancel2",
				cost_data: control,
			};
		},
		async content(event, trigger, player) {
			if (event.cost_data == "选项一") {
				await player.recover();
			} else {
				const targets = game.filterPlayer(current => current.hasDiscardableCards(player, "he"));
				if (!targets.length) {
					return;
				}
				const result = await player
					.chooseTarget(
						"选择一名角色弃置其至多两张牌",
						(card, player, target) => {
							return get.event().targets?.includes(target);
						},
						true
					)
					.set("targets", targets)
					.set("ai", target => {
						const player = get.player();
						return get.effect(target, { name: "guohe_copy2" }, player, player);
					})
					.forResult();
				if (!result?.targets?.length) {
					return;
				}
				const target = result.targets[0];
				await player.discardPlayerCard(target, "he", true, [1, 2]);
			}
		},
	},
};

export const translate = {
	mb_jiachong: "手杀贾充",
	mb_jiachong_prefix: "手杀",
	mbbeini: "悖逆",
	mbbeini_info: "出牌阶段限一次，你可以选择一名体力值不小于你的其他角色，令你或其摸两张牌，然后未摸牌的角色选择一项：1.视为对摸牌的角色使用一张【杀】；2.获得摸牌的角色场上的一张牌。",
	mbdingfa: "定法",
	mbdingfa_info: "弃牌阶段结束时，若本回合你失去的牌数不小于4，你可以选择一项：1、回复1点体力；2、弃置一名角色至多两张牌。",
};

export const characterTitle = {
	mb_jiachong: "凶凶踽行",
};

export const rank = "b";

export const rarity = "epic";
