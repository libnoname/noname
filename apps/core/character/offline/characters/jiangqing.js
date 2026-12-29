import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jiangqing: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["zyshangyi"],
	},
};

export const skill = {
	//战役篇蒋钦
	zyshangyi: {
		audio: "shangyi",
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return player !== target;
		},
		async content(event, trigger, player) {
			const { target } = event;
			await target.viewHandcards(player);
			if (!target.hasCards("h")) {
				return;
			}
			const result = await player
				.chooseCardButton({
					cards: target.getCards("h"),
				})
				.forResult();
			if (!result.bool || !result.links?.length) {
				return;
			}
			await target.discard(result.links[0]);
		},
		ai: {
			order: 11,
			result: {
				target(player, target) {
					return -target.countCards("h");
				},
			},
			threaten: 1.1,
		},
	},
};

export const translate = {
	zyshangyi: "尚义",
	zyshangyi_info: "出牌阶段限一次。你可以令一名其他角色观看你的手牌，然后你观看其手牌并可以弃置其中一张牌。",
	jiangqing: "战役篇蒋钦",
	jiangqing_prefix: "战役篇",
};

export const characterTitle = {
	jiangqing: "祁奚之器",
};

export const rank = "c";

export const rarity = "junk";
