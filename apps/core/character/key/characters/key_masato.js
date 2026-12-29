import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_masato: {
		sex: "male",
		group: "key",
		hp: 4,
		maxHp: 8,
		skills: ["masato_baoquan"],
		names: "井之原|真人",
	},
};

export const skill = {
	//井之原真人
	masato_baoquan: {
		trigger: { source: "damageBefore" },
		forced: true,
		async content(event, trigger, player) {
			const result = await player
				.chooseControl("防止伤害", "增加伤害")
				.set("prompt", "暴拳：防止即将对" + get.translation(trigger.player) + "造成的伤害，或失去1点体力上限并令此伤害+2")
				.set("choice", get.attitude(player, trigger.player) >= 0 ? 0 : 1)
				.set("ai", () => {
					return _status.event.choice;
				})
				.forResult();
			if (result.control == "增加伤害") {
				await player.loseMaxHp();
				trigger.num += 2;
			} else {
				trigger.cancel();
			}
		},
		ai: {
			effect: {
				player(card, player, target) {
					if (target && get.attitude(player, target) > 0 && get.tag(card, "damage")) {
						return "zeroplayertarget";
					}
				},
			},
		},
	},
};

export const translate = {
	key_masato: "井之原真人",
	masato_baoquan: "暴拳",
	masato_baoquan_info: "锁定技，当你即将造成伤害时，你选择一项：1.令此伤害+2并减1点体力上限。2.防止此伤害。",
};

export const rank = "am";

export const rarity = "legend";
