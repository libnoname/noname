import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_dengzhi: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["jianliang", "weimeng"],
	},
};

export const skill = {
	//邓芝
	jianliang: {
		audio: 2,
		trigger: { player: "phaseDrawBegin2" },
		filter(event, player) {
			return !player.isMaxHandcard();
		},
		direct: true,
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget(get.prompt("jianliang"), "令至多两名角色各摸一张牌", [1, 2])
				.set("ai", target => {
					return Math.sqrt(5 - Math.min(4, target.countCards("h"))) * get.attitude(_status.event.player, target);
				})
				.forResult();
			if (result.bool) {
				const targets = result.targets.sortBySeat();
				player.logSkill("jianliang", targets);
				if (targets.length == 1) {
					await targets[0].draw();
				} else {
					await game.asyncDraw(targets);
				}
			}
			game.delayx();
		},
	},
	weimeng: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return game.hasPlayer(current => get.info("weimeng").filterTarget(null, player, current));
		},
		filterTarget(card, player, target) {
			return player.hp > 0 && target != player && target.countGainableCards(player, "h") > 0;
		},
		async content(event, trigger, player) {
			const { target } = event;
			if (!target.countGainableCards(player, "h") || player.hp <= 0) {
				return;
			}
			let result = await player.gainPlayerCard(target, "h", true, [1, player.hp]).forResult();
			if (result?.bool && target.isIn()) {
				const num = result.cards.length;
				const number1 = result.cards.reduce((num, card) => (num += get.number(card, player)), 0);
				event.number1 = number1;
				result = await player.chooseToGive(target, "he", true, `危盟：选择交给${get.translation(target)}${get.cnNumber(num)}张牌`, `（已得到牌的点数和：${number1}）`, num).forResult();
				if (result?.bool) {
					const number2 = result.cards.reduce((num, card) => (num += get.number(card, player)), 0);
					event.number2 = number2;
					if (number1 < number2) {
						await player.draw();
					} else if (number1 > number2) {
						await player.discardPlayerCard(target, true, "hej");
					}
				}
			}
		},
		ai: {
			order: 6,
			tag: {
				lose: 1,
				loseCard: 1,
				gain: 1,
			},
			result: {
				target(player, target) {
					return -Math.pow(Math.min(player.hp, target.countCards("h")), 2) / 4;
				},
			},
		},
	},
};

export const translate = {
	re_dengzhi: "邓芝",
	jianliang: "简亮",
	jianliang_info: "摸牌阶段开始时，若你的手牌数不为全场最多，则你可以令至多两名角色各摸一张牌。",
	weimeng: "危盟",
	weimeng_info: "出牌阶段限一次，你可以获得一名其他角色的至多X张手牌，然后交给其等量的牌（X为你的体力值）。若你给出的牌点数之和：大于得到的牌，则你摸一张牌；小于得到的牌，弃置该角色区域内的一张牌。",
	"#jianliang1": "岂曰少衣食，与君共袍泽！",
	"#jianliang2": "义士同心力，粮秣应期来！",
	"#weimeng1": "此礼献于友邦，共赴兴汉大业！",
	"#weimeng2": "吴有三江之守，何故委身侍魏？",
	"#re_dengzhi:die": "伯约啊，我帮不了你了……",
};

export const characterTitle = {
	re_dengzhi: "绝境的外交家",
};

export const rank = "bp";

export const rarity = "epic";
