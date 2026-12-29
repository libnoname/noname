import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	wangrong: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["minsi", "jijing", "zhuide"],
	},
};

export const skill = {
	zhuide: {
		audio: 2,
		trigger: { player: "die" },
		forceDie: true,
		skillAnimation: true,
		animationColor: "thunder",
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					filterTarget: lib.filter.notMe,
					ai: target => get.attitude(_status.event.player, target),
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const names = [];
			const cards = [];
			for (let i = 0; i < 4; i++) {
				const card = get.cardPile2(card => !cards.includes(card) && !names.includes(card.name) && get.type(card) === "basic");
				if (!card) {
					break;
				}
				cards.push(card);
				names.push(card.name);
			}
			if (cards.length) {
				await target.gain({
					cards,
					animate: "gain2",
				});
			}
		},
	},
	juntun: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		forced: true,
		filter(event, player) {
			return player.maxHp > 1;
		},
		async content(event, trigger, player) {
			await player.loseMaxHp();
			await player.draw(player.maxHp);
		},
	},
	jiaojie: {
		audio: 2,
		mod: {
			ignoredHandcard(card, player) {
				if (get.color(card) == "red") {
					return true;
				}
			},
			cardDiscardable(card, player, name) {
				if (name == "phaseDiscard" && get.color(card) == "red") {
					return false;
				}
			},
			targetInRange(card) {
				const color = get.color(card);
				if (color === "black" || color === "unsure") {
					return true;
				}
			},
			cardUsable(card) {
				const color = get.color(card);
				if (color === "black" || color === "unsure") {
					return Infinity;
				}
			},
		},
	},
	decadewuniang: {
		trigger: {
			player: ["useCard", "respond"],
		},
		audio: "xinfu_wuniang",
		filter(event, player) {
			return event.card.name === "sha";
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2("decadewuniang"),
					filterTarget: (card, player, target) => player !== target && target.countGainableCards(player, "he") > 0,
					ai: target => 10 - get.attitude(_status.event.player, target),
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			player.line(target, "fire");
			await player.gainPlayerCard({
				target,
				position: "he",
				forced: true,
			});
			await target.draw();
			if (!player.storage.decadexushen) {
				return;
			}
			const list = game.filterPlayer(current => current.name === "dc_guansuo" || current.name2 === "dc_guansuo");
			if (!list.length) {
				return;
			}
			await game.asyncDraw(list);
			await game.delayx();
		},
	},
	minsi: {
		audio: 2,
		enable: "phaseUse",
		getResult(cards) {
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
				let num = 0;
				for (const card of array) {
					num += get.number(card);
				}
				if (num === 13) {
					list.push(array);
				}
			}
			if (list.length) {
				list.sort((a, b) => (a.length !== b.length ? b.length - a.length : get.value(a) - get.value(b)));
				return list[0];
			}
			return list;
		},
		usable: 1,
		filterCard(card) {
			let num = 0;
			for (const selected of ui.selected.cards) {
				num += get.number(selected);
			}
			return get.number(card) + num <= 13;
		},
		complexCard: true,
		selectCard() {
			let num = 0;
			for (const selected of ui.selected.cards) {
				num += get.number(selected);
			}
			if (num === 13) {
				return ui.selected.cards.length;
			}
			return ui.selected.cards.length + 2;
		},
		check(card) {
			const evt = _status.event;
			if (!evt.minsi_choice) {
				evt.minsi_choice = lib.skill.minsi.getResult(evt.player.getCards("he"));
			}
			if (!evt.minsi_choice.includes(card)) {
				return 0;
			}
			return 1;
		},
		position: "he",
		async content(event, trigger, player) {
			const { cards } = event;
			await player.draw({ num: cards.length * 2, gaintag: ["minsi2"] });
			player.addTempSkill("minsi2");
		},
		ai: {
			order: 5,
			result: { player: 1 },
		},
	},
	minsi2: {
		onremove(player) {
			player.removeGaintag("minsi2");
		},
		mod: {
			targetInRange(card, player, target) {
				if (!card.cards || !card.cards.length) {
					return;
				}
				for (const i of card.cards) {
					if (!i.hasGaintag("minsi2") || get.color(i) !== "black") {
						return;
					}
				}
				return true;
			},
			ignoredHandcard(card, player) {
				if (card.hasGaintag("minsi2") && get.color(card) === "red") {
					return true;
				}
			},
			cardDiscardable(card, player, name) {
				if (name === "phaseDiscard" && card.hasGaintag("minsi2") && get.color(card) === "red") {
					return false;
				}
			},
			aiOrder(player, card, num) {
				if (get.itemtype(card) === "card" && card.hasGaintag("minsi2") && get.color(card) === "black") {
					return num - 0.1;
				}
			},
		},
	},
	jijing: {
		audio: 2,
		trigger: { player: "damageEnd" },
		frequent: true,
		async content(event, trigger, player) {
			const judgeResult = await player.judge().forResult();
			const num = judgeResult.number;
			const cards = player.getCards("he");
			const length = cards.length;
			const all = Math.pow(length, 2);
			const list = [];
			for (let index = 1; index < all; index++) {
				const combination = [];
				for (let cardIndex = 0; cardIndex < length; cardIndex++) {
					if (Math.floor((index % Math.pow(2, cardIndex + 1)) / Math.pow(2, cardIndex)) > 0) {
						combination.push(cards[cardIndex]);
					}
				}
				let sum = 0;
				for (const card of combination) {
					sum += get.number(card);
				}
				if (sum === num) {
					list.push(combination);
				}
			}
			if (list.length) {
				list.sort((a, b) => get.value(a) - get.value(b));
			}
			const cardResult = list.length ? list[0] : list;
			const next = player.chooseToDiscard({
				prompt: `是否弃置任意张点数之和为${get.cnNumber(num)}的牌并回复1点体力？`,
				filterCard: card => {
					let sum = 0;
					for (const selectedCard of ui.selected.cards) {
						sum += get.number(selectedCard);
					}
					return get.number(card) + sum <= _status.event.num;
				},
				position: "he",
				complexCard: true,
				selectCard: () => {
					let sum = 0;
					for (const card of ui.selected.cards) {
						sum += get.number(card);
					}
					if (sum === _status.event.num) {
						return ui.selected.cards.length;
					}
					return ui.selected.cards.length + 2;
				},
				ai: card => {
					if (!_status.event.cardResult.includes(card)) {
						return 0;
					}
					return 6 - get.value(card);
				},
			});
			next.set("num", num);
			next.set("cardResult", cardResult);
			const result = await next.forResult();
			if (!result.bool) {
				return;
			}
			await player.recover();
		},
	},
};

