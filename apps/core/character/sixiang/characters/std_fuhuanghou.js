import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_fuhuanghou: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["stdqiuyuan", "stdzhuikong"],
	},
};

export const skill = {
	//伏皇后
	stdqiuyuan: {
		audio: "xinqiuyuan",
		inherit: "qiuyuan",
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			const { card } = trigger;
			const result = await target
				.chooseToGive(`交给${get.translation(player)}一张牌，或成为${get.translation(card)}的额外目标`, player)
				.set("ai", card => {
					const { player, target } = get.event();
					return get.attitude(player, target) >= 0 ? 1 : -1;
				})
				.forResult();
			if (!result?.bool) {
				trigger.getParent().targets.push(target);
				trigger.getParent().triggeredTargets2.push(target);
				game.log(target, "成为了", card, "的额外目标");
			}
		},
	},
	stdzhuikong: {
		audio: "rezhuikong",
		trigger: { global: "phaseZhunbeiBegin" },
		check(event, player) {
			if (get.attitude(player, event.player) < -2) {
				var cards = player.getCards("h");
				if (cards.length > player.hp) {
					return true;
				}
				for (var i = 0; i < cards.length; i++) {
					var useful = get.useful(cards[i]);
					if (useful < 5) {
						return true;
					}
					if (get.number(cards[i]) > 9 && useful < 7) {
						return true;
					}
				}
			}
			return false;
		},
		filter(event, player) {
			if (player == event.player) {
				return false;
			}
			if (!player.canCompare(event.player)) {
				return false;
			}
			return (_status.connectMode && player.hasCards("h")) || player.hasCards("h", card => get.name(card) == "sha");
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCard(get.prompt(event.skill, trigger.player), "使用一张【杀】与其拼点", card => {
					return get.name(card) == "sha";
				})
				.set("ai", card => {
					if (_status.event.effect) {
						return 6 - get.value(card);
					}
					return 0;
				})
				.set("effect", lib.skill.stdzhuikong.check(trigger, player))
				.forResult();
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const target = event.targets[0];
			const next = player.chooseToCompare(target);
			if (!next.fixedResult) {
				next.fixedResult = {};
			}
			next.fixedResult[player.playerid] = event.cards[0];
			const result = await next.forResult();
			if (result?.winner) {
				const card = result[result.winner == player ? "target" : "player"];
				if (!card || !result.winner.hasUseTarget(card)) {
					return;
				}
				await result.winner.chooseUseTarget(card);
			}
		},
	},
};

export const translate = {
	std_fuhuanghou: "标伏寿",
	std_fuhuanghou_prefix: "标",
	stdqiuyuan: "求援",
	stdqiuyuan_info: "当你成为一名角色使用【杀】的目标时，你可以令另一名其他角色选择一项：1.交给你一张牌；2.成为此【杀】的额外目标。",
	stdzhuikong: "惴恐",
	stdzhuikong_info: "其他角色的准备阶段，你可以用【杀】与其拼点，赢的角色可以使用对方的拼点牌。",
};

export const characterTitle = {
	std_fuhuanghou: "长乐未央",
};

export const rank = "bp";

export const rarity = "epic";
