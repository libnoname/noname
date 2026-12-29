import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	pe_xiahouxuan: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["pehuanfu", "olqingyi", "olzeyue"],
	},
};

export const skill = {
	//夏侯玄
	pehuanfu: {
		audio: "olhuanfu",
		trigger: {
			player: "useCardToPlayered",
			target: "useCardToTargeted",
		},
		filter(event, player) {
			return event.card.name === "sha";
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseToDiscard(get.prompt2(event.skill), "he", [1, player.maxHp], "chooseonly", "allowChooseAll")
				.set("ai", card => 6 - get.value(card))
				.forResult();
		},
		async content(event, trigger, player) {
			const cards = (await player.modedDiscard(event.cards).forResult()).cards;
			await player.draw(cards.length * 2);
			game.log(trigger.card, "的伤害改为", `#y${cards.length}`);
			player.addTempSkill(`${event.name}_damage`);
			trigger.card.storage[`${event.name}_damage`] = cards.length;
		},
		subSkill: {
			damage: {
				trigger: {
					global: "damageBegin1",
				},
				filter(event, player) {
					return event.card?.storage?.pehuanfu_damage > 0 && event.getParent(2)?.targets?.includes(event.player);
				},
				charlotte: true,
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					trigger.num = trigger.card.storage.pehuanfu_damage;
				},
			},
		},
	},
};

export const translate = {
	pe_xiahouxuan: "PE夏侯玄",
	pe_xiahouxuan_prefix: "PE",
	pehuanfu: "宦浮",
	pehuanfu_info: "当你使用【杀】指定目标后或成为【杀】的目标后，你可以弃置至多体力上限张牌，然后摸2X张牌，若如此做，此【杀】对目标角色造成的伤害改为X(X为你弃置的牌数)。",
};

export const characterTitle = {
	pe_xiahouxuan: "明皎月影",
};

export const rank = "a";

export const rarity = "legend";
