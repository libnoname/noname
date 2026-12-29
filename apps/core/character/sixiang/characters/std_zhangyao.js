import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_zhangyao: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["stdlianrong", "stdyuanzhuo"],
		names: "张|媱",
	},
};

export const skill = {
	//珍藏封印
	//张美人
	stdlianrong: {
		trigger: {
			global: ["loseAfter", "loseAsyncAfter"],
		},
		filter(event, player) {
			if (event.type != "discard" || event.getlx === false) {
				return false;
			}
			return game.hasPlayer2(target => target != player && event.getl?.(target)?.cards2.some(card => get.suit(card) == "heart" && get.position(card, true) == "d"));
		},
		async cost(event, trigger, player) {
			const cards = game
				.filterPlayer2(target => target != player)
				.map(target => trigger.getl?.(target)?.cards2?.filter(card => get.suit(card) == "heart" && get.position(card, true) == "d"))
				.flat();
			const result = await player
				.chooseCardButton(get.prompt2(event.skill), cards, [1, Infinity])
				.set("ai", button => {
					return get.value(button.link, get.player(), "raw");
				})
				.forResult();
			if (result?.links?.length) {
				event.result = {
					bool: true,
					cost_data: result.links,
				};
			}
		},
		async content(event, trigger, player) {
			const cards = event.cost_data;
			await player.gain(cards, "gain2");
		},
	},
	stdyuanzhuo: {
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return game.hasPlayer(target => lib.skill.stdyuanzhuo.filterTarget(void 0, player, target));
		},
		filterTarget(card, player, target) {
			return target != player && target.countDiscardableCards(player, "he");
		},
		async content(event, trigger, player) {
			const { target } = event;
			await player.discardPlayerCard(target, "he", true);
			const card = get.autoViewAs({ name: "huogong", isCard: true });
			if (target.canUse(card, player, true, false)) {
				await target.useCard(card, player, false);
			}
		},
		ai: {
			order: 7,
			result: {
				target(player, target) {
					return -get.effect(target, { name: "guohe_copy2" }, player, player);
				},
			},
		},
	},
};

export const translate = {
	std_zhangyao: "标张美人",
	std_zhangyao_prefix: "标",
	stdlianrong: "怜容",
	stdyuanzhuo: "怨灼",
	stdlianrong_info: "当其他角色的♥️牌因弃置进入弃牌堆后，你可以获得之。",
	stdyuanzhuo_info: "出牌阶段限一次，你可以弃置一名其他角色的一张牌，然后其视为对你使用一张【火攻】。",
};

export const characterTitle = {
	std_zhangyao: "琼楼孤蒂",
};

export const rank = "bm";

export const rarity = "rare";
