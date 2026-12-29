import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	caoang: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["kaikang"],
	},
};

export const skill = {
	kaikang: {
		audio: 2,
		trigger: { global: "useCardToTargeted" },
		filter(event, player) {
			return event.card.name == "sha" && get.distance(player, event.target) <= 1 && event.target.isIn();
		},
		check(event, player) {
			return get.attitude(player, event.target) >= 0;
		},
		preHidden: true,
		logTarget: "target",
		async content(event, trigger, player) {
			const drawNext = player.draw();
			if (trigger.target != player) {
				const result = await player
					.chooseCard(true, "he", "交给" + get.translation(trigger.target) + "一张牌")
					.set("ai", function (card) {
						if (get.position(card) == "e") {
							return -1;
						}
						if (card.name == "shan") {
							return 1;
						}
						if (get.type(card) == "equip") {
							return 0.5;
						}
						return 0;
					})
					.forResult();
				const giveNext = player.give(result.cards, trigger.target, "give");
				const delayNext = game.delay();
				event.card = result.cards[0];
				await giveNext;
				await delayNext;
				if (trigger.target.getCards("h").includes(event.card) && get.type(event.card) == "equip") {
					await trigger.target.chooseUseTarget(event.card);
				}
			} else {
				event.finish();
				await drawNext;
			}
		},
		ai: {
			threaten: 1.1,
		},
	},
};

export const translate = {
	caoang: "曹昂",
	kaikang: "慷忾",
	kaikang_info: "当一名角色成为【杀】的目标后，若你至该角色的距离为1，你可以摸一张牌。若如此做，你交给其一张牌并展示之。若为装备牌，该角色可以使用此牌。",
	"#kaikang1": "典将军，比比看谁杀敌更多！",
	"#kaikang2": "父亲快走，有我殿后！",
	"#caoang:die": "典将军，还是你赢了……",
};

export const characterTitle = {
	caoang: "取义成仁",
};

export const characterIntro = {
	caoang: "字子修，曹操的长子，由于性情谦和且聪慧所以深得曹操喜爱。曹操征讨张绣时，羞辱张绣之婶邹氏，被张绣突然袭击。曹昂为保护曹操撤退，与典韦一起战死在宛城。",
};

export const rank = "b";

export const rarity = "rare";
