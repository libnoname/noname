import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yujin_yujin: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["decadezhenjun"],
		dieAudios: ["xin_yujin.mp3"],
	},
};

export const skill = {
	//新于禁
	decadezhenjun: {
		audio: 2,
		trigger: {
			player: ["phaseZhunbeiBegin", "phaseJieshuBegin"],
		},
		filter(event, player) {
			return game.hasPlayer(function (current) {
				return current.countDiscardableCards(player, "he") > 0;
			});
		},
		direct: true,
		async content(event, trigger, player) {
			const chooseResult = await player
				.chooseTarget(get.prompt2("decadezhenjun"), function (card, player, target) {
					return target.countDiscardableCards(player, "he") > 0;
				})
				.set("ai", function (target) {
					const player = get.player();
					return -get.attitude(player, target) * (target.countDiscardableCards(player, "e") + 1);
				})
				.forResult();
			if (!chooseResult.bool) return;
			const target = chooseResult.targets[0];
			const num = Math.min(Math.max(target.countCards("h") - target.hp, 1), target.countDiscardableCards(player, "he"));
			player.logSkill("decadezhenjun", target);
			const discardResult = await player.discardPlayerCard(num, target, true, "allowChooseAll").forResult();
			if (discardResult.cards && discardResult.cards.length) {
				for (let i = 0; i < discardResult.cards.length; i++) {
					if (get.type(discardResult.cards[i]) == "equip") {
						return;
					}
				}
				const cardNum = discardResult.cards.length;
				if (cardNum > 0) {
					const prompt = "弃置一张牌，或令" + get.translation(target) + "摸" + get.cnNumber(cardNum) + "张牌";
					const result = await player
						.chooseToDiscard(prompt, "he")
						.set("ai", function (card) {
							return 7 - get.value(card);
						})
						.forResult();
					if (!result.bool) {
						target.draw(cardNum);
					}
				}
			}
		},
	},
};

export const translate = {
	yujin_yujin: "界于禁",
	yujin_yujin_prefix: "界",
	decadezhenjun: "镇军",
	decadezhenjun_info: "准备阶段或结束阶段，你可以弃置一名角色X张牌（X为其手牌数减体力值且至少为1），若其中没有装备牌，你选择一项：1.你弃一张牌；2.该角色摸等量的牌。",
	"#decadezhenjun1": "奉令无犯，当敌制决！",
	"#decadezhenjun2": "质中性一，守执节义，自当无坚不陷。",
	"#yujin_yujin:die": "如今临危处难，却负丞相三十年之赏识，唉……",
};

export const characterTitle = {
	yujin_yujin: "讨暴坚垒",
};

export const rank = "bp";

export const rarity = "rare";
