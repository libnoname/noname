import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_caoxiong: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["stdwuwei", "stdleiruo"],
	},
};

export const skill = {
	//曹熊
	stdwuwei: {
		trigger: { player: "damageEnd" },
		filter(event, player) {
			return player.countCards("he", card => get.type(card, player) == "equip" && game.hasPlayer(target => target.canEquip(card, true)));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCardTarget({
					prompt: get.prompt2(event.skill),
					filterCard(card, player) {
						return get.type(card, player) == "equip";
					},
					filterTarget(card, player, target) {
						if (get.position(card) == "e" && target == player) {
							return false;
						}
						return target.canEquip(card, true);
					},
					position: "he",
					ai1(card) {
						return 6 - get.value(card);
					},
					ai2(target) {
						const card = ui.selected.cards[0],
							att = get.attitude(get.player(), target),
							range = target.getAttackRange(),
							cardrange = 1 - (get.info(card, false)?.distance?.attackFrom || 0);
						if (att <= 0 && cardrange > range) {
							return get.effect(target, { name: "guohe_copy2" }, get.player(), get.player());
						}
						return att * get.equipValue(card, target);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const card = event.cards[0],
				target = event.targets[0],
				range = target.getAttackRange();
			await target.equip(card);
			const num = target.getAttackRange() - range;
			if (num > 0 && target.countDiscardableCards(player, "he")) {
				await player.discardPlayerCard(target, "he", num, true);
			}
		},
	},
	stdleiruo: {
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			return game.hasPlayer(target => target != player && target.countGainableCards(player, "e"));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (card, player, target) => {
					return target != player && target.countGainableCards(player, "e");
				})
				.set("ai", target => {
					if (!get.player().hasShan()) {
						return false;
					}
					return get.effect(target, { name: "shunshou_copy2" }, get.player(), get.player());
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			await player.gainPlayerCard(target, "e", true);
			const card = get.autoViewAs({ name: "sha", isCard: true });
			if (target.canUse(card, player, false, false)) {
				const result = await target
					.chooseBool(`羸弱：是否视为对${get.translation(player)}使用一张无距离限制的【杀】`)
					.set("choice", get.effect(player, card, target, target) > 0)
					.forResult();
				if (result?.bool) {
					await target.useCard(card, player, false);
				}
			}
		},
	},
};

export const translate = {
	std_caoxiong: "标曹熊",
	std_caoxiong_prefix: "标",
	stdwuwei: "无为",
	stdleiruo: "羸弱",
	stdwuwei_info: "当你受到伤害后，你可以将一张装备牌置入一名角色的装备区内，然后你弃置其X张牌（X为其因此增加的攻击范围数）。",
	stdleiruo_info: "结束阶段，你可以获得一名其他角色装备区内的一张牌，然后其可以视为对你使用一张无距离限制的【杀】。",
};

export const characterTitle = {
	std_caoxiong: "萧怀侯",
};

export const rank = "bm";

export const rarity = "rare";
