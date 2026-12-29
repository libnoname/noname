import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	pe_jun_sunce: {
		sex: "male",
		group: "wu",
		hp: 4,
		isZhugong: true,
		skills: ["jun_jiang", "jun_zhiyang", "zhiba"],
		dieAudios: ["sb_sunce"],
	},
};

export const skill = {
	//君孙策
	jun_jiang: {
		audio: "sbjiang",
		trigger: {
			player: "useCard",
		},
		filter(event, player) {
			return get.color(event.card) === "red";
		},
		frequent: true,
		async content(event, trigger, player) {
			await player.draw();
		},
	},
	jun_zhiyang: {
		audio: ["yingyang1.mp3", "yingyang2.mp3"],
		trigger: {
			player: "damageEnd",
		},
		filter(event, player) {
			return event.source?.canCompare(player);
		},
		logTarget: "source",
		async content(event, trigger, player) {
			await trigger.source.useSkill("zhiba_global", [player]);
			await trigger.source.useSkill("zhiba_global", [player]);
		},
		derivation: ["zhiba"],
		group: "jun_zhiyang_number",
		subSkill: {
			number: {
				audio: "jun_zhiyang",
				trigger: {
					player: "compare",
					target: "compare",
				},
				filter(event, player) {
					if (event.player === player) {
						return !event.iwhile && get.color(event.card1) === "red";
					}
					return get.color(event.card2) === "red";
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					game.log(player, "拼点牌点数视为", "#yK");
					if (player === trigger.player) {
						trigger.num1 = 13;
					} else {
						trigger.num2 = 13;
					}
				},
			},
		},
	},
};

export const translate = {
	pe_jun_sunce: "君孙策",
	pe_jun_sunce_prefix: "君",
	jun_jiang: "激昂",
	jun_jiang_info: "你使用红色牌时，摸一张牌。",
	jun_zhiyang: "志扬",
	jun_zhiyang_info: `你的红色拼点牌视为K；你受到伤害后，可以令伤害来源对你发动两次${get.poptip("zhiba")}。`,
	"#yingyang1": "此战，我必取胜！",
	"#yingyang2": "相斗之趣，吾常胜之！",
};

export const characterTitle = {
	pe_jun_sunce: "虎踞江东",
};

export const rank = "a";

export const rarity = "epic";
