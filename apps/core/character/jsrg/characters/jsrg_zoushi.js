import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_zoushi: {
		sex: "female",
		group: "qun",
		hp: 3,
		names: "邹|null",
		skills: ["jsrgguyin", "jsrgzhangdeng"],
	},
};

export const skill = {
	//邹氏
	jsrgguyin: {
		trigger: {
			player: "phaseZhunbeiBegin",
		},
		check(event, player) {
			return player.isTurnedOver() || game.countPlayer2(current => current.hasSex("male")) >= 2;
		},
		async content(event, trigger, player) {
			await player.turnOver();
			const targets = game.filterPlayer(current => current != player && current.hasSex("male")).sortBySeat();
			player.line(targets);
			await game.delayx();
			for (const target of targets) {
				const result = await target
					.chooseBool("是否响应" + get.translation(player) + "的【孤吟】？", "你可以翻面。")
					.set("ai", () => {
						return _status.event.bool;
					})
					.set(
						"bool",
						(function () {
							return target.isTurnedOver() || (get.attitude(target, player) > 0 && (game.countPlayer2(current => current.hasSex("male")) >= 3 || (target.getHp() <= 1 && player.hasSkill("jsrgzhangdeng"))));
						})()
					)
					.forResult();
				if (result.bool) {
					await target.turnOver();
				}
			}
			const drawer = game
				.filterPlayer(current => {
					return current == player || current.isTurnedOver();
				})
				.sortBySeat();
			let index = 0;
			let count = 0;
			while (++index) {
				const target = drawer[index - 1];
				if (target.isIn()) {
					await target.draw();
					count++;
				}
				if (count >= game.countPlayer2(current => current.hasSex("male"))) {
					break;
				}
				if (index >= drawer.length) {
					index = 0;
				}
			}
		},
	},
	jsrgzhangdeng: {
		trigger: {
			global: "logSkill",
		},
		filter(event, player) {
			return (
				event.player
					.getHistory("useSkill", evt => {
						return evt.skill == "jsrgzhangdeng_jiu";
					})
					.map(evt => evt.event)
					.indexOf(event.log_event) == 1
			);
		},
		global: "jsrgzhangdeng_jiu",
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			await player.turnOver(false);
		},
		ai: { combo: "jsrgguyin" },
		subSkill: {
			jiu: {
				audio: "jsrgzhangdeng",
				enable: "chooseToUse",
				filter(event, player) {
					return (
						player.isTurnedOver() &&
						game.hasPlayer(current => {
							return current.hasSkill("jsrgzhangdeng") && current.isTurnedOver();
						})
					);
				},
				viewAs: { name: "jiu", isCard: true },
				viewAsFilter(player) {
					return (
						player.isTurnedOver() &&
						game.hasPlayer(current => {
							return current.hasSkill("jsrgzhangdeng") && current.isTurnedOver();
						})
					);
				},
				filterCard: () => false,
				log: false,
				selectCard: -1,
				async precontent(event, trigger, player) {
					player.logSkill("jsrgzhangdeng_jiu");
					const targets = game.filterPlayer(current => current.hasSkill("jsrgzhangdeng") && current.isTurnedOver());
					player.line(targets[0]);
				},
			},
		},
	},
};

export const translate = {
	jsrg_zoushi: "承邹氏",
	jsrg_zoushi_prefix: "承",
	jsrgguyin: "孤吟",
	jsrgguyin_info: "准备阶段，你可以翻面，且令所有其他男性角色依次选择是否翻面。然后你和所有背面朝上的角色轮流各摸一张牌，直到你们累计以此法得到X张牌（X为场上存活角色与死亡角色中男性角色数）。",
	jsrgzhangdeng: "帐灯",
	jsrgzhangdeng_info: "①当一名武将牌背面朝上的角色需要使用【酒】时，若你的武将牌背面朝上，其可以视为使用之。②当一名角色于一回合第二次发动〖帐灯①〗时，你将武将牌翻面至正面朝上。",
};

export const characterTitle = {
	jsrg_zoushi: "淯水香魂",
};

export const rank = "c";

export const rarity = "rare";
