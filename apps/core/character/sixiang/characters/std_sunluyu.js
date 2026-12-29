import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_sunluyu: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["stdmumu", "stdmeibu"],
	},
};

export const skill = {
	//孙鲁育
	stdmumu: {
		audio: "mumu",
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return player.countDiscardableCards(player, "h");
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseToDiscard(get.prompt2(event.skill), "h")
				.set("ai", card => {
					if (get.event().goon) {
						return 6 - get.value(card);
					}
					return 0;
				})
				.set("goon", player.canMoveCard(true, true))
				.forResult();
		},
		async content(event, trigger, player) {
			if (player.canMoveCard(null, true)) {
				await player.moveCard().set("nojudge", true);
			}
		},
	},
	stdmeibu: {
		audio: "meibu",
		trigger: { global: "useCard" },
		filter(event, player) {
			return event.player.countDiscardableCards(event.player, "h") && event.player.getEquips(1).length && event.card?.name == "sha";
		},
		logTarget: "player",
		check: (event, player) => get.attitude(player, event.player) < 0,
		async content(event, trigger, player) {
			const { player: target } = trigger;
			if (target.countDiscardableCards(target, "h")) {
				await target.chooseToDiscard("h", true);
			}
		},
	},
};

export const translate = {
	std_sunluyu: "标孙鲁育",
	std_sunluyu_prefix: "标",
	stdmumu: "穆穆",
	stdmumu_info: "准备阶段，你可以弃置一张手牌，然后移动场上一张装备牌。",
	stdmeibu: "魅步",
	stdmeibu_info: "装备着武器牌的角色使用【杀】时，你可以令其弃置一张手牌。",
};

export const characterTitle = {
	std_sunluyu: "沅茝香兰",
};

export const rank = "b";

export const rarity = "rare";
