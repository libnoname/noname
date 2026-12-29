import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_liuba: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["stdduanbi"],
	},
};

export const skill = {
	//刘巴
	stdduanbi: {
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			return player.countCards("h");
		},
		check(event, player) {
			if (player.countCards("h") <= 2) {
				return true;
			}
			const val = player.getCards("h").reduce((sum, card) => sum + get.value(card), 0);
			return val <= 16;
		},
		async content(event, trigger, player) {
			await player.modedDiscard(player.getCards("h"));
			if (game.countPlayer() < 2) {
				return;
			}
			const result = await player
				.chooseTarget(`锻币：令两名角色各摸两张牌`, 2, true)
				.set("ai", target => {
					const player = get.player();
					return get.effect(target, { name: "draw" }, player, player) * 2;
				})
				.forResult();
			if (result?.targets?.length) {
				const targets = result.targets.sortBySeat();
				player.line(targets);
				await game.asyncDraw(targets, 2);
			}
		},
	},
};

export const translate = {
	std_liuba: "标刘巴",
	std_liuba_prefix: "标",
	stdduanbi: "锻币",
	stdduanbi_info: "结束阶段，你可以弃置所有手牌，然后令两名角色各摸两张牌。",
};

export const characterTitle = {
	std_liuba: "清觞月澜",
};

export const rank = "b";

export const rarity = "rare";
