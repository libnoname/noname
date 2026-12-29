import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	pe_jun_caopi: {
		sex: "male",
		group: "wei",
		hp: 3,
		isZhugong: true,
		skills: ["jun_cuanzun", "jun_liufang", "songwei"],
		dieAudios: ["sb_caopi"],
	},
};

export const skill = {
	//君曹丕
	jun_cuanzun: {
		audio: "sbxingshang",
		trigger: {
			global: "die",
		},
		frequent(event) {
			return !event.player.countCards("he", "du");
		},
		logTarget: "player",
		filter(event, player) {
			if (event.player === player) {
				return false;
			}
			return player.isDamaged() || event.player.countCards("he") > 0;
		},
		async content(event, trigger, player) {
			const cards = trigger.player.getCards("he");
			if (cards.length) {
				await player.gain(cards, trigger.player, "giveAuto", "bySelf");
			}
			if (player.isDamaged()) {
				await player.recover();
			}
		},
	},
	jun_liufang: {
		audio: "sbfangzhu",
		enable: "phaseUse",
		trigger: {
			player: "damageEnd",
		},
		filter(event, player) {
			if (!game.hasPlayer(current => current !== player)) {
				return false;
			}
			return event.name === "damage" || !player.hasSkill("jun_liufang_used");
		},
		async cost(event, trigger, player) {
			const draw = player.getDamagedHp();
			event.result = await player
				.chooseTarget(get.prompt(event.skill), `令一名其他角色翻面${draw > 0 ? `并摸${get.cnNumber(draw)}张牌` : ""}`, (card, player, target) => player !== target)
				.setHiddenSkill(event.skill)
				.set("ai", target => {
					if (target.hasSkillTag("noturn")) {
						return 0;
					}
					const player = _status.event.player;
					const current = _status.currentPhase;
					const dis = current ? get.distance(current, target, "absolute") : 1;
					const draw = player.getDamagedHp();
					const att = get.attitude(player, target);
					if (att === 0) {
						return target.hasJudge("lebu") ? Math.random() / 3 : Math.sqrt(get.threaten(target)) / 5 + Math.random() / 2;
					}
					if (att > 0) {
						if (target.isTurnedOver()) {
							return att + draw;
						}
						if (draw < 4) {
							return -1;
						}
						if (current && target.getSeatNum() > current.getSeatNum()) {
							return att + draw / 3;
						}
						return (10 * Math.sqrt(Math.max(0.01, get.threaten(target)))) / (3.5 - draw) + dis / (2 * game.countPlayer());
					}
					if (target.isTurnedOver()) {
						return att - draw;
					}
					if (draw >= 5) {
						return -1;
					}
					if (current && target.getSeatNum() <= current.getSeatNum()) {
						return -att + draw / 3;
					}
					return (4.25 - draw) * 10 * Math.sqrt(Math.max(0.01, get.threaten(target))) + (2 * game.countPlayer()) / dis;
				})
				.forResult();
		},
		filterTarget: lib.filter.notMe,
		async content(event, trigger, player) {
			if (trigger?.name !== "damage") {
				player.addTempSkill("jun_liufang_used", "phaseChange");
			}
			const target = event.targets[0];
			const num = player.getDamagedHp();
			if (num > 0) {
				await target.draw(num);
			}
			await target.turnOver();
			if (num > 1) {
				await target.executeDelayCardEffect("shandian");
			}
		},
		ai: {
			order: 2,
			result: {
				target(player, target) {
					if (target.isTurnedOver()) {
						return 5;
					}
					return -3;
				},
			},
		},
		subSkill: {
			used: {
				charlotte: true,
			},
		},
	},
};

export const translate = {
	pe_jun_caopi: "君曹丕",
	pe_jun_caopi_prefix: "君",
	jun_cuanzun: "篡尊",
	jun_cuanzun_info: "其他角色死亡后，你可以获得其所有牌并回复1点体力。",
	jun_liufang: "流放",
	jun_liufang_info: "出牌阶段限一次或你受到伤害后，你可以令一名其他角色翻面并摸X张牌，若X大于1，其进行一次【闪电】判定（X为你的已损失体力值）。",
};

export const characterTitle = {
	pe_jun_caopi: "魏王称帝",
};

export const rank = "s";

export const rarity = "legend";
