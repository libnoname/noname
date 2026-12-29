import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_chenfan: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["jsrggangfen", "jsrgdangren"],
	},
};

export const skill = {
	//陈蕃
	jsrggangfen: {
		trigger: { global: "useCardToPlayer" },
		filter(event, player) {
			if (event.card.name !== "sha") {
				return false;
			}
			if (event.player === player || event.player.countCards("h") <= player.countCards("h")) {
				return false;
			}
			return !event.targets.includes(player) && lib.filter.targetEnabled(event.card, event.player, player);
		},
		logTarget: "player",
		prompt2(event, player) {
			return `你可以成为该角色使用的${get.translation(event.card)}的额外目标，并令所有其他角色也选择是否成为此牌的目标。然后该角色展示所有手牌，若其中的黑色牌数量小于此牌目标数，则此牌无效。`;
		},
		check(event, player) {
			if (
				event.targets.reduce((p, c) => {
					return p + get.effect(c, event.card, event.player, player);
				}, 0) >= 0
			) {
				return false;
			}
			//绝对保守策略：队友数大于来源牌数才发动技能
			return game.countPlayer(current => event.targets.includes(current) || get.attitude(current, player) > 0) > event.player.countCards("h");
		},
		async content(event, trigger, player) {
			trigger.targets.add(player);
			const source = trigger.player;
			const targets = game
				.filterPlayer(current => {
					return current !== player && current !== source && !trigger.targets.includes(current) && lib.filter.targetEnabled(trigger.card, source, current);
				})
				.sortBySeat();
			for (const target of targets) {
				const { bool } = await target
					.chooseBool(`是否也成为${get.translation(trigger.card)}的目标？`, `若最终目标数大于${get.translation(source)}手牌中的黑色牌数，则此牌无效。`)
					.set("ai", () => get.event().choice)
					.set(
						"choice",
						(() => {
							if (get.attitude(target, player) < 0) {
								return false;
							}
							return game.countPlayer(current => trigger.targets.includes(current) || get.attitude(current, player) > 0) > trigger.player.countCards("h");
						})()
					)
					.forResult();
				if (bool) {
					target.addExpose(0.15);
					target.chat("我也上！");
					target.line(source);
					trigger.targets.add(target);
					game.log(target, "也成为了", trigger.card, "的目标");
					await game.delayx();
				}
			}
			await source.showHandcards();
			const blackNum = source.countCards("h", card => get.color(card, source) === "black");
			if (blackNum < trigger.targets.length) {
				trigger.getParent().all_excluded = true;
				trigger.targets.length = 0;
				trigger.untrigger();
			}
		},
		ai: {
			expose: 0.2,
			threaten: 4.5,
		},
	},
	jsrgdangren: {
		zhuanhuanji: true,
		enable: "chooseToUse",
		filter(event, player) {
			if (player.storage.jsrgdangren) {
				return false;
			} // || event.name != "chooseToUse"
			const card = get.autoViewAs({ name: "tao", isCard: true });
			return event.filterCard(card, player, event) && event.filterTarget(card, player, player);
		},
		viewAs: { name: "tao", isCard: true },
		filterTarget(card, player, target) {
			return target === player;
		},
		selectTarget: -1,
		filterCard() {
			return false;
		},
		selectCard: -1,
		check() {
			const player = get.player();
			if (player.isDying()) {
				return true;
			}
			return (
				game.countPlayer(current => {
					return current.hp <= 2 && get.attitude(player, current) > 0;
				}) >
				game.countPlayer(current => {
					return current.hp <= 2 && get.attitude(player, current) <= 0;
				})
			);
		},
		log: false,
		prompt: "视为对自己使用【桃】",
		async precontent(event, trigger, player) {
			player.logSkill("jsrgdangren");
			player.changeZhuanhuanji("jsrgdangren");
		},
		hiddenCard(player, name) {
			return name === "tao";
		},
		mark: true,
		marktext: "☯",
		intro: {
			content(storage) {
				if (storage) {
					return "当你可以对其他角色使用【桃】时，你须视为使用之。";
				}
				return "当你需要对自己使用【桃】时，你可以视为使用之";
			},
		},
		ai: {
			//仅能对自己使用桃
			save: true,
			skillTagFilter(player, arg, target) {
				return (player == target) != player.storage.jsrgdangren;
			},
		},
		group: "jsrgdangren_save",
		subSkill: {
			save: {
				trigger: { player: "chooseToUseBegin" },
				filter(event, player) {
					if (event.responded || !player.storage.jsrgdangren) {
						return false;
					}
					const card = get.autoViewAs({ name: "tao", isCard: true });
					if (!event.filterCard(card, player, event)) {
						return false;
					}
					const backup = _status.event;
					_status.event = event;
					const hasTarget = game.hasPlayer(current => {
						return current !== player && event.filterTarget(card, player, current);
					});
					_status.event = backup;
					return hasTarget;
				},
				async cost(event, trigger, player) {
					const card = get.autoViewAs({ name: "tao", isCard: true });
					const backup = _status.event;
					_status.event = trigger;
					const targets = game.filterPlayer(current => {
						return current !== player && trigger.filterTarget(card, player, current);
					});
					_status.event = backup;
					if (targets.length === 1) {
						event.result = { bool: true, targets };
					} else {
						event.result = await player
							.chooseTarget(true, "当仁：请选择【桃】的目标", (card, player, target) => {
								return get.event().targets.includes(target);
							})
							.set("targets", targets)
							.forResult();
					}
				},
				async content(event, trigger, player) {
					trigger.result = {
						bool: true,
						card: { name: "tao", isCard: true },
						targets: event.targets,
					};
					trigger.untrigger();
					trigger.set("responded", true);
					player.changeZhuanhuanji("jsrgdangren");
				},
			},
		},
	},
};

export const translate = {
	jsrg_chenfan: "衰陈蕃",
	jsrg_chenfan_prefix: "衰",
	jsrggangfen: "刚忿",
	jsrggangfen_info: "当手牌数大于你的角色使用【杀】指定其他角色为目标时，你可以成为此【杀】的额外目标，并令所有其他角色也选择是否如此做。然后使用者展示其手牌，若其黑色手牌数小于目标数，则取消此【杀】的所有目标。",
	jsrgdangren: "当仁",
	jsrgdangren_info: "转换技，阳：当你需要对自己使用【桃】时，你可以视为使用之。阴：当你可以对其他角色使用【桃】时，你须视为使用之。",
};

export const dynamicTranslate = {
	jsrgdangren(player) {
		const bool = player.storage.jsrgdangren;
		let yang = "当你需要对自己使用【桃】时，你可以视为使用之",
			yin = "当你可以对其他角色使用【桃】时，你须视为使用之";
		if (bool) {
			yin = `<span class='bluetext'>${yin}</span>`;
		} else {
			yang = `<span class='firetext'>${yang}</span>`;
		}
		let start = "转换技，",
			end = "。";
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
};

export const characterTitle = {
	jsrg_chenfan: "不畏强御",
};

export const rank = "am";

export const rarity = "legend";
