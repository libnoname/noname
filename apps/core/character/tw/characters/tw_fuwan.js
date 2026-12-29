import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_fuwan: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["twmoukui"],
		dieAudios: ["fuwan"],
	},
};

export const skill = {
	twmoukui: {
		audio: "moukui",
		trigger: { player: "useCardToPlayered" },
		preHidden: true,
		filter(event, player) {
			return event.card && event.card.name === "sha";
		},
		async cost(event, trigger, player) {
			const list = ["选项一"];
			if (trigger.target.hasDiscardableCards(player, "he")) {
				list.push("选项二");
			}
			list.push("背水！");
			list.push("cancel2");
			const result = await player
				.chooseControl({
					controls: list,
					choiceList: ["摸一张牌", `弃置${get.translation(trigger.target)}的一张牌`, "背水！依次执行以上两项。然后若此【杀】未令其进入濒死状态，则其弃置你的一张牌。"],
					prompt: get.prompt(event.skill, trigger.target),
				})
				.setHiddenSkill(event.skill)
				.forResult();
			event.result = {
				bool: result.control !== "cancel2",
				cost_data: result.control,
				targets: [trigger.target],
			};
		},
		async content(event, trigger, player) {
			const target = trigger.target;
			const control = event.cost_data;
			if (control === "选项一" || control === "背水！") {
				await player.draw();
			}
			if (control === "选项二" || control === "背水！") {
				await player.discardPlayerCard({ target, position: "he", forced: true }).forResult();
			}
			if (control === "背水！") {
				player.addTempSkill("twmoukui_effect");
				const evt = trigger.getParent();
				if (!evt.twmoukui_effect) {
					evt.twmoukui_effect = [];
				}
				evt.twmoukui_effect.add(target);
			}
		},
		subSkill: {
			effect: {
				trigger: { player: "useCardAfter" },
				charlotte: true,
				forced: true,
				filter(event, player) {
					return (
						event.twmoukui_effect &&
						event.twmoukui_effect.filter(current => {
							return (
								current.isIn() &&
								!current.hasHistory("damage", evt => {
									return evt._dyinged && evt.card === event.card;
								})
							);
						}).length > 0
					);
				},
				async content(event, trigger, player) {
					const list = trigger.twmoukui_effect
						.filter(current => {
							return (
								current.isIn() &&
								!current.hasHistory("damage", evt => {
									return evt._dyinged && evt.card === trigger.card;
								})
							);
						})
						.sortBySeat();
					for (const target of list) {
						const discardEvent = target.discardPlayerCard({ target: player, position: "he", forced: true });
						discardEvent.boolline = true;
						await discardEvent;
					}
				},
			},
		},
	},
};

export const translate = {
	tw_fuwan: "TW伏完",
	tw_fuwan_prefix: "TW",
	twmoukui: "谋溃",
	twmoukui_info: `当你使用【杀】指定目标后，你可以选择一项：①摸一张牌；②弃置该角色的一张牌；③${get.poptip("rule_beishui")}：若此【杀】未因造成伤害而令该角色进入过濒死状态，则该角色弃置你的一张牌。`,
};

export const characterTitle = {
	tw_fuwan: "身陷囹圄",
};

export const rank = "bp";

export const rarity = "epic";
