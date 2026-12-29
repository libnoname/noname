import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yongjian_ganning: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["yjjielve"],
	},
};

export const skill = {
	//用间beta甘宁的新版
	yjjielve: {
		enable: "phaseUse",
		viewAs: { name: "chenghuodajie" },
		filterCard(card, player) {
			if (ui.selected.cards.length) {
				return get.color(card) === get.color(ui.selected.cards[0]);
			}
			const cards = player.getCards("hes");
			return cards.some(cardx => card !== cardx && get.color(card) === get.color(cardx));
		},
		position: "hes",
		selectCard: 2,
		complexCard: true,
		check(card) {
			return 5 - get.value(card);
		},
		onuse(links, player) {
			player.addTempSkill("yjjielve_check");
		},
		subSkill: {
			check: {
				trigger: { source: "damageSource" },
				forced: true,
				charlotte: true,
				popup: false,
				filter(event, player) {
					return event.card && event.card.name === "chenghuodajie" && event.getParent().skill === "yjjielve";
				},
				async content(event, trigger, player) {
					player.tempBanSkill("yjjielve");
				},
			},
		},
	},
};

export const translate = {
	yongjian_ganning: "用间甘宁",
	yongjian_ganning_prefix: "用间",
	yjjielve: "劫掠",
	yjjielve_info: "你可以将两张颜色相同的牌当【趁火打劫】使用，若你以此法造成伤害，此技能于本回合失效。",
};

export const characterTitle = {
	yongjian_ganning: "披星踏浪",
};

export const rank = "b";

export const rarity = "junk";
