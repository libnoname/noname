import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	pe_mengda: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["qiuan", "liangfan"],
	},
};

export const skill = {
	//孟达
	qiuan: {
		audio: 2,
		trigger: { player: "damageBegin4" },
		filter(event, player) {
			return event.cards && event.cards.filterInD().length > 0 && !player.getExpansions("qiuan").length;
		},
		check(event, player) {
			if (get.damageEffect(player, event.source || player, player, event.nature) >= 0) {
				return false;
			}
			return true;
		},
		preHidden: true,
		async content(event, trigger, player) {
			const cards = trigger.cards.filterInD();
			await player.addToExpansion({
				cards,
				animate: "gain2",
				gaintag: ["qiuan"],
			});
			trigger.cancel();
		},
		ai: {
			combo: "liangfan",
		},
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
		marktext: "函",
	},
	liangfan: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		forced: true,
		filter(event, player) {
			return player.getExpansions("qiuan").length > 0;
		},
		async content(event, trigger, player) {
			const cards = player.getExpansions("qiuan");
			const next = player.gain({
				cards,
				animate: "gain2",
				gaintag: ["liangfan"],
			});
			player.addTempSkill("liangfan2");
			await next;
			await player.loseHp();
		},
		ai: {
			combo: "qiuan",
		},
	},
	liangfan2: {
		audio: "liangfan",
		mark: true,
		mod: {
			aiOrder(player, card, num) {
				if (get.itemtype(card) === "card" && card.hasGaintag("liangfan")) {
					return num + 0.1;
				}
			},
		},
		intro: { content: "使用“量反”牌造成伤害后，可获得目标角色的一张牌" },
		trigger: { source: "damageEnd" },
		logTarget: "player",
		charlotte: true,
		sourceSkill: "liangfan",
		onremove(player) {
			player.removeGaintag("liangfan");
		},
		prompt: event => `量反：是否获得${get.translation(event.player)}的一张牌？`,
		filter(event, player) {
			const evt = event.getParent(2);
			if (evt.name !== "useCard" || evt.card !== event.card) {
				return false;
			}
			if (!event.player.countGainableCards(player, "he")) {
				return false;
			}
			return (
				player.getHistory("lose", evt2 => {
					if (evt2.getParent() !== evt) {
						return false;
					}
					for (const i in evt2.gaintag_map) {
						if (evt2.gaintag_map[i].includes("liangfan")) {
							return true;
						}
					}
					return false;
				}).length > 0
			);
		},
		marktext: "反",
		async content(event, trigger, player) {
			await player.gainPlayerCard({
				target: trigger.player,
				position: "he",
				forced: true,
			});
		},
	},
};

export const translate = {
	pe_mengda: "战役篇孟达",
	pe_mengda_prefix: "战役篇",
	qiuan: "求安",
	qiuan_info: "当你受到伤害时，若此伤害的渠道有对应的实体牌且你的武将牌上没有“函”，则你可以防止此伤害并将这些牌置于你的武将牌上，称为“函”。",
	liangfan: "量反",
	liangfan2: "量反",
	liangfan_info: "锁定技，准备阶段开始时，若你的武将牌上有“函”，则你获得这些牌，然后失去1点体力。当你于此回合内因使用实体牌中包含“函”的牌且执行这些牌的效果而造成伤害后，你可以获得目标角色的一张牌。",
	"#qiuan1": "明公神文圣武，吾自当举城来降。",
	"#qiuan2": "臣心不自安，乃君之过也。",
	"#liangfan1": "今举兵投魏，必可封王拜相，一展宏图。",
	"#liangfan2": "今举义军事若成，吾为复汉元勋也。",
	"#pe_mengda:die": "吾一生寡信，今报应果然来矣……",
};

export const characterTitle = {
	pe_mengda: "怠军反复",
};

export const rank = "bm";

export const rarity = "rare";
