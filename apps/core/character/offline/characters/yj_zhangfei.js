import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yj_zhangfei: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["yjmangji"],
	},
};

export const skill = {
	//用间beta张飞
	yjmangji: {
		trigger: {
			player: ["loseAfter", "changeHpAfter"],
			global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		filter(event, player) {
			if (player.hp < 1 || !player.countDiscardableCards(player, "h")) {
				return false;
			}
			if (event.name === "changeHp") {
				return event.changedHp !== 0;
			}
			const evt = event.getl(player);
			if (event.name === "equip" && event.player === player) {
				return !evt || evt.cards.length !== 1;
			}
			if (!evt?.es.length) {
				return false;
			}
			return game.hasPlayer(current => player.canUse({ name: "sha", isCard: true }, current, false));
		},
		direct: true,
		forced: true,
		async content(event, trigger, player) {
			if (!player.countDiscardableCards(player, "h") || !game.hasPlayer(current => player.canUse({ name: "sha", isCard: true }, current, false))) {
				return;
			}
			const result = await player
				.chooseCardTarget({
					prompt: "莽击：弃置一张手牌，视为对一名其他角色使用一张【杀】",
					forced: true,
					filterCard: lib.filter.cardDiscardable,
					filterTarget(card, player, target) {
						return player.canUse({ name: "sha", isCard: true }, target, false);
					},
					ai2(target) {
						return get.effect(target, { name: "sha" }, _status.event.player);
					},
				})
				.forResult();
			if (!result?.bool) {
				return;
			}
			const target = result.targets[0];
			const cards = result.cards;
			player.logSkill(event.name, target);
			await player.discard({ cards });
			if (player.canUse({ name: "sha", isCard: true }, target, false)) {
				await player.useCard({
					card: { name: "sha", isCard: true },
					targets: [target],
					addCount: false,
				});
			}
		},
	},
};

export const translate = {
	yj_zhangfei: "用间张飞",
	yj_zhangfei_prefix: "用间",
	yjmangji: "莽击",
	yjmangji_info: "锁定技，当你装备区里的牌数或体力值变化后，若你的体力值不小于1，你弃置一张手牌并视为使用一张【杀】。",
};

export const characterTitle = {
	yj_zhangfei: "勇力绝伦",
};

export const rank = "bp";

export const rarity = "rare";
