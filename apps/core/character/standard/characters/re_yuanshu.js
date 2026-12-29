import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_yuanshu: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["rewangzun", "retongji"],
	},
};

export const skill = {
	rewangzun: {
		trigger: { global: "phaseZhunbeiBegin" },
		forced: true,
		audio: "wangzun",
		filter(event, player) {
			return event.player.hp > player.hp;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			await player.draw();
			let zhu = false;
			const target = trigger.player;
			switch (get.mode()) {
				case "identity": {
					zhu = target.isZhu;
					break;
				}
				case "guozhan": {
					zhu = get.is.jun(target);
					break;
				}
				case "versus": {
					zhu = target.identity == "zhu";
					break;
				}
				case "doudizhu": {
					zhu = target == game.zhu;
					break;
				}
			}
			if (zhu) {
				await player.draw();
				target.addTempSkill("rewangzun2");
				target.addMark("rewangzun2", 1, false);
			}
		},
	},
	rewangzun2: {
		onremove: true,
		mod: {
			maxHandcard(player, num) {
				return num - player.countMark("rewangzun2");
			},
		},
		intro: { content: "手牌上限-#" },
	},
	retongji: {
		trigger: { global: "useCardToTarget" },
		logTarget: "target",
		audio: "tongji",
		filter(event, player) {
			return event.card.name === "sha" && event.player !== player && !event.targets.includes(player) && event.target.inRange(player) && event.target.hasCards("he");
		},
		async cost(event, trigger, player) {
			event.result = await trigger.target
				.chooseToDiscard({
					prompt: get.prompt("retongji", player),
					prompt2: `弃置一张牌，将${get.translation(trigger.card)}转移给${get.translation(player)}`,
					position: "he",
					chooseonly: true,
					ai(card) {
						if (!_status.event.check) {
							return -1;
						}
						return get.unuseful(card) + 9;
					},
				})
				.set(
					"check",
					(() => {
						if (trigger.target.hasCards("h", "shan")) {
							return -get.attitude(trigger.target, player);
						}
						if (get.attitude(trigger.target, player) < 5) {
							return 6 - get.attitude(trigger.target, player);
						}
						if (trigger.target.hp === 1 && !player.hasCards("h", "shan")) {
							return 10 - get.attitude(trigger.target, player);
						}
						if (trigger.target.hp === 2 && !player.hasCards("h", "shan")) {
							return 8 - get.attitude(trigger.target, player);
						}
						return -1;
					})() > 0
				)
				.forResult();
		},
		async content(event, trigger, player) {
			const evt = trigger.getParent();
			if (evt == null) {
				throw new ReferenceError("找不到触发【同疾】的使用牌事件");
			}
			await trigger.target.discard({
				cards: event.cards,
				discarder: trigger.target,
			});
			evt.triggeredTargets2.remove(trigger.target);
			evt.targets.remove(trigger.target);
			evt.targets.push(player);
		},
		ai: {
			neg: true,
		},
	},
};

export const translate = {
	re_yuanshu: "袁术",
	rewangzun: "妄尊",
	rewangzun2: "妄尊",
	rewangzun_info: "锁定技，一名其他角色的准备阶段开始时，若其体力值大于你，你摸一张牌。然后若其身份为主公/主帅/君主/地主且明置，则你摸一张牌，且其本回合的手牌上限-1。",
	retongji: "同疾",
	retongji_info: "攻击范围内包含你的角色成为【杀】的目标时，若你不是此【杀】的使用者或目标，其可弃置一张牌，然后将此【杀】转移给你。",
	"#re_yuanshu:die": "把玉玺，还给我……",
	"#wangzun1": "真命天子，八方拜服。",
	"#tongji1": "弑君之罪，当诛九族！",
	"#tongji2": "你，你这是反啦！",
};

export const characterTitle = {
	re_yuanshu: "野心渐增",
};

export const rank = "bm";

export const rarity = "rare";
