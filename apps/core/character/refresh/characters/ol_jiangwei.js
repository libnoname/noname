import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_jiangwei: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["oltiaoxin", "olzhiji"],
	},
};

export const skill = {
	//界姜维
	oltiaoxin: {
		audio: "tiaoxin",
		audioname: ["sp_jiangwei", "xiahouba", "re_jiangwei", "gz_jiangwei", "ol_jiangwei"],
		enable: "phaseUse",
		usable(skill, player) {
			return 1 + (player.hasSkill(skill + "_rewrite", null, null, false) ? 1 : 0);
		},
		filter(event, player) {
			return game.hasPlayer(target => lib.skill.oltiaoxin.filterTarget(null, player, target));
		},
		filterTarget(card, player, target) {
			return target != player && target.inRange(player) && target.countCards("he") > 0;
		},
		async content(event, trigger, player) {
			const { target } = event;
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
			if (
				!result.bool ||
				!player.hasHistory("damage", evt => {
					return evt.getParent().type == "card" && evt.getParent(4) == event;
				})
			) {
				if (target.countDiscardableCards(player, "he") > 0) {
					await player.discardPlayerCard(target, "he", true).set("boolline", true);
				}
				player.addTempSkill(event.name + "_rewrite", "phaseUseEnd");
			}
		},
		ai: {
			order: 4,
			expose: 0.2,
			result: {
				target: -1,
				player(player, target) {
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
		subSkill: { rewrite: { charlotte: true } },
	},
	olzhiji: {
		skillAnimation: true,
		animationColor: "fire",
		audio: 2,
		juexingji: true,
		//priority:-10,
		derivation: "reguanxing",
		trigger: { player: ["phaseZhunbeiBegin", "phaseJieshuBegin"] },
		forced: true,
		filter(event, player) {
			return player.countCards("h") == 0;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			player.chooseDrawRecover(2, true);
			player.loseMaxHp();
			player.addSkills("reguanxing");
		},
	},
};

export const translate = {
	ol_jiangwei: "界姜维",
	ol_jiangwei_prefix: "界",
	oltiaoxin: "挑衅",
	oltiaoxin_info: "出牌阶段限一次，你可以选择一名攻击范围内包含你的角色。然后除非该角色对你使用一张【杀】且此【杀】对你造成伤害，否则你弃置其一张牌，然后将此技能于此出牌阶段内修改为出牌阶段限两次。",
	olzhiji: "志继",
	olzhiji_info: `觉醒技，准备阶段或结束阶段，若你没有手牌，你回复1点体力或摸两张牌，然后减1点体力上限，获得${get.poptip("reguanxing")}。`,
	"#olzhiji1": "丞相遗志，不死不休！",
	"#olzhiji2": "大业未成，矢志不渝！",
	"#ol_jiangwei:die": "星散流离……",
	"#tiaoxin_ol_jiangwei1": "会闻用师，观衅而动。",
	"#tiaoxin_ol_jiangwei2": "宜乘其衅会，以挑敌将。",
	"#guanxing_ol_jiangwei1": "星象相弦，此乃吉兆！",
	"#guanxing_ol_jiangwei2": "星之分野，各有所属。",
};

export const characterTitle = {
	ol_jiangwei: "声畅华夏",
};

export const rank = "bp";

export const rarity = "rare";
