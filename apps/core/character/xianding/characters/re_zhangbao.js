import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_zhangbao: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["xinzhoufu", "xinyingbing"],
		dieAudios: ["zhangbao"],
	},
};

export const skill = {
	//张宝
	xinzhoufu: {
		audio: "rezhoufu",
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.countCards("he") > 0;
		},
		filterCard: true,
		filterTarget(card, player, target) {
			return target !== player && !target.getExpansions("xinzhoufu2").length;
		},
		check(card) {
			return 6 - get.value(card);
		},
		position: "he",
		discard: false,
		lose: false,
		delay: false,
		async content(event, trigger, player) {
			const target = event.target;
			const cards = event.cards;
			target.addToExpansion(cards, player, "give").gaintag.add("xinzhoufu2");
			target.addSkill("xinzhoufu_judge");
		},
		ai: {
			order: 12,
			result: {
				target(player, target) {
					if (player.inRange(target)) {
						return -1.3;
					}
					return -1;
				},
			},
		},
		subSkill: {
			judge: {
				audio: "xinzhoufu",
				trigger: { player: "judgeBefore" },
				forced: true,
				charlotte: true,
				filter(event, player) {
					return !event.directresult && player.getExpansions("xinzhoufu2").length;
				},
				async content(event, trigger, player) {
					const cards = [player.getExpansions("xinzhoufu2")[0]];
					trigger.directresult = cards[0];
				},
			},
		},
	},
	xinzhoufu2: {
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
	},
	xinyingbing: {
		audio: "reyingbing",
		trigger: { player: "useCardToPlayered" },
		forced: true,
		logTarget: "target",
		filter(event, player) {
			return (
				event.target.getExpansions("xinzhoufu2").length > 0 &&
				!player.hasHistory("gain", evt => {
					const evtx = evt.getParent(2);
					return evtx && evtx.name === "xinyingbing" && evtx._trigger.target === event.target;
				})
			);
		},
		async content(event, trigger, player) {
			player.draw(2);
		},
		ai: {
			effect: {
				player_use(card, player, target) {
					if (
						target &&
						target.getExpansions("xinzhoufu2").length > 0 &&
						!player.hasHistory("gain", evt => {
							const evtx = evt.getParent(2);
							return evtx && evtx.name === "xinyingbing" && evtx._trigger.target === target;
						})
					) {
						return [1, 2];
					}
				},
			},
			combo: "xinzhoufu",
		},
	},
};

export const translate = {
	re_zhangbao: "新杀张宝",
	re_zhangbao_prefix: "新杀",
	xinzhoufu: "咒缚",
	xinzhoufu2: "咒缚",
	xinzhoufu_info: "出牌阶段限一次。你可以将一张手牌置于一名其他角色的武将牌上并称为“咒”，且当其判定时，将其“咒”作为判定牌。",
	xinyingbing: "影兵",
	xinyingbing_info: "锁定技，每回合每名角色限一次，当你使用牌指定有“咒”的角色为目标后，你摸两张牌。",
};

export const characterTitle = {
	re_zhangbao: "地公将军",
};

export const rank = "b";

export const rarity = "rare";
