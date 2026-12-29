import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yj_zhonghui: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["psmouchuan", "pszizhong", "psjizun", "psqingsuan"],
		isZhugong: true,
		clans: ["颍川钟氏"],
	},
};

export const skill = {
	//线下E系列
	//钟会
	psmouchuan: {
		trigger: {
			global: "roundStart",
		},
		async content(event, trigger, player) {
			await player.draw(2);
			if (!player.countCards("he") || !game.hasPlayer(current => current !== player)) {
				return;
			}
			const { cards, targets } = await player
				.chooseCardTarget({
					forced: true,
					prompt: get.prompt("psmouchuan"),
					prompt2: "将一张牌交给一名其他角色",
					filterTarget: lib.filter.notMe,
					filterCard: true,
					position: "he",
					ai1(card) {
						return 6 - get.value(card);
					},
					ai2(target) {
						const player = get.player();
						return get.attitude(player, target);
					},
				})
				.forResult();
			if (!cards || !cards.length || !targets || !targets.length) {
				return;
			}
			const [target] = targets;
			await player.give(cards, target);
			if ([player, target].some(i => !i.countCards("h"))) {
				return;
			}
			let card1;
			let card2;
			if (player.countCards("h")) {
				const { cards: cardp } = await player.chooseCard("请展示一张手牌", true, "h").forResult();
				await player.showCards(cardp);
				card1 = cardp[0];
			}
			if (target.countCards("h")) {
				const { cards: cardt } = await target.chooseCard("请展示一张手牌", true, "h").forResult();
				await target.showCards(cardt);
				card2 = cardt[0];
			}
			if (card1 && card2) {
				const skill = get.color(card1, player) === get.color(card2, target) ? "psdaohe" : "pszhiyi";
				await player.addTempSkills(skill, "roundStart");
			}
		},
		derivation: ["psdaohe", "pszhiyi"],
	},
	pszizhong: {
		mod: {
			maxHandcard(player, num) {
				return num + get.info("jsrgjuxia").countSkill(player);
			},
		},
		trigger: {
			player: ["useCard", "respond"],
		},
		filter(event, player) {
			const num = get.info("jsrgjuxia").countSkill(player) - 2;
			if (num <= 0 || get.type(event.card) === "equip") {
				return false;
			}
			const name = get.name(event.card);
			const stat = player.getRoundHistory("useCard", evt => evt !== event && get.name(evt.card) === name).length + player.getRoundHistory("respond", evt => evt !== event && get.name(evt.card) === name).length;
			return stat === 0;
		},
		forced: true,
		async content(event, trigger, player) {
			const num = get.info("jsrgjuxia").countSkill(player) - 2;
			await player.draw(num);
		},
	},
	psjizun: {
		trigger: { player: "dyingAfter" },
		filter(event, player) {
			return player.isDamaged() || !player.hasSkill("psqingsuan");
		},
		forced: true,
		juexingji: true,
		skillAnimation: true,
		animationColor: "orange",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			if (!player.hasSkill("psqingsuan")) {
				await player.addSkills("psqingsuan");
			} else {
				await player.recoverTo(player.maxHp);
			}
		},
		derivation: "psqingsuan",
	},
	psqingsuan: {
		locked: true,
		zhuSkill: true,
		getEnemies(player) {
			const enemies = [];
			player.checkAllHistory("damage", evt => {
				if (evt.source && player.group !== evt.source.group) {
					enemies.add(evt.source);
				}
			});
			return enemies;
		},
		mod: {
			targetInRange(card, player, target) {
				if (get.info("psqingsuan").getEnemies(player).includes(target)) {
					return true;
				}
			},
			cardUsableTarget(card, player, target) {
				if (get.info("psqingsuan").getEnemies(player).includes(target)) {
					return true;
				}
			},
		},
	},
	psdaohe: {
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return game.hasPlayer(current => current !== player && current.countCards("h"));
		},
		filterTarget(card, player, target) {
			return target !== player && target.countCards("h");
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			await target.chooseToGive(player, "h", [1, Infinity], true, "allowChooseAll").set("ai", card => {
				const player = get.player();
				const target = get.event().target;
				const att = get.attitude(player, target);
				if (att <= 0) {
					if (ui.selected.cards.length) {
						return 0;
					}
					return 6 - get.value(card);
				}
				return target.getUseValue(card);
			});
			await target.recover();
		},
		ai: {
			order: 6,
			result: {
				player(player, target) {
					if (target.isHealthy()) {
						return get.effect(target, { name: "shunshou_copy2" }, player, player);
					}
					return get.recoverEffect(target, player, player);
				},
			},
		},
	},
	pszhiyi: {
		enable: "phaseUse",
		usable: 1,
		filterTarget: true,
		async content(event, trigger, player) {
			const target = event.targets[0];
			await target.draw();
			await target.damage();
		},
		ai: {
			order: 1,
			result: {
				player(player, target) {
					return get.effect(target, { name: "draw" }, player, player) + get.damageEffect(target, player, player);
				},
			},
		},
	},
};

export const translate = {
	yj_zhonghui: "PE钟会",
	yj_zhonghui_prefix: "PE",
	psmouchuan: "谋川",
	psmouchuan_info: `每轮开始时，你可以摸两张牌并交给一名其他角色一张牌，然后你与其依次展示一张手牌，若这两张牌颜色相同/不同，你获得${get.poptip("psdaohe")}/${get.poptip("pszhiyi")}直到本轮结束。`,
	pszizhong: "自重",
	pszizhong_info: "锁定技，当你使用或打出一张你本轮未使用过的非装备牌时，你摸X-2张牌；你的手牌上限+X（X为你的技能数）。",
	psjizun: "极尊",
	psjizun_info: `觉醒技，当你脱离濒死状态时，若你没有${get.poptip("psqingsuan")}，你获得之；否则你将体力回复至上限。`,
	psqingsuan: "清算",
	psqingsuan_info: "主公技，锁定技。你对本局游戏对你造成过伤害且势力与你不同的角色使用牌无距离和次数限制。",
	psdaohe: "道合",
	psdaohe_info: "出牌阶段限一次，你可以令一名其他角色交给你至少一张手牌，然后你令其回复1点体力。",
	pszhiyi: "志异",
	pszhiyi_info: "出牌阶段限一次，你可以令一名角色摸一张牌并对其造成1点伤害。",
};

export const characterTitle = {
	yj_zhonghui: "龙生九子",
};

export const rank = "s";

export const rarity = "legend";
