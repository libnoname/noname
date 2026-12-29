import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_chengpu: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["stdchunlao"],
	},
};

export const skill = {
	//程普
	stdchunlao: {
		audio: "chunlao",
		trigger: { player: "phaseDiscardEnd" },
		filter(event, player) {
			return (event.cards || []).length >= 2 && game.hasPlayer(target => target != player);
		},
		async cost(event, trigger, player) {
			const cards = trigger.cards;
			event.result = await player
				.chooseTarget(get.prompt(event.skill), "用" + get.translation(cards) + "交换一名其他角色的手牌", (card, player, target) => target != player)
				.set("ai", target => {
					const { cards, player } = get.event();
					const att = get.attitude(player, target);
					return (cards.length - target.countCards("h") + 0.1) * att;
				})
				.set("cards", cards)
				.forResult();
		},
		async content(event, trigger, player) {
			const cards = trigger.cards,
				target = event.targets[0];
			await target.loseToDiscardpile(target.getCards("h"));
			await target.gain(cards, "gain2").set("giver", player);
			if (player.isDamaged()) {
				const { bool } = await target
					.chooseBool("是否令" + get.translation(player) + "回复1点体力？")
					.set("choice", get.recoverEffect(player, target, target) > 0)
					.forResult();
				if (bool) {
					target.line(player);
					await player.recover(target);
				}
			}
		},
	},
};

export const translate = {
	std_chengpu: "标程普",
	std_chengpu_prefix: "标",
	stdchunlao: "醇醪",
	stdchunlao_info: "弃牌阶段结束时，若你本阶段弃置了不少于两张牌，则你可以用这些牌交换一名其他角色的手牌，然后其可以令你回复1点体力。",
};

export const characterTitle = {
	std_chengpu: "疠火燃战",
};

export const rank = "b";

export const rarity = "rare";
