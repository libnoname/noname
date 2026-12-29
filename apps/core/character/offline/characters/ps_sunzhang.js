import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ps_sunzhang: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["pszimou", "pschangshi"],
		dieAudios: ["shichangshi"],
	},
};

export const skill = {
	// 孙璋
	pszimou: {
		audio: "scszimou",
		trigger: { player: "phaseUseBegin" },
		forced: true,
		logTarget: () => game.filterPlayer().sortBySeat(),
		async content(event, trigger, player) {
			for (const target of event.targets) {
				if (!target.isIn()) {
					continue;
				}
				if (target != player) {
					const result = !target.countCards("he")
						? { bool: false }
						: await target
								.chooseToGive(player, "he", `交给${get.translation(player)}一张牌，或弃置其一张牌并受到其造成的1点伤害`)
								.set("ai", card => {
									const { player, target } = get.event();
									if (get.damageEffect(player, target, player) + get.effect(target, { name: "guohe_copy2" }, player, player) > 0) {
										return 0;
									}
									return 6 - get.value(card);
								})
								.forResult();
					if (!result?.bool) {
						if (player.countDiscardableCards(target, "he")) {
							await target.discardPlayerCard(player, "he", true);
							await target.damage();
						}
					}
				} else if (player.countDiscardableCards(player, "he")) {
					await player.chooseToDiscard("he", true);
					await player.damage();
				}
			}
		},
	},
};

export const translate = {
	ps_sunzhang: "蛇孙璋",
	ps_sunzhang_prefix: "蛇",
	pszimou: "自谋",
	pszimou_info: "锁定技，出牌阶段开始时，你令所有角色选择一项：1.交给你一张牌；2.弃置你一张牌，然后受到你造成的1点伤害。",
};

export const characterTitle = {
	ps_sunzhang: "半身执礼",
};

export const rank = "c";

export const rarity = "rare";
