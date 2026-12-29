import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_jsp_guanyu: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["wusheng", "twdanji"],
		dieAudios: ["jsp_guanyu"],
		tempname: ["jsp_guanyu"],
	},
};

export const skill = {
	//魏关羽
	twdanji: {
		derivation: ["mashu", "nuzhan"],
		audio: "danji",
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			const zhu = get.zhu(player);
			if (zhu?.isZhu && (lib.translate[zhu.name].includes("刘备") || (zhu.name2 && lib.translate[zhu.name2].includes("刘备")))) {
				return false;
			}
			return player.countCards("h") > player.hp;
		},
		forced: true,
		juexingji: true,
		skillAnimation: true,
		animationColor: "water",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.loseMaxHp();
			await player.addSkills(["mashu", "nuzhan"]);
			player.addSkill("twdanji_effect");
		},
		subSkill: {
			effect: {
				charlotte: true,
				mark: true,
				intro: { content: "每回合首次使用转化【杀】结算结束后摸一张牌" },
				audio: "danji",
				trigger: { player: "useCardAfter" },
				filter(event, player) {
					return player.getHistory("useCard", evt => evt.card.name === "sha" && evt.cards && evt.cards.length && !event.card.isCard).indexOf(event) === 0;
				},
				forced: true,
				async content(event, trigger, player) {
					await player.draw();
				},
			},
		},
	},
};

export const translate = {
	tw_jsp_guanyu: "TW关羽",
	tw_jsp_guanyu_prefix: "TW",
	twdanji: "单骑",
	twdanji_info: `觉醒技，准备阶段，若你的手牌数大于你的体力值且本局游戏的主公不为刘备，你减1点体力上限，然后获得${get.poptip("mashu")}和${get.poptip("nuzhan")}，且本局游戏中你每回合使用的第一张转化【杀】结算完毕后，你摸一张牌。`,
};

export const characterTitle = {
	tw_jsp_guanyu: "单骑千里",
};

export const rank = "b";

export const rarity = "rare";
