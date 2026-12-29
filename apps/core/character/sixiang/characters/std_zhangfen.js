import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_zhangfen: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["stdwanglu"],
	},
};

export const skill = {
	//张奋
	stdwanglu: {
		audio: "dcwanglu",
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return target.countDiscardableCards(player, "e", card => get.type(card) == "equip");
		},
		async content(event, trigger, player) {
			const { target } = event;
			const result = await player.discardPlayerCard(target, "e", card => get.type(card) == "equip", true).forResult();
			if (result?.cards?.length) {
				const card = result.cards[0];
				if (get.subtype(card) == "equip1") {
					let num = 1;
					const info = get.info(card, false);
					if (info && info.distance && typeof info.distance.attackFrom == "number") {
						num -= info.distance.attackFrom;
					}
					await target.draw(num);
				}
			}
		},
		ai: {
			order: 5,
			result: {
				target: -1,
			},
		},
	},
};

export const translate = {
	std_zhangfen: "标张奋",
	std_zhangfen_prefix: "标",
	stdwanglu: "望橹",
	stdwanglu_info: "出牌阶段限一次，你可以弃置场上一张装备牌，以此法失去武器牌的角色摸X张牌。（X为此武器牌的攻击范围）。",
};

export const rank = "bm";

export const rarity = "rare";