export const translate = {
	wangrong: "王荣",
	minsi: "敏思",
	minsi2: "敏思",
	minsi_info: "出牌阶段限一次，你可以弃置任意张点数之和为13的牌，然后摸两倍数量的牌。以此法得到的牌中，黑色牌本回合无距离限制，红色牌本回合不计入手牌上限。",
	jijing: "吉境",
	jijing_info: "当你受到伤害后，你可以进行一次判定，然后若你弃置任意张点数之和与判定结果点数相同的牌，你回复1点体力。",
	zhuide: "追德",
	zhuide_info: "当你死亡时，你可令一名其他角色从牌堆中获得四张名称各不相同的基本牌。",
	decadewuniang: "武娘",
	decadewuniang_info: `当你使用或打出【杀】时，你可以获得一名其他角色的一张牌。若如此做，其摸一张牌。若你已发动${get.poptip("decadexushen")}，则关索也摸一张牌。`,
	juntun: "军屯",
	juntun_info: "锁定技，准备阶段，若X大于1，则你减1点体力上限并摸X张牌（X为你的体力上限）。",
	jiaojie: "狡黠",
	jiaojie_info: "锁定技，你的红色牌不计入手牌上限。你使用黑色牌无距离和次数限制。",
	"#minsi1": "能书会记，心思灵巧。",
	"#minsi2": "才情兼备，选入掖庭。",
	"#jijing1": "吉梦赐福，顺应天命。",
	"#jijing2": "梦之指引，必为吉运。",
	"#zhuide1": "思美人，两情悦。",
	"#zhuide2": "花香蝶恋，君德妾慕。",
	"#wangrong:die": "谁能护妾身幼子……",
};

export const characterTitle = {
	wangrong: "灵怀皇后",
};

export const characterIntro = {
	wangrong: "汉灵怀皇后王荣（？~181年），赵国邯郸（今河北邯郸市）人。五官中郎将王苞孙女，汉灵帝刘宏妃子，汉献帝刘协生母。初以良家子选入掖庭，封为美人，服侍汉灵帝。光和四年（181年），生下陈留王刘协，惨遭灵思皇后毒杀。王荣死后，汉灵帝曾作《追德赋》、《令仪颂》。永汉元年（189年），其子刘协即位，是为汉献帝，追谥灵怀皇后，葬于文昭陵。",
};

export const rank = "b";

export const rarity = "rare";
