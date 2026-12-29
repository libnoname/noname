import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	wn_houxuan: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["wn_zhongtao", "mashu"],
	},
};

export const skill = {
	wn_zhongtao: {
		trigger: {
			global: "useCardAfter",
		},
		filter(event, player) {
			if (!event.player.isIn() || get.distance(event.player, player) > 1) {
				return false;
			}
			return (
				event.card.name === "sha" &&
				event.targets?.some(i => {
					const card = new lib.element.VCard({ name: "sha", isCard: true });
					return i.isIn() && player.canUse(card, i, false);
				}) &&
				player.countCards("hes")
			);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCardTarget({
					prompt: get.prompt2(event.skill, trigger.targets),
					filterCard(card, player) {
						const targets = get.event().targetx;
						const cardx = new lib.element.VCard({ name: "sha", cards: [card] }, [card]);
						return targets.some(target => player.canUse(cardx, target, false));
					},
					targetx: trigger.targets,
					selectTarget: -1,
					position: "hes",
					filterTarget(card, player, target) {
						const cards = ui.selected.cards;
						const targets = get.event().targetx;
						const cardx = new lib.element.VCard({ name: "sha", cards: cards }, cards);
						return player.canUse(cardx, target, false) && targets.includes(target);
					},
					ai1(card) {
						const { targetx: targets, player } = get.event();
						const cardx = new lib.element.VCard({ name: "sha", cards: [card] }, [card]);
						let num = 0;
						targets.filter(target => {
							if (!player.canUse(cardx, target, false)) {
								return false;
							}
							num += get.sgn(get.effect(target, cardx, player, player));
						});
						if (num <= 0) {
							return 0;
						}
						return 7 - get.value(card);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const { cards, targets } = event;
			const card = new lib.element.VCard({ name: "sha", cards: cards }, cards);
			await player.useCard(card, cards, targets, false);
		},
	},
};

export const translate = {
	wn_houxuan: "候选",
	wn_zhongtao: "众讨",
	wn_zhongtao_info: "与你距离为1的角色使用【杀】结算完成后，你可以将一张牌当【杀】对相同目标角色使用。",
};

export const characterTitle = {
	wn_houxuan: "合聚複相",
};

export const rank = "b";

export const rarity = "rare";
