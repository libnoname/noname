import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_miki: {
		sex: "female",
		group: "key",
		hp: 3,
		skills: ["miki_shenqiang", "miki_huanmeng", "miki_zhiluo"],
		names: "野村|美希",
	},
};

export const skill = {
	//野村美希
	miki_shenqiang: {
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		forced: true,
		filter(event, player) {
			return event.name != "phase" || game.phaseNumber == 0;
		},
		async content(event, trigger, player) {
			await player.equip(game.createCard2("miki_hydrogladiator", "club", 6));
			await player.equip(game.createCard2("miki_binoculars", "diamond", 6));
		},
		mod: {
			canBeDiscarded(card, player, target) {
				if (get.position(card) == "e" && get.subtypes(card).some(subtype => ["equip1", "equip5"].includes(subtype)) && player != target) {
					return false;
				}
			},
		},
	},
	miki_huanmeng: {
		inherit: "kamome_huanmeng",
	},
	miki_zhiluo: {
		trigger: { global: "phaseEnd" },
		filter(event, player) {
			return !event.player.countCards("e") && player.inRange(event.player);
		},
		locked: true,
		async cost(event, trigger, player) {
			event.result = { bool: true, cost_data: { index: 0 } };
			if (player.canUse("sha", trigger.player, false)) {
				const { index } = await player
					.chooseControl()
					.set("prompt", "制裸：请选择一项")
					.set("choiceList", ["摸一张牌", "视为对" + get.translation(trigger.player) + "使用一张【杀】"])
					.set("ai", () => {
						if (get.effect(_status.event.getTrigger().player, { name: "sha" }, _status.event.player) > 0) {
							return 1;
						}
						return 0;
					})
					.forResult();
				event.result.cost_data.index = index;
			}
		},
		async content(event, trigger, player) {
			const result = event.cost_data;
			if (result.index == 0) {
				player.logSkill("miki_zhiluo");
				player.draw();
			} else {
				player.useCard({ name: "sha", isCard: true }, trigger.player, "miki_zhiluo");
			}
		},
	},
	miki_hydrogladiator_skill: {
		trigger: {
			source: "damageSource",
		},
		locked: true,
		popup: "海德洛",
		filter(event, player) {
			return (
				event.getParent().name == "sha" &&
				game.hasPlayer(current => {
					return (current == event.player || (current != player && get.distance(current, event.player) <= 1)) && current.countDiscardableCards(player, "he") > 0;
				})
			);
		},
		async cost(event, trigger, player) {
			const list = [];
			const choiceList = [];
			if (trigger.player.countDiscardableCards(player, "he") > 0) {
				list.push(true);
				choiceList.push("弃置" + get.translation(trigger.player) + "的两张牌");
			}
			if (
				game.hasPlayer(current => {
					return current != player && get.distance(current, trigger.player) <= 1;
				})
			) {
				list.push(false);
				choiceList.push("弃置所有至" + get.translation(trigger.player) + "距离为1的角色的各一张牌");
			}
			let index;
			if (list.length == 1) {
				index = 0;
			} else {
				const result = await player
					.chooseControl()
					.set("choiceList", choiceList)
					.set("prompt", "海德洛格拉迪尔特·改")
					.set("ai", () => {
						const player = _status.event.player;
						const source = _status.event.getTrigger().player;
						const num = game.countPlayer(current => {
							if (current != player && get.distance(current, source) <= 1 && current.countDiscardableCards(player, "he") > 0) {
								return -get.sgn(get.attitude(player, current));
							}
						});
						if (num > Math.min(2, source.countDiscardableCards(player, "he"))) {
							return 1;
						}
						return 0;
					})
					.forResult();
				index = result.index;
			}
			if (list[index]) {
				event.result = {
					bool: true,
					cost_data: { type: "single" },
					targets: [trigger.player],
				};
			} else {
				event.result = {
					bool: true,
					cost_data: { type: "multiple" },
					targets: game
						.filterPlayer(current => {
							return current != player && get.distance(current, trigger.player) <= 1;
						})
						.sortBySeat(),
				};
			}
		},
		async content(event, trigger, player) {
			if (event.cost_data.type == "single") {
				await player.discardPlayerCard(event.targets[0], "he", 2, true);
				return;
			}
			for (const target of event.targets) {
				if (target.countDiscardableCards(player, "he") > 0) {
					await player.discardPlayerCard(target, "he", true);
				}
			}
		},
	},
	miki_binoculars: {
		locked: true,
		ai: {
			viewHandcard: true,
			skillTagFilter(player, tag, arg) {
				if (player == arg) {
					return false;
				}
			},
		},
	},
};

export const translate = {
	key_miki: "野村美希",
	miki_shenqiang: "神枪",
	miki_shenqiang_info: "锁定技，游戏开始时，你将一张【海德洛格拉迪尔特·改】和一张【望远镜】置入你的装备区。你装备区内的武器牌和宝物牌不能被其他角色弃置。",
	miki_huanmeng: "幻梦",
	miki_huanmeng_info: "准备阶段开始时，你可以观看牌堆顶的X+1张牌并可以按任意顺序置于牌堆顶或牌堆底（X为你装备区内的牌数）。",
	miki_zhiluo: "治裸",
	miki_zhiluo_info: "锁定技，一名其他角色的回合结束时，若其在你的攻击范围内且其装备区内没有牌，则你选择：①摸一张牌。②视为对其使用一张【杀】。",
	miki_hydrogladiator_skill: "海德洛格拉迪尔特·改",
	miki_binoculars: "望远镜",
	miki_binoculars_info: "锁定技，其他角色的手牌对你可见。",
};

export const rank = "bp";

export const rarity = "epic";
