import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_yuiko: {
		sex: "female",
		group: "key",
		hp: 3,
		skills: ["yuiko_fenglun", "yuiko_dilve"],
		names: "来谷|唯湖",
	},
};

export const skill = {
	//来谷唯湖
	yuiko_fenglun: {
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return (
				player.countCards("h") > 0 &&
				game.hasPlayer(current => {
					return player.canCompare(current);
				})
			);
		},
		filterTarget(card, player, target) {
			return player.canCompare(target);
		},
		async content(event, trigger, player) {
			const { target } = event;
			const result = await player.chooseToCompare(target).forResult();
			if (result.bool) {
				player.addTempSkill("yuiko_fenglun2", "phaseUseEnd");
			}
		},
		ai: {
			order: 10,
			result: { target: -1 },
		},
	},
	yuiko_fenglun2: {
		mod: {
			cardUsable() {
				return Infinity;
			},
			targetInRange() {
				return true;
			},
		},
	},
	yuiko_dilve: {
		enable: "chooseCard",
		check() {
			return 20;
		},
		filter(event) {
			return event.type == "compare" && !event.directresult;
		},
		onCompare(player) {
			return game.cardsGotoOrdering(get.bottomCards()).cards;
		},
		group: "yuiko_dilve_gain",
		subSkill: {
			gain: {
				trigger: {
					player: ["chooseToCompareAfter", "compareMultipleAfter"],
					target: ["chooseToCompareAfter", "compareMultipleAfter"],
				},
				filter(event, player) {
					if (event.preserve) {
						return false;
					}
					return [event.card1, event.card2].filterInD("od").length > 0;
				},
				prompt2(event, player) {
					return "获得" + get.translation([event.card1, event.card2].filterInD("od"));
				},
				async content(event, trigger, player) {
					await player.gain([trigger.card1, trigger.card2].filterInD("od"), "gain2", "log");
				},
			},
		},
	},
};

export const translate = {
	key_yuiko: "来谷唯湖",
	yuiko_fenglun: "锋论",
	yuiko_fenglun_info: "出牌阶段限一次，你可以和一名其他角色拼点。若你赢，你本阶段内使用牌没有次数和距离限制。",
	yuiko_dilve: "底略",
	yuiko_dilve_info: "你可以使用牌堆底的一张牌进行拼点。当你拼点后，你可以获得两张拼点牌。",
};

export const rank = "am";

export const rarity = "epic";
