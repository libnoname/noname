import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_yuzuru: {
		sex: "male",
		group: "key",
		hp: 5,
		skills: ["yuzuru_wuxin", "yuzuru_deyi"],
		names: "音无|结弦",
	},
};

export const skill = {
	//音无结弦
	yuzuru_wuxin: {
		trigger: { player: "phaseJieshuBegin" },
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCardTarget({
					filterTarget() {
						if (ui.selected.cards.length) {
							return false;
						}
						return true;
					},
					filterCard() {
						if (ui.selected.targets.length) {
							return false;
						}
						return lib.filter.cardDiscardable.apply(this, arguments);
					},
					selectTarget() {
						if (!ui.selected.cards.length) {
							return [1, 1];
						}
						return [0, 0];
					},
					selectCard() {
						if (ui.selected.targets.length) {
							return [0, 0];
						}
						if (!ui.selected.cards.length) {
							return [0, 2];
						}
						return [2, 2];
					},
					prompt: get.prompt2(event.skill),
					complexCard: true,
					complexTarget: true,
					ai1(card) {
						player = _status.event.player;
						if (player.hp > 3) {
							return 0;
						}
						return player.getDamagedHp() * 2 - get.value(card);
					},
					ai2(target) {
						if (player.hp < 4 || target.hasSkillTag("nogain")) {
							return 0;
						}
						return get.attitude(_status.event.player, target);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			if (event.cards && event.cards.length) {
				player.discard(event.cards);
				player.recover();
			} else {
				const target = event.targets[0];
				player.loseHp();
				target.draw(2);
			}
		},
	},
	yuzuru_deyi: {
		derivation: ["yuzuru_kunfen", "yuzuru_quji", "yuzuru_wangsheng", "yuzuru_kunfen_rewrite", "yuzuru_quji_rewrite"],
		trigger: { global: "dieAfter" },
		forced: true,
		juexingji: true,
		skillAnimation: true,
		animationColor: "orange",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.changeSkills(["yuzuru_kunfen", "yuzuru_quji", "yuzuru_wangsheng"], ["yuzuru_wuxin"]);
			await player.loseMaxHp();
			await player.recover();
		},
	},
	yuzuru_kunfen: {
		trigger: { player: "phaseJieshuBegin" },
		forced: true,
		async content(event, trigger, player) {
			if (!player.storage._yuzuru_sss) {
				await player.loseHp();
			}
			await player.draw(2);

			if (player.countCards("he") < 2) {
				return;
			}

			const result = await player
				.chooseCardTarget({
					selectCard: 2,
					filterTarget: lib.filter.notMe,
					prompt: "是否交给一名其他角色两张牌？",
					position: "he",
					ai1(card) {
						const player = _status.event.player;
						if (player.maxHp - player.hp == 1 && card.name == "du") {
							return 30;
						}
						const check = player.countCards("h") - 2;
						if (check < 1) {
							return 0;
						}
						if (player.hp > 1 && check < 2) {
							return 0;
						}
						return get.unuseful(card) + 9;
					},
					ai2(target) {
						const att = get.attitude(_status.event.player, target);
						if (ui.selected.cards.length == 1 && ui.selected.cards[0].name == "du") {
							return 1 - att;
						}
						return att - 2;
					},
				})
				.forResult();

			if (result.bool) {
				await player.give(result.cards, result.targets[0]);
			}
		},
	},
	yuzuru_quji: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		position: "he",
		filterCard: true,
		selectCard() {
			let player = _status.event.player;
			return player.getDamagedHp();
		},
		filterTarget(card, player, target) {
			return target != player && target.hp < target.maxHp;
		},
		filter(event, player) {
			return player.hp < player.maxHp;
		},
		selectTarget() {
			return [1, ui.selected.cards.length];
		},
		complexSelect: true,
		check(card) {
			if (!_status.event.player.storage._yuzuru_sss && get.color(card) == "black") {
				return -1;
			}
			return 9 - get.value(card);
		},
		line: { color: [194, 117, 92] },
		async content(event, trigger, player) {
			const { cards, target, targets } = event;
			await target.recover();
			if (target == targets[targets.length - 1] && !player.storage._yuzuru_sss) {
				for (const card of cards) {
					if (get.color(card, player) == "black") {
						await player.loseHp();
						break;
					}
				}
			}
		},
		ai: {
			result: {
				target: 1,
			},
			order: 6,
		},
	},
	yuzuru_wangsheng: {
		trigger: { player: "dieBegin" },
		forced: true,
		juexingji: true,
		skillAnimation: true,
		animationColor: "soil",
		async content(event, trigger, player) {
			trigger.cancel();
			await player.awakenSkill(event.name);
			player.storage._yuzuru_sss = true;
			if (player.countCards("he") > 0) {
				const result = await player
					.chooseCardTarget({
						selectCard: [1, Infinity],
						filterTarget: lib.filter.notMe,
						prompt: "将任意张牌交给一名其他角色，或点【取消】。",
						position: "he",
						ai1: card => {
							const player = _status.event.player;
							if (get.suit(card, false) == "heart" && game.hasPlayer(current => current.hasSkill("kanade_mapo") && get.attitude(player, current) > 0)) {
								return 1;
							}
							return 0;
						},
						ai2: kanade => {
							if (kanade.hasSkill("kanade_mapo") && get.attitude(_status.event.player, kanade) > 0) {
								return 2;
							}
							return 0;
						},
						allowChooseAll: true,
					})
					.forResult();
				if (result.bool) {
					await player.give(result.cards, result.targets[0]);
				}
			}
			await player.loseMaxHp();
			if (player.hp < 2) {
				await player.recover(2 - player.hp);
			}
		},
	},
};

