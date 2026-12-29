import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_wenpin: {
		sex: "male",
		group: "wei",
		hp: 5,
		skills: ["rezhenwei"],
	},
};

export const skill = {
	//界文聘
	rezhenwei: {
		audio: "zhenwei",
		inherit: "zhenwei",
		filter(event, player) {
			if (player == event.target || player == event.player) {
				return false;
			}
			if (!player.countCards("he")) {
				return false;
			}
			if (event.targets.length > 1) {
				return false;
			}
			if (!event.target) {
				return false;
			}
			if (event.target.hp > player.hp) {
				return false;
			}
			var card = event.card;
			if (card.name == "sha") {
				return true;
			}
			if (get.color(card) == "black" && get.type(card, "trick") == "trick") {
				return true;
			}
			return false;
		},
	},
};

export const translate = {
	re_wenpin: "界文聘",
	re_wenpin_prefix: "界",
	rezhenwei: "镇卫",
	rezhenwei_info: "当一名其他角色成为【杀】或黑色锦囊牌的目标时（使用者不为你），若该角色的体力值不大于你且此牌的目标角色数为1，你可以弃置一张牌并选择一项：1.摸一张牌，然后将此【杀】或黑色锦囊牌的目标转移给你；2.令此【杀】或黑色锦囊牌无效且将此【杀】或黑色锦囊牌置于使用者的武将牌上，然后当前回合结束后，使用者获得这些牌。",
	"#re_wenpin:die": "没想到，敌军的攻势如此凌厉……",
	"#zhenwei_re_wenpin1": "想攻城，问过我没有？",
	"#zhenwei_re_wenpin2": "有我坐镇，我军焉能有失？",
};

export const characterTitle = {
	re_wenpin: "坚城宿卫",
};

export const rank = "bp";

export const rarity = "rare";
