import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_caohong: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["twhuzhu", "twliancai"],
	},
};

export const skill = {
	twhuzhu: {
		enable: "phaseUse",
		usable: 1,
		filter(e, player) {
			return player.hasCards("e");
		},
		filterTarget(card, player, target) {
			return target !== player && target.hasCards("h");
		},
		async content(event, trigger, player) {
			const { target } = event;
			const cardResult = await target
				.chooseCard({
					prompt: `交给${get.translation(player)}一张手牌`,
					position: "h",
					forced: true,
				})
				.forResult();
			await target.give(cardResult.cards, player);
			if (player.hasGainableCards(player, "e")) {
				await target.gainPlayerCard({
					target: player,
					position: "e",
					forced: true,
				});
			}
			if (target.isDamaged() && target.hp <= player.hp) {
				const recoverResult = await player
					.chooseBool({
						prompt: `是否令${get.translation(target)}回复1点体力？`,
						ai: () => get.recoverEffect(target, player, player),
					})
					.forResult();
				if (recoverResult.bool) {
					await target.recover();
				}
			}
		},
		ai: {
			order: 8,
			result: {
				target(player, target) {
					const eff = target.isDamaged() && target.hp <= player.hp ? get.recoverEffect(target, player, target) : 0;
					if (eff <= 0 && !player.hasGainableCards(target, "e")) {
						return -1;
					}
					return eff;
				},
			},
		},
	},
	twliancai: {
		trigger: { player: ["turnOverEnd", "phaseJieshuBegin"] },
		filter(card, player, target) {
			return target === "phaseJieshuBegin" || player.countCards("h") < player.hp;
		},
		filterTarget(card, player, target) {
			return target !== player && target.hasGainableCards(player, "e");
		},
		check(card, player) {
			if (card.name === "turnOver") {
				return true;
			}
			if (player.isTurnedOver()) {
				return true;
			}
			if (player.hp - player.countCards("h") > 1) {
				return true;
			}
			return game.hasPlayer(current => lib.skill.twliancai.filterTarget(null, player, current) && lib.skill.twliancai.filterAI(current));
		},
		filterAI(target) {
			const player = _status.event.player;
			const att = get.attitude(player, target);
			if (target.isDamaged() && target.hasCards("e", "baiyin") && att > 0) {
				return 2 * att;
			}
			return -att;
		},
		prompt2(card, player, target) {
			return card.name === "phaseJieshu" ? "将武将牌翻面，然后获得一名其他角色装备区内的一张牌" : "将手牌摸至与体力值相同";
		},
		async content(event, trigger, player) {
			if (event.triggername !== "phaseJieshuBegin") {
				await player.draw(player.hp - player.countCards("h"));
				return;
			}
			await player.turnOver();
			const result = await player
				.chooseTarget({
					prompt: "获得一名角色装备区内的一张牌",
					filterTarget: lib.skill.twliancai.filterTarget,
					ai: lib.skill.twliancai.filterAI,
				})
				.forResult();
			if (!result.bool) {
				return;
			}
			player.line(result.targets, "thunder");
			await player.gainPlayerCard({
				target: result.targets[0],
				position: "e",
				forced: true,
			});
		},
	},
};

export const translate = {
	tw_caohong: "TW将曹洪",
	tw_caohong_prefix: "TW将",
	twhuzhu: "护主",
	twhuzhu_info: "出牌阶段限一次，若你的装备区内有牌，则你可以令一名其他角色交给你一张手牌，然后获得你装备区内的一张牌。若其体力值不大于你，则你可以令其回复1点体力。",
	twliancai: "敛财",
	twliancai_info: "结束阶段，你可以将武将牌翻面，然后获得一名其他角色装备区内的一张牌。当你的武将牌翻面时，你可以将手牌补至与体力值相同。",
};

export const characterTitle = {
	tw_caohong: "骠骑将军",
};

export const rank = "a";

export const rarity = "legend";
