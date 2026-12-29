import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	clan_wuban: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["clanzhanding", "clanmuyin"],
		clans: ["陈留吴氏"],
	},
};

export const skill = {
	//族吴班
	clanzhanding: {
		audio: 2,
		enable: "chooseToUse",
		viewAsFilter(player) {
			return player.countCards("hes") > 0;
		},
		viewAs: { name: "sha" },
		filterCard: true,
		position: "hes",
		selectCard: [1, Infinity],
		check(card) {
			return 6 - ui.selected.cards.length - get.value(card);
		},
		allowChooseAll: true,
		onuse(links, player) {
			lib.skill.chenliuwushi.change(player, -1);
			player.addTempSkill("clanzhanding_effect");
		},
		ai: {
			order: 1,
			respondSha: true,
			skillTagFilter(player) {
				return player.countCards("hes") > 0;
			},
		},
		subSkill: {
			effect: {
				trigger: { player: "useCardAfter" },
				forced: true,
				popup: false,
				filter(event, player) {
					return event.skill == "clanzhanding";
				},
				async content(event, trigger, player) {
					if (player.hasHistory("sourceDamage", evt => evt.card == trigger.card)) {
						const num1 = player.countCards("h");
						const num2 = player.getHandcardLimit();
						if (num1 < num2) {
							await player.draw({ num: num2 - num1 });
						} else if (num1 > num2) {
							const num = Math.min(num1 - num2, player.countDiscardableCards(player, "h"));
							if (num > 0) {
								await player.chooseToDiscard(num, "h", true, "allowChooseAll");
							}
						}
					} else if (trigger.addCount !== false) {
						trigger.addCount = false;
						const stat = player.getStat().card;
						const name = trigger.card.name;
						if (typeof stat[name] == "number") {
							stat[name]--;
						}
					}
				},
			},
		},
	},
};

export const translate = {
	clan_wuban_prefix: "族",
	clan_wuban: "族吴班",
	clanzhanding: "斩钉",
	clanzhanding_info: "你可以将任意张牌当做【杀】使用并你令你的手牌上限-1。你以此法使用的【杀】结算结束后，若你因此【杀】造成过伤害，则你将手牌调整至手牌上限，否则你令此【杀】不计入次数限制。",
	"#clanzhanding1": "汝颈硬，比之金铁何如？",
	"#clanzhanding2": "魍魉鼠辈，速速系颈伏首！",
	"#clan_wuban:die": "无胆鼠辈，安敢暗箭伤人……",
	"#clanmuyin_clan_wuban1": "世代佐忠义，子孙何绝焉？",
	"#clanmuyin_clan_wuban2": "祖训秉心，其荫何能薄也？",
};

export const characterTitle = {
	clan_wuban: "豪侠督进",
};

export const rank = "d";

export const rarity = "junk";
