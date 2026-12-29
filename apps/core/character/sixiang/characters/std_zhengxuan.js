import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_zhengxuan: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["stdzhengjing"],
	},
};

export const skill = {
	//郑玄
	stdzhengjing: {
		audio: "zhengjing",
		trigger: { player: "phaseDrawBegin" },
		filter(event, player) {
			return player.countCards("h");
		},
		async content(event, trigger, player) {
			const hs = player.getCards("h");
			const top = get.cards(Math.min(3, hs.length), true);
			const cards = hs.concat(top);
			await player
				.showCards(cards, get.translation(player) + "发动了【整经】")
				.set("customButton", button => {
					if (!get.owner(button.link)) {
						button.node.gaintag.innerHTML = "牌堆顶";
					}
				})
				.set("delay_time", Math.min(4, cards.length * 1.5));
			if (game.hasPlayer(target => target != player)) {
				const map = Object.groupBy(cards, i => get.suit(i, player));
				const list = get.addNewRowList(cards, "suit", player);
				const result = await player
					.chooseButtonTarget({
						createDialog: [
							[
								[[`整经：选择一名其他角色令其获得其中一种花色的牌`], "addNewRow"],
								[
									dialog => {
										dialog.classList.add("fullheight");
										dialog.forcebutton = false;
										dialog._scrollset = false;
									},
									"handle",
								],
								list.map(item => [Array.isArray(item) ? item : [item], "addNewRow"]),
							],
						],
						forced: true,
						filterTarget: lib.filter.notMe,
						filterButton(button) {
							return button.links.length > 0;
						},
						ai1(button) {
							const player = get.player();
							if (!game.hasPlayer(current => player != current && get.attitude(player, current) > 0)) {
								return button.links.length;
							}
							return 1 / button.links.length;
						},
						ai2(target) {
							const att = get.attitude(get.player(), target);
							if (att > 0) {
								return att / (1 + target.countCards("h"));
							} else {
								return att / 100;
							}
						},
					})
					.forResult();
				if (result?.links?.length && result.targets?.length) {
					const suit = result.links[0];
					const target = result.targets[0];
					cards.removeArray(map[suit]);
					player.line(target);
					await target
						.gain(map[suit])
						.set("giver", player)
						.set(
							"given",
							map[suit].filter(i => hs.includes(i))
						)
						.set("animate", event => {
							const player = event.player;
							const giver = event.giver;
							const cards = event.cards;
							const given = event.given;
							const top = cards.removeArray(given);
							if (given.length) {
								giver.$give(given, player);
							}
							if (top.length) {
								player.$gain2(top, true);
							}
							return 500;
						});
				}
			}
			await player.gain(cards, "gain2");
		},
	},
};

export const translate = {
	std_zhengxuan: "标郑玄",
	std_zhengxuan_prefix: "标",
	stdzhengjing: "整经",
	stdzhengjing_info: "摸牌阶段开始时，你可以展示你的所有手牌和牌堆顶等量张牌（至多三张），你将其中一种花色的牌交给一名其他角色，然后你获得其余牌。",
};

export const rank = "bm";

export const rarity = "rare";
