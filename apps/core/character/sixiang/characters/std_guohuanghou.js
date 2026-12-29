import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_guohuanghou: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["stdjiaozhao", "stddanxin"],
		names: "郭|null",
	},
};

export const skill = {
	//郭皇后
	stdjiaozhao: {
		audio: "rejiaozhao",
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return target != player && target.countCards("h") > 1;
		},
		async content(event, trigger, player) {
			const { target } = event;
			if (!target.countCards("h")) {
				return;
			}
			const result = await target.chooseCard("展示两张手牌", "h", 2, true).forResult();
			if (!result?.cards?.length) {
				return;
			}
			const { cards } = result;
			await target.showCards(cards);
			if (event.getParent(2).name == "stddanxin") {
				const result = await player
					.chooseButton(["是否选择其中一张牌获得？", cards])
					.set("ai", button => {
						if (button.link.name == "du") {
							return 0;
						}
						return get.value(button.link) + 1;
					})
					.forResult();
				if (result?.bool && result?.links?.length) {
					await player.gain(result.links, target, "giveAuto");
				}
			} else {
				if (!player.countCards("h")) {
					return;
				}
				const cardx = player.getCards("h").sort((a, b) => player.getUseValue(a) - player.getUseValue(b))[0];
				const result = await player
					.chooseButton(2, ["你的手牌", player.getCards("h"), `${get.translation(target)}展示的手牌`, cards])
					.set("filterButton", button => {
						const { player, cards } = get.event();
						if (!ui.selected.buttons.length) {
							return true;
						}
						let card = ui.selected.buttons[0].link;
						if (cards.includes(card)) {
							return !cards.includes(button.link);
						}
						return cards.includes(button.link);
					})
					.set("cards", cards)
					.set("cardx", cardx)
					.set("ai", button => {
						const { player, cards, cardx } = get.event();
						if (ui.selected.buttons.length) {
							return button.link == cardx;
						}
						if (!cards.includes(button.link)) {
							return 0;
						}
						if (player.getUseValue(button.link) > player.getUseValue(cardx)) {
							return 0;
						}
						return player.getUseValue(button.link) + 1;
					})
					.forResult();
				if (result?.bool && result?.links?.length) {
					const cards1 = result.links.filter(card => !cards.includes(card)),
						cards2 = result.links.filter(card => cards.includes(card));
					await player.swapHandcards(target, cards1, cards2);
				}
			}
		},
		ai: {
			order: 7,
			result: {
				target(player, target) {
					return get.attitude(player, target);
				},
			},
		},
	},
	stddanxin: {
		audio: "redanxin",
		trigger: { player: "damageEnd" },
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill))
				.set("filterTarget", (card, player, target) => {
					return target != player && target.countCards("h") > 1;
				})
				.set("ai", target => {
					return get.effect(target, { name: "shunshou_copy2" }, get.player(), get.player());
				})
				.forResult();
		},
		derivation: "stdjiaozhao",
		async content(event, trigger, player) {
			await player.useSkill("stdjiaozhao", event.targets);
		},
	},
};

export const translate = {
	std_guohuanghou: "标郭皇后",
	std_guohuanghou_prefix: "标",
	stdjiaozhao: "矫诏",
	stdjiaozhao_info: "出牌阶段限一次，你可以令一名手牌数不小于两张的其他角色展示两张手牌，然后你可以用一张牌交换其中一张。",
	stddanxin: "殚心",
	stddanxin_info: `当你受到伤害后，你可以发动一次${get.poptip("stdjiaozhao")}且改为你获得其展示牌中的一张。`,
};

export const characterTitle = {
	std_guohuanghou: "花落酒香",
};

export const rank = "am";

export const rarity = "epic";
