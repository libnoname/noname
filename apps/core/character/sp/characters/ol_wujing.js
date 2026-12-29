import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_wujing: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["heji", "olliubing"],
		dieAudios: ["wujing"],
	},
};

export const skill = {
	//OL吴景
	olliubing: {
		audio: "liubing",
		trigger: { player: "useCard1" },
		filter(event, player) {
			if (event.card.name != "sha" || !event.cards?.length) {
				return false;
			}
			return (
				player
					.getHistory("useCard", evt2 => {
						return evt2.card.name == "sha" && evt2.cards?.length;
					})
					.indexOf(event) == 0
			);
		},
		forced: true,
		async content(event, trigger, player) {
			trigger.card.suit = "diamond";
			trigger.card.color = "red";
			game.log(player, "将", trigger.card, "的花色改为", "#y♦");
		},
		group: "olliubing_gain",
		subSkill: {
			gain: {
				audio: "liubing",
				trigger: { global: "useCardAfter" },
				filter(event, player) {
					return event.player != player && event.card.isCard && event.card.name == "sha" && get.color(event.card) != "black" && event.cards.filterInD().length > 0 && event.player.isPhaseUsing() && !event.player.hasHistory("sourceDamage", evt => evt.card == event.card);
				},
				forced: true,
				logTarget: "player",
				async content(event, trigger, player) {
					player.gain({ cards: trigger.cards.filterInD(), animate: "gain2" });
				},
			},
		},
	},
};

export const translate = {
	ol_wujing: "OL吴景",
	ol_wujing_prefix: "OL",
	olliubing: "流兵",
	olliubing_info: "锁定技。①你每回合使用的第一张非虚拟【杀】的花色视为♦️。②其他角色于其出牌阶段使用非黑色【杀】结算结束后，若此【杀】未造成过伤害，你获得之。",
};

export const characterTitle = {
	ol_wujing: "助吴征战",
};

export const rank = "bp";

export const rarity = "rare";
