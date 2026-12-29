import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_baoxin: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["stdyimou", "stdmutao"],
	},
};

export const skill = {
	//四象封印·青龙
	//标鲍信
	stdyimou: {
		audio: "yimou",
		trigger: { player: "damageEnd" },
		filter(event, player) {
			return player.countCards("he") && game.hasPlayer(target => target != player) && event.num > 0;
		},
		async cost(event, trigger, player) {
			const result = await player
				.chooseCardTarget({
					prompt: get.prompt2(event.skill),
					filterCard: true,
					position: "he",
					filterTarget: lib.filter.notMe,
					ai1(card) {
						return 1 / Math.max(0.1, get.value(card));
					},
					ai2(target) {
						var player = _status.event.player,
							att = get.attitude(player, target);
						if (target.hasSkillTag("nogain")) {
							att /= 9;
						}
						return 4 + att;
					},
				})
				.forResult();
			if (result?.bool) {
				event.result = {
					bool: true,
					cost_data: result.cards,
					targets: result.targets,
				};
			}
		},
		async content(event, trigger, player) {
			const target = event.targets[0],
				cards = event.cost_data;
			await player.give(cards, target);
		},
	},
	stdmutao: {
		audio: "mutao",
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return game.hasPlayer(target => target.countCards("h"));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (card, player, target) => {
					return target.countCards("h");
				})
				.set("ai", target => get.damageEffect(target, get.player(), get.player()))
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			await target.showHandcards();
			if (target.countCards("h", card => get.name(card, target) == "sha")) {
				await target.damage();
			}
		},
	},
};

export const translate = {
	std_baoxin: "标鲍信",
	std_baoxin_prefix: "标",
	stdyimou: "毅谋",
	stdyimou_info: "当你受到伤害后，你可以将一张牌交给一名其他角色。",
	stdmutao: "募讨",
	stdmutao_info: "准备阶段，你可令一名角色展示所有手牌，若其中有【杀】，你对其造成1点伤害。",
};

export const characterTitle = {
	std_baoxin: "齐灭仁王",
};

export const rank = "bm";

export const rarity = "rare";
