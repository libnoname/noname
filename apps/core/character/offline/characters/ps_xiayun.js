import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ps_xiayun: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["psyaozhuo", "pschangshi"],
		dieAudios: ["shichangshi"],
	},
};

export const skill = {
	// 夏恽
	psyaozhuo: {
		audio: "scsyaozhuo",
		enable: "phaseUse",
		trigger: { player: "damageEnd" },
		filter(event, player) {
			if (!game.hasPlayer(current => player.canCompare(current))) {
				return false;
			}
			return event.name == "damage" || !player.hasSkill("psyaozhuo_used", null, null, false);
		},
		filterTarget(card, player, target) {
			return player.canCompare(target);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (card, player, target) => {
					return player.canCompare(target);
				})
				.set("ai", target => {
					const player = get.player();
					return get.effect(target, "psyaozhuo", player, player);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			if (!trigger) {
				player.addTempSkill(event.name + "_used", "phaseUseAfter");
			}
			const {
				targets: [target],
			} = event;
			const result = await player.chooseToCompare(target).forResult();
			if (result?.bool) {
				target.addTempSkill(event.name + "_effect");
				target.addMark(event.name + "_effect", 2, false);
			} else {
				await player.recover();
			}
		},
		ai: {
			order(item, player) {
				if (player.isDamaged()) {
					return 10;
				}
				return 1;
			},
			result: {
				target(player, target) {
					var hs = player.getCards("h").sort((a, b) => b.number - a.number);
					var ts = target.getCards("h").sort((a, b) => b.number - a.number);
					if (!hs.length || !ts.length) {
						return 0;
					}
					if ((hs[0].number > ts[0].number - 2 && hs[0].number > 5) || player.isDamaged()) {
						return -1;
					}
					return 0;
				},
			},
		},
		group: "psyaozhuo_gain",
		subSkill: {
			used: { charlotte: true },
			effect: {
				// charlotte: true,
				charlotte: true,
				onremove: true,
				markimage: "image/card/handcard.png",
				intro: { content: "本回合手牌上限-#" },
				mod: {
					maxHandcard(player, num) {
						return num - player.countMark("psyaozhuo_effect");
					},
				},
			},
			gain: {
				audio: "scspsyaozhuo",
				getCards(event, player) {
					if (event.compareMultiple) {
						return [];
					}
					if (event.compareMeanwhile) {
						const index = [...event.targets, event.player].indexOf(player),
							winner = event.winner || event.result.winner;
						if (index < 0) {
							return [];
						}
						return event.cards
							.filter((card, i) => {
								return i !== index;
							})
							.filterInD("od");
					}
					if (player != event.player && player != event.target) {
						return [];
					}
					const bool = player == event.player;
					return [event[bool ? "card2" : "card1"]].filterInD("od");
				},
				trigger: {
					global: ["chooseToCompareAfter", "compareMultipleAfter"],
				},
				filter(event, player) {
					const cards = get.info("psyaozhuo_gain").getCards(event, player);
					return cards.length;
				},
				check(event, player) {
					const cards = get.info("psyaozhuo_gain").getCards(event, player);
					return cards.every(card => card.name != "du");
				},
				prompt2(event, player) {
					const cards = get.info("psyaozhuo_gain").getCards(event, player);
					return `获得${get.translation(cards)}`;
				},
				async content(event, trigger, player) {
					const cards = get.info(event.name).getCards(trigger, player);
					await player.gain(cards, "gain2", "log");
				},
			},
		},
	},
};

export const translate = {
	ps_xiayun: "蛇夏恽",
	ps_xiayun_prefix: "蛇",
	psyaozhuo: "谣诼",
	psyaozhuo_info: "①出牌阶段限一次或当你受到伤害后，你可以与一名角色拼点，若你赢，其本回合手牌上限-2；若你没赢，你回复1点体力。②当你拼点结算完成后，你可以获得对方的拼点牌。",
};

export const characterTitle = {
	ps_xiayun: "截谋囚鸟",
};

export const rank = "c";

export const rarity = "rare";
