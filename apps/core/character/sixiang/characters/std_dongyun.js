import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_dongyun: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["stdbingzheng", "stdduliang"],
	},
};

export const skill = {
	//董允
	stdbingzheng: {
		audio: "bingzheng",
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			return game.hasPlayer(target => target.countDiscardableCards(target, "he"));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (card, player, target) => {
					return target.countDiscardableCards(target, "he");
				})
				.set("ai", target => {
					const player = get.player();
					if (!target.countCards("e") && target.countCards("h") - 1 == target.getHp()) {
						return get.effect(target, { name: "guohe_copy2" }, player, player);
					}
					return get.effect(target, { name: "guohe_copy2" }, player, player) + get.effect(player, { name: "losehp" }, player, player);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			if (target.countDiscardableCards(target, "he")) {
				await target.chooseToDiscard("he", true);
			}
			if (target.countCards("h") != target.getHp()) {
				await player.loseHp();
			}
		},
	},
	stdduliang: {
		trigger: { player: "damageEnd" },
		filter: event => event.num > 0,
		async content(event, trigger, player) {
			await player.draw();
			if (player.countCards("h") == player.getHp() && player.isDamaged()) {
				await player.recover();
			}
		},
	},
};

export const translate = {
	std_dongyun: "标董允",
	std_dongyun_prefix: "标",
	stdbingzheng: "秉正",
	stdbingzheng_info: "结束阶段，你可以令一名角色弃置一张牌，若其手牌数不等于体力值，你失去1点体力。",
	stdduliang: "笃良",
	stdduliang_info: "当你受到伤害后，你可以摸一张牌，若你的手牌数等于体力值，你回复1点体力。",
};

export const characterTitle = {
	std_dongyun: "弼国文胆",
};

export const rank = "b";

export const rarity = "rare";
