import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_jiangwei: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["retiaoxin", "zhiji"],
	},
};

export const skill = {
	retiaoxin: {
		audio: "tiaoxin",
		audioname: ["sp_jiangwei", "xiahouba", "re_jiangwei"],
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return target != player && target.countCards("he");
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const result = await target
				.chooseToUse(
					function (card, player, event) {
						if (get.name(card) != "sha") {
							return false;
						}
						return lib.filter.filterCard.apply(this, arguments);
					},
					"挑衅：对" + get.translation(player) + "使用一张杀，或令其弃置你的一张牌"
				)
				.set("targetRequired", true)
				.set("complexSelect", true)
				.set("complexTarget", true)
				.set("filterTarget", function (card, player, target) {
					if (target != _status.event.sourcex && !ui.selected.targets.includes(_status.event.sourcex)) {
						return false;
					}
					return lib.filter.filterTarget.apply(this, arguments);
				})
				.set("sourcex", player)
				.forResult();
			if (result.bool == false && target.countCards("he") > 0) {
				await player.discardPlayerCard(target, "he", true);
			}
		},
		ai: {
			order: 4,
			expose: 0.2,
			result: {
				target: -1,
				player(player, target) {
					if (!target.canUse("sha", player)) {
						return 0;
					}
					if (target.countCards("h") == 0) {
						return 0;
					}
					if (target.countCards("h") == 1) {
						return -0.1;
					}
					if (player.hp <= 2) {
						return -2;
					}
					if (player.countCards("h", "shan") == 0) {
						return -1;
					}
					return -0.5;
				},
			},
			threaten: 1.1,
		},
	},
};

export const translate = {
	re_jiangwei: "手杀界姜维",
	re_jiangwei_prefix: "手杀界",
	retiaoxin: "挑衅",
	retiaoxin_info: "出牌阶段限一次，你可以指定一名有牌的其他角色，该角色需对你使用一张【杀】，否则你弃置其一张牌。",
	"#re_jiangwei:die": "可惜大计未成，吾已身陨……",
	"#tiaoxin_re_jiangwei1": "黄口竖子，何必上阵送命？",
	"#tiaoxin_re_jiangwei2": "汝如欲大败而归，则可进军一战！",
	"#zhiji_re_jiangwei1": "维定当奋身以复汉室。",
	"#zhiji_re_jiangwei2": "丞相之志，维必竭力而为。",
	"#guanxing_re_jiangwei1": "知天易则观之，逆天难亦行之。",
	"#guanxing_re_jiangwei2": "欲尽人事，亦先听天命。",
};

export const characterTitle = {
	re_jiangwei: "龙的衣钵",
};

export const rank = "b";

export const rarity = "epic";
