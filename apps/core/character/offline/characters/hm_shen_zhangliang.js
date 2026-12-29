import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	hm_shen_zhangliang: {
		sex: "male",
		group: "shen",
		hp: 4,
		skills: ["hm_jijun", "hm_fengtong", "hm_sanshou"],
	},
};

export const skill = {
	//神张梁
	hm_jijun: {
		trigger: { target: "useCardToPlayered" },
		frequent: true,
		filter(event, player) {
			if (!event.isFirstTarget) {
				return false;
			}
			return event.player === player;
		},
		onremove(player, skill) {
			const cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile(cards);
			}
		},
		intro: {
			markcount: "expansion",
			mark(dialog, storage, player) {
				const cards = player.getExpansions("hm_jijun");
				if (player.isUnderControl(true)) {
					dialog.addAuto(cards);
				} else {
					return `共有${get.cnNumber(cards.length)}张牌`;
				}
			},
		},
		async content(event, trigger, player) {
			const next = player.judge();
			const result = await next.forResult();
			const card = result?.card;
			if (!card || get.owner(card)) {
				return;
			}
			const next2 = player
				.chooseControl([`获得${get.translation(card)}`, `将${get.translation(card)}置于武将牌`])
				.set("ai", () => {
					const { player, cardx } = get.event();
					if (player.getUseValue(cardx) > 3) {
						return 0;
					}
					return player.hasSkill("hm_fangtong") ? 1 : 0;
				})
				.set("cardx", card);
			const result2 = await next2.forResult();
			if (result2.index === 0) {
				await player.gain(card, "gain2");
			} else {
				const next = player.addToExpansion("giveAuto", card, player);
				next.gaintag.add(event.name);
				await next;
			}
		},
	},
	hm_fengtong: {
		trigger: { player: "phaseUseEnd" },
		getAuto(player) {
			const hs = player.getCards("h");
			const ss = player.getExpansions("xinfu_jijun");
			const max = Math.pow(2, ss.length);
			let index;
			let selectedCard;
			search: for (const card of hs) {
				for (let j = 1; j < max; j++) {
					let num = get.number(card);
					index = j.toString(2);
					while (index.length < ss.length) {
						index = `0${index}`;
					}
					for (const [k, expansion] of ss.entries()) {
						if (index[k] === "1") {
							num += get.number(expansion);
						}
					}
					if (num === 36) {
						selectedCard = card;
						break search;
					}
				}
			}
			if (!selectedCard) {
				return [];
			}
			const list = [selectedCard];
			for (const [k, expansion] of ss.entries()) {
				if (index[k] === "1") {
					list.push(expansion);
				}
			}
			return list;
		},
		filter(event, player) {
			return player.getExpansions("hm_jijun").length && player.hasCard(lib.filter.cardRecastable, "h");
		},
		async cost(event, trigger, player) {
			event.result = await player.chooseCard(get.prompt2(event.skill), "h", lib.filter.cardRecastable).forResult();
		},
		async content(event, trigger, player) {
			const { cards } = event;
			await player.recast(cards);
			const expansions = player.getExpansions("hm_jijun");
			if (!expansions.length) {
				return;
			}
			let result;
			const next = player.chooseCardButton(expansions, [1, Infinity]);
			next.set("num", get.number(cards[0]));
			next.set("filterOk", () => {
				let sum = get.event().num;
				ui.selected.buttons.forEach(button => {
					const num = get.number(button.link);
					if (typeof num === "number") {
						sum += num;
					}
				});
				return sum === 36;
			});
			next.set("autolist", lib.skill.xinfu_fangtong.getAuto(player));
			next.set("processAI", () => {
				if (_status.event.autolist?.length) {
					return {
						bool: true,
						links: _status.event.autolist,
					};
				}
				return { bool: false };
			});
			next.set("complexSelect", true);
			result = await next.forResult();
			if (result?.bool && result?.links?.length) {
				await player.loseToDiscardpile(result.links);
				if (!game.hasPlayer(current => player !== current)) {
					return;
				}
				const next = player.chooseTarget("【方统】：对一名其他角色造成3点雷电伤害", lib.filter.notMe, true);
				next.set("ai", target => {
					const player = get.player();
					return get.damageEffect(player, target, player, "thunder");
				});
				result = await next.forResult();
				if (result?.bool && result?.targets?.length) {
					await result.targets[0].damage("thunder", 3, player);
				}
			}
		},
		ai: { combo: "hm_jijun" },
	},
};

export const translate = {
	hm_shen_zhangliang: "汉末神张梁",
	hm_shen_zhangliang_prefix: "汉末神",
	hm_jijun: "集军",
	hm_jijun_info: "当你使用牌指定首个目标后，若你为此牌的目标，你可以进行判定，然后选择一项：1.获得此牌；2.将判定牌置于武将牌上，称为“方”。",
	hm_fengtong: "方统",
	hm_fengtong_info: "出牌阶段结束时，若你有“方”，你可以重铸一张手牌，若你重铸的牌与任意张“方”的点数之和为36，你可以将对应的“方”置入弃牌堆，然后对一名其他角色造成3点雷电伤害。",
};

export const characterTitle = {
	hm_shen_zhangliang: "庇佑万千",
};

export const rank = "a";

export const rarity = "legend";
