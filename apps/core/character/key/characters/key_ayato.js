import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_ayato: {
		sex: "male",
		group: "key",
		hp: 3,
		skills: ["ayato_jianshen", "ayato_zonghuan"],
		names: "直井|文人",
	},
};

export const skill = {
	//直井文人
	ayato_jianshen: {
		mod: {
			cardnature(card, player) {
				if (get.name(card) == "sha") {
					return "kami";
				}
			},
		},
		ai: { threaten: 3 },
	},
	ayato_zonghuan: {
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return target != player && target.countCards("h") > 0;
		},
		async content(event, trigger, player) {
			const { target } = event;
			const chooseResult = await player
				.chooseButton(["请选择" + get.translation(target) + "的一张手牌", target.getCards("h")], true)
				.set("ai", get.buttonValue)
				.forResult();

			if (!chooseResult.bool) {
				return;
			}

			const card = chooseResult.links[0];

			if (!lib.filter.cardEnabled(card, target)) {
				await target.lose(card, ui.discardPile);
				target.$throw(card);
				game.log(target, "将", card, "置入了弃牌堆");
				return;
			}

			const info = get.info(card);
			let targets2;
			let range;

			if (!info.notarget) {
				const select = get.copy(info.selectTarget);
				if (select == undefined) {
					range = [1, 1];
				} else if (typeof select == "number") {
					range = [select, select];
				} else if (get.itemtype(select) == "select") {
					range = select;
				} else if (typeof select == "function") {
					range = select(card, player);
					if (typeof range == "number") {
						range = [range, range];
					}
				}
				game.checkMod(card, target, range, "selectTarget", target);
			}

			if (info.notarget || range[1] == -1) {
				if (range[1] == -1) {
					const allTargets = game.players.slice(0);
					for (let i = 0; i < allTargets.length; i++) {
						if (!target.canUse(card, allTargets[i])) {
							allTargets.splice(i--, 1);
						}
					}
					if (!allTargets.length) {
						await target.lose(card, ui.discardPile);
						target.$throw(card);
						game.log(target, "将", card, "置入了弃牌堆");
						return;
					}
					targets2 = allTargets;
				} else {
					targets2 = [];
				}

				const boolResult = await player
					.chooseBool()
					.set("prompt", event.prompt || "是否令" + get.translation(target) + (targets2.length ? "对" : "") + get.translation(targets2) + "使用" + get.translation(card) + "?")
					.set("prompt2", "或点「取消」，令其将此牌置入弃牌堆")
					.set("ai", () => {
						let eff = 0;
						for (const t of targets2) {
							eff += get.effect(t, card, target, player);
						}
						return eff > 0;
					})
					.forResult();

				if (boolResult.bool) {
					target.useCard(card, targets2, false, "noai");
					player.draw();
				} else {
					await target.lose(card, ui.discardPile);
					target.$throw(card);
					game.log(target, "将", card, "置入了弃牌堆");
				}
			} else {
				const selectResult = await player
					.chooseTarget()
					.set("_get_card", card)
					.set("source", target)
					.set("filterTarget", (card, player, target) => lib.filter.filterTarget(_status.event._get_card, _status.event.source, target))
					.set("ai", target => {
						const evt = _status.event;
						return get.effect(target, evt._get_card, evt.source, evt.player);
					})
					.set("selectTarget", () => {
						const card = get.card();
						const player = _status.event.source;
						if (card == undefined) {
							return;
						}
						let range;
						const select = get.copy(get.info(card).selectTarget);
						if (select == undefined) {
							if (get.info(card).filterTarget == undefined) {
								return [0, 0];
							}
							range = [1, 1];
						} else if (typeof select == "number") {
							range = [select, select];
						} else if (get.itemtype(select) == "select") {
							range = select;
						} else if (typeof select == "function") {
							range = select(card, player);
							if (typeof range == "number") {
								range = [range, range];
							}
						}
						game.checkMod(card, player, range, "selectTarget", player);
						return range;
					})
					.set("prompt", event.prompt || "选择" + get.translation(target) + "使用" + get.translation(card) + "的目标")
					.set("prompt2", "或点「取消」令其将此牌置入弃牌堆")
					.forResult();

				if (selectResult.bool) {
					target.useCard(card, selectResult.targets, false, "noai");
					player.draw();
				} else {
					await target.lose(card, ui.discardPile);
					target.$throw(card);
					game.log(target, "将", card, "置入了弃牌堆");
				}
			}
		},
		ai: { order: 10, result: { target: -1 } },
	},
};

export const translate = {
	key_ayato: "直井文人",
	ayato_jianshen: "僭神",
	ayato_jianshen_info: "锁定技，你手牌中的【杀】均视为神属性。",
	ayato_zonghuan: "纵幻",
	ayato_zonghuan_info: "出牌阶段限一次，你可以观看一名其他角色的手牌，然后选择一项：将其中的一张牌置入弃牌堆，或以该角色的视角使用其中的一张，然后摸一张牌。",
};

export const rank = "b";

export const rarity = "legend";
