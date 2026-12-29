import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	liuba: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["duanbi", "tongduo"],
	},
};

export const skill = {
	//刘巴
	duanbi: {
		limited: true,
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			let num1 = 0;
			let num2 = 0;
			const count = game.countPlayer(current => {
				num1 += current.countCards("h");
				num2++;
				return current !== player;
			});
			return count > 0 && num1 > num2 * 2;
		},
		filterTarget: true,
		selectTarget: -1,
		multitarget: true,
		multiline: true,
		skillAnimation: true,
		animationColor: "orange",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const cards = [];
			const targets = event.targets.sortBySeat();
			targets.remove(player);
			for (const target of targets) {
				const num = Math.min(3, Math.floor(target.countCards("h") / 2));
				if (num <= 0) {
					continue;
				}
				const result = await target
					.chooseToDiscard({
						selectCard: num,
						position: "h",
						forced: true,
					})
					.forResult();
				if (result.bool && Array.isArray(result.cards)) {
					cards.addArray(result.cards);
				}
			}
			const cards2 = cards.filter(card => get.position(card, true) === "d");
			if (!cards2.length) {
				return;
			}
			const gainText = cards2.length > 3 ? "随机获得三" : `获得${get.cnNumber(cards2.length)}`;
			const result = await player
				.chooseTarget({
					prompt: `是否令一名角色${gainText}张被弃置的牌？`,
					ai(target) {
						const player = get.player();
						let att = get.attitude(player, target);
						if (target.hasSkillTag("nogain")) {
							att /= 10;
						}
						if (target.hasJudge("lebu")) {
							att /= 4;
						}
						return att * Math.sqrt(Math.max(1, 5 - target.countCards("h")));
					},
				})
				.forResult();
			if (!result?.bool || !result.targets?.length) {
				return;
			}
			const target = result.targets[0];
			player.line(target, "fire");
			await target.gain({
				cards: cards2.randomGets(3),
				animate: "gain2",
			});
		},
		ai: {
			order: 10,
			result: {
				target(player, target) {
					if (player === target) {
						return 3;
					}
					return -Math.min(3, Math.floor(target.countCards("h") / 2));
				},
			},
		},
	},
	tongduo: {
		audio: 2,
		trigger: { target: "useCardToTargeted" },
		usable: 1,
		filter(event, player) {
			return player !== event.player && event.targets.length === 1 && game.hasPlayer(current => current.countCards("he") > 0);
		},
		async cost(event, trigger, player) {
			event.result = await await player
				.chooseTarget({
					prompt: get.prompt("tongduo"),
					prompt2: "令一名角色重铸一张牌",
					filterTarget(card, player, target) {
						return target.hasCards("he", lib.filter.cardRecastable);
					},
					ai(target) {
						return get.attitude(_status.event.player, target) * Math.min(3, Math.floor(target.countCards("h", lib.filter.cardRecastable) / 2));
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			if (!target.hasCards("he", lib.filter.cardRecastable)) {
				return;
			}
			const result = await target
				.chooseCard({
					prompt: "请重铸一张牌",
					filterCard(card, player) {
						return lib.filter.cardRecastable(card, player);
					},
					position: "he",
					forced: true,
				})
				.forResult();
			if (!result?.bool || !result.cards?.length) {
				return;
			}
			await target.recast(result.cards);
		},
	},
};

export const translate = {
	liuba_prefix: "手杀",
	liuba: "手杀刘巴",
	duanbi: "锻币",
	duanbi_info: "限定技，出牌阶段，若场上所有角色的手牌数之和大于角色数之和的二倍，则你可以令所有其他角色各弃置X张手牌（X为该角色手牌数的一半且向下取整且至多为3）。然后你可选择一名角色，令其随机获得三张以此法被弃置的牌。",
	tongduo: "统度",
	tongduo_info: "每回合限一次。当你成为其他角色使用牌的唯一目标后，你可令一名角色重铸一张牌。",
	"#duanbi1": "收缴故币，以旧铸新，使民有余财。",
	"#duanbi2": "今，若能统一蜀地币制，则利在千秋。",
	"#tongduo1": "辎重调拨，乃国之要务，岂可儿戏！",
	"#tongduo2": "府库充盈，民有余财，主公师出有名矣。",
	"#liuba:die": "孔明，大汉的重担，就全系于你一人之身了……",
};

export const characterTitle = {
	liuba: "撰科行律",
};

export const rank = "b";

export const rarity = "rare";
