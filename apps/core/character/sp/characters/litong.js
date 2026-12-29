import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	litong: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["tuifeng"],
	},
};

export const skill = {
	tuifeng: {
		audio: 2,
		trigger: { player: "damageEnd" },
		direct: true,
		filter(event, player) {
			return player.countCards("he") > 0;
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseCard(get.prompt2("tuifeng"), "he", [1, trigger.num])
				.set("ai", function (card) {
					if (card.name == "du") {
						return 20;
					}
					return 7 - get.useful(card);
				})
				.forResult();
			if (result.bool) {
				player.logSkill("tuifeng");
				const next = player.addToExpansion(result.cards, player, "give");
				next.gaintag.add("tuifeng");
				await next;
			}
		},
		onremove(player, skill) {
			var cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile(cards);
			}
		},
		marktext: "锋",
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
		group: "tuifeng2",
		ai: {
			threaten: 0.8,
			maixie: true,
			maixie_hp: true,
			notemp: true,
		},
	},
	tuifeng2: {
		audio: "tuifeng",
		trigger: { player: "phaseZhunbeiBegin" },
		forced: true,
		sourceSkill: "tuifeng",
		filter(event, player) {
			return player.getExpansions("tuifeng").length > 0;
		},
		async content(event, trigger, player) {
			const cards = player.getExpansions("tuifeng");
			player.draw(2 * cards.length);
			player.addTempSkill("tuifeng3");
			player.addMark("tuifeng3", cards.length, false);
			player.loseToDiscardpile({ cards });
		},
	},
	tuifeng3: {
		mod: {
			cardUsable(card, player, num) {
				if (card.name == "sha") {
					return num + player.countMark("tuifeng3");
				}
			},
		},
		onremove: true,
		charlotte: true,
	},
};

export const translate = {
	litong: "李通",
	tuifeng: "推锋",
	tuifeng2: "推锋",
	tuifeng_info: "1.当你受到伤害后，你可以将至多X张牌置于武将牌上（X为伤害值），称为“锋”。2.准备阶段开始时，若你的武将牌上有“锋”，你移去所有“锋”，摸2Y张牌，然后你于此回合的出牌阶段内使用【杀】的次数上限+Y（Y为你此次移去的“锋”数）。",
	"#tuifeng1": "摧锋陷阵，以杀贼首！",
	"#tuifeng2": "敌锋之锐，我已尽知。",
	"#litong:die": "战死沙场，快哉……",
};

export const characterTitle = {
	litong: "万亿吾独往",
};

export const characterIntro = {
	litong: "字文达，小字万亿。江夏平春（今河南信阳）人，汝南太守。早年以游侠闻名于江汝，在率众补充曹操兵源有功拜为阳安都尉，其间不因私而忘公，不因其妻子的求请而过问执法者。后来在曹操讨伐马超时出阵挑战，死于马超枪下。",
};

export const rank = "bm";

export const rarity = "junk";
