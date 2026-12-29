import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ps_duangui: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["pschihe", "pschangshi"],
		dieAudios: ["shichangshi"],
	},
};

export const skill = {
	// 段珪
	pschihe: {
		audio: "scschihe",
		trigger: {
			player: "useCardToPlayered",
			target: "useCardToTargeted",
		},
		filter(event, player) {
			return event.targets.length == 1 && event.card.name == "sha";
		},
		logTarget(event, player) {
			return player == event.player ? event.targets[0] : event.player;
		},
		check(event, player) {
			const target = get.info("pschihe").logTarget(event, player);
			return get.attitude(player, target) <= 0 || !player.canCompare(target);
		},
		async content(event, trigger, player) {
			await player.draw(2);
			if (!player.countCards("h")) {
				return;
			}
			const result = await player.chooseCard("h", true, 2, "选择两张手牌展示").forResult();
			if (result?.bool && result?.cards?.length) {
				await player.showCards(result.cards, get.translation(player) + "发动了【" + get.translation(event.name) + "】");
			}
			const target = get.info(event.name).logTarget(trigger, player);
			if (player.canCompare(target)) {
				const result = await player.chooseToCompare(target).forResult();
				if (result?.bool) {
					const evt = trigger.getParent();
					if (typeof evt.baseDamage != "number") {
						evt.baseDamage = 1;
					}
					evt.baseDamage++;
				} else if (player.countDiscardableCards(player, "he")) {
					await player.chooseToDiscard("he", 2, true);
				}
			}
		},
	},
};

export const translate = {
	ps_duangui: "蛇段珪",
	ps_duangui_prefix: "蛇",
	pschihe: "叱吓",
	pschihe_info: "当你使用【杀】指定唯一目标后或成为其他角色【杀】的唯一目标后，你可以摸两张牌并展示等量张手牌，然后你与目标/使用者拼点，若你赢，此【杀】的伤害值基数+1；否则你弃置两张牌。",
};

export const characterTitle = {
	ps_duangui: "逐书交困",
};

export const rank = "c";

export const rarity = "rare";
