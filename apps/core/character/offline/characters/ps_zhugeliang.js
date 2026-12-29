import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ps_zhugeliang: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["psguanxing", "pslongyin"],
		names: "诸葛|亮",
		clans: ["琅琊诸葛氏"],
	},
};

export const skill = {
	psguanxing: {
		audio: "guanxing",
		trigger: { player: "phaseZhunbeiBegin" },
		frequent: true,
		preHidden: true,
		async content(event, trigger, player) {
			const result = await player.chooseToGuanxing(5).set("prompt", "观星：点击或拖动将牌移动到牌堆顶或牌堆底").forResult();
			if (!result.bool || !result.moved[0].length) {
				player.addTempSkill("guanxing_fail");
			}
		},
		ai: {
			threaten: 1.2,
			guanxing: true,
		},
	},
	pslongyin: {
		enable: ["chooseToUse", "chooseToRespond"],
		filter(event, player) {
			if (!player.countCards("hse") || player.hasSkill("pslongyin_used")) {
				return false;
			}
			for (const i of lib.inpile) {
				const type = get.type(i);
				if ((type === "basic" || type === "trick") && event.filterCard(get.autoViewAs({ name: i }, "unsure"), player, event)) {
					return true;
				}
			}
			return false;
		},
		chooseButton: {
			dialog(event, player) {
				const list = [];
				for (const name of lib.inpile) {
					if (name === "sha") {
						if (event.filterCard({ name: name }, player, event)) {
							list.push(["基本", "", "sha"]);
						}
						for (const j of lib.inpile_nature) {
							if (event.filterCard({ name: name, nature: j }, player, event)) {
								list.push(["基本", "", "sha", j]);
							}
						}
					} else if (get.type(name) === "trick" && event.filterCard({ name: name }, player, event)) {
						list.push(["锦囊", "", name]);
					} else if (get.type(name) === "basic" && event.filterCard({ name: name }, player, event)) {
						list.push(["基本", "", name]);
					}
				}
				return ui.create.dialog("虎啸", [list, "vcard"]);
			},
			filter(button, player) {
				return _status.event.getParent().filterCard({ name: button.link[2], nature: button.link[3] }, player, _status.event.getParent());
			},
			check(button) {
				if (_status.event.getParent().type !== "phase") {
					return 1;
				}
				const player = _status.event.player;
				if (["wugu", "zhulu_card", "yiyi", "lulitongxin", "lianjunshengyan", "diaohulishan"].includes(button.link[2])) {
					return 0;
				}
				return player.getUseValue({
					name: button.link[2],
					nature: button.link[3],
				});
			},
			backup(links, player) {
				return {
					filterCard(card, player) {
						let num = 0;
						for (const selectedCard of ui.selected.cards) {
							num += get.number(selectedCard);
						}
						return get.number(card) + num <= 13;
					},
					selectCard: [1, Infinity],
					filterOk() {
						let num = 0;
						for (const selectedCard of ui.selected.cards) {
							num += get.number(selectedCard);
						}
						return num === 13;
					},
					audio: "pslongyin",
					popname: true,
					complexCard: true,
					check(card) {
						let num = 0;
						for (const selectedCard of ui.selected.cards) {
							num += get.number(selectedCard);
						}
						if (num + get.number(card) === 13) {
							return 5.5 - get.value(card);
						}
						if (ui.selected.cards.length === 0) {
							const cards = _status.event.player.getCards("h");
							for (const [index, firstCard] of cards.entries()) {
								for (const secondCard of cards.slice(index + 1)) {
									if (get.number(firstCard) + get.number(secondCard) === 13 && (firstCard === card || secondCard === card)) {
										return 6 - get.value(card);
									}
								}
							}
						}
						return 0;
					},
					position: "hes",
					viewAs: { name: links[0][2], nature: links[0][3] },
					async precontent(event, trigger, player) {
						player.addTempSkill("pslongyin_used");
					},
				};
			},
			prompt(links, player) {
				return `将任意张点数和为13牌当做${get.translation(links[0][3]) || ""}${get.translation(links[0][2])}使用`;
			},
		},
		hiddenCard(player, name) {
			if (!lib.inpile.includes(name)) {
				return false;
			}
			const type = get.type(name);
			return (type === "basic" || type === "trick") && player.countCards("she") > 0 && !player.hasSkill("pslongyin_used");
		},
		ai: {
			fireAttack: true,
			respondSha: true,
			respondShan: true,
			skillTagFilter(player) {
				if (!player.countCards("hse") || player.hasSkill("pslongyin_used")) {
					return false;
				}
			},
			order: 1,
			result: {
				player(player) {
					if (_status.event.dying) {
						return get.attitude(player, _status.event.dying);
					}
					return 1;
				},
			},
		},
		subSkill: {
			used: { charlotte: true },
		},
	},
};

export const translate = {
	ps_zhugeliang: "★诸葛亮",
	ps_zhugeliang_prefix: "★",
	psguanxing: "观星",
	psguanxing_info: "准备阶段，你可以观看牌堆顶的五张牌，并将其以任意顺序置于牌堆顶或牌堆底。",
	pslongyin: "龙吟",
	pslongyin_info: "每回合限一次。你可以将任意张点数和为13的牌当做任意一张基本牌或普通锦囊牌使用或打出。",
};

export const characterTitle = {
	ps_zhugeliang: "三分天下",
};

export const rank = "c";

export const rarity = "junk";
