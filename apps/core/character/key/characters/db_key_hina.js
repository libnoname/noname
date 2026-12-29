import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	db_key_hina: {
		sex: "female",
		group: "shen",
		groupInGuozhan: "key",
		hp: 3,
		skills: ["hina_shenshi", "hina_xingzhi"],
		doubleGroup: ["key", "shen"],
		names: "佐藤|雏",
	},
};

export const skill = {
	//佐藤雏
	hina_shenshi: {
		groupSkill: "shen",
		trigger: { player: ["phaseUseBegin", "phaseUseEnd"] },
		frequent: true,
		filter(event, player) {
			return player.group == "shen";
		},
		async content(event, trigger, player) {
			const next = player.draw(2);
			next.gaintag = ["hina_shenshi"];
			await next;
			player.addSkill("hina_shenshi_yingbian");
			const cards = player.getCards("h", card => card.hasGaintag("hina_shenshi"));
			if (!cards.length) {
				await game.delayx();
				return;
			}
			let result;
			if (cards.length == 1) {
				result = { bool: true, cards };
			} else {
				result = await player.chooseCard("h", true, "将一张“神视”牌置于牌堆顶", card => card.hasGaintag("hina_shenshi")).forResult();
			}
			if (result.bool) {
				game.log(player, "将一张牌置于了牌堆顶");
				await player.lose(result.cards, ui.cardPile, "insert");
				player.$throw(1, 1000);
			}
			await game.delayx();
		},
		onremove(player) {
			player.removeGaintag("hina_shenshi");
		},
		group: "hina_shenshi_yingbian",
	},
	hina_shenshi_yingbian: {
		trigger: { player: "yingbian" },
		forced: true,
		filter: (event, player) => event.card.isCard && player.hasHistory("lose", evt => evt.getParent() == event && Object.values(evt.gaintag_map).some(value => value.includes("hina_shenshi"))),
		async content(event, trigger, player) {
			if (!Array.isArray(trigger.temporaryYingbian)) {
				trigger.temporaryYingbian = [];
			}
			trigger.temporaryYingbian.add("force");
			trigger.temporaryYingbian.addArray(get.yingbianEffects());
		},
	},
	hina_xingzhi: {
		groupSkill: "key",
		trigger: { player: "yingbian" },
		usable: 1,
		filter: (event, player) => player.group == "key" && !event.card.yingbian && lib.yingbian.condition.complex.has("zhuzhan"),
		async content(event, trigger, player) {
			trigger.yingbianZhuzhanAI = (player, card, source, targets) => cardx => {
				if (get.attitude(player, source) <= 0) {
					return 0;
				}
				const info = get.info(card);
				let num = 0;
				if (info && info.ai && info.ai.yingbian) {
					const ai = info.ai.yingbian(card, source, targets, player);
					if (ai) {
						num = ai;
					}
				}
				return Math.max(num, 6) - get.value(cardx);
			};
			trigger.afterYingbianZhuzhan = event => event.zhuzhanresult.draw(2);
			const result = await lib.yingbian.condition.complex.get("zhuzhan")(trigger);
			if (!result.bool) {
				return;
			}
			trigger.card.yingbian = true;
			lib.yingbian.effect.forEach(value => game.yingbianEffect(trigger, value));
			player.addTempSkill("yingbian_changeTarget");
		},
	},
};

export const translate = {
	db_key_hina: "佐藤雏",
	hina_shenshi: "神视",
	hina_shenshi_yingbian: "神视",
	hina_shenshi_info: "神势力技。出牌阶段开始时/结束时，你可摸两张牌，然后将其中一张牌置于牌堆顶。你以此法得到的牌视为拥有全部应变效果，且可以无条件发动。",
	hina_xingzhi: "幸凪",
	hina_xingzhi_info: "键势力技。每回合限一次，你可以通过“助战”触发一张牌的全部应变效果，且响应助战的角色摸两张牌。",
};

export const rank = "s";

export const rarity = "legend";
