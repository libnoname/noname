import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_liubiao: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["stdzishou", "zongshi", "stdjujin"],
		isZhugong: true,
	},
};

export const skill = {
	//刘表
	stdzishou: {
		audio: "zishou",
		trigger: {
			player: "phaseUseBefore",
		},
		check(event, player) {
			return player.countCards("h") + 2 <= player.getHandcardLimit();
		},
		async content(event, trigger, player) {
			await player.draw(game.countGroup());
			trigger.cancel();
		},
		ai: {
			threaten: 1.5,
		},
	},
	stdjujin: {
		trigger: {
			player: "damageEnd",
		},
		filter(event, player) {
			if (!event.source || event.source.group != "qun") {
				return false;
			}
			return player.countCards("he") > 1;
		},
		zhuSkill: true,
		async cost(event, trigger, player) {
			event.result = await player
				.chooseToDiscard(get.prompt2(event.skill), 2, "he")
				.set("ai", card => {
					const player = get.player();
					if (get.recoverEffect(player, player, player) <= 0 || player.hp >= player.maxHp) {
						return 0;
					}
					return 5 - get.value(card);
				})
				.set("chooseonly", true)
				.forResult();
		},
		async content(event, trigger, player) {
			const cards = event.cards;
			await player.discard(cards);
			if (player.isDamaged()) {
				await player.recover();
			}
		},
	},
};

export const translate = {
	std_liubiao: "标刘表",
	std_liubiao_prefix: "标",
	stdzishou: "自守",
	stdzishou_info: "出牌阶段开始前，你可以摸场上势力数张牌，然后跳过此阶段。",
	stdjujin: "据荆",
	stdjujin_info: "主公技，当你受到其他群势力角色造成的伤害后，你可以弃置两张牌，然后回复1点体力。",
};

export const characterTitle = {
	std_liubiao: "后嗣之忧",
};

export const rank = "bm";

export const rarity = "rare";