export const translate = {
	key_yuzuru: "音无结弦",
	yuzuru_wuxin: "无心",
	yuzuru_wuxin_info: "结束阶段，你可以选择一项：失去1点体力并令一名角色摸两张牌，或弃置两张牌并回复1点体力。",
	yuzuru_deyi: "得义",
	yuzuru_deyi_info: `觉醒技，当有其他角色死亡后，你减1点体力上限并回复1点体力，失去技能${get.poptip("yuzuru_wuxin")}，获得技能${get.poptip("yuzuru_wangsheng")}${get.poptip("yuzuru_kunfen")}和${get.poptip("yuzuru_quji")}。`,
	yuzuru_wangsheng: "往生",
	yuzuru_wangsheng_info: `觉醒技，当你即将死亡时，你防止此次死亡。你可以将任意张牌交给一名其他角色，然后减1点体力上限并将体力回复至2点，修改技能${get.poptip("yuzuru_kunfen")}和${get.poptip("yuzuru_quji")}。`,
	yuzuru_kunfen: "困奋",
	yuzuru_kunfen_info: "锁定技，结束阶段，你失去1点体力并摸两张牌。然后你可以将两张牌交给一名其他角色。",
	yuzuru_quji: "去疾",
	yuzuru_quji_info: "出牌阶段限一次，你可以弃置X张牌并选择至多等量已受伤的其他角色，这些角色各回复1点体力。若你以此法弃置了黑色牌，则你失去1点体力。（X为你已损失的体力值）",
	yuzuru_kunfen_rewrite: "困奋·改",
	yuzuru_kunfen_rewrite_info: "锁定技，结束阶段，你摸两张牌。然后你可以将两张牌交给一名其他角色。",
	yuzuru_quji_rewrite: "去疾·改",
	yuzuru_quji_rewrite_info: "出牌阶段限一次，你可以弃置X张牌并选择至多等量已受伤的其他角色，这些角色各回复1点体力。（X为你已损失的体力值）。",
};

export const rank = "a";

export const rarity = "legend";
