import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_simaliang: {
		sex: "male",
		group: "jin",
		hp: 3,
		maxHp: 4,
		skills: ["jsrgsheju", "jsrgzuwang"],
		names: "司马|亮",
	},
};

export const skill = {
	//司马亮
	jsrgsheju: {
		trigger: {
			player: "useCardToPlayered",
			target: "useCardToTargeted",
		},
		filter(event, player) {
			if (
				[event.player, event.target].some(target => {
					return !target?.isIn() || !target.countCards("h");
				})
			) {
				return false;
			}
			return event.card.name === "sha" && event.targets.length === 1;
		},
		forced: true,
		logTarget(event, player) {
			return event.player === player ? event.target : event.player;
		},
		async content(event, trigger, player) {
			await player.chooseToDebate({ list: [player, event.targets[0]] }).set("callback", async event => {
				const result = event.debateResult;
				if (result?.bool) {
					if (result.opinion === "black") {
						for (const i of result.targets) {
							await i.loseMaxHp();
						}
					} else if (result.black.length) {
						const targets = result.black.map(i => i[0]);
						if (targets.length == 1) {
							await targets[0].draw(2);
						} else {
							await game.asyncDraw(targets, 2);
							await game.delayx();
						}
					}
				}
			});
		},
	},
	jsrgzuwang: {
		trigger: { player: ["phaseZhunbeiBegin", "phaseJieshuBegin"] },
		filter(event, player) {
			return player.countCards("h") < player.maxHp;
		},
		forced: true,
		async content(event, trigger, player) {
			await player.drawTo(player.maxHp);
		},
	},
};

export const translate = {
	jsrg_simaliang: "兴司马亮",
	jsrg_simaliang_prefix: "兴",
	jsrgsheju: "慑惧",
	jsrgsheju_info: "锁定技，当你使用【杀】指定唯一目标后/成为【杀】的唯一目标后，你与目标角色/此牌使用者议事，若结果为黑色，则双方各减1点体力上限；否则意见为黑色的角色摸两张牌。",
	jsrgzuwang: "族望",
	jsrgzuwang_info: "锁定技，准备阶段和结束阶段，你将手牌数摸至体力上限。",
	jsrgzuwang_append: '<span style="font-family: yuanli">“公何不讨人而惧为人所讨！”——何勖</span>',
};

export const characterTitle = {
	jsrg_simaliang: "冲粹的蒲牢",
};

export const rank = "bp";

export const rarity = "rare";
