import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zj_yaokehui: {
		sex: "male",
		group: "qun",
		hp: 5,
		skills: ["zj_qiangdu"],
	},
};

export const skill = {
	//姚柯回
	zj_qiangdu: {
		trigger: {
			global: "phaseUseBegin",
		},
		filter(event, player) {
			return event.player !== player;
		},
		check(event, player) {
			return get.attitude(player, event.player) > 0;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const target = trigger.player;
			await player.draw();
			if (!player.countCards("he")) {
				return;
			}
			await player.chooseToGive(target, "he", true);
			player
				.when({
					global: ["useCardAfter", "phaseAfter"],
				})
				.filter((evt, player) => {
					if (evt.name === "phase") {
						return true;
					}
					if (evt.targets?.length !== 1 || evt.player !== target) {
						return false;
					}
					return evt.card?.name === "sha" || get.type(evt.card) === "trick";
				})
				.step(async (event, trigger, player) => {
					if (trigger.name === "phase") {
						return;
					}
					const card = new lib.element.VCard({ name: trigger.card.name, nature: trigger.card.nature, isCard: true });
					if (player.hasUseTarget(card, false)) {
						trigger.targets.forEach(target => {
							target.prompt("羌督目标", "fire");
						});
						const result = await player
							.chooseUseTarget(card, "nodistance", false)
							.set("ai", target => {
								if (get.event().name === "chooseBool") {
									const { targets2, card, player, preTargets } = target;
									let eff = 0;
									targets2.forEach(target2 => {
										eff += get.effect(target2, card, player, player);
									});
									if (!targets2.containsSome(...preTargets)) {
										let losehp = get.effect(player, { name: "losehp" }, player, player);
										if (player.hp <= 1 && losehp < 0) {
											losehp *= 2;
										}
										eff += losehp;
									}
									return eff > 0;
								}
								const { player, _get_card: card } = get.event();
								const { preTargets } = get.event().getParent();
								let eff = get.effect(target, card, player, player);
								if (!preTargets?.includes(target) && !ui.selected.targets?.containsSome(...preTargets)) {
									eff += get.effect(player, { name: "losehp" }, player, player);
								}
								return eff;
							})
							.set("preTargets", trigger.targets)
							.forResult();
						if (result?.bool && !result.targets?.containsAll(...trigger.targets)) {
							await player.loseHp();
						}
					}
				});
		},
	},
};

export const translate = {
	zj_yaokehui: "姚柯回",
	zj_qiangdu: "羌督",
	zj_qiangdu_info: "其他角色的出牌阶段开始时，你可以摸一张牌并交给其一张牌，然后当其本回合首次使用指定唯一目标的【杀】或普通锦囊牌结算结算后，你可以无距离限制的视为使用此牌，然后若你未指定其指定的目标，你失去1点体力。",
};

export const characterTitle = {
	zj_yaokehui: "绥戎校尉",
};

export const rank = "bp";

export const rarity = "rare";
