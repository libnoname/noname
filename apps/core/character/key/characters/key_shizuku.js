import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_shizuku: {
		sex: "female",
		group: "key",
		hp: 3,
		skills: ["shizuku_sizhi", "shizuku_biyi", "shizuku_sanhua"],
		names: "水织|静久",
	},
};

export const skill = {
	//水织静久
	shizuku_sizhi: {
		audio: 2,
		enable: "phaseUse",
		getResult(cards) {
			let l = cards.length;
			let all = Math.pow(l, 2);
			let list = [];
			for (let i = 1; i < all; i++) {
				let array = [];
				for (let j = 0; j < l; j++) {
					if (Math.floor((i % Math.pow(2, j + 1)) / Math.pow(2, j)) > 0) {
						array.push(cards[j]);
					}
				}
				let num = 0;
				for (const k of array) {
					num += get.number(k);
				}
				if (num == 13) {
					list.push(array);
				}
			}
			if (list.length) {
				list.sort((a, b) => {
					if (a.length != b.length) {
						return b.length - a.length;
					}
					return get.value(a) - get.value(b);
				});
				return list[0];
			}
			return list;
		},
		usable: 1,
		filterCard(card) {
			let num = 0;
			for (let i = 0; i < ui.selected.cards.length; i++) {
				num += get.number(ui.selected.cards[i]);
			}
			return get.number(card) + num <= 13;
		},
		complexCard: true,
		selectCard() {
			let num = 0;
			for (let i = 0; i < ui.selected.cards.length; i++) {
				num += get.number(ui.selected.cards[i]);
			}
			if (num == 13) {
				return ui.selected.cards.length;
			}
			return ui.selected.cards.length + 2;
		},
		check(card) {
			let evt = _status.event;
			if (!evt.shizuku_sizhi_choice) {
				evt.shizuku_sizhi_choice = lib.skill.shizuku_sizhi.getResult(evt.player.getCards("he"));
			}
			if (!evt.shizuku_sizhi_choice.includes(card)) {
				return 0;
			}
			return 1;
		},
		position: "he",
		async content(event, trigger, player) {
			const { cards } = event;
			const next = player.draw(cards.length * 2);
			next.gaintag = ["shizuku_sizhi2"];
			await next;
			player.addTempSkill("shizuku_sizhi2");
		},
		ai: {
			order: 5,
			result: { player: 1 },
		},
	},
	shizuku_sizhi2: {
		onremove(player) {
			player.removeGaintag("shizuku_sizhi2");
		},
		mod: {
			targetInRange(card) {
				if (!card.cards || !card.cards.length) {
					return;
				}
				for (const i of card.cards) {
					if (!i.hasGaintag("shizuku_sizhi2") || get.color(i) != "black") {
						return;
					}
				}
				return true;
			},
			cardUsable(card) {
				if (!card.cards || !card.cards.length) {
					return;
				}
				for (const i of card.cards) {
					if (!i.hasGaintag("shizuku_sizhi2") || get.color(i) != "black") {
						return;
					}
				}
				return Infinity;
			},
			ignoredHandcard(card, player) {
				if (card.hasGaintag("shizuku_sizhi2") && get.color(card) == "red") {
					return true;
				}
			},
			cardDiscardable(card, player, name) {
				if (name == "phaseDiscard" && card.hasGaintag("shizuku_sizhi2") && get.color(card) == "red") {
					return false;
				}
			},
			aiOrder(player, card, num) {
				if (get.itemtype(card) == "card" && card.hasGaintag("shizuku_sizhi2") && get.color(card) == "black") {
					return num - 0.1;
				}
			},
		},
	},
	shizuku_biyi: {
		trigger: { player: "damageEnd" },
		frequent: true,
		async content(event, trigger, player) {
			const judgeResult = await player.judge().forResult();
			const num = judgeResult.number;

			const cardResult = (() => {
				const cards = player.getCards("he");
				const l = cards.length;
				const all = Math.pow(l, 2);
				const list = [];
				for (let i = 1; i < all; i++) {
					const array = [];
					for (let j = 0; j < l; j++) {
						if (Math.floor((i % Math.pow(2, j + 1)) / Math.pow(2, j)) > 0) {
							array.push(cards[j]);
						}
					}
					let numx = 0;
					for (const k of array) {
						numx += get.number(k);
					}
					if (numx == num) {
						list.push(array);
					}
				}
				if (list.length) {
					list.sort((a, b) => get.value(a) - get.value(b));
					return list[0];
				}
				return list;
			})();

			const result = await player
				.chooseToDiscard(
					"是否弃置任意张点数之和为" + get.cnNumber(num) + "的牌并回复1点体力？",
					card => {
						let sum = 0;
						for (const selected of ui.selected.cards) {
							sum += get.number(selected);
						}
						return get.number(card) + sum <= _status.event.num;
					},
					"he"
				)
				.set("num", num)
				.set("complexCard", true)
				.set("selectCard", () => {
					let sum = 0;
					for (const selected of ui.selected.cards) {
						sum += get.number(selected);
					}
					if (sum == _status.event.num) {
						return ui.selected.cards.length;
					}
					return ui.selected.cards.length + 2;
				})
				.set("cardResult", cardResult)
				.set("ai", card => {
					if (!_status.event.cardResult.includes(card)) {
						return 0;
					}
					return 6 - get.value(card);
				})
				.forResult();

			if (result.bool) {
				await player.recover();
			}
		},
	},
	shizuku_sanhua: {
		trigger: { player: "die" },
		forceDie: true,
		skillAnimation: true,
		animationColor: "thunder",
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), lib.filter.notMe)
				.set("ai", target => {
					return get.attitude(_status.event.player, target);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			let target = event.targets[0];
			let names = [];
			let cards = [];
			while (cards.length < 4) {
				let card = get.cardPile2(card => {
					return !cards.includes(card) && !names.includes(card.name) && get.type(card) == "basic";
				});
				if (card) {
					cards.push(card);
					names.push(card.name);
				} else {
					break;
				}
			}
			if (cards.length) {
				await target.gain({ cards, animate: "gain2" });
			}
		},
	},
};

export const translate = {
	key_shizuku: "水织静久",
	//猴年马月爆料再利用
	shizuku_sizhi: "思智",
	shizuku_sizhi2: "思智",
	shizuku_sizhi_info: "出牌阶段限一次，你可以弃置任意张点数之和为13的牌，然后摸两倍数量的牌。以此法得到的牌中，黑色牌本回合无距离和次数限制，红色牌本回合不计入手牌上限。",
	shizuku_biyi: "避忆",
	shizuku_biyi_info: "当你受到伤害后，你可以进行一次判定，然后若你弃置任意张点数之和与判定结果点数相同的牌，你回复1点体力。",
	shizuku_sanhua: "散花",
	shizuku_sanhua_info: "当你死亡时，你可令一名其他角色从牌堆中获得四张名称各不相同的基本牌。",
};

export const rank = "am";

export const rarity = "epic";
