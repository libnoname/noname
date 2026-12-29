import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_lingtong: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["olxuanfeng"],
		tempname: ["re_lingtong"],
		dieAudios: ["re_lingtong"],
	},
};

export const skill = {
	//界凌统
	olxuanfeng: {
		audio: "xuanfeng",
		audioname: ["boss_lvbu3", "re_lingtong"],
		trigger: {
			player: ["loseAfter"],
			global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		filter(event, player) {
			const evt = event.getl(player);
			return evt && (evt.es.length || evt.cards2.length > 1) && game.hasPlayer(current => current != player && current.countDiscardableCards(player, "he"));
		},
		getIndex: () => 2,
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt(event.skill), "弃置一名其他角色的一张牌", (card, player, target) => {
					if (player == target) {
						return false;
					}
					return target.countDiscardableCards(player, "he");
				})
				.set("ai", target => {
					const player = get.event().player;
					return get.effect(target, { name: "guohe_copy2" }, player, player);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			await player.discardPlayerCard(target, "he", true);
		},
		ai: {
			reverseEquip: true,
			noe: true,
			effect: {
				target(card, player, target, current) {
					if (get.type(card) == "equip" && !get.cardtag(card, "gifts")) {
						return [1, 3];
					}
				},
			},
		},
	},
};

export const translate = {
	ol_lingtong: "OL界凌统",
	ol_lingtong_prefix: "OL界",
	olxuanfeng: "旋风",
	olxuanfeng_info: "当你一次性失去至少两张牌后，或失去装备区的牌后，你可以依次弃置一至两名其他角色的共计两张牌。",
	"#xuanfeng_re_lingtong1": "短兵相接，让敌人丢盔弃甲！",
	"#xuanfeng_re_lingtong2": "攻敌不备，看他们闻风而逃！",
};

export const characterTitle = {
	ol_lingtong: "豪情烈胆",
};

export const rank = "b";

export const rarity = "rare";
