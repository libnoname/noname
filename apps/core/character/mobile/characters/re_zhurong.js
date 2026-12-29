import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_zhurong: {
		sex: "female",
		group: "shu",
		hp: 4,
		skills: ["juxiang", "relieren"],
		doubleGroup: ["shu", "qun"],
		names: "null|null",
	},
};

export const skill = {
	relieren: {
		audio: 2,
		audioname: ["boss_lvbu3"],
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			return event.card.name == "sha" && player.canCompare(event.target);
		},
		check(event, player) {
			return get.attitude(player, event.target) < 0;
		},
		//priority:5,
		async content(event, trigger, player) {
			const result = await player.chooseToCompare(trigger.target).set("clear", false).forResult();
			if (result.bool) {
				if (trigger.target.countGainableCards(player, "he")) {
					await player.gainPlayerCard(trigger.target, true, "he");
				}
				ui.clear();
			} else {
				const card1 = result.player;
				const card2 = result.target;
				if (get.position(card1) == "d") {
					await trigger.target.gain(card1, "gain2");
				}
				if (get.position(card2) == "d") {
					await player.gain(card2, "gain2");
				}
			}
		},
	},
};

export const translate = {
	re_zhurong: "手杀界祝融",
	re_zhurong_prefix: "手杀界",
	relieren: "烈刃",
	relieren_info: "当你使用【杀】指定目标后，你可以和目标角色进行拼点。若你赢，你获得其一张牌。若你没赢，你获得对方的拼点牌，其获得你的拼点牌。",
	"#relieren1": "有我手中飞刀在，何惧蜀军！",
	"#relieren2": "长矛，飞刀，烈火，都来吧！",
	"#re_zhurong:die": "这群汉人使诈……",
	"#juxiang1_re_zhurong1": "今日，就让这群汉人长长见识。",
	"#juxiang1_re_zhurong2": "我的大象，终于有了用武之地。",
};

export const characterTitle = {
	re_zhurong: "野性的女王",
};

export const rank = "bp";

export const rarity = "epic";
