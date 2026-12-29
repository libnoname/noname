import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_yanghu: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["mingfa", "rongbei"],
		groupBorder: "jin",
	},
};

export const skill = {
	//羊祜
	mingfa: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		direct: true,
		filter(event, player) {
			return player.storage.mingfa && player.hasCards("h") && player.getCards("he").includes(player.storage.mingfa) && !player.hasSkillTag("noCompareSource") && game.hasPlayer(current => current !== player && player.canCompare(current));
		},
		async content(event, trigger, player) {
			event.card = player.storage.mingfa;
			delete player.storage.mingfa;
			const result = await player
				.chooseTarget({
					prompt: get.prompt("mingfa"),
					prompt2: `用${get.translation(event.card)}和一名其他角色拼点`,
					filterTarget(card, player, target) {
						return player.canCompare(target);
					},
					ai(target) {
						const player = get.player();
						const evt = get.event().getParent();
						if (evt == null) {
							return 0;
						}
						const card = evt.card;
						if (card.number > 9 || !target.hasCards("h", cardx => cardx.number >= card.number + 2)) {
							return -get.attitude(player, target) / Math.sqrt(target.countCards("h"));
						}
						return 0;
					},
				})
				.forResult();
			if (!result?.bool || !result.targets?.length) {
				player.removeGaintag("mingfa");
				return;
			}
			const target = result.targets[0];
			player.logSkill("mingfa", target);
			const next = player.chooseToCompare(target);
			if (!next.fixedResult) {
				next.fixedResult = {};
			}
			next.fixedResult[player.playerid] = event.card;
			const result2 = await next.forResult();
			if (!result2.bool) {
				player.addTempSkill("mingfa_block");
				return;
			}
			await player.gainPlayerCard({
				target,
				position: "he",
				forced: true,
			});
			if (event.card.number === 1) {
				return;
			}
			const card = get.cardPile2(card => card.number === event.card.number - 1);
			if (card) {
				await player.gain({
					cards: [card],
					animate: "gain2",
				});
			}
		},
		group: ["mingfa_choose", "mingfa_add", "mingfa_mark"],
		subSkill: {
			block: {
				mod: {
					playerEnabled(card, player, target) {
						if (player !== target) {
							return false;
						}
					},
				},
			},
			choose: {
				trigger: { player: "phaseJieshuBegin" },
				direct: true,
				filter(event, player) {
					return player.countCards("he") > 0;
				},
				async content(event, trigger, player) {
					const result = await player
						.chooseCard({
							prompt: get.prompt("mingfa"),
							prompt2: "选择展示自己的一张牌",
							position: "he",
							ai(card) {
								return Math.min(13, get.number(card) + 2) / Math.pow(Math.min(2, get.value(card)), 0.25);
							},
						})
						.forResult();
					if (!result.bool || !result.cards?.length) {
						return;
					}
					const card = result.cards[0];
					player.logSkill("mingfa");
					player.removeGaintag("mingfa");
					player.addGaintag(card, "mingfa");
					player.storage.mingfa = card;
					await player.showCards(card, `${get.translation(player)}发动了【明伐】`);
				},
			},
			add: {
				audio: "mingfa",
				trigger: { player: "compare", target: "compare" },
				filter(event, player) {
					if (event.player === player) {
						return !event.iwhile;
					}
					return true;
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					if (player === trigger.player) {
						trigger.num1 = Math.min(13, trigger.num1 + 2);
					} else {
						trigger.num2 = Math.min(13, trigger.num2 + 2);
					}
					game.log(player, "的拼点牌点数+2");
				},
			},
			mark: {
				trigger: { player: "gainEnd" },
				silent: true,
				firstDo: true,
				filter(event, player) {
					return player.storage.mingfa && event.cards.includes(player.storage.mingfa) && player.getCards("h").includes(player.storage.mingfa);
				},
				async content(event, trigger, player) {
					player.addGaintag(player.storage.mingfa, "mingfa");
				},
			},
		},
	},
	rongbei: {
		audio: 2,
		enable: "phaseUse",
		limited: true,
		skillAnimation: true,
		animationColor: "thunder",
		filter(event, player) {
			return game.hasPlayer(current => lib.skill.rongbei.filterTarget(null, player, current));
		},
		filterTarget(card, player, target) {
			for (const i of [1, 2, 3, 4, 5]) {
				if (target.hasEmptySlot(i)) {
					return true;
				}
			}
			return false;
		},
		async content(event, trigger, player) {
			const { target } = event;
			player.awakenSkill(event.name);
			for (const num of [1, 2, 3, 4, 5]) {
				if (!target.hasEmptySlot(num)) {
					continue;
				}
				const card = get.cardPile2(card => get.subtype(card) === `equip${num}` && target.canUse(card, target));
				if (card) {
					await target.chooseUseTarget({
						card,
						forced: true,
						nopopup: true,
					});
				}
			}
		},
		ai: {
			order: 5,
			result: {
				target(player, target) {
					return (target.hasSkillTag("noe") ? 2 : 1) * (5 - target.countCards("e") - target.countDisabled());
				},
			},
		},
	},
};

export const translate = {
	sp_yanghu_prefix: "手杀",
	sp_yanghu: "手杀羊祜",
	mingfa: "明伐",
	mingfa_info: "①结束阶段，你可展示一张牌并记录为“明伐”。②出牌阶段开始时，若“明伐”牌在你的手牌区或装备区，则你可以使用“明伐”牌与一名其他角色拼点。若你赢：你获得对方一张牌并从牌堆中获得一张点数等于“明伐”牌牌面点数-1的牌。若你没赢：你本回合不能使用牌指定其他角色为目标。③你的拼点牌亮出后，你令此牌的点数+2。",
	rongbei: "戎备",
	rongbei_info: "限定技，出牌阶段，你可选择一名有空装备栏的角色。系统为该角色的每个空装备栏选择一张装备牌，然后该角色使用之。",
	"#mingfa1": "明日即为交兵之时，望尔等早做准备。",
	"#mingfa2": "吾行明伐之策，不为掩袭之计。",
	"#rongbei1": "我军虽以德感民，亦不可废弛武备。",
	"#rongbei2": "缮甲训卒，广为戎备，不失伐吴之机。",
	"#sp_yanghu:die": "此生所憾，唯未克东吴也……",
};

export const characterTitle = {
	sp_yanghu: "鹤德璋声",
};

export const rank = "b";

export const rarity = "rare";
