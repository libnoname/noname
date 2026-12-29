import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	pe_jun_sunquan: {
		sex: "male",
		group: "wu",
		hp: 4,
		isZhugong: true,
		skills: ["jun_henglv", "jiuyuan"],
		dieAudios: ["re_sunquan"],
	},
};

export const skill = {
	//君孙权
	jun_henglv: {
		audio: "rezhiheng",
		enable: "phaseUse",
		filter(event, player) {
			return player.countCards("h");
		},
		filterCard: lib.filter.cardDiscardable,
		selectCard: [1, Infinity],
		lose: false,
		discard: false,
		check(card) {
			const player = _status.event.player;
			if (get.position(card) === "e") {
				const subs = get.subtypes(card);
				if (subs.includes("equip2") || subs.includes("equip3")) {
					return player.getHp() - get.value(card);
				}
			}
			return 6 - get.value(card);
		},
		allowChooseAll: true,
		async content(event, trigger, player) {
			const num = (player.getStat("skill")[event.name] || 1) - 1;
			if (num > 0) {
				await player.loseHp(num);
			}
			event.cards = event.cards.filterInD("h");
			await player.discard(event.cards);
			const cards = event.cards.filter(card => card.name === "tao");
			while (cards.length) {
				const result =
					cards.length > 1
						? await player
								.chooseButtonTarget({
									createDialog: [`衡虑：是否分配弃置的【桃】？`, cards],
									selectButton: [1, Infinity],
									cardsx: cards,
									filterTarget: true,
									ai1(button) {
										return get.value(button.link);
									},
									ai2(target) {
										const player = get.player();
										const card = ui.selected.buttons[0].link;
										if (card) {
											let eff = get.value(card, target) * get.attitude(player, target);
											if (player.hasSkill("jiuyuan") && target !== player) {
												eff *= 2;
											}
											return eff;
										}
										return 1;
									},
								})
								.forResult()
						: await player
								.chooseTarget(`衡虑：是否令一名角色获得${get.translation(cards)}？`)
								.set("ai", target => {
									const { player, cardx: card } = get.event();
									let eff = get.value(card, target) * get.attitude(player, target);
									if (player.hasSkill("jiuyuan") && target !== player) {
										eff *= 2;
									}
									return eff;
								})
								.set("cardx", cards[0])
								.forResult();
				if (result?.bool) {
					if (!result?.links?.length) {
						result.links = cards.slice(0);
					}
					cards.removeArray(result.links);
					player.line(result.targets, "green");
					const gainEvent = result.targets[0].gain(result.links, "gain2");
					gainEvent.giver = player;
					await gainEvent;
				} else {
					break;
				}
			}
			await player.draw(event.cards.length + num);
		},
		ai: {
			order: 1,
			result: {
				player(player, target) {
					const num = player.getStat("skill").jun_henglv || 0;
					if (num > 1 || (player.hp < 2 && !player.countCards("hs", "tao"))) {
						return 0;
					}
					return 1;
				},
			},
		},
	},
};

export const translate = {
	pe_jun_sunquan: "君孙权",
	pe_jun_sunquan_prefix: "君",
	jun_henglv: "衡虑",
	jun_henglv_info: "出牌阶段，你可以失去X点体力并弃置任意张手牌，然后摸弃牌数+X张牌；你可以将以此法弃置的【桃】交给任意角色（X为此技能发动次数-1）。",
};

export const characterTitle = {
	pe_jun_sunquan: "吴王六剑",
};

export const rank = "ap";

export const rarity = "epic";
