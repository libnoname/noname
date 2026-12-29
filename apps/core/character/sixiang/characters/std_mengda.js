import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_mengda: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["stdzhuan"],
	},
};

export const skill = {
	//孟达
	stdzhuan: {
		audio: "dclibang",
		trigger: { player: "damageEnd" },
		filter(event, player) {
			return player.getHistory("damage").indexOf(event) == 0;
		},
		forced: true,
		async content(event, trigger, player) {
			await player.draw(3);
			const { source } = trigger;
			if (source?.isIn() && player.countGainableCards(source, "he")) {
				await source.gainPlayerCard(player, "he", true);
			}
		},
	},
};

export const translate = {
	std_mengda: "标孟达",
	std_mengda_prefix: "标",
	stdzhuan: "逐安",
	stdzhuan_info: "锁定技，当你每回合首次受到伤害后，你摸三张牌，然后伤害来源获得你一张牌。",
};

export const characterTitle = {
	std_mengda: "待笺而沽",
};

export const rank = "b";

export const rarity = "rare";
