import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_zhaoyan: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["stdjinhui", "stdqingman"],
	},
};

export const skill = {
	//赵嫣
	stdjinhui: {
		audio: "jinhui",
		trigger: { player: "phaseZhunbeiBegin" },
		check: () => true,
		async content(event, trigger, player) {
			const cards = get.cards(3, true);
			await player.showCards(cards, `${get.translation(player)}发动了【锦绘】`, true).set("clearArena", false);
			const targets = [player];
			if (game.hasPlayer(target => target != player)) {
				const result = await player
					.chooseTarget(`锦绘：与一名其他角色依次使用其中一张牌（不能连续使用相同颜色的牌）`, true, lib.filter.notMe)
					.set("ai", target => get.attitude(get.player(), target))
					.forResult();
				if (result?.targets?.length) {
					const [target] = result.targets;
					player.line(target);
					targets.add(target);
				}
			}
			game.broadcastAll(ui.clear);
			const colors = [];
			for (const target of targets) {
				if (cards.some(card => target.hasUseTarget(card, true, false) && !colors.includes(get.color(card)))) {
					const result = await target
						.chooseCardButton("锦绘：请使用其中一张牌", cards, true)
						.set("filterButton", button => {
							return get.event().cards.includes(button.link);
						})
						.set(
							"cards",
							cards.filter(card => target.hasUseTarget(card, true, false) && !colors.includes(get.color(card)))
						)
						.set("ai", button => get.player().getUseValue(button.link))
						.forResult();
					if (result?.links?.length) {
						const [card] = result.links;
						colors.add(get.color(card));
						cards.remove(card);
						await target.chooseUseTarget(card, true, false);
					}
				}
			}
		},
	},
	stdqingman: {
		audio: "qingman",
		forced: true,
		trigger: { global: "phaseEnd" },
		filter(event, player) {
			const num = player.countCards("h");
			let num2 = 0;
			for (let i = 1; i <= 5; i++) {
				num2 += player.countEmptySlot(i);
			}
			return num < Math.min(3, num2);
		},
		async content(event, trigger, player) {
			let num2 = 0;
			for (let i = 1; i <= 5; i++) {
				num2 += player.countEmptySlot(i);
			}
			await player.drawTo(Math.min(3, num2));
		},
	},
};

export const translate = {
	std_zhaoyan: "标赵嫣",
	std_zhaoyan_prefix: "标",
	stdjinhui: "锦绘",
	stdjinhui_info: "准备阶段，你可以亮出牌堆顶三张牌，然后与一名其他角色依次使用其中一张牌（不能连续使用相同颜色的牌）。",
	stdqingman: "轻幔",
	stdqingman_info: "锁定技，每回合结束时，你摸牌至X张（X为你空置装备栏数，至多为3）。",
};

export const rank = "bm";

export const rarity = "rare";
