import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_zerong: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["stdcansi"],
	},
};

export const skill = {
	//标笮融
	stdcansi: {
		audio: "dccansi",
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return player.countCards("he") && game.hasPlayer(target => player.inRange(target)); //&&player.countGainableCards(target,"he")
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(`残肆：令攻击范围内的一名角色获得你一张牌，然后视为对其依次使用【杀】,【决斗】`, true, (card, player, target) => {
					return player.inRange(target);
				})
				.set("ai", target => {
					const cards = [get.autoViewAs({ name: "sha", isCard: true }), get.autoViewAs({ name: "juedou", isCard: true })];
					return cards.reduce((eff, card) => eff + get.effect(target, card, get.player(), get.player()), 0);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const { bool } = await target.gainPlayerCard(player, "he", true).forResult();
			if (!bool) {
				return;
			}
			await game.delayx();
			for (let name of ["sha", "juedou"]) {
				const card = get.autoViewAs({ name: name, isCard: true });
				if (player.canUse(card, target, false, false)) {
					await player.useCard(card, target, false);
				}
			}
		},
	},
};

export const translate = {
	std_zerong: "标笮融",
	std_zerong_prefix: "标",
	stdcansi: "残肆",
	stdcansi_info: "锁定技，准备阶段，你令攻击范围内的一名角色获得你一张牌，然后视为对其依次使用【杀】、【决斗】。",
};

export const characterTitle = {
	std_zerong: "持宗事魔",
};

export const rank = "bm";

export const rarity = "rare";
