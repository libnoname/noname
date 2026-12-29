import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ty_chenshi: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["tyzhuan"],
	},
};

export const skill = {
	//龙果子
	tyzhuan: {
		audio: "qingbei",
		enable: "phaseUse",
		filterCard(card, player) {
			return get.name(card, player) === "sha";
		},
		filterTarget(card, player, target) {
			return target !== player && target.countCards("ej", card => get.type(card, target) === "equip");
		},
		check(card) {
			return 5 - get.value(card);
		},
		filter(event, player) {
			if (!player.countCards("he", card => lib.skill.tyzhuan.filterCard(card, player))) {
				return false;
			}
			return game.hasPlayer(target => lib.skill.tyzhuan.filterTarget(event, player, target));
		},
		async content(event, trigger, player) {
			const target = event.target;
			if (!target.countCards("ej", card => get.type(card, target) === "equip")) {
				return;
			}
			await player.gainPlayerCard("ej", target, true).set("filterButton", button => get.type(button.link, get.owner(button.link)) === "equip");
		},
		ai: {
			order(item, player) {
				if (!player.hasCard(card => player.hasValueTarget(card), "h")) {
					return 9;
				}
				return 1;
			},
			result: {
				target: -1,
			},
		},
		subfrequent: ["draw"],
		group: "tyzhuan_draw",
		subSkill: {
			draw: {
				audio: "tyzhuan",
				trigger: { global: "useCardAfter" },
				filter(event, player) {
					return get.type(event.card, null, false) === "equip";
				},
				frequent: true,
				prompt2: "摸一张牌",
				async content(event, trigger, player) {
					await player.draw({ nodelay: true });
				},
			},
		},
	},
};

export const translate = {
	ty_chenshi: "桃陈式",
	ty_chenshi_prefix: "桃",
	tyzhuan: "驻岸",
	tyzhuan_info: "出牌阶段，你可以弃置一张【杀】并获得一名其他角色场上的一张装备牌；一名角色使用装备牌后，你可以摸一张牌。",
};

export const characterTitle = {
	ty_chenshi: "夹岸屯军",
};

export const rank = "am";

export const rarity = "epic";
