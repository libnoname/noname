import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	weiquzhishen: {
		sex: "female",
		group: "shen",
		hp: 3,
		skills: ["dcweiqu"],
		names: "null|null",
	},
};

export const skill = {
	//委屈之神
	dcweiqu: {
		audio: 2,
		trigger: {
			target: "useCardToTarget",
		},
		filter(event, player) {
			return event.targets.length == 1 && event.cards.length > 0 && player.countCards("he") > 0;
		},
		async cost(event, trigger, player) {
			let result = await player
				.chooseButton([
					"选择一项",
					[
						[
							["e", "弃置装备区所有牌并令此牌无效"],
							["h", "弃置所有手牌并摸等量牌"],
						],
						"textbutton",
					],
				])
				.set("filterButton", button => {
					return player.countCards(button.link) > 0;
				})
				.set("ai", button => {
					let player = get.player();
					if (button.link == "e") {
						return player.getCards("e").reduce((value, card) => {
							return (value += get.equipValue(card, player));
						}, 0);
					}
					return (
						10 -
						player.getCards("h").reduce((value, card) => {
							return (value += get.value(card, player));
						}, 0)
					);
				})
				.forResult();
			event.result = {
				bool: result.bool,
				cost_data: result.links,
			};
		},
		usable: 2,
		async content(event, trigger, player) {
			if (event.cost_data[0] == "e") {
				let cards = player.getCards("e");
				await player.modedDiscard(cards);
				game.log(trigger.card, "被无效了");
				trigger.getParent().all_excluded = true;
				player.addTempSkill("dcweiqu_e");
			} else {
				let cards = player.getCards("h");
				const result = await player.modedDiscard(cards).forResult();
				if (result.cards?.length) {
					await player.draw(result.cards.length);
				}
				player.addTempSkill("dcweiqu_h");
			}
			if (player.hasSkill("dcweiqu_e") && player.hasSkill("dcweiqu_h")) {
				await player.draw(2);
			}
		},
		subSkill: {
			e: { charlotte: true },
			h: { charlotte: true },
		},
	},
};

export const translate = {
	weiquzhishen: "委屈之神",
	dcweiqu: "委屈",
	dcweiqu_info: "每回合限两次，你成为实体牌的唯一目标时，可选择一项执行：1.弃置装备区所有牌并令此牌无效，2.弃置所有手牌并摸等量牌。（当你在一回合内执行过不同的两项结算完成时，你摸两张牌）。",
	"#dcweiqu1": "喵~",
	"#dcweiqu2": "喵~",
};

export const characterTitle = {
	weiquzhishen: "咣当",
};

export const rank = "bm";

export const rarity = "rare";
