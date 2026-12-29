import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	clan_wuqiao: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["clanqiajue", "clanmuyin"],
		clans: ["陈留吴氏"],
		groupBorder: "jin",
	},
};

export const skill = {
	//族吴乔
	clanqiajue: {
		audio: 2,
		trigger: { player: "phaseDrawBegin" },
		filter(event, player) {
			return (
				player.countCards("he", card => {
					if (_status.connectMode && get.position(card) == "h") {
						return true;
					}
					return get.color(card, player) == "black" && lib.filter.cardDiscardable(card, player);
				}) > 0
			);
		},
		direct: true,
		async content(event, trigger, player) {
			const { bool } = await player
				.chooseToDiscard((card, player) => {
					return get.color(card, player) == "black" && lib.filter.cardDiscardable(card, player);
				}, "he")
				.set("prompt", "当前手牌点数和为" + player.getCards("h").reduce((sum, card) => sum + get.number(card), 0) + "，" + get.prompt("clanqiajue"))
				.set("prompt2", lib.translate.clanqiajue_info.slice(lib.translate.clanqiajue_info.indexOf("弃置")).slice(0, -1))
				.set("ai", card => {
					const player = get.event().player,
						goon = get.position(card) == "h";
					let num = player.getCards("h").reduce((sum, card) => sum + get.number(card), 0);
					if (num - (goon ? get.number(card) : 0) > 30) {
						return 0;
					}
					return goon ? get.number(card) : 1 / (get.value(card) || 0.5);
				})
				.set("logSkill", "clanqiajue")
				.forResult();
			if (bool) {
				player
					.when({
						player: ["phaseDrawEnd", "phaseDrawCancelled", "phaseUseSkipped"],
					})
					.filter(evt => evt == trigger)
					.step(async (event, trigger, player) => {
						const cards = player.getCards("h"),
							num = cards.reduce((sum, card) => sum + get.number(card), 0);
						if (cards.length) {
							player.showCards(cards, get.translation(player) + "【跒倔】展示");
						}
						if (num > 30) {
							player.popup("杯具");
							lib.skill.chenliuwushi.change(player, -2);
						} else {
							player.popup("洗具");
							const evt = trigger.getParent("phase", true, true);
							if (evt?.phaseList) {
								evt.phaseList.splice(evt.num + 1, 0, "phaseDraw|clanqiajue");
							}
						}
					});
			}
		},
	},
};

export const translate = {
	clan_wuqiao_prefix: "族",
	clan_wuqiao: "族吴乔",
	clanqiajue: "跒倔",
	clanqiajue_info: "摸牌阶段开始时，你可以弃置一张黑色牌。若如此做，此阶段结束时，你展示手牌，若这些牌的点数和大于30，你的手牌上限-2，否则你执行一个额外的摸牌阶段。",
	"#clanqiajue1": "汉旗未复，此生不居檐下。",
	"#clanqiajue2": "蜀川大好，皆可为家。",
	"#clan_wuqiao:die": "蜀川万里，孤身伶仃……",
	"#clanmuyin_clan_wuqiao1": "生继汉泽于身，死效忠义于行。",
	"#clanmuyin_clan_wuqiao2": "吾祖彰汉室之荣，今子孙未敢忘。",
};

export const characterTitle = {
	clan_wuqiao: "孤节卅岁",
};

export const rank = "c";

export const rarity = "rare";
