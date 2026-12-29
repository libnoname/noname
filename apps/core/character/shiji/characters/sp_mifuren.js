import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_mifuren: {
		sex: "female",
		group: "shu",
		hp: 3,
		skills: ["xinguixiu", "qingyu"],
		names: "糜|null",
	},
};

export const skill = {
	//糜夫人
	xinguixiu: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		forced: true,
		filter(event, player) {
			return player.hp % 2 === 1 || player.isDamaged();
		},
		async content(event, trigger, player) {
			if (player.hp % 2 === 1) {
				await player.draw();
				return;
			}
			await player.recover();
		},
	},
	qingyu: {
		audio: 3,
		dutySkill: true,
		locked: true,
		group: ["qingyu_achieve", "qingyu_fail", "qingyu_defend"],
		subSkill: {
			defend: {
				audio: "qingyu1.mp3",
				trigger: { player: "damageBegin2" },
				filter(event, player) {
					return player.countCards("he", card => lib.filter.cardDiscardable(card, player, "qingyu_defend")) > 1;
				},
				forced: true,
				async content(event, trigger, player) {
					trigger.cancel();
					await player.chooseToDiscard(2, "he", true);
				},
			},
			achieve: {
				audio: "qingyu3.mp3",
				trigger: { player: "phaseZhunbeiBegin" },
				forced: true,
				skillAnimation: true,
				animationColor: "fire",
				filter(event, player) {
					return player.isHealthy() && player.countCards("h") < game.roundNumber;
				},
				async content(event, trigger, player) {
					game.log(player, "成功完成使命");
					player.awakenSkill("qingyu");
					player.addSkills("xuancun");
				},
			},
			fail: {
				audio: "qingyu2.mp3",
				trigger: { player: "dying" },
				forced: true,
				async content(event, trigger, player) {
					game.log(player, "使命失败");
					player.awakenSkill("qingyu");
					await player.loseMaxHp();
					const targets = game.filterPlayer(current => current !== player);
					if (!targets.length) {
						return;
					}
					const result =
						targets.length > 1
							? await player
									.chooseTarget(`令一名其他角色获得${get.poptip("mbyongjue")}`, true, lib.filter.notMe)
									.set("ai", target => get.attitude(get.player(), target))
									.forResult()
							: {
									bool: true,
									targets: targets,
								};
					if (result?.bool && result.targets?.length) {
						const target = result.targets[0];
						player.line(target);
						await target.addSkills("mbyongjue");
					}
				},
			},
		},
		derivation: ["xuancun", "mbyongjue"],
	},
	xuancun: {
		audio: 2,
		trigger: { global: "phaseEnd" },
		filter(event, player) {
			return player !== event.player && player.countCards("h") < player.hp;
		},
		logTarget: "player",
		check(event, player) {
			return get.attitude(player, event.player) > 0;
		},
		prompt2(event, player) {
			return `令其摸${get.cnNumber(Math.min(2, player.hp - player.countCards("h")))}张牌`;
		},
		async content(event, trigger, player) {
			await trigger.player.draw(Math.min(2, player.hp - player.countCards("h")));
		},
	},
	mbyongjue: {
		audio: "yongjue",
		trigger: {
			global: "useCard",
		},
		filter(event, player) {
			if (event.player !== _status.currentPhase || event.card.name !== "sha") {
				return false;
			}
			return event.player.getHistory("useCard").indexOf(event) === 0;
		},
		forced: true,
		logTarget: "player",
		async content(event, trigger, player) {
			player
				.when({
					global: "useCardAfter",
				})
				.filter(evt => evt === trigger)
				.step(async (event, trigger, player) => {
					const cards = trigger.cards.filterInD("od");
					if (cards.length) {
						await player.gain(cards, "gain2");
					}
				});
		},
	},
};

export const translate = {
	sp_mifuren_prefix: "手杀",
	sp_mifuren: "手杀糜夫人",
	qingyu: "清玉",
	qingyu_info: `使命技，锁定技。①当你受到伤害时，你弃置两张牌，然后防止此伤害。②使命：准备阶段，若你的体力值等于体力上限且你的手牌数小于游戏轮数，则你获得${get.poptip("xuancun")}。③失败：当你进入濒死状态时，你减1点体力上限，令一名其他角色获得${get.poptip("mbyongjue")}。`,
	xuancun: "悬存",
	xuancun_info: "其他角色的回合结束时，若你的手牌数小于体力值，则你可以令其摸X张牌（X为你的体力值与手牌数之差且至多为2）。",
	mbyongjue: "勇决",
	mbyongjue_info: "锁定技，若一名角色于其回合内使用的首张牌为【杀】，你于此【杀】结算结束后获得之。",
	"#xinguixiu1": "身陷绝境，亦须秉端庄之姿。",
	"#xinguixiu2": "纵吾身罹乱，焉能隳节败名。",
	"#qingyu1": "大家之韵，不可失之。",
	"#qingyu2": "朱沉玉没，桂殒兰凋。",
	"#qingyu3": "冰清玉粹，岂可有污！",
	"#sp_mifuren:die": "妾命数已至，惟愿阿斗顺利归蜀……",
	"#xuancun1": "阿斗年幼，望子龙将军仔细！",
	"#xuancun2": "今得见将军，此儿有望生矣。",
};

export const characterTitle = {
	sp_mifuren: "乱世沉香",
};

export const rank = "bp";

export const rarity = "rare";
