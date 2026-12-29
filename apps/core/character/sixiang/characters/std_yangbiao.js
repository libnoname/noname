import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_yangbiao: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["stdyizheng", "stdrangjie"],
		clans: ["弘农杨氏"],
	},
};

export const skill = {
	//标杨彪
	stdyizheng: {
		audio: "yizheng",
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return game.hasPlayer(target => target.hp >= player.hp && player.canCompare(target));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (card, player, target) => {
					return target.hp >= player.hp && player.canCompare(target);
				})
				.set("ai", target => {
					const player = get.player(),
						hs = player.getCards("h").sort(function (a, b) {
							return b.number - a.number;
						}),
						ts = target.getCards("h").sort(function (a, b) {
							return b.number - a.number;
						}),
						eff = get.damageEffect(target, player, player);
					if (hs[0].number > ts[0].number) {
						return eff;
					}
					return 0;
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			if (!player.canCompare(target)) {
				return;
			}
			const result = await player.chooseToCompare(target).forResult();
			if (result.winner) {
				const winner = result.winner,
					loser = winner == player ? target : player;
				winner.line(loser);
				await loser.damage(winner);
			}
		},
	},
	stdrangjie: {
		audio: "rangjie",
		trigger: {
			player: "damageEnd",
		},
		filter(event, player) {
			return player.canMoveCard() && event.num > 0;
		},
		check(event, player) {
			return player.canMoveCard(true);
		},
		async content(event, trigger, player) {
			player.moveCard(true);
		},
	},
};

export const translate = {
	std_yangbiao: "标杨彪",
	std_yangbiao_prefix: "标",
	stdyizheng: "义争",
	stdyizheng_info: "准备阶段，你可以与一名体力值不小于你的角色拼点，赢的角色对没赢的角色造成1点伤害。",
	stdrangjie: "让节",
	stdrangjie_info: "当你受到伤害后，你可以移动场上的一张牌。",
};

export const characterTitle = {
	std_yangbiao: "国之柱石",
};

export const rank = "bm";

export const rarity = "rare";
