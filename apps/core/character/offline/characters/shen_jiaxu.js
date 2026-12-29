import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	shen_jiaxu: {
		sex: "male",
		group: "shen",
		hp: 3,
		skills: ["weimu", "zybishi", "zyjianbing"],
		groupInGuozhan: "qun",
	},
};

export const skill = {
	//一战成名·群雄逐鹿·长安之战专属神贾诩
	zybishi: {
		trigger: { target: "useCardToTargeted" },
		filter(event, player) {
			return event.card.name === "sha" && event.player !== player;
		},
		check(event, player) {
			let effect = 0;
			for (const target of event.targets || []) {
				effect += get.effect(target, event.card, event.player, player);
			}
			if (effect >= 0) {
				return false;
			}
			const target = event.targets[0];
			if (target === player) {
				return !player.hasCards("h", "shan");
			}
			return target.hp === 1 || (target.countCards("h") <= 2 && target.hp <= 2);
		},
		async content(event, trigger, player) {
			player.line(trigger.player, "green");
			const next = trigger.player.draw();
			const evt = trigger.getParent();
			evt.all_excluded = true;
			game.log(evt.card, "被无效了");
			await next;
		},
	},
	zyjianbing: {
		trigger: { global: "damageBegin3" },
		logTarget: "player",
		filter(event, player) {
			return event.player !== player && event.player.isIn() && event.card && event.card.name === "sha" && event.player.hasGainableCards(player, "he");
		},
		async content(event, trigger, player) {
			const result = await player
				.gainPlayerCard({
					target: trigger.player,
					position: "he",
					forced: true,
				})
				.forResult();
			if (!result.bool || !result.cards || !result.cards.length) {
				return;
			}
			const card = result.cards[0];
			if (get.suit(card, trigger.player) === "heart") {
				await trigger.player.recover();
			}
		},
	},
};

export const translate = {
	//线下E系列 一战成名 战役篇官盗
	shen_jiaxu: "战役篇神贾诩",
	shen_jiaxu_prefix: "战役篇神",
	zybishi: "避世",
	zybishi_info: "当你成为【杀】的目标后，你可以令使用者摸一张牌，然后令此【杀】无效。",
	zyjianbing: "谏兵",
	zyjianbing_info: "当一名其他角色受到执行【杀】的效果而受到伤害时，你可以获得其一张牌。若此牌花色为♥，其回复1点体力。",
};

export const characterTitle = {
	shen_jiaxu: "文和乱武",
};

export const rank = "a";

export const rarity = "legend";
