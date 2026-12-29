import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	wn_shen_xuzhu: {
		sex: "male",
		group: "shen",
		hp: 5,
		skills: ["wn_zhuanzhan", "wn_huwei"],
		groupInGuozhan: "wei",
	},
};

export const skill = {
	//渭南神许褚
	wn_zhuanzhan: {
		trigger: {
			global: "phaseZhunbeiBegin",
		},
		filter(event, player) {
			if (event.player === player || !player.hasEnabledSlot()) {
				return false;
			}
			const card = new lib.element.VCard({ name: "juedou", isCard: true });
			return player.canUse(card, event.player);
		},
		async cost(event, trigger, player) {
			const list = [];
			for (let i = 1; i <= 5; i++) {
				const slot = `equip${i}`;
				if (player.hasEnabledSlot(slot)) {
					list.push(`equip${i}`);
				}
			}
			list.push("cancel2");
			let bool = "cancel2";
			const card = new lib.element.VCard({ name: "juedou", isCard: true });
			if (get.effect(trigger.player, card, player, player) > 0) {
				bool = list.filter(i => i !== "cancel2").randomGet();
			}
			const result = await player
				.chooseControl(list)
				.set("prompt", get.prompt2(event.skill))
				.set("ai", () => get.event().bool)
				.set("bool", bool)
				.forResult();
			event.result = {
				bool: result.control !== "cancel2",
				targets: [trigger.player],
				cost_data: result.control,
			};
		},
		async content(event, trigger, player) {
			const slot = event.cost_data;
			await player.disableEquip([slot]);
			const card = new lib.element.VCard({ name: "juedou", isCard: true });
			if (player.canUse(card, trigger.player)) {
				await player.useCard(card, trigger.player);
			}
		},
	},
	wn_huwei: {
		trigger: {
			player: "phaseDrawBegin2",
		},
		forced: true,
		filter(event, player) {
			let list = Array.from({ length: 13 }).map((_, i) => `equip${parseFloat(i + 1)}`);
			list = list.filter(i => player.hasDisabledSlot(i));
			return !event.numFixed && list.length;
		},
		async content(event, trigger, player) {
			const list = Array.from({ length: 13 }).map((_, i) => `equip${parseFloat(i + 1)}`);
			const num = list.reduce((sum, slot) => sum + player.countDisabledSlot(slot), 0);
			trigger.num += num;
		},
	},
};

export const translate = {
	wn_shen_xuzhu: "渭南神许褚",
	wn_shen_xuzhu_prefix: "渭南神",
	wn_zhuanzhan: "转战",
	wn_zhuanzhan_info: "其他角色的准备阶段，你可以废除一个装备栏并视为对其使用一张【决斗】。",
	wn_huwei: "虎威",
	wn_huwei_info: "锁定技，摸牌阶段你多摸X张牌（X为你已废除的装备栏数）。",
};

export const characterTitle = {
	wn_shen_xuzhu: "咆虎熔兵",
};

export const rank = "ap";

export const rarity = "epic";
