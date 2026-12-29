import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	scl_lvbu: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["scls_zhanshen"],
	},
};

export const skill = {
	//SCL
	scls_zhanshen: {
		audio: 2,
		trigger: {
			player: "phaseZhunbeiBegin",
		},
		filter(event, player) {
			return ["draw", "damage", "target"].some(suffix => !player.hasSkill(`scls_zhanshen_${suffix}`, null, null, false));
		},
		forced: true,
		async content(event, trigger, player) {
			const list = [
				["draw", "摸牌阶段额外摸一张牌"],
				["damage", "使用【杀】造成的伤害+1"],
				["target", "使用【杀】可以额外指定一个目标"],
			].filter(suffix => !player.hasSkill(`scls_zhanshen_${suffix[0]}`, null, null, false));
			const result =
				list.length > 1
					? await player
							.chooseButton(["战神：选择一项", [list, "textbutton"]], true)
							.set("ai", button => [null, "target", "damage", "draw"].indexOf(button.link))
							.forResult()
					: {
							bool: true,
							links: [list[0][0]],
						};
			if (result.bool) {
				result.links.forEach(suffix => player.addSkill(`scls_zhanshen_${suffix}`));
			}
		},
		subSkill: {
			draw: {
				audio: "scls_zhanshen",
				trigger: {
					player: "phaseDrawBegin2",
				},
				filter(event) {
					return !event.numFixed;
				},
				forced: true,
				charlotte: true,
				async content(event, trigger, player) {
					trigger.num++;
				},
			},
			damage: {
				audio: "scls_zhanshen",
				trigger: {
					source: "damageBegin1",
				},
				filter(event) {
					return event.card?.name === "sha";
				},
				forced: true,
				charlotte: true,
				async content(event, trigger, player) {
					trigger.num++;
				},
			},
			target: {
				audio: "scls_zhanshen",
				forced: true,
				charlotte: true,
				mod: {
					selectTarget(card, player, range) {
						if (card.name === "sha" && range[1] !== -1) {
							range[1]++;
						}
					},
				},
			},
		},
	},
};

export const translate = {
	scl_lvbu: "SCL吕布",
	scl_lvbu_prefix: "SCL",
	scls_zhanshen: "战神",
	scls_zhanshen_info: "锁定技，准备阶段，你获得以下一项未获得的效果：1.摸牌阶段额外摸一张牌；2.使用【杀】造成伤害+1；3.使用【杀】可额外指定一个目标。",
};

export const characterTitle = {
	scl_lvbu: "武德化身",
};

export const rank = "bp";

export const rarity = "rare";
