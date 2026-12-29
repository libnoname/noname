import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_wangcan: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["spqiai", "spshanxi"],
	},
};

export const skill = {
	spqiai: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.hasCards("he", card => get.type(card) !== "basic");
		},
		filterCard(card) {
			return get.type(card) !== "basic";
		},
		position: "he",
		filterTarget: lib.filter.notMe,
		delay: false,
		discard: false,
		lose: false,
		check(card) {
			const player = _status.event.player;
			if (get.position(card) === "e" && card.name === "jinhe") {
				return 10;
			}
			if (player.isHealthy()) {
				return 7 - get.value(card);
			}
			return 9 - get.value(card);
		},
		async content(event, trigger, player) {
			const { cards, target } = event;
			await player.give(cards, target, true);
			if (!target.isIn()) {
				return;
			}
			if (player.isHealthy()) {
				await player.draw(2);
				return;
			}
			const result = await target
				.chooseControl({
					choiceList: [`令${get.translation(player)}回复1点体力`, `令${get.translation(player)}摸两张牌`],
				})
				.forResult();
			if (result.index === 0) {
				await player.recover();
				return;
			}
			await player.draw(2);
		},
		ai: {
			order: 8,
			result: {
				player: 1,
				target(player, target) {
					if (ui.selected.cards.length) {
						const card = ui.selected.cards[0];
						const val = get.value(card, target);
						if (val < 0) {
							return -1;
						}
						if (target.hasSkillTag("nogain")) {
							return 0;
						}
						const useval = target.getUseValue(card);
						if (val < 1 || useval <= 0) {
							return 0.1;
						}
						return Math.sqrt(useval);
					}
					return 0;
				},
			},
		},
	},
	spshanxi: {
		audio: 2,
		init(player) {
			game.addGlobalSkill("spshanxi_bj");
		},
		onremove(player) {
			if (!game.hasPlayer(current => current.hasSkill("spshanxi", null, null, false), true)) {
				game.removeGlobalSkill("spshanxi_bj");
			}
		},
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			return game.hasPlayer(current => current !== player && !current.hasMark("spshanxi"));
		},
		async cost(event, trigger, player) {
			let eff = 0;
			const target = game.findPlayer(current => current !== player && current.hasMark("spshanxi"));
			if (target) {
				eff = -get.attitude(player, target) / Math.sqrt(Math.max(1, target.hp));
			}
			event.result = await player
				.chooseTarget({
					prompt: get.prompt("spshanxi"),
					prompt2: "令一名其他角色获得“檄”",
					filterTarget(card, player, target) {
						return target !== player && !target.hasMark("spshanxi");
					},
					ai(target) {
						return -get.attitude(_status.event.player, target) / Math.sqrt(Math.max(1, target.hp)) - eff;
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			for (const current of game.filterPlayer()) {
				if (current === target) {
					current.addMark("spshanxi", 1);
					continue;
				}
				const num = current.countMark("spshanxi");
				if (num > 0) {
					current.removeMark("spshanxi", num);
				}
			}
		},
		marktext: "檄",
		intro: {
			name2: "檄",
			content: "已被设下索命檄文",
		},
		group: "spshanxi_suoming",
		ai: { threaten: 3.3 },
	},
	spshanxi_suoming: {
		audio: "spshanxi",
		trigger: { global: "recoverAfter" },
		forced: true,
		sourceSkill: "spshanxi",
		filter(event, player) {
			return event.player.hasMark("spshanxi") && event.player.hp > 0;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const target = trigger.player;
			if (target.countCards("he") < 2) {
				await target.loseHp();
				return;
			}
			const result = await target
				.chooseCard({
					prompt: `交给${get.translation(player)}两张牌，或失去1点体力`,
					selectCard: 2,
					position: "he",
					ai(card) {
						return 9 - get.value(card);
					},
				})
				.forResult();
			if (!result.bool || !result.cards?.length) {
				await target.loseHp();
				return;
			}
			await target.give(result.cards, player);
		},
	},
	spshanxi_bj: {
		trigger: { player: "dieAfter" },
		sourceSkill: "spshanxi",
		filter(event, player) {
			for (const i of game.players) {
				if (i.hasSkill("spshanxi_suoming", null, null, false)) {
					return false;
				}
			}
			return true;
		},
		silent: true,
		forceDie: true,
		charlotte: true,
		async content(event, trigger, player) {
			game.removeGlobalSkill("spshanxi_bj");
		},
		ai: {
			effect: {
				target(card, player, target) {
					const suoming = game.findPlayer(current => current.hasSkill("spshanxi_suoming"));
					if (suoming && _status.event && target === _status.event.dying && target.hasMark("spshanxi")) {
						if (target.countCards("he") < 2) {
							return "zerotarget";
						}
						return [1, get.attitude(target, suoming) > 0 ? 0 : -1.2];
					}
				},
			},
		},
	},
};

export const translate = {
	sp_wangcan_prefix: "手杀",
	sp_wangcan: "手杀王粲",
	spqiai: "七哀",
	spqiai_info: "出牌阶段限一次，你可以将一张非基本牌交给一名其他角色。然后其选择一项：①你回复1点体力。②你摸两张牌。",
	spshanxi: "善檄",
	spshanxi_suoming: "善檄",
	spshanxi_info: "出牌阶段开始时，你可令一名其他角色获得“檄”标记并清除场上已有的其他“檄”标记（若有）。有“檄”标记的角色回复体力时，若其体力值大于0，则其需选择一项：①交给你两张牌。②失去1点体力。",
	"#spqiai1": "恨我无时谋，譬诸具官臣。",
	"#spqiai2": "鞠躬中坚内，微画无所陈。",
	"#spshanxi1": "连舫逾万艘，带甲千万人。",
	"#spshanxi2": "率彼东南路，将定一举勋。",
	"#sp_wangcan:die": "虽无铅刀用，庶几奋薄身……",
};

export const characterTitle = {
	sp_wangcan: "词章纵横",
};

export const rank = "b";

export const rarity = "rare";
