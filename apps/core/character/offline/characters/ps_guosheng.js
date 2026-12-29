import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ps_guosheng: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["psniqu", "pschangshi"],
		dieAudios: ["shichangshi"],
	},
};

export const skill = {
	// 郭胜
	psniqu: {
		audio: "scsniqu",
		trigger: { global: ["useCardAfter", "respondAfter"] },
		filter(event, player) {
			return event.card?.name == "shan";
		},
		check(event, player) {
			return get.attitude(player, event.player) <= 0 || player == event.player;
		},
		usable: 1,
		logTarget: "player",
		async content(event, trigger, player) {
			await player.draw();
			const { player: target } = trigger;
			const sha = get.autoViewAs({ name: "sha", isCard: true });
			if (player.canUse(sha, target, false)) {
				await player.useCard(sha, target, false);
			}
		},
	},
};

export const translate = {
	ps_guosheng: "蛇郭胜",
	ps_guosheng_prefix: "蛇",
	psniqu: "逆取",
	psniqu_info: "每回合限一次。一名角色使用或打出【闪】后，你可以摸一张牌，然后视为对其使用一张【杀】。",
};

export const characterTitle = {
	ps_guosheng: "毋同岁凤",
};

export const rank = "c";

export const rarity = "rare";
