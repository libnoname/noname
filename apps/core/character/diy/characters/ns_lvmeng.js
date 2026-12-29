import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ns_lvmeng: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["nsqinxue", "nsbaiyi"],
	},
};

export const skill = {
	nsbaiyi: {
		trigger: { player: "phaseDiscardBefore" },
		filter(event, player) {
			return player.getStorage("nsqinxue_mark").length > 0;
		},
		forced: true,
		async content(event, trigger, player) {
			let result;
			trigger.cancel();
			const num = player.getStorage("nsqinxue_mark").length;
			if (!num) {
				return;
			}
			result = await player.chooseToDiscard("白衣：请弃置" + get.cnNumber(num) + "张牌", "he", true, num).forResult();
			if (!result?.bool || !result.cards?.length) {
				return;
			}
			let goon = true;
			if (result.cards?.length === 3) {
				const types = new Set();
				for (const card of result.cards) {
					types.add(get.type2(card));
				}
				if (types.size === 3 && trigger.getParent("phase")?.skill != "nsbaiyi") {
					goon = false;
					player.insertPhase();
				}
			}

			if (!goon) {
				return;
			}

			const cards = get.cards(result.cards.length, true);
			result = await player.chooseCardButton(cards, "白衣：获得其中一张牌", true).forResult();

			if (result?.bool && result.links?.length) {
				await player.gain(result.links, "draw");
				const discard = cards.filter(card => !result.links.includes(card));
				if (discard.length) {
					player.$throw(discard, 1000);
					await game.cardsDiscard(discard);
					game.log(discard, "进入了弃牌堆");
				}
			}
		},
		derivation: "nsqinxue",
		ai: {
			threaten: 1.5,
			combo: "nsqinxue",
		},
	},
	nsqinxue: {
		trigger: { player: "useCard" },
		forced: true,
		filter(event, player) {
			const type = get.type2(event.card);
			if (player.getStorage("nsqinxue_mark").includes(type)) {
				return false;
			}
			return ["basic", "trick", "equip"].includes(type);
		},
		async content(event, trigger, player) {
			let card;
			const type0 = get.type2(trigger.card);
			let type = null;

			switch (type0) {
				case "basic": {
					type = "trick";
					break;
				}
				case "trick": {
					type = "equip";
					break;
				}
				case "equip": {
					type = "basic";
					break;
				}
			}

			card = get.cardPile(cardx => {
				return get.type2(cardx) == type;
			});

			if (card) {
				player.addTempSkill("nsqinxue_mark");
				player.markAuto("nsqinxue_mark", [type0]);
				await player.gain({
					cards: [card],
					animate: "gain2",
				});
			}
		},
		subSkill: {
			mark: {
				charlotte: true,
				onremove: true,
				intro: { content: "【勤学】已触发类别：$" },
			},
		},
	},
};

export const translate = {
	ns_lvmeng: "吕蒙",
	nsqinxue: "勤学",
	nsqinxue_info: "每个效果每回合只能使用一次。①当你使用一张基本牌时，你从牌堆随机获得一张锦囊牌；②当你使用一张锦囊牌时，你从牌堆随机获得一张装备牌；③当你使用一张装备牌时，你从牌堆随机获得一张基本牌。",
	nsbaiyi: "白衣",
	nsbaiyi_info: `锁定技，若你本回合发动过${get.poptip("nsqinxue")}，你跳过弃牌阶段，改为弃置X张牌（X为本回合发动${get.poptip("nsqinxue")}的次数）；若你弃置了三张类别不同的牌，你获得一个额外回合（不可连续获得回合），否则你观看牌堆顶的X张牌并获得其中一张。`,
};

export const characterTitle = {
	ns_lvmeng: "#b兔子两只2",
};

export const rank = "b";

export const rarity = "rare";
