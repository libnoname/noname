import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	hm_fuyun: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["hm_shuiqu", "hm_yure"],
	},
};

export const skill = {
	//浮云
	hm_shuiqu: {
		trigger: { global: "phaseDiscardBegin" },
		forced: true,
		filter(event, player) {
			const hs = player.getCards("h");
			if (!hs.length) {
				return false;
			}
			return hs.every(card => lib.filter.cardDiscardable(card, player, "hm_shuiqu"));
		},
		async content(event, trigger, player) {
			await player.chooseToDiscard(true, "h", player.countCards("h"));
			let result;
			if (player.isDamaged()) {
				result = await player
					.chooseControl("baonue_hp", "baonue_maxHp", (event, player) => {
						if (player.hp === player.maxHp) {
							return "baonue_maxHp";
						}
						if (player.hp < player.maxHp - 1 || player.hp <= 2) {
							return "baonue_hp";
						}
						return "baonue_hp";
					})
					.set("prompt", "随去：回复1点体力或加1点体力上限")
					.forResult();
			} else {
				result = { control: "baonue_maxHp" };
			}
			if (!result?.control) {
				return;
			}
			if (result.control === "baonue_hp") {
				await player.recover();
			} else {
				await player.gainMaxHp();
			}
		},
	},
	hm_yure: {
		limited: true,
		trigger: {
			player: "loseAfter",
			global: "loseAsyncAfter",
		},
		filter(event, player) {
			if (event.type !== "discard" || event.getlx === false || !game.hasPlayer(current => player !== current)) {
				return false;
			}
			return event.getl?.(player)?.cards2?.someInD("d");
		},
		async cost(event, trigger, player) {
			const cards = trigger.getl(player).cards2.filterInD("d");
			event.result = await player
				.chooseTarget(lib.filter.notMe, get.prompt(event.skill), `将${get.translation(cards)}交给一名其他角色`)
				.set("ai", target => {
					const { player, cards } = get.event();
					if (cards.length < 3) {
						return 0;
					}
					let att = get.attitude(player, target);
					if (att < 3) {
						return 0;
					}
					if (target.hasSkillTag("nogain")) {
						att /= 10;
					}
					if (target.hasJudge("lebu")) {
						att /= 5;
					}
					if (target.hasSha() && cards.some(card => card.name === "sha")) {
						att /= 5;
					}
					if (target.needsToDiscard(1) && cards.some(card => card.name === "wuxie")) {
						att /= 5;
					}
					return att / (1 + get.distance(player, target, "absolute"));
				})
				.set("cards", cards)
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			player.awakenSkill(event.name);
			await target.gain(trigger.getl(player).cards2.filterInD("d"), "gain2").set("giver", player);
		},
	},
};

export const translate = {
	hm_fuyun: "浮云",
	hm_shuiqu: "随去",
	hm_shuiqu_info: "锁定技，一名角色的弃牌阶段开始时，你弃置所有手牌，然后你选择增加1点体力上限或回复1点体力。",
	hm_yure: "余热",
	hm_yure_info: "限定技，当你弃置牌后，你可以将你此次所有弃置的牌交给一名其他角色。",
};

export const characterTitle = {
	hm_fuyun: "黄天末伐",
};

export const characterIntro = {
	hm_fuyun: "浮云，三国杀集换式卡牌游戏《阵面对决》中的卡牌。三国杀虚构武将。",
};

export const rank = "c";

export const rarity = "junk";
