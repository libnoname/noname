import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xin_wuguotai: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["xinganlu", "xinbuyi"],
		names: "丁|null",
	},
};

export const skill = {
	xinganlu: {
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
			if (ui.selected.targets[0].countCards("e") == 0 && target.countCards("e") == 0) {
				return false;
			}
			return true;
		},
		multitarget: true,
		multiline: true,
		async content(event, trigger, player) {
			const targets = event.targets;

			// step 0
			await targets[0].swapEquip(targets[1]).forResult();

			// step 1
			await game.delayex().forResult();
			var num = Math.abs(targets[0].countCards("e") - targets[1].countCards("e"));
			if (num > player.getDamagedHp()) {
				await player.chooseToDiscard("h", 2, true).forResult();
			}
		},
		ai: {
			order: 10,
			expose: 0.2,
			threaten(player, target) {
				return 0.8 * Math.max(1 + target.maxHp - target.hp);
			},
			result: {
				target(player, target) {
					if (!ui.selected.targets.length) {
						return -get.value(target.getCards("e"), target);
					}
					var target2 = ui.selected.targets[0];
					var eff_target = get.value(target2.getCards("e"), target) - get.value(target.getCards("e"), target);
					if (get.sgn(eff_target) == get.sgn(-get.value(target2.getCards("e"), target2))) {
						return 0;
					}
					return eff_target;
				},
			},
		},
	},
	xinbuyi: {
		audio: 2,
		trigger: { global: "dying" },
		filter(event, player) {
			return event.player.countCards("h") > 0;
		},
		check(event, player) {
			return get.attitude(player, event.player) > 0;
		},
		async content(event, trigger, player) {
			let result;
			if (player == trigger.player) {
				result = await player
					.chooseCard("h", true)
					.set("ai", function (card) {
						if (get.type(card) != "basic") {
							return 100 - get.value(card);
						}
						return 0;
					})
					.forResult();
			} else {
				result = await player.choosePlayerCard("h", trigger.player, true).forResult();
			}
			var card = result.cards[0],
				target = trigger.player;
			player.showCards(card, get.translation(player) + "对" + (player == target ? "自己" : get.translation(target)) + "发动了【补益】");
			if (get.type(card, null, target) != "basic") {
				target.discard(card);
				target.recover();
				if (target.countCards("h") == 1) {
					target.draw();
				}
			}
		},
		logTarget: "player",
	},
};

export const translate = {
	xin_wuguotai: "界吴国太",
	xin_wuguotai_prefix: "界",
	xinganlu: "甘露",
	xinganlu_info: "出牌阶段限一次。你可以令两名角色交换装备区内的牌，然后若这两名角色装备区内牌数差的绝对值大于你已损失的体力值，则你弃置两张手牌。",
	xinbuyi: "补益",
	xinbuyi_info: "一名角色进入濒死状态时，你可展示其一张手牌。若此牌不为基本牌，则其弃置此牌并回复1点体力。若其以此法弃置的牌移动前为其的唯一一张手牌，则其摸一张牌。",
	"#xinganlu1": "纳采问名，而后交换文定。",
	"#xinganlu2": "兵戈相向，何如化戈为帛？",
	"#xinbuyi1": "有老身在，阁下勿忧。",
	"#xinbuyi2": "如此佳婿，谁敢伤之？",
	"#xin_wuguotai:die": "爱女已去，老身何存？",
};

export const characterTitle = {
	xin_wuguotai: "武烈皇后",
};

export const rank = "b";

export const rarity = "rare";
