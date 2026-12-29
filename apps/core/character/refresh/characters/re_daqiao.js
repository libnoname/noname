import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_daqiao: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["reguose", "liuli"],
		names: "桥|null",
	},
};

export const skill = {
	reguose: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		discard: false,
		lose: false,
		delay: false,
		filter(event, player) {
			return player.countCards("hes", { suit: "diamond" }) > 0;
		},
		position: "hes",
		filterCard: { suit: "diamond" },
		filterTarget(card, player, target) {
			if (get.position(ui.selected.cards[0]) != "s" && lib.filter.cardDiscardable(ui.selected.cards[0], player, "reguose") && target.hasJudge("lebu")) {
				return true;
			}
			if (player == target) {
				return false;
			}
			if (!game.checkMod(ui.selected.cards[0], player, "unchanged", "cardEnabled2", player)) {
				return false;
			}
			return player.canUse({ name: "lebu", cards: ui.selected.cards }, target);
		},
		check(card) {
			return 7 - get.value(card);
		},
		async content(event, trigger, player) {
			const { target } = event;
			if (event.target.hasJudge("lebu")) {
				await player.discard(event.cards);
				await target.discard(event.target.getJudge("lebu"));
			} else {
				await player.useCard({ name: "lebu" }, event.target, event.cards).set("audio", false);
			}
			await player.draw();
		},
		ai: {
			result: {
				target(player, target) {
					if (target.hasJudge("lebu")) {
						return -get.effect(target, { name: "lebu" }, player, target);
					}
					return get.effect(target, { name: "lebu" }, player, target);
				},
			},
			order: 9,
		},
	},
};

export const translate = {
	re_daqiao: "界大乔",
	re_daqiao_prefix: "界",
	reguose: "国色",
	reguose_info: "出牌阶段限一次，你可以选择一项：将一张方片花色牌当做【乐不思蜀】使用；或弃置一张方片花色牌并弃置场上的一张【乐不思蜀】。选择完成后，你摸一张牌。",
	"#reguose1": "旅途劳顿，请下马休整吧~",
	"#reguose2": "还没到休息的时候！",
	"#re_daqiao:die": "伯符，再也没人能欺负我了……",
	"#liuli_re_daqiao1": "伯符不在身边，我要自己保重！",
	"#liuli_re_daqiao2": "帮帮人家嘛~",
};

export const characterTitle = {
	re_daqiao: "虹彩流离",
};

export const rank = "b";

export const rarity = "rare";
