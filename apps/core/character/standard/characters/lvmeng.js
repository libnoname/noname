import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	lvmeng: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["keji"],
	},
};

export const skill = {
	keji: {
		audio: 2,
		audioname: ["re_lvmeng", "sp_lvmeng"],
		trigger: { player: "phaseDiscardBefore" },
		frequent(event, player) {
			return player.needsToDiscard();
		},
		filter(event, player) {
			if (player.getHistory("skipped").includes("phaseUse")) {
				return true;
			}
			const history = player.getHistory("useCard").concat(player.getHistory("respond"));
			for (const evt of history) {
				if (evt.card.name === "sha" && evt.isPhaseUsing()) {
					return false;
				}
			}
			return true;
		},
		async content(event, trigger, player) {
			trigger.cancel();
		},
	},
};

export const translate = {
	lvmeng: "吕蒙",
	keji: "克己",
	keji_info: "弃牌阶段开始时，若你于本回合的出牌阶段内没有使用或打出过【杀】，则你可以跳过此阶段。",
	"#keji1": "不是不报，时候未到！",
	"#keji2": "留得青山在，不怕没柴烧！",
	"#lvmeng:die": "被看穿了吗……",
};

export const characterTitle = {
	lvmeng: "白衣渡江",
};

export const characterIntro = {
	lvmeng: "字子明，汝南富陂人。陈寿评曰：“吕蒙勇而有谋断，识军计，谲郝普，擒关羽，最其妙者。初虽轻果妄杀，终于克己，有国士之量，岂徒武将而已乎！”",
};

export const rank = "d";

export const rarity = "junk";
