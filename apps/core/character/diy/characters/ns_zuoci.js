import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ns_zuoci: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["nsxinsheng", "nsdunxing"],
	},
};

export const skill = {
	nsxinsheng: {
		trigger: { source: "damageEnd" },
		frequent: true,
		filter(event, player) {
			return player.isHealthy();
		},
		async content(event, trigger, player) {
			player.gainMaxHp(trigger.num, true);
			player.draw(trigger.num);
		},
	},
	nsdunxing: {
		trigger: { player: "damageBefore" },
		filter(event, player) {
			return player.isDamaged();
		},
		async content(event, trigger, player) {
			trigger.cancel();
			player.loseMaxHp(trigger.num, true);
			player.draw(trigger.num);
		},
	},
	tiangong: {
		group: ["tiangong2"],
		trigger: { player: "damageBefore" },
		filter(event) {
			if (event.nature == "thunder") {
				return true;
			}
		},
		forced: true,
		async content(event, trigger, player) {
			trigger.cancel();
		},
		ai: {
			effect: {
				target(card, player, target, current) {
					if (card.name == "tiesuo") {
						return 0.1;
					}
					if (get.tag(card, "thunderDamage")) {
						return "zeroplayertarget";
					}
				},
			},
			threaten: 0.5,
		},
	},
	tiangong2: {
		trigger: { source: "damageAfter" },
		sourceSkill: "tiangong",
		filter(event) {
			if (event.nature == "thunder") {
				return true;
			}
		},
		forced: true,
		popup: false,
		priority: 1,
		async content(event, trigger, player) {
			player.draw();
		},
	},
};

export const translate = {
	ns_zuoci: "左慈",
	nsxinsheng: "新生",
	nsxinsheng_info: "每当你对其他角色造成伤害后，若你未受伤，则你可以增加X点体力上限并摸X张牌，X为伤害点数。",
	nsdunxing: "遁形",
	nsdunxing_info: "每当你即将受到其他角色造成的伤害时，若你已受伤，则你可以防止此伤害，改为失去X点体力上限并摸X张牌，X为伤害点数。",
};

export const characterTitle = {
	ns_zuoci: "#bskystarwuwei",
};

export const rank = "am";

export const rarity = "rare";
