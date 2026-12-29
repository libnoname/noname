import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_xushao: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["stdyingmen", "stdpingjian"],
	},
};

export const skill = {
	//许劭
	stdyingmen: {
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return !player.countExpansions("stdyingmen");
		},
		async content(event, trigger, player) {
			await player.draw(2);
			const result = await player
				.chooseCard(`盈门：将两张基本牌或普通锦囊牌置于武将牌上，称为“访客”`, "he", true, 2, card => ["basic", "trick"].includes(get.type(card)))
				.set("ai", card => get.player().getUseValue(card))
				.forResult();
			if (result?.cards?.length) {
				const { cards } = result;
				const next = player.addToExpansion(cards, "give");
				next.gaintag.add(event.name);
				await next;
			}
		},
		intro: {
			markcount: "expansion",
			content: "expansion",
		},
		ai: {
			order: 9,
			result: {
				player: 1,
			},
		},
	},
	stdpingjian: {
		enable: ["chooseToUse"],
		hiddenCard(player, name) {
			return player.getExpansions("stdyingmen").some(card => get.name(card) == name);
		},
		filter(event, player) {
			return player.getExpansions("stdyingmen").some(card => event.filterCard(get.autoViewAs({ name: get.name(card), nature: get.nature(card) }, "unsure"), player, event));
		},
		chooseButton: {
			dialog(event, player) {
				const cards = player.getExpansions("stdyingmen");
				const list = get.inpileVCardList(info => {
					return cards.some(card => get.name(card) == info[2] && get.nature(card) == info[3]);
				});
				return ui.create.dialog("评鉴", [list, "vcard"], "hidden");
			},
			filter(button) {
				const evt = get.event().getParent();
				const link = button.link;
				return evt.filterCard(get.autoViewAs({ name: link[2], nature: link[3] }, "unsure"), get.player(), evt);
			},
			check(button) {
				const link = button.link;
				return get.player().getUseValue(get.autoViewAs({ name: link[2], nature: link[3] }, "unsure"));
			},
			backup(links, player) {
				return {
					filterCard(card, player) {
						return get.itemtype(card) == "card";
					},
					position: "h",
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
					},
					log: false,
					async precontent(event, trigger, player) {
						player.logSkill("stdpingjian");
						const result = await player
							.chooseCardButton(`评鉴：请移去一张“访客”`, true, player.getExpansions("stdyingmen"))
							.set("ai", button => -get.player().getUseValue(button.link))
							.forResult();
						if (result?.links?.length) {
							await player.loseToDiscardpile(result.links);
						}
					},
					ai1(card) {
						return 7 - get.value(card);
					},
				};
			},
			prompt(links, player) {
				return `将一张手牌当做${(get.translation(links[0][3]) || "") + get.translation(links[0][2])}使用`;
			},
		},
		ai: {
			order: 7,
			combo: "stdyingmen",
			result: {
				player: 1,
			},
		},
	},
};

export const translate = {
	std_xushao: "标许劭",
	std_xushao_prefix: "标",
	stdyingmen: "盈门",
	stdpingjian: "评鉴",
	stdyingmen_info: "出牌阶段限一次，若你没有“访客”，你可以摸两张牌并将等量的基本牌或普通锦囊牌置于武将牌上，称为“访客”。",
	stdpingjian_info: "你可以将一张手牌当“访客”使用，若如此做，你需移去任意一张“访客”。",
};

export const characterTitle = {
	std_xushao: "识人读心",
};

export const rank = "bm";

export const rarity = "rare";
