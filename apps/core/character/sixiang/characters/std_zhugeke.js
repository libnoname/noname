import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_zhugeke: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["stdaocai", "stdduwu"],
		names: "诸葛|恪",
		clans: ["琅琊诸葛氏"],
	},
};

export const skill = {
	//诸葛恪
	stdaocai: {
		audio: "aocai",
		trigger: { global: "phaseEnd" },
		filter(event, player) {
			return !player.countCards("h");
		},
		async cost(event, trigger, player) {
			const cards = get.cards(2, true);
			const result = await player
				.chooseButton(["傲才：获得其中一张牌", cards])
				.set("ai", button => {
					return get.value(button.link);
				})
				.forResult();
			event.result = {
				bool: result?.bool,
				cost_data: result?.links,
			};
		},
		async content(event, trigger, player) {
			await player.gain(event.cost_data, "gain2");
		},
	},
	stdduwu: {
		audio: "duwu",
		inherit: "duwu",
		usable: 1,
		filter(event, player) {
			return player.countCards("h") && game.hasPlayer(current => get.info("stdduwu").filterTarget(null, player, current));
		},
		filterCard: true,
		selectCard: -1,
		position: "h",
		filterTarget(card, player, target) {
			return player.inRange(target);
		},
		check: card => 1,
		async content(event, trigger, player) {
			await event.target.damage("nocard");
		},
		ai: {
			damage: true,
			order(item, player) {
				if (game.hasPlayer(current => player.inRange(current) && get.effect(current, "stdduwu", player, player) > 0) && !player.hasCard(card => player.hasValueTarget(card) > 0, "h")) {
					return 10;
				}
				return 2;
			},
			result: {
				target(player, target) {
					return get.damageEffect(target, player);
				},
			},
			threaten: 1.5,
			expose: 0.3,
		},
	},
};

export const translate = {
	std_zhugeke: "标诸葛恪",
	std_zhugeke_prefix: "标",
	stdaocai: "傲才",
	stdaocai_info: "每回合结束时，若你没有手牌，你可以观看牌堆顶的两张牌并获得其中一张牌。",
	stdduwu: "黩武",
	stdduwu_info: "出牌阶段限一次，你可以弃置所有手牌并对攻击范围内的一名角色造成1点伤害。",
};

export const characterTitle = {
	std_zhugeke: "蓝田生玉",
};

export const rank = "b";

export const rarity = "rare";
