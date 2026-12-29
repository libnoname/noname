import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhangchangpu: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["yanjiao", "xingshen"],
	},
};

export const skill = {
	yanjiao: {
		audio: 2,
		ai: {
			order: 10,
			result: {
				player: 1,
				target: 1.1,
			},
		},
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return target !== player;
		},
		async content(event, trigger, player) {
			const { target } = event;
			let num = 4;
			if (player.storage.xingshen) {
				num += player.storage.xingshen;
				player.storage.xingshen = 0;
				player.unmarkSkill("xingshen");
			}
			if (player.storage.olxingshen) {
				num += player.storage.olxingshen;
				player.storage.olxingshen = 0;
				player.unmarkSkill("olxingshen");
			}
			num = Math.min(10, num);
			const cards = get.cards(num);
			await game.cardsGotoOrdering(cards);
			await player.showCards(cards);
			let getedResult = lib.skill.yanjiao.getResult(cards);
			if (!getedResult.length) {
				player.addTempSkill("yanjiao2");
				return;
			}
			const { control } = await target
				.chooseControl({
					controls: ["自动分配", "手动分配"],
					prompt: "【严教】：是否让系统自动分配方案？",
					ai: () => 0,
				})
				.forResult();
			if (control === "手动分配") {
				const moveResult = await target
					.chooseToMove({
						prompt: "严教：分出点数相等的两组牌",
						list: [
							["未分配", cards, list => `未分配（点数和${list.reduce((sum, card) => sum + card.number, 0)}）`],
							["第一组", [], list => `第一组（点数和${list.reduce((sum, card) => sum + card.number, 0)}）`],
							["第二组", [], list => `第二组（点数和${list.reduce((sum, card) => sum + card.number, 0)}）`],
						],
						processAI: () => false,
					})
					.set("chooseTime", `${cards.length * 4}`)
					.set("filterOk", moved => {
						const num1 = moved[1].reduce((sum, card) => sum + card.number, 0);
						if (num1 === 0) {
							return false;
						}
						const num2 = moved[2].reduce((sum, card) => sum + card.number, 0);
						return num1 === num2;
					})
					.forResult();
				if (!moveResult.bool) {
					player.addTempSkill("yanjiao2");
					return;
				}
				const moved = moveResult.moved;
				getedResult = [[moved[1], moved[2], moved[0]]];
			}
			const togain = getedResult[0];
			await target.showCards(togain[0], `${get.translation(target)}分出的第一份牌`);
			await target.showCards(togain[1], `${get.translation(target)}分出的第二份牌`);
			const { index } = await target
				.chooseControl({
					choiceList: [`获得${get.translation(togain[0])}`, `获得${get.translation(togain[1])}`],
					ai: () => (Math.random() < 0.5 ? 1 : 0),
				})
				.forResult();
			const list = [
				[target, togain[index]],
				[player, togain[1 - index]],
			];
			await game
				.loseAsync({
					gain_list: list,
					giver: target,
					animate: "gain2",
				})
				.setContent("gaincardMultiple");
			if (togain[2].length > 1) {
				player.addTempSkill("yanjiao2");
			}
		},
		getResult(cards) {
			const cl = cards.length;
			const maxmium = Math.pow(3, cl);
			const filter = list => {
				if (!list[1].length || !list[0].length) {
					return false;
				}
				const num1 = list[1].reduce((sum, card) => sum + card.number, 0);
				const num2 = list[0].reduce((sum, card) => sum + card.number, 0);
				return num1 === num2;
			};
			const results = [];
			for (let i = 0; i < maxmium; i++) {
				const result = [[], [], []];
				for (let j = 0; j < cl; j++) {
					result[Math.floor((i % Math.pow(3, j + 1)) / Math.pow(3, j))].push(cards[j]);
				}
				if (filter(result)) {
					results.push(result);
				}
			}
			const filterSame = (list1, list2) => {
				if (list1[1].length !== list2[0].length || list1[0].length !== list2[1].length) {
					return false;
				}
				return list1[0].every(card => list2[1].includes(card)) && list1[1].every(card => list2[0].includes(card));
			};
			for (let i = 0; i < results.length; i++) {
				for (let j = i + 1; j < results.length; j++) {
					if (filterSame(results[i], results[j])) {
						results.splice(j--, 1);
					}
				}
			}
			results.sort((a, b) => a[2].length - b[2].length);
			return results.slice(0, 50);
		},
	},
	yanjiao2: {
		marktext: "教",
		mark: true,
		intro: {
			content: "本回合手牌上限-1",
		},
		mod: {
			maxHandcard(player, num) {
				return num - 1;
			},
		},
	},
	xingshen: {
		audio: 2,
		intro: {
			content: "下一次发动【严教】时多展示#张牌",
		},
		trigger: {
			player: "damageEnd",
		},
		frequent: true,
		async content(event, trigger, player) {
			await player.draw(player.isMinHandcard() ? 2 : 1);
			if (!player.storage.xingshen) {
				player.storage.xingshen = 0;
			}
			player.storage.xingshen += player.isMinHp() ? 2 : 1;
			if (player.storage.xingshen > 4) {
				player.storage.xingshen = 4;
			}
			player.markSkill("xingshen");
		},
	},
};

export const translate = {
	zhangchangpu: "张昌蒲",
	yanjiao: "严教",
	yanjiao_info: "出牌阶段限一次，你可以选择一名其他角色并从牌堆顶亮出四张牌。该角色将这些牌分成点数之和相等的两组，你与其各获得其中一组，然后将剩余未分组的牌置入弃牌堆。若未分组的牌超过一张，则你本回合手牌上限-1。",
	yanjiao2: "严教",
	yanjiao2_info: "",
	xingshen: "省身",
	xingshen_info: `当你受到伤害后，你可以摸一张牌且下一次发动${get.poptip("yanjiao")}亮出的牌数+1。若你的手牌数为全场最少，则改为摸两张牌；若你的体力值为全场最少，则${get.poptip("yanjiao")}亮出的牌数改为+2（加值总数不能超过4）。`,
	"#yanjiao1": "性矜严教，明于教训。",
	"#yanjiao2": "会虽童稚，勤见规诲。",
	"#xingshen1": "居上不骄，制节谨度。",
	"#xingshen2": "君子之行，皆积小以致高大。",
	"#zhangchangpu:die": "我还是小看了，孙氏的伎俩……",
};

export const characterTitle = {
	zhangchangpu: "矜严明训",
};

export const characterIntro = {
	zhangchangpu: "钟会的母亲。《母夫人张氏传》：夫人张氏，字昌蒲，太原兹氏人，太傅定陵成侯之命妇也。",
};

export const rank = "bp";

export const rarity = "epic";
