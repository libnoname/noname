import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_chengong: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["remingce", "zhichi"],
	},
};

export const skill = {
	//十周年陈宫
	remingce: {
		enable: "phaseUse",
		usable: 1,
		audio: 2,
		position: "he",
		filterCard(card) {
			return get.name(card) == "sha" || get.type(card) == "equip";
		},
		filter(event, player) {
			return player.countCards("h", "sha") > 0 || player.countCards("he", { type: "equip" }) > 0;
		},
		check(card) {
			return 8 - get.value(card);
		},
		selectTarget: 2,
		multitarget: true,
		discard: false,
		lose: false,
		targetprompt: ["得到牌", "出杀目标"],
		filterTarget(card, player, target) {
			if (ui.selected.targets.length == 0) {
				return player != target;
			}
			return true;
		},
		delay: false,
		async content(event, trigger, player) {
			const { cards, targets } = event;
			await player.give(cards, targets[0], "visible");
			let result;
			if (!targets[0].canUse({ name: "sha", isCard: true }, targets[1], false, false)) {
				result = { control: "选项二" };
			} else {
				result = await targets[0]
					.chooseControl()
					.set("ai", function () {
						var player = _status.event.player,
							target = _status.event.target;
						return get.effect(target, { name: "sha", isCard: true }, player, player) > 0 ? 0 : 1;
					})
					.set("choiceList", ["视为对" + get.translation(targets[1]) + "使用一张【杀】，若此杀造成伤害则执行选项二", "你与" + get.translation(player) + "各摸一张牌"])
					.set("target", targets[1])
					.set("prompt", "对" + get.translation(targets[1]) + "使用一张杀，或摸一张牌")
					.forResult();
			}
			if (result?.control == "选项二") {
				await game.asyncDraw([player, targets[0]]);
				return;
			} else {
				await targets[0].useCard({ name: "sha", isCard: true }, targets[1]);
				if (
					targets[0].hasHistory("useCard", evt => {
						return evt.getParent() == event && targets[0].hasHistory("sourceDamage", evtx => evt.card == evtx.card);
					})
				) {
					await game.asyncDraw([player, targets[0]]);
				}
			}
		},
		ai: {
			result: {
				player(player) {
					var players = game.filterPlayer();
					for (var i = 0; i < players.length; i++) {
						if (players[i] != player && get.attitude(player, players[i]) > 1 && get.attitude(players[i], player) > 1) {
							return 1;
						}
					}
					return 0;
				},
				target(player, target) {
					if (ui.selected.targets.length) {
						return -0.1;
					}
					return 1;
				},
			},
			order: 8.5,
			expose: 0.2,
		},
	},
};

export const translate = {
	re_chengong: "界陈宫",
	re_chengong_prefix: "界",
	remingce: "明策",
	remingce_info: "出牌阶段限一次。你可以将一张【杀】或装备牌交给一名其他角色，其选择一项：1.视为对你选择的另一名角色使用一张【杀】，且若此牌造成伤害，则执行选项2；2.你与其各摸一张牌。",
	"#remingce1": "阁下若纳此谋，则大业可成也！",
	"#remingce2": "形势如此，将军可按计行事。",
	"#re_chengong:die": "一步迟，步步迟啊！",
	"#zhichi_re_chengong1": "不若先行退避，再做打算。",
	"#zhichi_re_chengong2": "敌势汹汹，不宜与其交锋。",
};

export const characterTitle = {
	re_chengong: "刚直壮烈",
};

export const rank = "bp";

export const rarity = "rare";
