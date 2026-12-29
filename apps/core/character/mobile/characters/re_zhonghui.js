import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_zhonghui: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["requanji", "zili"],
		clans: ["颍川钟氏"],
	},
};

export const skill = {
	//钟会
	requanji: {
		audio: 2,
		trigger: { player: ["damageEnd", "phaseUseEnd"] },
		frequent: true,
		locked: false,
		filter(event, player) {
			if (event.name == "phaseUse") {
				return player.countCards("h") > player.hp;
			}
			return event.num > 0;
		},
		getIndex(event, player) {
			return event.num || 1;
		},
		async content(event, trigger, player) {
			await player.draw();
			if (!player.countCards("h")) {
				return;
			}
			const result = await player.chooseCard("将一张手牌置于武将牌上作为“权”", true).forResult();
			if (result?.bool && result?.cards?.length) {
				const next = player.addToExpansion(result.cards, player, "give");
				next.gaintag.add("quanji");
				await next;
			}
		},
		mod: {
			maxHandcard(player, num) {
				return num + player.getExpansions("quanji").length;
			},
			aiOrder(player, card, num) {
				if (num <= 0 || typeof card !== "object" || !player.isPhaseUsing()) {
					return num;
				}
				if (player.countCards("h") > player.hp + 1) {
					return num;
				}
				if (!player.hasSkill("zili") || player.hasSkill("paiyi")) {
					return num;
				}
				if (player.getExpansions("quanji").length < 3) {
					if (get.type(card) == "equip" && !["equip2", "equip3"].includes(get.subtype(card))) {
						return 0;
					}
					let eff = 6 + player.hp;
					if (!get.tag(card, "gain") && !get.tag(card, "draw")) {
						eff += 3;
					}
					if (player.getUseValue(card) < eff) {
						return 0;
					}
				}
			},
		},
		onremove(player, skill) {
			const cards = player.getExpansions("quanji");
			if (cards.length) {
				player.loseToDiscardpile(cards);
			}
		},
		ai: {
			maixie: true,
			maixie_hp: true,
			notemp: true,
			threaten: 0.8,
			effect: {
				target(card, player, target) {
					if (get.tag(card, "damage")) {
						if (player.hasSkillTag("jueqing", false, target)) {
							return [1, -2];
						}
						if (!target.hasFriend()) {
							return;
						}
						if (target.hp >= 4) {
							return [0.5, get.tag(card, "damage") * 2];
						}
						if (!target.hasSkill("paiyi") && target.hp > 1) {
							return [0.5, get.tag(card, "damage") * 1.5];
						}
						if (target.hp == 3) {
							return [0.5, get.tag(card, "damage") * 1.5];
						}
						if (target.hp == 2) {
							return [1, get.tag(card, "damage") * 0.5];
						}
					}
				},
			},
		},
	},
};

export const translate = {
	re_zhonghui: "手杀界钟会",
	re_zhonghui_prefix: "手杀界",
	requanji: "权计",
	requanji_info: "出牌阶段结束时，若你的手牌数大于体力值，或当你受到1点伤害后，你可以摸一张牌，然后将一张手牌置于武将牌上，称为“权”；你的手牌上限+X（X为“权”的数量）。",
	"#requanji1": "备兵驯马，以待战机。",
	"#requanji2": "避其锋芒，权且忍让。",
	"#re_zhonghui:die": "伯约，我已无力回天……",
	"#zili_re_zhonghui1": "金鳞，岂是池中之物！",
	"#zili_re_zhonghui2": "千载一时，鼎足而立！",
	"#paiyi_re_zhonghui1": "艾命不尊，死有余辜。",
	"#paiyi_re_zhonghui2": "非我族类，其心必异。",
};

export const characterTitle = {
	re_zhonghui: "桀骜的野心家",
};

export const rank = "b";

export const rarity = "rare";
