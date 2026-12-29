import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_dongguiren: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["olhexu", "olzeguang", "olchengen"],
		names: "董|null",
	},
};

export const skill = {
	//董予安
	olhexu: {
		audio: 2,
		mod: {
			maxHandcard(player, num) {
				return (
					num +
					player
						.getCards("h", card => !get.is.damageCard(card))
						.map(card => get.type2(card))
						.unique().length
				);
			},
		},
	},
	olzeguang: {
		audio: 2,
		usable: 1,
		trigger: {
			target: "useCardToTargeted",
		},
		filter(event, player) {
			return get.is.damageCard(event.card) && player.hasCards("he", card => player.canRecast(card));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCard({
					prompt: get.prompt2(event.skill),
					position: "he",
					selectCard: Math.min(
						player.countCards("he", card => player.canRecast(card)),
						3
					),
					filterCard: (card, player) => player.canRecast(card),
					ai(card) {
						return 6 - get.value(card);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const { cards } = event;
			await player.recast(cards);
			player.addTempSkill(event.name + "_give");
			player.markAuto(event.name + "_give", [[trigger, cards]]);
		},
		subSkill: {
			give: {
				charlotte: true,
				onremove: true,
				trigger: {
					global: "damageSource",
				},
				filter(event, player) {
					return player.getStorage("olzeguang_give").some(arr => arr[0].card == event.card && arr[1].someInD("d"));
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const cards = player.getStorage(event.name).find(arr => arr[0].card == trigger.card)?.[1];
					const toGive = cards.filterInD("d");
					const result = await player
						.chooseTarget({
							createDialog: ["泽光：你可以令一名角色获得这些牌", toGive, [dialog => dialog.buttons.forEach(i => i.style.setProperty("opacity", 1)), "handle"]],
							ai(target) {
								const { cards, player } = get.event();
								return get.attitude(player, target) * get.value(cards, target);
							},
						})
						.set("cards", toGive)
						.forResult();
					if (result.bool && result.targets?.length) {
						const {
							targets: [target],
						} = result;
						player.line(target);
						await target.gain({ cards: toGive, animate: "gain2" });
					}
				},
			},
		},
	},
	olchengen: {
		audio: 2,
		trigger: { global: "phaseEnd" },
		filter(event, player) {
			const current = _status.currentPhase;
			return current?.countCards("h") <= player.countCards("h") && game.hasPlayer(target => player.canCompare(target));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					filterTarget(card, player, target) {
						return player.canCompare(target);
					},
					ai(target) {
						return -get.attitude(get.player(), target) / target.countCards("h");
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			const result = await player.chooseToCompare(target).forResult();
			if (result.bool) {
				const cards = [result.player, result.target];
				while (cards.length) {
					if (!cards.some(card => get.position(card) == "d" && (player.hasUseTarget(card, void 0, false) || (get.info(card).notarget && lib.filter.cardEnabled(card, player))))) {
						break;
					}
					const result = await player
						.chooseCardButton({
							cards: cards.filterInD("d"),
							prompt: "承恩：请选择要使用的拼点牌",
							filter(button) {
								const card = button.link;
								const player = get.player();
								return player.hasUseTarget(card, void 0, false) || (get.info(card).notarget && lib.filter.cardEnabled(card, player));
							},
							ai(button) {
								return get.player().getUseValue(button.link);
							},
						})
						.forResult();
					const { links } = result;
					if (links?.length) {
						cards.remove(links[0]);
						await player.chooseUseTarget({ card: links[0], addCount: false });
					} else {
						break;
					}
				}
			} else {
				await target
					.chooseToUse({
						prompt: `承恩：是否对${get.translation(player)}使用一张【杀】`,
						filterCard(card, player, event) {
							if (get.itemtype(card) !== "card" || get.name(card) != "sha") {
								return false;
							}
							return lib.filter.filterCard.call(this, card, player, event);
						},
						filterTarget(card, player, target) {
							const { sourcex } = get.event();
							if (target != sourcex && !ui.selected.targets.includes(sourcex)) {
								return false;
							}
							return lib.filter.filterTarget.apply(this, arguments);
						},
						complexTarget: true,
					})
					.set("targetRequired", true)
					.set("complexSelect", true)
					.set("sourcex", player)
					.forResult();
			}
		},
	},
};

export const translate = {
	ol_dongguiren: "董予安",
	olhexu: "和煦",
	olhexu_info: "锁定技，你的手牌上限+X（X为你非伤害牌的类别数）。",
	olzeguang: "泽光",
	olzeguang_info: "每回合限一次，当你成为伤害牌的目标后，你可重铸三张牌（不足则全部重铸)。然后若此伤害牌造成伤害，你可令一名角色获得重铸牌。",
	olchengen: "承恩",
	olchengen_info: "每回合结束时，若当前回合角色的手牌数小于等于你，你可与一名角色拼点。若你赢，你可使用拼点牌；若你没赢，拼点目标可对你使用一张【杀】。",
	"#olhexu1": "和风拂汉柳，细雨润未央。",
	"#olhexu2": "妾心若春水，潺潺解君忧。",
	"#olzeguang1": "且行且过，深宫之内亦有暖阳。",
	"#olzeguang2": "执灯映寒雪，长夜虽漫，可待春晖。",
	"#olchengen1": "承恩长乐不觉久，惟愿君王万载长。",
	"#olchengen2": "妾非皎月，但为萤火，与君共明晦。",
	"#ol_dongguiren:die": "汉之广矣，不可泳思。",
};

export const characterTitle = {
	ol_dongguiren: "衣雪宫柳",
};

export const rank = "bm";

export const rarity = "rare";
