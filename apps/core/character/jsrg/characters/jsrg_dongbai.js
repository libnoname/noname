import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_dongbai: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["jsrgshichong", "jsrg_new_lianzhu"],
	},
};

export const skill = {
	//董白
	jsrgshichong: {
		zhuanhuanji: true,
		trigger: { player: "useCardToPlayered" },
		direct: true,
		filter(event, player) {
			return event.target != player && event.targets.length == 1 && event.target.isIn() && event.target.countCards("h");
		},
		mark: true,
		marktext: "☯",
		intro: {
			content(storage, player) {
				let str = "转换技。当你使用牌指定其他角色为唯一目标后，";
				if (storage) {
					return str + "目标角色可以交给你一张手牌。";
				}
				return str + "你可以获得目标角色一张手牌。";
			},
		},
		async content(event, trigger, player) {
			let result;
			if (!player.storage.jsrgshichong) {
				result = await player
					.chooseBool(get.prompt("jsrgshichong", trigger.target), "你可以获得该角色的一张手牌")
					.set("ai", () => {
						return _status.event.bool;
					})
					.set("bool", get.attitude(player, trigger.target) <= 0)
					.forResult();
			} else {
				result = await trigger.target
					.chooseCard("是否发动" + get.translation(player) + "的【恃宠】？", "你可以选择一张手牌，并交给该角色")
					.set("ai", card => {
						if (_status.event.goon) {
							return 5 - get.value(card);
						}
						return 0 - get.value(card);
					})
					.set("goon", get.attitude(trigger.target, player) > 2)
					.forResult();
			}
			if (result.bool) {
				if (!player.storage.jsrgshichong) {
					player.logSkill("jsrgshichong", trigger.target);
					player.gainPlayerCard(trigger.target, "h", true);
				} else {
					trigger.target.logSkill("jsrgshichong", player);
					trigger.target.give(result.cards, player);
				}
				player.changeZhuanhuanji("jsrgshichong");
			}
		},
	},
	jsrglianzhu: {
		enable: "phaseUse",
		usable: 1,
		filterCard: { color: "black" },
		position: "h",
		filterTarget: lib.filter.notMe,
		lose: false,
		discard: false,
		delay: false,
		async content(event, trigger, player) {
			const { cards, target } = event;

			await player.showCards(cards, `${get.translation(player)}发动了【连诛】`);
			await player.give(cards, target, true);

			const targets = game.filterPlayer(current => current.group === target.group && current !== player && player.canUse("guohe", current));
			await game.delayx();

			await game.doAsyncInOrder(targets, current =>
				player.useCard({
					card: {
						name: "guohe",
						isCard: true,
					},
					targets: [current],
				})
			);
		},
		ai: {
			order: 4,
			result: {
				target(player, target) {
					let targets = game.filterPlayer(current => {
						return current.group == target.group && current != player;
					});
					let eff = targets.reduce((p, c) => {
						return p + get.effect(c, { name: "guohe" }, player, player);
					}, 0);
					if (ui.selected.cards.length) {
						eff += get.value(ui.selected.cards[0], target);
					}
					return eff;
				},
			},
		},
	},
	jsrg_new_lianzhu: {
		trigger: {
			player: "phaseJieshuBegin",
		},
		async cost(event, trigger, player) {
			const card = new lib.element.VCard({ name: "guohe", isCard: true });
			const targets = game.filterPlayer(current => player.canUse(card, current));
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (card, player, target) => {
					return get.event().targetx.includes(target);
				})
				.set("targetx", targets)
				.set("ai", target => {
					const card = new lib.element.VCard({ name: "guohe", isCard: true }),
						player = get.player();
					return get.effect(target, card, player, player);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const { targets, name } = event;
			const result = {
				targets,
				card: new lib.element.VCard({ name: "guohe", isCard: true }),
			};
			const next = player.useResult(result, event);
			player
				.when("useCardAfter")
				.filter(evt => evt == next)
				.step(async (event, trigger, player) => {
					if (trigger.targets?.length > 1) {
						return;
					}
					const target = trigger.targets[0];
					if (!target?.isIn()) {
						return;
					}
					player.line(target, "green");
					let current = target.getNext();
					while (current != target) {
						if (current?.isIn()) {
							break;
						}
						current = current.getNext();
					}
					const bool = target == current || player == current,
						prompt = bool ? "结束此流程" : `令${get.translation(player)}对${get.translation(current)}发动〖连诛〗`;
					const result = await target
						.chooseControl()
						.set("choiceList", ["失去1点体力", prompt])
						.set("prompt", "连诛：请选择一项")
						.set("ai", () => get.event().resultx)
						.set(
							"resultx",
							(() => {
								if (bool) {
									return 1;
								}
								const eff1 = get.effect(target, { name: "losehp" }, target, target),
									eff2 = get.effect(current, { name: "guohe" }, player, target);
								return eff1 > eff2 ? 0 : 1;
							})()
						)
						.forResult();
					if (result.index == 0) {
						await target.loseHp();
					} else {
						if (bool) {
							return;
						}
						const card = new lib.element.VCard({ name: "guohe", isCard: true });
						if (!player.canUse(card, current, false)) {
							return;
						}
						const resultx = {
							skill: name,
							targets: [current],
						};
						await player.useResult(resultx, event);
					}
				});
			await next;
		},
		subSkill: {
			backup: {
				filterCard: () => false,
				selectCard: -1,
				position: "h",
				viewAs: {
					name: "guohe",
					isCard: true,
				},
				prompt: "视为使用一张【过河拆桥】",
				check(card) {
					return 7 - get.value(card);
				},
				log: false,
			},
		},
	},
};

export const translate = {
	jsrg_dongbai: "起董白",
	jsrg_dongbai_prefix: "起",
	jsrgshichong: "恃宠",
	jsrgshichong_info: "转换技，当你使用牌指定其他角色为唯一目标后，阳：你可以获得目标角色一张手牌；阴：目标角色可以交给你一张手牌。",
	jsrglianzhu: "连诛",
	jsrglianzhu_info: "出牌阶段限一次。你可以展示一张黑色手牌并交给一名其他角色，然后视为你对所有与其势力相同的其他角色依次使用一张【过河拆桥】。",
	jsrg_new_lianzhu: "连诛",
	jsrg_new_lianzhu_info: "结束阶段，你可视为使用一张【过河拆桥】，结算后此牌唯一目标须选择一项：1.失去1点体力；2.令你对其下家发动此技能。",
};

export const dynamicTranslate = {
	jsrgshichong(player) {
		const bool = player.storage.jsrgshichong;
		let yang = "你可以获得目标角色一张手牌",
			yin = "目标角色可以交给你一张手牌";
		if (bool) {
			yin = `<span class='bluetext'>${yin}</span>`;
		} else {
			yang = `<span class='firetext'>${yang}</span>`;
		}
		let start = "转换技，当你使用牌指定其他角色为唯一目标后，",
			end = "。";
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
};

export const characterTitle = {
	jsrg_dongbai: "魔姬",
};

export const rank = "c";

export const rarity = "rare";
