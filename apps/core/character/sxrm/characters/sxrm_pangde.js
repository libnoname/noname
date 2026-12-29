import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sxrm_pangde: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["sxrmnuozhan"],
	},
};

export const skill = {
	//庞德
	sxrmnuozhan: {
		audio: 2,
		trigger: {
			player: "phaseZhunbeiBegin",
		},
		filter(event, player) {
			return game.hasPlayer(current => current != player);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), lib.filter.notMe)
				.set("ai", target => get.damageEffect(target, get.player(), get.player()))
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			while (target?.isIn()) {
				await player.draw();
				const names = get.inpileVCardList(info => {
					if (info[0] == "delay") {
						return false;
					}
					const card = new lib.element.VCard({ name: info[2], nature: info[3], isCard: true });
					return get.tag(card, "damage");
				});
				if (!names.length) {
					return;
				}
				const result = await target
					.chooseButton(["声明一种伤害类牌", [names, "vcard"]], true)
					.set("ai", button => {
						const { player, kuangtu } = get.event(),
							card = new lib.element.VCard({ name: button.link[2], nature: button.link[3], isCard: true });
						let eff = Math.max(get.effect(player, card, kuangtu, kuangtu), get.effect(kuangtu, card, player, kuangtu));
						return eff;
					})
					.set("kuangtu", player)
					.forResult();
				if (!result?.bool) {
					return;
				}
				const card = new lib.element.VCard({ name: result.links[0][2], nature: result.links[0][3], isCard: true });
				const targets = [player, target].filter(current => current.canUse(card, current == player ? target : player, false));
				if (!targets?.length) {
					return;
				}
				const result2 =
					targets.length > 1
						? await player
								.chooseTarget(
									`选择${get.translation(card)}的使用者`,
									(card, player, target) => {
										return get.event().canUse.includes(target);
									},
									true
								)
								.set("canUse", targets)
								.set("targetx", target)
								.set("willUse", card)
								.set("ai", target => {
									const { player, targetx, willUse } = get.event();
									if (target == player) {
										return get.effect(targetx, willUse, target, player);
									}
									return get.effect(player, willUse, target, player);
								})
								.forResult()
						: {
								bool: true,
								targets: targets,
							};
				if (!result2?.bool) {
					return;
				}
				const user = result2.targets[0],
					targetx = [player, target].remove(user)[0];
				const next = user.useCard(card, targetx);
				next.baseDamage ??= 1;
				next.baseDamage++;
				await next;
				if (
					next.targets?.length &&
					next.targets.some(current => {
						return current.hasHistory("damage", evt => evt.card == next.card);
					})
				) {
					break;
				}
				await user.loseHp();
				if (!player?.isIn() || !target?.isIn()) {
					return;
				}
				const { bool } = await player
					.chooseBool(`是否继续对${get.translation(target)}搦战？`)
					.set("choice", player.hp > 1)
					.forResult();
				if (!bool) {
					break;
				}
			}
		},
	},
};

export const translate = {
	sxrm_pangde: "慢庞德",
	sxrm_pangde_prefix: "慢",
	sxrmnuozhan: "搦战",
	sxrmnuozhan_info: "准备阶段，你可摸一张牌并令一名其他角色声明一个伤害类牌的牌名，然后你令你或其视为对对方使用此牌且伤害+1；若此牌未对目标造成伤害，使用者失去1点体力且你可以对相同角色重复此流程。",
};

export const characterTitle = {
	sxrm_pangde: "狂徒",
};

export const rank = "bm";

export const rarity = "rare";
