import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ns_wangyue: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["nsjianshu", "nscangjian"],
	},
};

export const skill = {
	nsjianshu: {
		trigger: { player: "shaBegin" },
		forced: true,
		filter(event, player) {
			return !event.directHit && player.getEquip(1);
		},
		priority: -1,
		async content(event, trigger, player) {
			if (typeof trigger.shanRequired == "number") {
				trigger.shanRequired++;
			} else {
				trigger.shanRequired = 2;
			}
		},
	},
	nscangjian: {
		trigger: { source: "damageEnd" },
		direct: true,
		filter(event) {
			return event.player.isIn() && event.player.countCards("e") > 0;
		},
		async content(event, trigger, player) {
			await player
				.gainPlayerCard({
					prompt: get.prompt("nscangjian", trigger.player),
					target: trigger.player,
					position: "e",
				})
				.set("logSkill", ["nscangjian", trigger.player]);
		},
	},
};

export const translate = {
	ns_wangyue: "王越",
	nsjianshu: "剑术",
	nsjianshu_info: "锁定技，每当你的装备区有武器时，你使用【杀】指定一个目标后，该角色需要依次使用两张【闪】才能抵消此【杀】。",
	nscangjian: "藏剑",
	nscangjian_info: "每当你对一名角色造成伤害，你可以获得其装备区一张牌。",
};

export const characterTitle = {
	ns_wangyue: "#p废城君",
};

export const characterIntro = {
	ns_wangyue: "王越，东汉末年游侠（生卒年不详），乃辽东燕山人士，擅使剑术， 三国时期史阿的师父，曹丕的师公，官职虎贲将军。在史书《典论》中略有记载。",
};

export const rank = "b";

export const rarity = "rare";
