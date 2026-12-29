import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_doruji: {
		sex: "female",
		group: "key",
		hp: 16,
		skills: ["doruji_feiqu"],
		names: "null|多鲁基",
	},
};

export const skill = {
	//多鲁基
	doruji_feiqu: {
		trigger: {
			player: "useCard",
			target: "useCardToTargeted",
		},
		forced: true,
		filter(event, player) {
			return event.card.name == "sha";
		},
		async content(event, trigger, player) {
			if (trigger.name == "useCard") {
				trigger.directHit.addArray(game.players);
			} else {
				trigger.directHit.add(player);
			}
		},
		ai: {
			halfneg: true,
			directHit_ai: true,
			skillTagFilter(player, tag, arg) {
				return arg.card.name == "sha";
			},
		},
		global: "doruji_feiqu_ai",
	},
	doruji_feiqu_ai: {
		ai: {
			directHit_ai: true,
			skillTagFilter(player, tag, arg) {
				return arg.card.name == "sha" && (arg.target.hasSkill("doruji_feiqu") || arg.target.hasSkill("godan_feiqu"));
			},
		},
	},
};

export const translate = {
	key_doruji: "多鲁基",
	doruji_feiqu: "肥躯",
	doruji_feiqu_info: "锁定技，当你使用【杀】时，或你成为【杀】的目标后，你令此【杀】不可被响应。",
};

export const rank = "b";

export const rarity = "rare";
