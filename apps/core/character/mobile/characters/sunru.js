import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sunru: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["yingjian", "shixin"],
	},
};

export const skill = {
	shixin: {
		audio: 2,
		trigger: { player: "damageBegin4" },
		filter(event) {
			return event.hasNature("fire");
		},
		forced: true,
		async content(event, trigger, player) {
			trigger.cancel();
		},
		ai: {
			nofire: true,
			effect: {
				target(card, player, target, current) {
					if (get.tag(card, "fireDamage")) {
						return "zeroplayertarget";
					}
				},
			},
		},
	},
	yingjian: {
		trigger: { player: "phaseZhunbeiBegin" },
		direct: true,
		audio: "qingyi",
		async content(event, trigger, player) {
			player.chooseUseTarget("###是否发动【影箭】？###视为使用一张没有距离限制的【杀】", { name: "sha" }, false, "nodistance").logSkill = "yingjian";
		},
		ai: {
			threaten(player, target) {
				return 1.6;
			},
		},
	},
};

export const translate = {
	yingjian: "影箭",
	yingjian_info: "准备阶段开始时，你可以视为使用一张无距离限制的【杀】。",
	shixin: "释衅",
	shixin_info: "锁定技，当你受到火属性伤害时，你防止此伤害。",
	sunru: "手杀孙茹",
	sunru_prefix: "手杀",
	"#shixin1": "释怀之戾气，化君之不悦。",
	"#shixin2": "星星之火，安能伤我？",
	"#sunru:die": "佑我江东，虽死无怨……",
};

export const characterTitle = {
	sunru: "出水青莲",
};

export const rank = "bm";

export const rarity = "junk";
