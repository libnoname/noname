import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_dengai: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["oltuntian", "olzaoxian"],
	},
};

export const skill = {
	oltuntian: {
		inherit: "tuntian",
		filter(event, player) {
			if (player == _status.currentPhase) {
				if (event.type != "discard") {
					return false;
				}
				var evt = event.getl(player);
				return (
					evt &&
					evt.cards2 &&
					evt.cards2.filter(function (i) {
						return get.name(i, evt.hs.includes(i) ? player : false) == "sha";
					}).length > 0
				);
			}
			if (event.name == "gain" && event.player == player) {
				return false;
			}
			var evt = event.getl(player);
			return evt && evt.cards2 && evt.cards2.length > 0;
		},
	},
	olzaoxian: {
		inherit: "zaoxian",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.loseMaxHp();
			player.addSkills("jixi");
			player.insertPhase();
		},
		ai: {
			combo: "oltuntian",
		},
	},
};

export const translate = {
	ol_dengai: "界邓艾",
	ol_dengai_prefix: "界",
	oltuntian: "屯田",
	olzaoxian: "凿险",
	oltuntian_info: "①当你于回合外失去牌后，或于回合内因弃置而失去【杀】后，你可以判定。若判定结果不为♥，则你将此牌置于你的武将牌上，称为“田”。②你计算与其他角色的距离时-X（X为你武将牌上“田”的数目）。",
	olzaoxian_info: `觉醒技，准备阶段，若你武将牌上至少拥有三张“田”，则你减1点体力上限，并获得技能${get.poptip("jixi")}。你于当前回合结束后进行一个额外的回合。`,
	"#oltuntian1": "兵农一体，以屯养战。",
	"#oltuntian2": "垦田南山，志在西川。",
	"#olzaoxian1": "良田厚土，足平蜀道之难！",
	"#olzaoxian2": "效仿五丁开川，赢粮直捣黄龙！",
	"#ol_dengai:die": "钟会！你为何害我！",
	"#jixi_ol_dengai1": "良田为济，神兵天降！",
	"#jixi_ol_dengai2": "明至剑阁，暗袭蜀都！",
};

export const characterTitle = {
	ol_dengai: "壮士解腕",
};

export const rank = "bm";

export const rarity = "rare";
