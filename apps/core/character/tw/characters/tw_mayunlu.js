import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_mayunlu: {
		sex: "female",
		group: "shu",
		hp: 4,
		skills: ["mashu", "twfengpo"],
		dieAudios: ["mayunlu"],
	},
};

export const skill = {
	twfengpo: {
		audio: "fengpo",
		trigger: { player: "useCardToPlayered" },
		logTarget: "target",
		filter(event, player) {
			return (event.card.name === "sha" || event.card.name === "juedou") && event.targets.length === 1 && event.target.hasCards("h");
		},
		onremove: true,
		async content(event, trigger, player) {
			const target = trigger.target;
			event.target = target;
			await player.viewHandcards(target);
			const num = target.countCards("h", player.storage.twfengpo ? { color: "red" } : { suit: "diamond" });
			if (!num) {
				return;
			}
			const result = await player
				.chooseControl({
					choiceList: [`摸${num}张牌`, `令${get.translation(trigger.card)}的伤害值基数+${num}`],
				})
				.forResult();
			if (result.index !== 0) {
				trigger.getParent().baseDamage += num;
				return;
			}
			await player.draw(num);
		},
		group: "twfengpo_kill",
		subSkill: {
			kill: {
				audio: "fengpo",
				trigger: { source: "die" },
				forced: true,
				filter: (event, player) => !player.storage.twfengpo,
				skillAnimation: true,
				animationColor: "fire",
				async content(event, trigger, player) {
					player.storage.twfengpo = true;
					player.popup("凤魄");
					game.log(player, "恢复了技能", "#g【凤魄】");
				},
			},
		},
	},
};

export const translate = {
	tw_mayunlu: "TW马云騄",
	tw_mayunlu_prefix: "TW",
	twfengpo: "凤魄",
	twfengpo_info: "①当你使用【杀】或【决斗】指定唯一目标后，你可观看目标角色的手牌并选择一项：⒈摸X张牌。⒉令此牌的伤害值基数+X（X为其手牌中的♦数）。②当你杀死一名角色后，你将〖凤魄①〗中的“♦数”改为“红色牌数”。",
};

export const dynamicTranslate = {
	twfengpo(player) {
		if (player.storage.twfengpo) {
			return "当你使用【杀】或【决斗】指定唯一目标后，你可观看目标角色的手牌并选择一项：⒈摸X张牌。⒉令此牌的伤害值基数+X（X为其手牌中的红色牌数）。";
		}
		return "①当你使用【杀】或【决斗】指定唯一目标后，你可观看目标角色的手牌并选择一项：⒈摸X张牌。⒉令此牌的伤害值基数+X（X为其手牌中的♦数）。②当你杀死一名角色后，你将〖凤魄①〗中的“♦数”改为“红色牌数”。";
	},
};

export const characterTitle = {
	tw_mayunlu: "巾帼花武",
};

export const rank = "bp";

export const rarity = "rare";
