import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_haruko: {
		sex: "female",
		group: "key",
		hp: 4,
		skills: ["haruko_haofang", "haruko_zhuishi"],
		names: "神尾|晴子",
	},
};

export const skill = {
	//神尾晴子
	haruko_haofang: {
		mod: {
			cardname(card, player, name) {
				if (lib.card[card.name].type == "delay") {
					return "wuzhong";
				}
			},
		},
		trigger: { player: "drawBefore" },
		forced: true,
		filter(event, player) {
			return event.getParent().name == "wuzhong";
		},
		async content(event, trigger, player) {
			trigger.num += 2;
		},
	},
	haruko_zhuishi: {
		trigger: { global: "phaseJudgeBegin" },
		filter(misuzu) {
			return misuzu.player.countCards("j") > 0;
		},
		check(event, player) {
			return get.attitude(player, event.player) > 1;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			await player.gain(trigger.player.getCards("j"), trigger.player, "give", "bySelf");
			if (player.hp > 1) {
				await player.loseHp();
			}
		},
	},
};

export const translate = {
	key_haruko: "神尾晴子",
	haruko_haofang: "豪放",
	haruko_haofang_info: "锁定技，你的延时锦囊牌视为【无中生有】。当你因执行【无中生有】的效果而摸牌时，你令摸牌数+2。",
	haruko_zhuishi: "追逝",
	haruko_zhuishi_info: "一名角色的判定阶段开始时，若其判定区内有牌，则你可以获得其判定区内的所有牌。若你的体力值大于1，你失去1点体力。",
};

export const rank = "b";

export const rarity = "epic";
