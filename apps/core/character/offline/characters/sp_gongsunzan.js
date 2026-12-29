import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_gongsunzan: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["spyicong", "sptuji"],
		names: "公孙|瓒",
	},
};

export const skill = {
	spyicong: {
		trigger: { player: "phaseDiscardEnd" },
		locked: false,
		filter(event, player) {
			return player.hasCards("he");
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCard({
					position: "he",
					selectCard: [1, player.countCards("he")],
					prompt: get.prompt2("spyicong"),
					allowChooseAll: true,
					ai: card => {
						if (card.name === "du") {
							return 10;
						}
						if (ui.selected.cards.length) {
							return -1;
						}
						return 4 - get.value(card);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			await player.addToExpansion({
				cards: event.cards,
				source: player,
				animate: "give",
				gaintag: ["spyicong"],
			});
		},
		mod: {
			globalTo(from, to, num) {
				return num + to.getExpansions("spyicong").length;
			},
		},
		marktext: "扈",
		onremove(player, skill) {
			const cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile({ cards });
			}
		},
		intro: {
			name: "义从",
			content(storage, player) {
				return `共有${get.cnNumber(player.getExpansions("spyicong").length)}张“扈”`;
			},
			markcount: "expansion",
		},
	},
	sptuji: {
		trigger: { player: "phaseZhunbeiBegin" },
		forced: true,
		locked: false,
		filter(event, player) {
			return player.hasExpansions("spyicong");
		},
		async content(event, trigger, player) {
			const cards = player.getExpansions("spyicong");
			const num = cards.length;
			player.addMark("sptuji2", num, false);
			player.addTempSkill("sptuji2");
			player.loseToDiscardpile({ cards });
			if (num <= 1) {
				await player.draw();
			}
		},
		ai: {
			combo: "spyicong",
		},
	},
	sptuji2: {
		onremove: true,
		charlotte: true,
		mod: {
			globalFrom(from, to, num) {
				return num - from.countMark("sptuji2");
			},
		},
		marktext: "突",
		intro: {
			name: "突骑",
			content: "至其他角色的距离-#",
		},
	},
};

export const translate = {
	sp_gongsunzan: "SP公孙瓒",
	sp_gongsunzan_prefix: "SP",
	spyicong_info: "弃牌阶段结束时，你可以将任意张牌置于你的武将牌上，称为「扈」。每有一张「扈」，其他角色与你计算距离时便+1。",
	spyicong: "义从",
	sptuji: "突骑",
	sptuji_info: "准备开始时，你将所有「扈」置于弃牌堆，然后你本回合内计算与其他角色的距离时-X。若X不大于1，你摸一张牌。（X为以此法进入弃牌堆的「扈」的数量）",
};

export const characterTitle = {
	sp_gongsunzan: "白马将军",
};

export const rank = "bm";

export const rarity = "rare";
