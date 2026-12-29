import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_zishu: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["olzishu"],
	},
};

export const skill = {
	//十二生肖
	olzishu: {
		audio: true,
		enable: "phaseUse",
		usable: 1,
		selectTarget: 1,
		filter(event, player) {
			return game.hasPlayer(target => get.info("olzishu").filterTarget(null, player, target));
		},
		filterTarget(card, player, target) {
			return target !== player && target.countCards("h") > player.countCards("h");
		},
		async content(event, trigger, player) {
			await player.gainPlayerCard(event.target, "h", true);
			while (game.hasPlayer(target => get.info(event.name).filterTarget(null, player, target)) && !player.isMaxHandcard()) {
				const result = await player
					.chooseTarget("是否继续获得手牌数大于你的一名角色的一张手牌？", get.info(event.name).filterTarget)
					.set("ai", function (target) {
						const player = get.player();
						return get.effect(target, { name: "shunshou_copy", position: "h" }, player, player);
					})
					.forResult();
				if (result.bool) {
					player.line(result.targets[0]);
					await player.gainPlayerCard(result.targets[0], "h", true);
				} else {
					break;
				}
			}
		},
		ai: {
			order: 0.01,
			result: {
				player(player, target) {
					return get.effect(target, { name: "shunshou_copy", position: "h" }, player, player);
				},
			},
		},
	},
};

export const translate = {
	ol_zishu: "子鼠",
	olzishu: "子鼠",
	olzishu_info: "出牌阶段限一次，你可以获得手牌数大于你的其他角色一张手牌，然后你可以重复此流程直到你的手牌数为全场最多。",
	"#olzishu": "这些牌都归我吧！",
	"#ol_zishu:die": "油米全没了……",
};

export const characterTitle = {
	ol_zishu: "十二生肖",
};

export const rank = "ap";

export const rarity = "legend";
