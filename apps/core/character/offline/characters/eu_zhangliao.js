import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	eu_zhangliao: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["eu_tuxi"],
	},
};

export const skill = {
	eu_tuxi: {
		audio: ["dcyuxi", "dcporong"],
		trigger: {
			source: "damageSource",
		},
		frequent: true,
		async content(event, trigger, player) {
			await player.draw();
			for (const current of [trigger.player, trigger.player?.getPrevious(), trigger.player?.getNext()]) {
				const pos = current === player ? "e" : "he";
				if (current?.isIn() && current.countGainableCards(player, pos)) {
					player.line(current);
					await player.gainPlayerCard(current, pos, true);
				}
			}
		},
	},
};

export const translate = {
	eu_zhangliao: "欧陆张辽",
	eu_zhangliao_prefix: "欧陆",
	eu_tuxi: "突袭",
	eu_tuxi_info: "你造成伤害后，可以摸一张牌，然后获得受伤角色和其上下家各一张牌。",
};

export const characterTitle = {
	eu_zhangliao: "镇斩蹋顿",
};

export const rank = "ap";

export const rarity = "legend";
