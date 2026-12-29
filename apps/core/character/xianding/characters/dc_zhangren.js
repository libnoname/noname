import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_zhangren: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["dcchuanxin", "dcfengshi"],
		dieAudios: ["zhangren"],
	},
};

export const skill = {
	//张任
	dcchuanxin: {
		audio: "chuanxin",
		trigger: { source: "damageBegin2" },
		filter(event, player) {
			if (!player.isPhaseUsing()) {
				return false;
			}
			if (!event.card || !["sha", "juedou"].includes(event.card.name)) {
				return false;
			}
			const evt = event.getParent(2);
			return evt.name === "useCard" && evt.card?.name === event.card.name;
		},
		logTarget: "player",
		check(event, player) {
			const target = event.player;
			const bool = target.countDiscardableCards(target, "e") > 0;
			const goon = target.countDiscardableCards(target, "h") >= 2;
			const def = get.damageEffect(target, player, player);
			if (!bool && !goon) {
				return def < 0;
			}
			return (
				Math.min(
					def,
					...(() => {
						const list = [];
						if (bool) {
							list.push(get.effect(target, { name: "guohe_copy", position: "e" }, target, player) * Math.sqrt(target.countDiscardableCards(target, "e")) + get.effect(target, { name: "losehp" }, target, player));
						}
						if (goon) {
							list.push(get.effect(target, { name: "guohe_copy", position: "h" }, target, player) * Math.sqrt(Math.min(2, target.countDiscardableCards(target, "h"))));
						}
						return list;
					})()
				) > 0
			);
		},
		async content(event, trigger, player) {
			trigger.cancel();
			let result;
			const target = event.targets[0];
			const bool = target.countDiscardableCards(target, "e") > 0;
			const goon = target.countDiscardableCards(target, "h") >= 2;
			if (!bool && !goon) {
				return;
			}
			if (bool && goon) {
				result = await target
					.chooseControl()
					.set("choiceList", ["弃置装备区内的所有牌并失去1点体力", "弃置两张手牌，然后非锁定技本回合失效"])
					.set("ai", () => {
						const player = get.player();
						const bool = get.effect(player, { name: "guohe_copy", position: "e" }, player, player) * Math.sqrt(player.countDiscardableCards(player, "e")) + get.effect(player, { name: "losehp" }, player, player);
						const goon = get.effect(player, { name: "guohe_copy", position: "h" }, player, player) * Math.sqrt(Math.min(2, player.countDiscardableCards(player, "h")));
						return bool > goon ? 0 : 1;
					})
					.forResult();
			} else {
				result = { index: bool ? 0 : 1 };
			}
			if (result.index === 1) {
				await target.chooseToDiscard("h", 2, true);
				target.addTempSkill("fengyin");
			} else {
				await target.discard(trigger.player.getDiscardableCards(target, "e"));
				await target.loseHp();
			}
		},
	},
	dcfengshi: {
		audio: "zfengshi",
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			if (event.card.name !== "sha" || event.target.inRange(player)) {
				return false;
			}
			return event.target.getCards("e", card => ["equip2", "equip3"].includes(get.subtype(card))).length;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.choosePlayerCard("e", trigger.target, get.prompt2(event.skill, trigger.target))
				.set("filterButton", button => {
					return ["equip2", "equip3"].includes(get.subtype(button.link));
				})
				.set("ai", button => {
					if (get.attitude(get.player(), get.event().getTrigger().target) > 0) {
						return 0;
					}
					return get.value(button.link) + 1;
				})
				.forResult();
			event.result.targets = [trigger.target];
		},
		async content(event, trigger, player) {
			await event.targets[0].discard(event.cards);
		},
	},
};

export const translate = {
	dc_zhangren: "新杀张任",
	dc_zhangren_prefix: "新杀",
	dcchuanxin: "穿心",
	dcchuanxin_info: "当你于出牌阶段使用【杀】或【决斗】对一名角色造成伤害时，你可以防止此伤害，令其选择一项：1.弃置装备区里的所有牌，然后失去1点体力；2.弃置两张手牌，然后非锁定技失效直到回合结束。",
	dcfengshi: "锋矢",
	dcfengshi_info: "你使用【杀】指定目标后，若你不在其攻击范围内，你可以弃置该角色装备区里的一张防具或防御马。",
};

export const characterTitle = {
	dc_zhangren: "索命神射",
};

export const rank = "am";

export const rarity = "epic";
