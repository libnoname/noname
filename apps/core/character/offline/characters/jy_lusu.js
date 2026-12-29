import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jy_lusu: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["jydimeng", "jyzhouji"],
	},
};

export const skill = {
	// 鲁肃
	jydimeng: {
		getList(event) {
			const list = [event.player];
			if (event.targets?.length) {
				list.addArray(event.targets);
			} else {
				list.add(event.target);
			}
			return list.sortBySeat();
		},
		trigger: { global: "compareCardShowBefore" },
		filter(event, player) {
			return get.info("jydimeng").getList(event).length > 1;
		},
		async cost(event, trigger, player) {
			const list = get.info(event.skill).getList(trigger);
			event.result = await player
				.chooseTarget(2, get.prompt2(event.skill), (card, player, target) => get.event().list.includes(target))
				.set("ai", target => {
					const player = get.player();
					const evt = get.event().getTrigger();
					const { player: source, small, lose_list } = evt;
					const att1 = get.attitude(player, source);
					const att2 = get.attitude(player, target);
					const [card] = lose_list.find(i => i[0] === target)[1];
					if (!ui.selected.targets.length) {
						if (target === source) {
							if ((player === source && get.number(evt.card1) <= 7 && !small) || att1 <= 0 || (small && get.number(evt.card1) > 6)) {
								return 10;
							}
						}
						if (att2 > 0 && ((get.number(card) <= 7 && !small) || (small && get.number(card) > 6))) {
							return 10;
						}
					}
					return -att2 * (small ? 14 - get.number(card) : get.number(card));
				})
				.set("list", list)
				.forResult();
		},
		async content(event, trigger, player) {
			const { targets } = event;
			if (trigger.targets?.length) {
				const { cardlist, lose_list } = trigger;
				const [card1] = lose_list.find(i => i[0] === targets[0])[1];
				const [card2] = lose_list.find(i => i[0] === targets[1])[1];
				const index1 = cardlist.indexOf(card1);
				const index2 = cardlist.indexOf(card2);
				if (index1 >= 0 && index2 >= 0) {
					[cardlist[index1], cardlist[index2]] = [cardlist[index2], cardlist[index1]];
				} else {
					trigger.card1 = index1 < 0 ? card2 : card1;
					cardlist[index1 < 0 ? index2 : index1] = index1 < 0 ? card1 : card2;
				}
			} else {
				const list = [trigger.card1, trigger.card2];
				trigger.card1 = list[1];
				trigger.card2 = list[0];
			}
		},
	},
	jyzhouji: {
		enable: "phaseUse",
		usable(skill, player) {
			return player.getHp();
		},
		filter(event, player) {
			return game.hasPlayer(target => get.info("jyzhouji").filterTarget(null, player, target));
		},
		filterTarget(card, player, target) {
			return player.canCompare(target);
		},
		async content(event, trigger, player) {
			const { target } = event;
			const result = await player
				.chooseToCompare(target)
				.set("small", get.attitude(player, target) > 0)
				.forResult();
			if (target === result?.winner) {
				await target.draw(2);
			}
		},
		ai: {
			order: 10,
			expose: 0.2,
			result: {
				target(player, target) {
					let maxnum = 0;
					const cards2 = target.getCards("h");
					for (const card of cards2) {
						if (get.number(card) > maxnum) {
							maxnum = get.number(card);
						}
					}
					if (maxnum > 10) {
						maxnum = 10;
					}
					if (maxnum < 5 && cards2.length > 1) {
						maxnum = 5;
					}
					const cards = player.getCards("h");
					for (const card of cards) {
						if (get.number(card) < maxnum) {
							return 1;
						}
					}
					return 0;
				},
			},
		},
	},
};

export const translate = {
	jy_lusu: "荆扬鲁肃",
	jy_lusu_prefix: "荆扬",
	jydimeng: "缔盟",
	jydimeng_info: "当有角色拼点时，你可以交换双方的拼点牌。",
	jyzhouji: "周济",
	jyzhouji_info: "出牌阶段限X次，你可以与一名角色拼点，若其赢，其摸两张牌（X为你的体力值）。",
};

export const characterTitle = {
	jy_lusu: "周济万民",
};

export const rank = "c";

export const rarity = "rare";
