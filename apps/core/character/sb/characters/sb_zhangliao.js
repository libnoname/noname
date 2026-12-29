import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sb_zhangliao: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["sbtuxi", "sbdengfeng"],
	},
};

export const skill = {
	// 谋张辽
	sbtuxi: {
		audio: 2,
		trigger: {
			player: "gainAfter",
			global: "loseAsyncAfter",
		},
		filter(event, player) {
			if (player !== _status.currentPhase || event.getParent("sbtuxi").player === player) {
				return false;
			}
			return event.getg(player).length;
		},
		get usable() {
			return 2;
		},
		async cost(event, trigger, player) {
			const cards = trigger.getg(player).filter(i => get.owner(i) === player);
			event.result = await player
				.chooseCard({
					prompt: get.prompt(event.name.slice(0, -5)),
					prompt2: "将本次获得的任意张牌置于弃牌堆，然后获得至多等量名其他角色的各一张手牌",
					filterCard: card => get.event().cards.includes(card),
					selectCard: [1, cards.length],
					allowChooseAll: true,
				})
				.set("ai", card => {
					const player = get.player();
					const targets = game.filterPlayer(current => player !== current && current.countGainableCards(player, "h") && get.effect(current, { name: "shunshou_copy2" }, player, player) > 0);
					if (ui.selected.cards.length > targets.length) {
						return 0;
					}
					return 6.5 - get.value(card);
				})
				.set("cards", cards)
				.forResult();
		},
		async content(event, trigger, player) {
			const { cards } = event;
			const num = cards.length;
			await player.loseToDiscardpile({ cards });
			if (!game.hasPlayer(current => player !== current && current.countGainableCards(player, "h"))) {
				return;
			}
			const { bool, targets } = await player
				.chooseTarget({
					prompt: `获得至多${get.cnNumber(num)}名其他角色的各一张手牌`,
					filterTarget: (card, player, target) => player !== target && target.countGainableCards(player, "h"),
					selectTarget: [1, num],
					forced: true,
				})
				.set("ai", target => {
					const player = get.player();
					return get.effect(target, { name: "shunshou_copy2" }, player, player);
				})
				.forResult();
			if (bool) {
				await player.gainMultiple(targets.sortBySeat());
			}
		},
	},
	sbdengfeng: {
		audio: 2,
		trigger: {
			player: "phaseZhunbeiBegin",
		},
		filter(event, player) {
			return game.hasPlayer(current => player !== current);
		},
		async cost(event, trigger, player) {
			const { bool, targets, links } = await player
				.chooseButtonTarget({
					createDialog: [
						`###${get.prompt(event.skill)}###选择一名其他角色并执行一项`,
						[
							[
								["equip", "令一名其他角色获得其装备区里的至多两张牌"],
								["sha", "获得牌堆里的一张【杀】"],
								["all", "背水！失去1点体力并执行所有选项"],
							],
							"textbutton",
						],
					],
					complexSelect: true,
					filterButton(button) {
						if (
							button.link === "equip" &&
							!game.hasPlayer(current => {
								return current !== get.player() && current.countCards("e");
							})
						) {
							return false;
						}
						return true;
					},
					filterTarget(card, player, target) {
						if (ui.selected.buttons[0]?.link === "equip") {
							return target.countCards("e") && target !== player;
						}
						return target !== player;
					},
					ai1(button) {
						const { player } = get.event();
						const bool1 = game.hasPlayer(current => {
							const es = current.getCards("e");
							const att = get.attitude(player, current);
							return (
								current !== player &&
								es.some(card => {
									if (att > 0) {
										return get.equipValue(card, current) <= 4;
									}
									return get.equipValue(card, current) > 7;
								})
							);
						});
						let num = 0;
						if (bool1 && ["all", "equip"].includes(button.link)) {
							num++;
						}
						const bool2 = !player.countCards("hs", { name: "sha" }) || player.hasSkill("sbtuxi");
						if (bool2 && ["all", "sha"].includes(button.link)) {
							num++;
						}
						if (player.getHp() <= 2 && get.effect(player, { name: "losehp" }, player, player) <= 0) {
							if (button.link === "all") {
								num = 0;
							}
						}
						return num;
					},
					ai2(target) {
						const player = get.player();
						const att = get.attitude(player, target);
						const es = target.getCards("e");
						if ((es.some(card => get.equipValue(card, target) <= 4) && att > 0) || (es.some(card => get.equipValue(card, target) > 7) && att < 0)) {
							return 10;
						}
						return 1;
					},
				})
				.forResult();
			event.result = {
				bool: bool,
				targets: targets,
				cost_data: links,
			};
		},
		async content(event, trigger, player) {
			const {
				cost_data: [control],
				targets: [target],
			} = event;
			if (["equip", "all"].includes(control) && target.countCards("e")) {
				const { cards } = await player.choosePlayerCard({ target, forced: true, position: "e", prompt: `选择${get.translation(target)}的至多两张装备牌令其获得之`, selectButton: [1, 2] }).forResult();
				if (cards?.length) {
					await target.gain({ cards, animate: "gain2" });
				}
			}
			if (["sha", "all"].includes(control)) {
				const card = get.cardPile2(card => card.name === "sha");
				if (card) {
					await player.gain({ cards: [card], animate: "gain2" });
				}
			}
			if (control === "all") {
				await player.loseHp();
			}
		},
	},
};

export const translate = {
	sb_zhangliao: "谋张辽",
	sb_zhangliao_prefix: "谋",
	sbtuxi: "突袭",
	sbtuxi_info: "你的回合限两次，当你不因此技能获得牌后，你可以将其中任意张牌置入弃牌堆，然后获得至多X名其他角色各一张手牌（X为你以此法置入弃牌堆的牌数）。",
	//sbtuxi_info_identity: "你的回合限两次，当你不因此技能获得牌后，你可以将其中任意张牌置入弃牌堆，然后获得至多X名其他角色各一张手牌（X为你以此法置入弃牌堆的牌数）。",
	sbdengfeng: "登锋",
	sbdengfeng_info: `准备阶段，你可以选择一名其他角色并选择一项：①令其获得其装备区的至多两张牌。②你获得牌堆中的一张【杀】。③${get.poptip("rule_beishui")}：你失去1点体力。`,
	"#sbtuxi1": "成败之机，在此一战，诸君何疑！",
	"#sbtuxi2": "及敌未合，折其盛势，以安众心！",
	"#sbdengfeng1": "擒权覆吴，今便得成所愿，众将且奋力一战！",
	"#sbdengfeng2": "甘凌之流，何可阻我之攻势！",
	"#sb_zhangliao:die": "陛下亲临问疾，臣诚惶诚恐。",
};

export const characterTitle = {
	sb_zhangliao: "古之召虎",
};

export const rank = "bm";

export const rarity = "rare";
