import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_zangba: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["twhanyu", "twhengjiang"],
		dieAudios: ["zangba"],
	},
};

export const skill = {
	twhanyu: {
		audio: 2,
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		forced: true,
		filter(event, player) {
			return event.name != "phase" || game.phaseNumber == 0;
		},
		async content(event, trigger, player) {
			const cards = [];
			const types = ["basic", "trick", "equip"];
			for (const type of types) {
				const card = get.cardPile2(card => {
					return get.type2(card, false) === type;
				});
				if (card) {
					cards.push(card);
				}
			}
			if (cards.length) {
				player.gain({ cards, animate: "gain2" });
			}
		},
	},
	twhengjiang: {
		audio: "hengjiang",
		trigger: { player: "useCardToPlayer" },
		filter(event, player) {
			return (
				!player.hasSkill("twhengjiang2") &&
				event.targets.length == 1 &&
				["basic", "trick"].includes(get.type(event.card, null, false)) &&
				player.isPhaseUsing() &&
				game.hasPlayer(function (current) {
					return player.inRange(current) && lib.filter.targetEnabled2(event.card, player, current);
				})
			);
		},
		prompt: "是否发动【横江】？",
		prompt2(event, player) {
			return "将" + get.translation(event.card) + "的目标改为" + get.translation(lib.skill.twhengjiang.logTarget(event, player));
		},
		logTarget(event, player) {
			return game
				.filterPlayer(function (current) {
					return player.inRange(current) && lib.filter.targetEnabled2(event.card, player, current);
				})
				.sortBySeat();
		},
		check(event, player) {
			var effect1 = get.effect(event.target, event.card, player, player);
			var effect2 = 0,
				targets = lib.skill.twhengjiang.logTarget(event, player);
			for (var i of targets) {
				effect2 += get.effect(i, event.card, player, player);
			}
			return effect2 > effect1;
		},
		async content(event, trigger, player) {
			const targets = lib.skill.twhengjiang.logTarget(trigger, player);
			trigger.targets.length = 0;
			trigger.targets.addArray(targets);
			trigger.getParent().triggeredTargets1.length = 0;
			trigger.getParent().twhengjiang_buffed = true;
			player.addTempSkill("twhengjiang2", "phaseUseAfter");
		},
	},
	twhengjiang2: {
		charlotte: true,
		trigger: { player: "useCardAfter" },
		forced: true,
		popup: false,
		sourceSkill: "twhengjiang",
		filter(event, player) {
			return (
				event.twhengjiang_buffed &&
				game.hasPlayer2(function (current) {
					return (
						current != player &&
						(current.hasHistory("useCard", function (evt) {
							return evt.respondTo && evt.respondTo[1] == event.card;
						}) ||
							current.hasHistory("respond", function (evt) {
								return evt.respondTo && evt.respondTo[1] == event.card;
							}))
					);
				})
			);
		},
		async content(event, trigger, player) {
			player.draw(
				game.countPlayer2(current => {
					return (
						current !== player &&
						(current.hasHistory("useCard", evt => {
							return evt.respondTo && evt.respondTo[1] === trigger.card;
						}) ||
							current.hasHistory("respond", evt => {
								return evt.respondTo && evt.respondTo[1] === trigger.card;
							}))
					);
				})
			);
		},
	},
};

export const translate = {
	tw_zangba: "TW臧霸",
	tw_zangba_prefix: "TW",
	twhanyu: "捍御",
	twhanyu_info: "锁定技，游戏开始时，你获得牌堆中的基本牌、锦囊牌和装备牌各一张。",
	twhengjiang: "横江",
	twhengjiang_info: "出牌阶段限一次，当你使用基本牌或普通锦囊牌指定唯一目标后，你可将此牌的目标改为攻击范围内的所有合法目标，然后你于此牌结算结束后摸X张牌（X为因响应此牌而使用或打出过牌的角色数）。",
	"#twhanyu1": "霸起泰山，称雄东方！",
	"#twhanyu2": "乱贼何惧，霸自可御之！",
};

export const characterTitle = {
	tw_zangba: "横行江陵",
};

export const rank = "bp";

export const rarity = "rare";
