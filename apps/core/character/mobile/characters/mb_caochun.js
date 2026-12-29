import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mb_caochun: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["mbshanjia"],
		dieAudios: ["caochun"],
	},
};

export const skill = {
	// 曹纯
	mbshanjia: {
		audio: "shanjia",
		enable: "phaseUse",
		usable: 1,
		manualConfirm: true,
		init(player) {
			player.addSkill("mbshanjia_count");
		},
		onremove(player) {
			player.removeSkill("mbshanjia_count");
		},
		locked: false,
		mod: {
			aiValue(player, card, num) {
				if (player.countMark("mbshanjia") < 3 && get.type(card) === "equip" && !get.cardtag(card, "gifts")) {
					return num / player.hp;
				}
			},
		},
		intro: {
			content: "已从装备区失去过#张装备牌",
		},
		sync(player) {
			const history = player.actionHistory;
			let num = 0;
			for (let i = 0; i < history.length; i++) {
				for (let j = 0; j < history[i].lose.length; j++) {
					const loseEvent = history[i].lose[j];
					const es = loseEvent.es;
					if (es?.length) {
						num += es.filter(card => get.type(card) === "equip").length;
					}
				}
			}
			player.setStorage("mbshanjia", num, true);
		},
		async content(event, trigger, player) {
			await player.draw(3);
			lib.skill.mbshanjia.sync(player);
			const num = 3 - player.countMark("mbshanjia");
			let result;
			if (num > 0) {
				result = await player
					.chooseToDiscard({
						position: "he",
						forced: true,
						selectCard: num,
						ai: card => -get.value(card),
					})
					.forResult();
			}
			lib.skill.mbshanjia.sync(player);
			let bool1 = true;
			let bool2 = true;
			if (result?.cards?.length) {
				const cards = result.cards;
				for (const card of cards) {
					const type = get.type(card, "trick", card.original === "h" ? player : false);
					if (type === "basic") {
						bool1 = false;
					}
					if (type === "trick") {
						bool2 = false;
					}
				}
			}
			if (bool2) {
				player.addTempSkill("mbshanjia_nodis", "phaseChange");
			}
			if (bool1) {
				await player.chooseUseTarget({
					card: new lib.element.VCard({ name: "sha", isCard: true }),
					addCount: false,
					prompt: "缮甲：是否视为使用一张无任何次数限制的【杀】？",
				});
			}
		},
		ai: {
			order: 7,
			result: {
				player(player) {
					const lostEquip = player.countMark("mbshanjia");
					const discardNum = 3 - lostEquip;
					if (discardNum <= 0) {
						return 3;
					}
					const cards = player.getCards("he");
					if (cards.length >= discardNum) {
						return 2;
					}
					return 1;
				},
			},
			threaten: 3,
			noe: true,
		},
		subSkill: {
			count: {
				forced: true,
				silent: true,
				popup: false,
				trigger: {
					player: "loseEnd",
				},
				filter(event, player) {
					const es = event.es;
					return es?.some(card => get.type(card) === "equip");
				},
				async content(event, trigger, player) {
					lib.skill.mbshanjia.sync(player);
				},
			},
			nodis: {
				mark: true,
				charlotte: true,
				intro: { content: "使用牌无距离限制" },
				mod: {
					targetInRange: () => true,
				},
			},
		},
	},
};

export const translate = {
	mb_caochun: "手杀曹纯",
	mb_caochun_prefix: "手杀",
	mbshanjia: "缮甲",
	mbshanjia_info: "出牌阶段限一次，你可以摸三张牌，然后弃置X张牌（X为3-你本局失去过的装备区里的牌数）。若你未因此弃置：基本牌，你可视为使用一张无任何次数限制的【杀】；锦囊牌，你本回合使用牌无距离限制。",
};

export const characterTitle = {
	mb_caochun: "纲纪督御",
};

export const rank = "b";

export const rarity = "epic";
