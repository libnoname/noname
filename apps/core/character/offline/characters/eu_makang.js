import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	eu_makang: {
		sex: "male",
		group: "western",
		hp: 4,
		skills: ["eu_xiru", "eu_zongma", "mashu"],
		names: "马米科尼扬|抗",
	},
};

export const skill = {
	//马抗
	eu_xiru: {
		trigger: {
			player: "phaseDrawBegin2",
		},
		filter(event, player) {
			if (event.numFixed) {
				return false;
			}
			return game.hasPlayer(current => current.getEquips("equip3_4")?.length > 0);
		},
		forced: true,
		async content(event, trigger, player) {
			const cards = game.filterPlayer().reduce((cards, current) => {
				const equips = current.getEquips("equip3_4");
				if (equips?.length) {
					return [...cards, ...equips];
				}
				return cards;
			}, []);
			trigger.num += Math.ceil(cards.length / 2);
		},
	},
	eu_zongma: {
		trigger: {
			player: "phaseUseBegin",
		},
		filter(event, player) {
			return player.countCards("he", card => {
				if (card.viewAs) {
					return false;
				}
				return ["zongma_attack", "zongma_defend"].some(name => {
					const equip = get.autoViewAs({ name }, [card]);
					return game.hasPlayer(current => current.canEquip(equip));
				});
			});
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCardTarget({
					prompt: get.prompt2(event.skill),
					filterCard(card) {
						return !card.viewAs;
					},
					position: "he",
					filterTarget(card, player, target) {
						const cards = ui.selected.cards;
						return (
							cards?.length &&
							["zongma_attack", "zongma_defend"].some(name => {
								const equip = get.autoViewAs({ name }, cards);
								return target.canEquip(equip);
							})
						);
					},
					ai1(card) {
						return 7 - get.value(card);
					},
					ai2(target) {
						const cards = ui.selected.cards;
						const player = get.player();
						const attack = get.autoViewAs({ name: "zongma_attack" }, cards);
						const defend = get.autoViewAs({ name: "zongma_defend" }, cards);
						if (target.canEquip(attack) && get.attitude(player, target) > 0) {
							return 2 + Math.random();
						}
						if (target.canEquip(defend) && get.attitude(player, target) < 0) {
							return 1 + Math.random();
						}
						return 0;
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const {
				cards,
				targets: [target],
			} = event;
			const list = ["zongma_attack", "zongma_defend"].filter(name => {
				const equip = get.autoViewAs({ name }, cards);
				return target.canEquip(equip);
			});
			if (!list?.length) {
				return;
			}
			const result =
				list.length > 1
					? await player
							.chooseButton(["选择要置入的装备栏", [list.map(i => ["", "", i]), "vcard"]], true)
							.set("ai", button => {
								const bool1 = button.link[2] === "zongma_attack";
								const bool2 = get.event().att;
								return bool1 === bool2 ? 2 : 1;
							})
							.set("att", get.attitude(player, target) > 0)
							.forResult()
					: {
							bool: true,
							links: list.map(i => ["", "", i]),
						};
			if (result.bool) {
				const card = get.autoViewAs({ name: result.links[0][2] }, cards);
				player.$give(cards, target, false);
				await target.equip(card);
			}
		},
		subSkill: {
			attack: {
				charlotte: true,
				forced: true,
				locked: false,
				trigger: {
					source: "damageBegin1",
				},
				getIndex(event, player) {
					return player.getVEquips("zongma_attack");
				},
				filter(event, player, name, card) {
					return get.position(card) === "e";
				},
				async content(event, trigger, player) {
					const card = event.indexedData;
					const cards = player.getCards("e", cardx => cardx[cardx.cardSymbol] === card);
					await player.loseToDiscardpile(cards);
					trigger.num++;
				},
			},
			defend: {
				charlotte: true,
				forced: true,
				locked: false,
				trigger: {
					player: "damageBegin3",
				},
				getIndex(event, player) {
					return player.getVEquips("zongma_defend");
				},
				filter(event, player, name, card) {
					return get.position(card) === "e";
				},
				async content(event, trigger, player) {
					const card = event.indexedData;
					const cards = player.getCards("e", cardx => cardx[cardx.cardSymbol] === card);
					await player.loseToDiscardpile(cards);
					trigger.num++;
				},
			},
		},
	},
};

export const translate = {
	eu_makang: "马抗",
	eu_xiru: "西入",
	eu_xiru_info: "锁定技，摸牌阶段，你额外摸X张牌（X为场上坐骑牌数量的一半，向上取整）。",
	eu_zongma: "纵马",
	eu_zongma_info: "出牌阶段开始时，你可以将一张牌当作【进攻马】/【防御马】置入一名角色的装备区，令其造成/受到伤害时，将此牌置入弃牌堆并令此伤害+1。",
};

export const characterTitle = {
	eu_makang: "马米科尼扬",
};

export const rank = "a";

export const rarity = "epic";
