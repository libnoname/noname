import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_diaochan: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["lihun", "rebiyue"],
		names: "null|null",
		dieAudios: ["diaochan"],
	},
};

export const skill = {
	lihun: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return player != target && target.hasSex("male");
		},
		filterCard: true,
		position: "he",
		logAudio: () => 1,
		async content(event, trigger, player) {
			const { target } = event;
			await player.gainPlayerCard(target, true, "h", target.countCards("h"));
			await player.turnOver();
			player.addSkill("lihun2");
			player.markAuto("lihun2", target);
		},
		check(card) {
			return 8 - get.value(card);
		},
		ai: {
			order: 10,
			result: {
				player(player) {
					if (player.classList.contains("turnedover")) {
						return 10;
					}
					return 0;
				},
				target(player, target) {
					if (target.countCards("h") > target.hp) {
						return target.hp - target.countCards("h");
					}
					return 0;
				},
			},
			threaten: 1.5,
		},
	},
	lihun2: {
		trigger: { player: "phaseUseEnd" },
		forced: true,
		audio: "lihun2.mp3",
		sourceSkill: "lihun",
		onremove: true,
		async content(event, trigger, player) {
			player.storage.lihun2 = player.storage.lihun2.sortBySeat();
			for (let i of player.storage.lihun2) {
				if (!i.isIn() || i.hp <= 0) {
					continue;
				}
				if (!player.countCards("he")) {
					break;
				}
				let cards = player.getCards("he");
				if (cards.length > i.hp) {
					const next = await player.chooseCard("he", true, i.hp, "离魂：选择要交给" + get.translation(i) + "的牌").forResult();
					cards = next.cards;
				}
				await player.give(cards, i);
			}
			player.removeSkill("lihun2");
		},
	},
};

export const translate = {
	sp_diaochan: "SP貂蝉",
	sp_diaochan_prefix: "SP",
	lihun: "离魂",
	lihun2: "离魂",
	lihun_info: "出牌阶段限一次，你可以弃置一张牌并选择一名其他男性角色。若如此做，你将武将牌翻面并获得其所有手牌。出牌阶段结束时，你交给其X张牌（X为该角色的体力值）。",
	"#lihun1": "将军~这些都赏给妾身好不好嘛~",
	"#lihun2": "这些人家不喜欢嘛~还给你吧~",
};

export const characterTitle = {
	sp_diaochan: "暗黑傀儡师",
};

export const rank = "b";

export const rarity = "rare";
