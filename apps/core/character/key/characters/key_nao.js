import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_nao: {
		sex: "female",
		group: "key",
		hp: 3,
		skills: ["nao_duyin", "nao_wanxin", "nao_shouqing"],
		names: "友利|奈绪",
	},
};

export const skill = {
	//友利奈绪
	nao_duyin: {
		trigger: { global: "phaseBegin" },
		filter(event, player) {
			return event.player != player && (!player.storage.nao_duyin || !player.storage.nao_duyin.includes(event.player));
		},
		logTarget: "player",
		charlotte: true,
		check() {
			return false;
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseToDiscard("he", "弃置一张牌，或将武将牌翻面")
				.set("ai", card => {
					if (_status.event.player.isTurnedOver()) {
						return 0;
					}
					return 6 - get.value(card);
				})
				.forResult();

			if (!result.bool) {
				await player.turnOver();
			}
			player.addTempSkill("nao_duyin2", { player: "phaseAfter" });
			if (!player.storage.nao_duyin) {
				player.storage.nao_duyin = [];
			}
			player.storage.nao_duyin.push(trigger.player);
			if (!player.storage.nao_duyin2) {
				player.storage.nao_duyin2 = [];
			}
			player.storage.nao_duyin2.push(trigger.player);
			player.markSkill("nao_duyin2");
		},
	},
	nao_duyin2: {
		intro: {
			content: "$不能使用牌指定你为目标，对$使用牌没有距离和次数限制",
		},
		mod: {
			targetEnabled(card, player, target) {
				if (target.storage.nao_duyin2 && target.storage.nao_duyin2.includes(player)) {
					return false;
				}
			},
			targetInRange(card, player, target) {
				if (player.storage.nao_duyin2 && player.storage.nao_duyin2.includes(target)) {
					return true;
				}
			},
		},
		trigger: { player: "useCardEnd" },
		firstDo: true,
		silent: true,
		onremove: true,
		filter(event, player) {
			if (player.storage.nao_duyin2) {
				for (const i of player.storage.nao_duyin2) {
					if (event.targets.includes(i)) {
						return true;
					}
				}
			}
			return false;
		},
		async content(event, trigger, player) {
			if (trigger.addCount !== false) {
				trigger.addCount = false;
				const stat = player.getStat();
				if (stat && stat.card && stat.card[trigger.card.name]) {
					stat.card[trigger.card.name]--;
				}
			}
		},
	},
	nao_wanxin: {
		trigger: { global: "phaseEnd" },
		hasHistory(player) {
			return player.getHistory("damage").length > 0;
		},
		filter(event, player) {
			return game.hasPlayer(current => {
				return lib.skill.nao_wanxin.hasHistory(current);
			});
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), function (card, player, target) {
					return _status.event.yuus.includes(target);
				})
				.set(
					"yuus",
					game.filterPlayer(current => {
						return lib.skill.nao_wanxin.hasHistory(current);
					})
				)
				.set("ai", target => {
					return get.attitude(_status.event.player, target);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			await target.draw(2);
			await player.turnOver(false);
			await player.link(false);
			if (target == player) {
				return;
			}
			await target.turnOver(false);
			await target.link(false);
		},
	},
	nao_shouqing: {
		global: "nao_shouqing2",
	},
	nao_shouqing2: {
		enable: "phaseUse",
		viewAs() {
			return { name: "tao" };
		},
		filterCard(card) {
			return get.name(card, false) === "tao";
		},
		ignoreMod: true,
		filterTarget(card, player, target) {
			return target != player && target.isDamaged() && target.hasSkill("nao_shouqing");
		},
		selectTarget() {
			return game.countPlayer(current => {
				return lib.skill.nao_shouqing2.filterTarget(null, _status.event.player, current);
			}) > 1
				? 1
				: -1;
		},
		chessForceAll: true,
		filter(event, player) {
			return (
				player.hasCard(card => get.name(card, false) === "tao", "hs") &&
				game.hasPlayer(current => {
					return lib.skill.nao_shouqing2.filterTarget(null, player, current);
				})
			);
		},
		filterOk() {
			return ui.selected.cards.length === 1 && ui.selected.targets.length === 1;
		},
		position: "hs",
		onuse(links, player) {
			player.addSkill("nao_shouqing3");
			player.addMark("nao_shouqing3", 1, false);
		},
		prompt() {
			let list = game.filterPlayer(current => {
				return lib.skill.nao_shouqing2.filterTarget(null, _status.event.player, current);
			});
			let str = "对" + get.translation(list);
			if (list.length > 1) {
				str += "中的一名角色";
			}
			str += "使用一张【桃】";
			return str;
		},
	},
	nao_shouqing3: {
		intro: {
			content: "手牌上限+#",
		},
		mod: {
			maxHandcard(player, num) {
				return num + player.countMark("nao_shouqing3");
			},
		},
		trigger: { player: "useCardAfter" },
		forced: true,
		popup: false,
		filter(event, player) {
			return event.skill == "nao_shouqing2";
		},
		async content(event, trigger, player) {
			await player.draw();
		},
	},
};

export const translate = {
	key_nao: "友利奈绪",
	nao_duyin: "独隐",
	nao_duyin2: "独隐",
	nao_duyin_info: "异能技，一名其他角色的回合开始时，若你本局游戏内未对其发动过此技能，则你可以弃置一张牌或将武将牌翻面。若如此做，你不能成为其使用牌的目标，且对其使用牌没有距离限制且不计入使用次数直到你的下回合结束。",
	nao_duyin_append: `<span style="font-family:yuanli">异能技：带有Charlotte标签，带有该标签的技能不受【技能失效】效果以及【技能失去】效果的影响</span>`,
	nao_wanxin: "挽心",
	nao_wanxin_info: "一名角色的回合结束时，你可以令一名本回合内受到过伤害的角色摸两张牌，然后你与其将武将牌重置。",
	nao_shouqing: "守情",
	nao_shouqing2: "守情",
	nao_shouqing3: "守情",
	nao_shouqing_info: "其他角色的出牌阶段内可以对你使用非转化的【桃】。若如此做，其摸一张牌，且本局游戏内的手牌上限+1。",
};

export const rank = "a";

export const rarity = "legend";
