import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	junk_lidian: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["xunxun", "junkwangxi"],
	},
};

export const skill = {
	//李典光速通渠传说
	junkwangxi: {
		audio: "wangxi",
		inherit: "wangxi",
		async content(event, trigger, player) {
			const target = get.info(event.name).logTarget(trigger, player);
			const result = await player.draw(2).forResult();
			if (get.itemtype(result.cards) == "cards" && target.isIn() && player.hasCard(card => result.cards.includes(card), "he")) {
				await player.chooseToGive(target, "he", true, card => get.event().cards?.includes(card)).set("cards", result.cards);
			}
		},
	},
};

export const translate = {
	junkwangxi: "忘隙",
	junkwangxi_info: "当你对其他角色造成1点伤害后，或受到其他角色造成的1点伤害后，你可以摸两张牌，然后交给其其中一张牌。",
	junk_lidian: "OL李典",
	junk_lidian_prefix: "OL",
};

export const rank = "d";

export const rarity = "junk";
