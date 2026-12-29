import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_zumao: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["twtijin"],
	},
};

export const skill = {
	twtijin: {
		trigger: { global: "useCardToPlayer" },
		filter(event, player) {
			return event.card?.name === "sha" && event.player !== player && event.target !== player && event.targets.length === 1 && player.inRange(event.player);
		},
		logTarget: "target",
		check(event, player) {
			return get.effect(event.targets[0], event.card, event.player, player) <= get.effect(player, event.card, event.player, player);
		},
		async content(event, trigger, player) {
			trigger.targets.length = 0;
			trigger.getParent().triggeredTargets1.length = 0;
			trigger.targets.push(player);
			const next = game.createEvent("twtijin_discard", null, trigger.getParent(2));
			next.player = player;
			next.target = trigger.player;
			next.setContent(async (event, trigger, player) => {
				const { target } = event;
				if (target.isDead() || !target.hasCards("he")) {
					return;
				}
				player.line(target, "green");
				await player.discardPlayerCard({
					target,
					forced: true,
					position: "he",
				});
			});
		},
	},
};

export const translate = {
	tw_zumao: "TW祖茂",
	tw_zumao_prefix: "TW",
	twtijin: "替巾",
	twtijin_info: "当你攻击范围内的一名其他角色使用【杀】指定另一名其他角色为目标时，你可以将此【杀】的目标改为你。若如此做，此【杀】结算完成后，你弃置该角色的一张牌。",
};

export const characterTitle = {
	tw_zumao: "赤帻映苍天",
};

export const rank = "bp";

export const rarity = "epic";
