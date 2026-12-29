import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sb_liubiao: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["sbzishou", "sbzongshi"],
	},
};

export const skill = {
	//刘表
	sbzishou: {
		audio: 2,
		trigger: { global: "phaseJieshuBegin" },
		filter(event, player) {
			if (player === event.player) {
				return false;
			}
			if (!event.player.hasCards("he")) {
				return false;
			}
			return !event.player.hasAllHistory("sourceDamage", evt => evt.player === player) && !event.player.hasAllHistory("damage", evt => evt.source === player);
		},
		forced: true,
		logTarget: "player",
		async content(event, trigger, player) {
			const result = await trigger.player
				.chooseCard({
					forced: true,
					prompt: `${get.translation(player)}对你发动了【自守】`,
					prompt2: "交给其一张牌",
					position: "he",
				})
				.forResult();
			if (!result.bool || !result.cards?.length) {
				return;
			}
			await trigger.player.give(result.cards, player);
		},
		ai: {
			threaten: 3,
		},
	},
	sbzongshi: {
		audio: 2,
		trigger: { player: "damageEnd" },
		filter(event, player) {
			if (!event.source || !event.source.isIn()) {
				return false;
			}
			return !player.getStorage("sbzongshi").includes(event.source);
		},
		forced: true,
		onremove: true,
		logTarget: "source",
		async content(event, trigger, player) {
			const discardEvent = trigger.source.chooseToDiscard({
				selectCard: trigger.source.countCards("h"),
				forced: true,
			});
			player.markAuto("sbzongshi", [trigger.source]);
			await discardEvent;
		},
		intro: {
			content: "已扒过目标：$",
		},
		ai: {
			threaten: 0.5,
			effect: {
				target(card, player, target, current) {
					if (player._sbzongshi_aiChecking) {
						return;
					}
					if (!get.tag(card, "damage")) {
						return;
					}
					const cards = player.getCards("h");
					if (!target.hasFriend()) {
						return;
					}
					player._sbzongshi_aiChecking = true;
					const value = cards.reduce((p, c) => {
						return p + get.value(c);
					}, 0);
					delete player._sbzongshi_aiChecking;
					if (cards.length > 5 || value > 5 * cards.length) {
						return [1, 0, 0, -cards.length / 2];
					}
					return [1, 0, 0, -0.5];
				},
			},
		},
	},
};

export const translate = {
	sb_liubiao_prefix: "谋",
	sb_liubiao: "谋刘表",
	sbzishou: "自守",
	sbzishou_info: "锁定技，其他角色的结束阶段，若其与你于本局游戏内均未对对方造成过伤害，其须交给你一张牌。",
	sbzongshi: "宗室",
	sbzongshi_info: "锁定技，每名角色限一次。当你受到伤害后，你令伤害来源弃置所有手牌。",
	"#sbzishou1": "荆襄通连天下，我有何惧？",
	"#sbzishou2": "据此人杰地灵之地，何必再行征战？",
	"#sbzongshi1": "是时候讨伐悖逆之人了。",
	"#sbzongshi2": "强汉之威，贼寇岂有不败之理？",
	"#sb_liubiao:die": "我死之后，只望荆州仍然安定……",
};

export const characterTitle = {
	sb_liubiao: "荆襄霸主",
};

export const rank = "bm";

export const rarity = "rare";
