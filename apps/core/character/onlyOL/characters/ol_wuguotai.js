import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_wuguotai: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["olganlu", "olbuyi"],
		names: "丁|null",
	},
};

export const skill = {
	//OL界吴国太
	olganlu: {
		enable: "phaseUse",
		usable: 1,
		audio: 2,
		selectTarget: 2,
		delay: 0,
		filterTarget(card, player, target) {
			if (target.isMin()) {
				return false;
			}
			if (ui.selected.targets.length == 0) {
				return true;
			}
			if (!ui.selected.targets[0].hasCards("e") && !target.hasCards("e")) {
				return false;
			}
			const num = Math.abs(ui.selected.targets[0].countCards("e") - target.countCards("e"));
			return player.getDamagedHp() >= num || player.countDiscardableCards(player, "h") >= num;
		},
		multitarget: true,
		multiline: true,
		async content(event, trigger, player) {
			//ol结算先弃牌再交换
			const { targets } = event;
			const num = Math.abs(targets[0].countCards("e") - targets[1].countCards("e"));
			if (player.getDamagedHp() < num && player.hasDiscardableCards(player, "h")) {
				await player.chooseToDiscard({ position: "h", selectCard: num, forced: true });
			}
			await targets[0].swapEquip(targets[1]);
			await game.delayx();
		},
	},
	olbuyi: {
		audio: 2,
		trigger: {
			global: "dying",
		},
		filter(event, player) {
			return event.player.hp <= 0 && event.player.countCards("he") > 0;
		},
		logTarget: "player",
		async cost(event, trigger, player) {
			const target = trigger.player;
			let check;
			if (trigger.player.isUnderControl(true, player)) {
				check = player.hasCard(card => {
					return get.type(card) != "basic";
				}, "he");
			} else {
				check = get.attitude(player, target) > 0;
			}
			event.result = await player
				.choosePlayerCard(target, get.prompt(event.name.slice(0, -5), target), "he")
				.set("ai", button => {
					if (!get.event().check) {
						return 0;
					}
					if (get.event().target.isUnderControl(true, get.player())) {
						if (get.type(button.link) != "basic") {
							return 10 - get.value(button.link);
						}
						return 0;
					} else {
						return Math.random();
					}
				})
				.set("check", check)
				.set("filterButton", button => {
					if (get.player() == get.event().target) {
						return lib.filter.cardDiscardable(button.link, get.player());
					}
					return true;
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = trigger.player;
			await player.showCards(event.cards, get.translation(player) + "对" + (player == target ? "自己" : get.translation(target)) + "发动了【补益】");
			if (get.type(event.cards[0]) != "basic") {
				await target.discard(event.cards[0]);
				await target.recover();
			}
		},
	},
};

export const translate = {
	ol_wuguotai: "OL界吴国太",
	ol_wuguotai_prefix: "OL界",
	olganlu: "甘露",
	olganlu_info: "出牌阶段限一次，你可以交换两名角色装备区内的牌，然后若你的已损失体力值小于X，你弃置X张手牌（X为交换前两者装备区牌数之差）。",
	olbuyi: "补益",
	olbuyi_info: "一名角色进入濒死状态时，你可展示其一张牌。若此牌不为基本牌，则其弃置此牌并回复1点体力。",
	"#olbuyi1": "今植桑芜，可荫来者。",
	"#olbuyi2": "补气凝神，百邪不侵。",
	"#olganlu1": "吾家有女，当择良婿。",
	"#olganlu2": "今见玄德，真佳婿也。",
	"#ol_wuguotai:die": "竖子，何以胞妹为饵乎？",
};

export const characterTitle = {
	ol_wuguotai: "武烈皇后",
};

export const rank = "bp";

export const rarity = "rare";
