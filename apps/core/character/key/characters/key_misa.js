import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_misa: {
		sex: "female",
		group: "key",
		hp: 3,
		skills: ["misa_yehuo", "misa_yusa", "dualside"],
		isUnseen: true,
		names: "黑羽|美砂",
	},
};

export const skill = {
	misa_yusa: {
		charlotte: true,
		trigger: { player: "misa_yehuoAfter" },
		filter(event, player) {
			return event.bool === true && !player.storage.dualside_over && Array.isArray(player.storage.dualside);
		},
		async content(event, trigger, player) {
			await player.turnOver();
		},
	},
	misa_yehuo: {
		charlotte: true,
		trigger: { global: "phaseDrawBegin1" },
		locked: true,
		line: { color: [236, 137, 52] },
		filter(event, player) {
			let target = event.player;
			return player.inRange(target) && player.countCards("he") >= get.distance(player, target);
		},
		async cost(event, trigger, player) {
			let next = player.chooseToDiscard("he", get.distance(player, trigger.player) || 1, get.prompt2(event.skill, trigger.player), "chooseonly");
			next.set("ai", card => {
				let val = _status.event.val;
				for (let i = 0; i < ui.selected.cards.length; i++) {
					val -= get.value(ui.selected.cards[i]);
				}
				return val - get.value(card);
			});
			next.set("val", -2 * get.attitude(player, trigger.player));
			event.result = await next.forResult();
		},
		logTarget: "player",
		async content(event, trigger, player) {
			await player.discard(event.cards);
			let result;
			if (trigger.numFixed) {
				result = { index: 0 };
			} else if (trigger.player.isIn()) {
				const name = get.translation(trigger.player);
				result = await player
					.chooseControl()
					.set("choiceList", ["对" + name + "造成1点火属性伤害", "令" + name + "此出牌阶段的额定摸牌数改为0"])
					.forResult();
			}
			if (result?.index == 0) {
				await trigger.player.damage("fire");
			}
			if (result?.index == 1) {
				trigger.changeToZero();
			}
		},
		ai: {
			fireAttack: true,
		},
	},
};

export const translate = {
	key_misa: "黑羽美砂",
	misa_yehuo: "业火",
	misa_yehuo_info: "一名角色的摸牌阶段开始时，若其在你的攻击范围内，你可以弃置X张牌并选择一项：①对其造成1点火属性伤害。②令其于此摸牌阶段放弃摸牌。（X为你与其的距离）",
	misa_yusa: "归魂",
	misa_yusa_info: `当你发动的${get.poptip("misa_yehuo")}结算完成后，你可以将武将牌翻面。`,
};

export const rank = "am";

export const rarity = "epic";
