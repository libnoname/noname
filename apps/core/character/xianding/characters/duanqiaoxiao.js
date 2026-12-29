import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	duanqiaoxiao: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["dccaizhuang", "dchuayi"],
	},
};

export const skill = {
	//段巧笑
	dccaizhuang: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.hasCard(card => {
				return lib.filter.cardDiscardable(card, player, "dccaizhuang");
			}, "he");
		},
		complexCard: true,
		selectCard: [1, Infinity],
		position: "he",
		filterCard: lib.filter.cardDiscardable,
		check(card) {
			const cache = lib.skill.dccaizhuang.tempCache();
			if (!cache || cache.no) {
				return 0;
			}
			const player = _status.event.player;
			const suit = get.suit(card);
			if (
				ui.selected.cards.filter(i => {
					return get.suit(i) === suit;
				}).length < (cache[suit] || 0)
			) {
				if (get.position(card) === "h") {
					return 15 - get.value(card);
				}
				return 9 - get.value(card);
			}
			return 0;
		},
		tempCache() {
			let cache = _status.event.getTempCache("dccaizhuang", "dsuits");
			if (cache) {
				return cache;
			}
			cache = { no: true };
			_status.event.putTempCache("dccaizhuang", "dsuits", cache);
			const player = _status.event.player;
			const suits = {};
			lib.suit.forEach(i => {
				suits[i] = 0;
			});
			player.getCards("h", i => {
				const suit = get.suit(i);
				if (lib.suit.includes(suit)) {
					suits[suit]++;
				}
			});
			const sortedSuits = Object.fromEntries(Object.entries(suits).sort((a, b) => b[1] - a[1]));
			let dis = 0;
			let idx = 0;
			let dsuits = 0;
			let leave = 0;
			for (const i in sortedSuits) {
				idx++;
				if (!sortedSuits[i]) {
					continue;
				}
				let num = 1;
				if (idx > 2 || sortedSuits[i] < 3) {
					num = sortedSuits[i];
				}
				cache[i] = num;
				dis += num;
				suits[i] -= num;
				dsuits++;
			}
			for (const i in suits) {
				if (suits[i]) {
					leave++;
				}
			}
			player.getCards("e", i => {
				const suit = get.suit(i);
				if (!cache[suit]) {
					dsuits++;
					cache[suit] = 1;
					dis++;
				}
			});
			let draw = 0;
			const e = [0, 1, 4 / 3, 2, 4];
			if (dsuits <= leave) {
				return false;
			}
			do {
				draw += e[dsuits--];
			} while (dsuits > leave);
			if (draw > dis) {
				delete cache.no;
				_status.event.putTempCache("dccaizhuang", "dsuits", cache);
				return cache;
			}
			return false;
		},
		async content(event, trigger, player) {
			const num = event.cards.map(card => get.suit(card, player)).toUniqued().length;
			while (true) {
				await player.draw();
				if (
					player
						.getCards("h")
						.map(card => get.suit(card, player))
						.toUniqued().length >= num
				) {
					break;
				}
			}
		},
		ai: {
			order: 2,
			result: { player: 1 },
		},
	},
	dchuayi: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		frequent: true,
		async content(event, trigger, player) {
			const next = player.judge(() => 1);
			next.judge2 = result => result.bool;
			const result = await next.forResult();
			if (result?.color && ["red", "black"].includes(result.color)) {
				player.addTempSkill(`${event.name}_${result.color}`, { player: "phaseBegin" });
			}
		},
		subSkill: {
			red: {
				audio: "dchuayi",
				trigger: { global: "phaseEnd" },
				charlotte: true,
				forced: true,
				async content(event, trigger, player) {
					player.draw();
				},
				mark: true,
				intro: {
					name: "华衣·红",
					content: "一名角色的回合结束时，你摸一张牌",
				},
			},
			black: {
				audio: "dchuayi",
				trigger: { player: "damageEnd" },
				charlotte: true,
				forced: true,
				async content(event, trigger, player) {
					player.draw(2);
				},
				mark: true,
				intro: {
					name: "华衣·黑",
					content: "当你受到伤害后，摸两张牌",
				},
				ai: {
					maixie: true,
					maixie_hp: true,
					effect: {
						target(card, player, target) {
							if (get.tag(card, "damage")) {
								if (player.hasSkillTag("jueqing", false, target)) {
									return [1, -2];
								}
								if (!target.hasFriend()) {
									return;
								}
								let num = 1;
								if (get.attitude(player, target) > 0) {
									if (player.needsToDiscard()) {
										num = 0.5;
									} else {
										num = 0.3;
									}
								}
								if (target.hp >= 4) {
									return [1, num * 2];
								}
								if (target.hp === 3) {
									return [1, num * 1.5];
								}
								if (target.hp === 2) {
									return [1, num * 0.5];
								}
							}
						},
					},
				},
			},
		},
	},
};

export const translate = {
	duanqiaoxiao: "段巧笑",
	dccaizhuang: "彩妆",
	dccaizhuang_info: "出牌阶段限一次，你可以弃置任意张牌。然后若你手牌中的花色数小于你以此法弃置的牌的花色数，你摸一张牌并重复此流程。",
	dchuayi: "华衣",
	dchuayi_info: "结束阶段，你可以判定，然后你获得如下效果直到你下回合开始时：红色，一名角色的回合结束时，你摸一张牌；黑色，当你受到伤害后，你摸两张牌。",
	"#dccaizhuang1": "素手调脂粉，女子自有好颜色。",
	"#dccaizhuang2": "为悦己者容，撷彩云为妆。",
	"#dchuayi1": "皓腕凝霜雪，罗襦绣鹧鸪。",
	"#dchuayi2": "绝色戴珠玉，佳人配华衣。",
	"#duanqiaoxiao:die": "佳人时光少，君王总薄情……",
};

export const characterTitle = {
	duanqiaoxiao: "柔荑点绛唇",
};

export const characterIntro = {
	duanqiaoxiao: "段巧笑，三国时代魏国魏文帝时的宫人，甚受到魏文帝的宠爱。传说她以原有的化妆品中的米粉和胡粉，再加入葵花子汁，发明了女性化妆用的脂粉。",
};

export const rank = "b";

export const rarity = "rare";
