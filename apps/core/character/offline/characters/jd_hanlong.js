import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jd_hanlong: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["duwang", "jdcibei"],
		dieAudios: ["hanlong"],
	},
};

export const skill = {
	//九鼎-韩龙
	jdcibei: {
		audio: "cibei",
		inherit: "cibei",
		group: ["jdcibei_gain", "jdcibei_fullyReady"],
		subSkill: {
			fullyReady: {
				audio: "cibei",
				trigger: { global: "phaseEnd" },
				filter(event, player) {
					const storage = player.getExpansions("duwang");
					return storage.length > 0 && storage.every(i => i.name === "sha");
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					await player.gain(player.getExpansions("duwang"), "gain2");
					player.addSkill("jdcibei_effect");
				},
			},
			effect: {
				mod: {
					cardUsable(card) {
						if (card.name === "sha") {
							return Infinity;
						}
					},
					targetInRange(card) {
						if (card.name === "sha") {
							return true;
						}
					},
				},
				charlotte: true,
				mark: true,
				marktext: "杀",
				intro: { content: "准备完毕！本局游戏使用【杀】无距离和次数限制" },
			},
			gain: {
				audio: "cibei",
				trigger: { global: "phaseEnd" },
				filter(event, player) {
					return player.hasHistory("lose", evt => evt.type === "discard" && evt.cards.filterInD("d").some(i => i.name === "sha"));
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					player.gain(
						player
							.getHistory("lose", evt => evt.type === "discard" && evt.cards.filterInD("d").filter(i => i.name === "sha"))
							.slice()
							.map(evt => evt.cards.filterInD("d").filter(i => i.name === "sha"))
							.flat(),
						"gain2"
					);
				},
			},
		},
	},
};

export const translate = {
	jd_hanlong: "九鼎韩龙",
	jd_hanlong_prefix: "九鼎",
	jdcibei: "刺北",
	jdcibei_info: "①当一名角色使用【杀】造成伤害且此牌对应的实体牌进入弃牌堆后，你可以将一张不为【杀】的“刺”置入弃牌堆，并将这些牌置入“刺”，然后弃置一名角色区域里的一张牌。②一名角色的回合结束时，若你的“刺”均为【杀】，你获得所有“刺”，然后你本局游戏使用【杀】无距离和次数限制。③一名角色的回合结束时，你获得弃牌堆中你本回合弃置的所有【杀】。",
};

export const characterTitle = {
	jd_hanlong: "白虹贯日",
};

export const rank = "bp";

export const rarity = "rare";
