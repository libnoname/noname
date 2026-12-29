import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jd_sb_yuanshao: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["jdsbluanji", "jdsbxueyi"],
		isZhugong: true,
		dieAudios: ["sb_yuanshao"],
	},
};

export const skill = {
	//九鼎-高贵名门
	jdsbluanji: {
		audio: "sbluanji",
		inherit: "sbluanji",
		filter(event, player) {
			if (event.name === "chooseToUse") {
				return player.countCards("hs") > 1 && !player.hasSkill("jdsbluanji_used");
			}
			const evt = event.getParent(2);
			return evt.name === "wanjian" && evt.getParent().player === player && event.player !== player && event.player.countCards("h") > player.countCards("h") && player.countCards("h") < player.getHp();
		},
		async precontent(event, trigger, player) {
			player.addTempSkill("jdsbluanji_used", "phaseUseAfter");
		},
		subSkill: {
			used: {
				charlotte: true,
			},
		},
	},
	jdsbxueyi: {
		audio: "sbxueyi",
		trigger: {
			global: ["useCardAfter", "respondAfter"],
		},
		filter(event, player) {
			if (!event.respondTo) {
				return false;
			}
			if (player !== event.respondTo[0]) {
				return false;
			}
			return player.hasZhuSkill("jdsbxueyi") && event.player !== player && event.player.group === "qun";
		},
		zhuSkill: true,
		forced: true,
		logTarget: "player",
		async content(event, trigger, player) {
			for (const name of lib.phaseName) {
				const evt = _status.event.getParent(name);
				if (!evt || evt.name !== name) {
					continue;
				}
				trigger.player.addTempSkill(`${event.name}_ban`, `${name}After`);
				break;
			}
		},
		mod: {
			maxHandcard(player, num) {
				if (player.hasZhuSkill("jdsbxueyi")) {
					return num + 2 * game.countPlayer(current => player !== current && current.group === "qun");
				}
			},
		},
		subSkill: {
			ban: {
				charlotte: true,
				mark: true,
				mod: {
					cardEnabled2(card) {
						if (get.position(card) === "h") {
							return false;
						}
					},
				},
				intro: {
					content: "不能使用或打出手牌",
				},
			},
		},
	},
};

export const translate = {
	jd_sb_yuanshao: "九鼎袁绍",
	jd_sb_yuanshao_prefix: "九鼎",
	jdsbluanji: "乱击",
	jdsbluanji_info: "出牌阶段限一次，你可以将两张手牌当【万箭齐发】使用。手牌数大于你的其他角色打出【闪】响应你的【万箭齐发】后，若你的手牌数小于体力值，你摸一张牌。",
	jdsbxueyi: "血裔",
	jdsbxueyi_info: "主公技，锁定技，你的手牌上限+2X（X为其他群势力角色数）。当其他群势力角色使用或打出牌响应你使用的牌结算结束后，你令其此阶段不能使用或打出手牌。",
};

export const characterTitle = {
	jd_sb_yuanshao: "令出将行",
};

export const rank = "bp";

export const rarity = "rare";
