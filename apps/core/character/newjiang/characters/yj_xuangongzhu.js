import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yj_xuangongzhu: {
		sex: "female",
		group: "wei",
		hp: 4,
		skills: ["yjqimei", "yjzhuiji"],
		names: "司马|null",
		groupBorder: "jin",
	},
};

export const skill = {
	//宣公主
	yjqimei: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget: lib.filter.notMe,
		async content(event, trigger, player) {
			const { target } = event;
			await player.draw({ num: 2, nodelay: true });
			await target.draw(2);
			const targets = [player, target].filter(current => current.hasCards("h"));
			if (targets.length) {
				const cards = [];
				for (const current of targets) {
					const result = await current
						.chooseCard({
							prompt: "齐眉：请展示至多三张手牌",
							selectCard: [1, 3],
							forced: true,
						})
						.forResult();
					if (result?.cards?.length) {
						cards.addArray(result.cards);
						await current.showCards(result.cards);
					}
				}
				const suits = cards.reduce((list, card) => list.add(get.suit(card)), []);
				switch (suits.length) {
					case 1:
						while (cards.length) {
							const card = cards.shift();
							if (player.hasUseTarget(card)) {
								player.$gain2(card, false);
								await game.delayx();
								await player.chooseUseTarget(true, card, false);
							}
						}
						break;
					case 2:
						for (const current of [player, target]) {
							if (!current.isIn()) {
								continue;
							}
							if (current.isLinked()) {
								await current.link(false);
							}
							if (current.isTurnedOver()) {
								await current.turnOver(false);
							}
							await current.recover();
						}
						break;
					case 3:
						for (const current of [player, target]) {
							const cardx = cards.filter(card => {
								return get.owner(card) === current && current.canRecast(card);
							});
							if (cardx.length) {
								await current.recast(cardx);
							}
						}
						break;
					case 4:
						await player.draw({ num: 1, nodelay: true });
						await target.draw();
						break;
				}
			}
		},
		ai: {
			order: 9,
			result: {
				target: 1,
			},
		},
	},
	yjzhuiji: {
		audio: 2,
		trigger: { player: "die" },
		filter(event, player) {
			return game.hasPlayer(target => {
				return (
					target != player &&
					Array.from({ length: 5 })
						.map((_, i) => i + 1)
						.some(i => target.hasEmptySlot(i))
				);
			});
		},
		forceDie: true,
		skillAnimation: true,
		animationColor: "water",
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (card, player, target) => {
					return (
						target != player &&
						Array.from({ length: 5 })
							.map((_, i) => i + 1)
							.some(i => target.hasEmptySlot(i))
					);
				})
				.set("ai", target => {
					const player = get.event().player;
					return (
						get.sgn(get.attitude(player, target)) *
						Array.from({ length: 5 })
							.map((_, i) => i + 1)
							.reduce((sum, i) => sum + target.countEmptySlot(i), 0)
					);
				})
				.set("forceDie", true)
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			let num = 1,
				cards = [];
			while (num <= 5) {
				while (target.hasEmptySlot(num)) {
					const card = get.cardPile(card => {
						return !cards.includes(card) && get.subtype(card) == "equip" + num && target.canUse(card, target);
					}, "random");
					if (card) {
						cards.push(card);
						target.$gain2(card, false);
						await game.delayx();
						await target.chooseUseTarget(card, true, "nopopup");
					} else {
						break;
					}
				}
				num++;
			}
			if (cards.length) {
				target.addSkill("yjzhuiji_buff");
				target.markAuto("yjzhuiji_buff", cards);
			}
		},
		subSkill: {
			buff: {
				charlotte: true,
				mod: {
					aiValue(player, card, num) {
						if (player.getStorage("yjzhuiji_buff").includes(card)) {
							return num + 100;
						}
					},
					aiUseful(player, card, num) {
						if (player.getStorage("yjzhuiji_buff").includes(card)) {
							return num / 114514;
						}
					},
				},
				trigger: {
					player: "loseAfter",
					global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
				},
				filter(event, player) {
					const evt = event.getl(player);
					return evt && evt.es && evt.es.some(i => player.getStorage("yjzhuiji_buff").includes(i));
				},
				forced: true,
				popup: false,
				firstDo: true,
				async content(event, trigger, player) {
					const evt = trigger.getl(player);
					const cards = evt.es.filter(i => player.getStorage("yjzhuiji_buff").includes(i));
					player.unmarkAuto("yjzhuiji_buff", cards);
					for (const card of cards) {
						player.disableEquip({ slots: [get.subtype(card)] });
					}
				},
				intro: {
					mark(dialog, storage) {
						if (storage && storage.length) {
							dialog.addSmall([storage, "vcard"]);
						} else {
							return "暂无装备";
						}
					},
				},
			},
		},
	},
};

export const translate = {
	yj_xuangongzhu: "宣公主",
	yjqimei: "齐眉",
	yjqimei_info: "出牌阶段限一次，你可以选择一名其他角色，你与其各摸两张牌并依次展示至多三张手牌，然后你根据你与其展示牌的花色总数执行以下效果：1.你依次使用这些展示的牌中可以使用的牌；2.你与其复原武将牌并各回复1点体力；3.你与其重铸展示牌；4.你与其各摸一张牌。",
	yjzhuiji: "追姬",
	yjzhuiji_info: "当你死亡时，你可以令一名角色从牌堆和弃牌堆中的随机使用任意装备牌直至其没有空置的装备栏。若如此做，当其失去以此法使用的装备牌后，其废除对应的装备栏。",
	"#yjqimei1": "此生愿作比翼鸟，双宿双飞不分离。",
	"#yjqimei2": "与君共度晨昏，此生之所愿。",
	"#yjzhuiji1": "此生与君相遇，足以含笑九泉。",
	"#yjzhuiji2": "夫君珍重，万望保重身体。",
	"#yj_xuangongzhu:die": "夫君，妾身先行一步。",
};

export const characterTitle = {
	yj_xuangongzhu: "高陵翩蝶",
};

export const rank = "bp";

export const rarity = "rare";
