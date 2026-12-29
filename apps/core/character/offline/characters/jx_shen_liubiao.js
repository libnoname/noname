import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jx_shen_liubiao: {
		sex: "male",
		group: "shen",
		hp: 2,
		skills: ["jxxiongju", "jxfujing", "jxyongrong"],
		groupInGuozhan: "qun",
	},
};

export const skill = {
	//神刘表
	jxxiongju: {
		trigger: {
			global: ["phaseBefore", "gameDrawBegin"],
			player: "enterGame",
		},
		forced: true,
		filter(event, player) {
			if (event.name === "gameDraw") {
				return true;
			}
			return event.name !== "phase" || game.phaseNumber === 0;
		},
		async content(event, trigger, player) {
			if (trigger.name === "gameDraw") {
				const me = player;
				const numx = trigger.num;
				trigger.num = player => (player === me ? game.countGroup() : 0) + (typeof numx === "function" ? numx(player) : numx);
				return;
			}
			const cards = [];
			while (cards.length < 2) {
				const card = game.createCard2("jingxiangshengshi", "heart", 5);
				cards.push(card);
			}
			if (cards.length) {
				await player.gain(cards, "gain2");
			}
			const num = game.countGroup();
			await player.gainMaxHp(num);
			await player.recover(num);
		},
		mod: {
			maxHandcard(player, num) {
				return num + game.countGroup();
			},
		},
	},
	jxfujing: {
		trigger: {
			player: "phaseDrawBefore",
		},
		forced: true,
		async content(event, trigger, player) {
			trigger.cancel();
			const card = { name: "jingxiangshengshi", isCard: true };
			if (game.countPlayer(current => player.canUse(card, current)) < game.countGroup()) {
				return;
			}
			await player.chooseUseTarget(card, true);
			for (const target of game.players) {
				if (target.getHistory("gain", evt => evt.getParent(event.name) === event).length && target !== player) {
					target.addTempSkill("jxfujing_effect", "roundStart");
					target.markAuto("jxfujing_effect", player);
				}
			}
		},
		subSkill: {
			effect: {
				mark: true,
				intro: {
					content: "本轮下一次对$使用牌时须弃置一张牌",
				},
				onremove: true,
				trigger: {
					player: "useCardToPlayer",
				},
				filter(event, player) {
					return player.getStorage("jxfujing_effect").includes(event.target);
				},
				forced: true,
				charlotte: true,
				async content(event, trigger, player) {
					const target = trigger.target;
					if (player.countCards("he")) {
						await player.chooseToDiscard("he", true);
					}
					player.unmarkAuto("jxfujing_effect", [target]);
					if (!player.getStorage("jxfujing_effect").length) {
						player.removeSkill(event.name);
					}
				},
			},
		},
	},
	jxyongrong: {
		trigger: {
			source: "damageBegin1",
			player: "damageBegin3",
		},
		usable: 1,
		filter(event, player, name) {
			const target = name === "damageBegin1" ? event.player : event.source;
			return target && target.isIn() && target.countCards("h") < player.countCards("h");
		},
		async cost(event, trigger, player) {
			const target = event.triggername === "damageBegin1" ? trigger.player : trigger.source;
			const prompt2 = `交给其一张牌并令此伤害${event.triggername === "damageBegin1" ? "+" : "-"}1`;
			const result = await player
				.chooseCard(get.prompt(event.skill, target), prompt2, "he")
				.set("ai", card => {
					const eff = _status.event.eff;
					const isPlayer = _status.event.isPlayer;
					if ((isPlayer && eff < 0) || (!isPlayer && eff > 0)) {
						return 6 - get.value(card);
					}
					return 0;
				})
				.set("eff", get.damageEffect(trigger.player, trigger.source, player))
				.set("isPlayer", player === trigger.player)
				.forResult();
			event.result = {
				bool: result.bool,
				cards: result.cards,
				targets: [target],
			};
		},
		async content(event, trigger, player) {
			await player.give(event.cards, event.targets[0]);
			if (event.triggername === "damageBegin1") {
				trigger.num++;
			} else {
				trigger.num--;
			}
		},
	},
};

export const translate = {
	jx_shen_liubiao: "荆神刘表",
	jx_shen_liubiao_prefix: "荆神",
	jxxiongju: "雄踞",
	jxxiongju_info: `锁定技，游戏开始时，你从游戏外获得两张${get.poptip("jingxiangshengshi")}，然后增加X点体力上限并恢复等量体力；你的手牌上限和起始手牌+X（X为场上势力数）。`,
	jxfujing: "富荆",
	jxfujing_info: `锁定技，摸牌阶段开始前，你跳过此阶段并视为使用一张${get.poptip("jingxiangshengshi")}；以此法获得牌的其他角色本轮首次对你使用牌时需弃置一张牌。`,
	jxyongrong: "雍容",
	jxyongrong_info: "每回合限一次，你造成/受到伤害时，若受伤角色/伤害来源的手牌数小于你，你可以交给其一张牌令此伤害+1/-1。",
};

export const characterTitle = {
	jx_shen_liubiao: "称雄荆襄",
};

export const rank = "ap";

export const rarity = "epic";
