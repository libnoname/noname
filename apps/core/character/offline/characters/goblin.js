import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	goblin: {
		sex: "male",
		group: "devil",
		hp: 4,
		skills: ["goblin_shiqiang", "goblin_lingruo"],
		names: "null|null",
	},
};

export const skill = {
	goblin_shiqiang: {
		forced: true,
		trigger: {
			player: "damageBegin3",
			source: "damageBegin1",
		},
		filter(event, player, name) {
			const target = event[name == "damageBegin1" ? "player" : "source"];
			if (!target?.isIn()) {
				return false;
			}
			const num = player.countCards("h") - target.countCards("h");
			if (num == 0) {
				return false;
			}
			return num > 0 === (name == "damageBegin1");
		},
		async content(event, trigger, player) {
			trigger.num++;
		},
	},
	goblin_lingruo: {
		forced: true,
		trigger: {
			source: "damageSource",
		},
		filter(event, player) {
			return event.player?.isIn() && event.player.countGainableCards(player, "he");
		},
		logTarget: "player",
		async content(event, trigger, player) {
			await player.gainPlayerCard(trigger.player, "he", true);
		},
	},
};

export const translate = {
	goblin: "哥布林",
	goblin_shiqiang: "恃强",
	goblin_shiqiang_info: "锁定技，你造成/受到伤害时，若受伤角色/伤害来源手牌数小于/大于你，此伤害+1。",
	goblin_lingruo: "凌弱",
	goblin_lingruo_info: "锁定技，你造成伤害后，获得受伤角色的一张牌。",
};

export const characterTitle = {
	goblin: "残暴掳掠",
};

export const characterIntro = {
	goblin: "哥布林是西方奇幻传说中的一种类人生物。哥布林通常的设定为：暗绿色皮肤的小矮人，四肢不强壮，长着红眼睛和尖耳朵，毛发较少或无毛发，身着肮脏的褐色破衣烂衫，手持武器通常为木棍或普通刀剑。个性贪婪又卑劣，性格倾向邪恶、狡猾而善于诈欺。它们主要生活在黑暗深处的地下世界，有着独特的行动秩序与体系。虽然文化发展程度称不上高，但在采矿与建造地下建筑物上有着独到的见解，个体战斗能力弱小，但会以大批群体行动补其不足。一般被各游戏当作初级小怪的素材。 ",
};

export const rank = "b";

export const rarity = "rare";
