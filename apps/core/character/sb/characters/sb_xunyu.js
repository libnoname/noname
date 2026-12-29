import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sb_xunyu: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["sbquhu", "sbjieming"],
		clans: ["颍川荀氏"],
	},
};

export const skill = {
	//荀彧
	sbquhu: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return game.countPlayer(current => lib.skill.sbquhu.filterTarget(null, player, current)) > 1;
		},
		filterTarget(card, player, target) {
			return player !== target && target.countCards("he") > 0;
		},
		selectTarget: 2,
		multitarget: true,
		multiline: true,
		async content(event, trigger, player) {
			const targets = [player].addArray(event.targets);
			targets.sortBySeat();
			const result = await player
				.chooseCardOL({
					list: targets,
					position: "he",
					selectCard: [1, Infinity],
					forced: true,
					prompt: "驱虎：请将任意张牌扣置于武将牌上",
					allowChooseAll: true,
				})
				.set("ai", card => {
					const player = get.event().getParent(2).player;
					let value = 5;
					if (get.player() === player) {
						value -= 0.5;
					}
					return value - get.useful(card);
				})
				.forResult();
			const lose_list = [];
			const map = new Map();
			let myCards;
			let minLength = Infinity;
			for (const [i, item] of result.entries()) {
				const current = targets[i];
				const cards = item.cards;
				if (current === player) {
					myCards = cards;
				} else if (cards.length < minLength) {
					minLength = cards.length;
				}
				lose_list.push([current, cards]);
				map.set(current.playerid, cards);
			}
			await game
				.loseAsync({
					lose_list,
					log: true,
					animate: "giveAuto",
					gaintag: ["sbquhu"],
				})
				.setContent("addToExpansionMultiple");
			await game.delay(1.5);
			const isMin = minLength > myCards.length;
			const sortedList = lose_list
				.filter(list => list[0] !== player)
				.sort((a, b) => {
					return 1000 * (b[1].length - a[1].length) + (get.distance(player, a[0], "absolute") - get.distance(player, b[0], "absolute"));
				});
			const mostPlayer = sortedList[0][0];
			const secondPlayer = sortedList[1][0];
			await new Promise(resolve => {
				game.broadcastAll(lose_list => {
					lose_list.forEach(list => list[0].prompt(`${get.cnNumber(list[1].length)}张`, "wood"));
				}, lose_list);
				setTimeout(
					() => {
						game.broadcastAll(lose_list => {
							lose_list.forEach(list => list[0].unprompt());
						}, lose_list);
						resolve();
					},
					2000 / (lib.config.game_speed === "vvfast" ? 3 : 1)
				);
			});
			if (isMin) {
				await mostPlayer.gain({ cards: myCards, source: player, animate: "give" });
				await game.delay();
				const gain_list = lose_list.filter(list => list[0] !== player);
				game.loseAsync({
					gain_list,
					animate: "draw",
				}).setContent("gaincardMultiple");
			} else {
				mostPlayer.line(secondPlayer, "thunder");
				await secondPlayer.damage(mostPlayer);
				await game.delay();
				await mostPlayer.gain({ cards: myCards, source: player, animate: "give" });
				await game.delay();
				await game
					.loseAsync({
						lose_list: sortedList,
					})
					.setContent(async (event, trigger, player) => {
						for (const [current, cards] of event.lose_list) {
							const next = current.lose({ cards, position: ui.discardPile });
							current.$throw(cards);
							game.log(current, "将", cards, "置入了弃牌堆");
							next.set("relatedEvent", event.getParent());
							next.set("getlx", false);
						}
					});
				await game.delayx();
			}
		},
		intro: {
			markcount: "expansion",
			mark(dialog, storage, player) {
				const cards = player.getExpansions("sbquhu");
				if (player.isUnderControl(true)) {
					dialog.addAuto(cards);
				} else {
					return `共有${get.cnNumber(cards.length)}张牌`;
				}
			},
		},
		ai: {
			order: 3.5,
			result: {
				target(player, target) {
					let sgn = 1;
					let preAtt = 0;
					if (ui.selected.targets.length) {
						const selected = ui.selected.targets[0];
						preAtt = get.attitude(player, selected);
						if (preAtt > 0) {
							sgn = -1;
						}
					}
					let eff =
						0.4 *
							target.countCards("h", card => {
								return 5 - get.useful(card);
							}) -
						1;
					if ((get.attitude(player, target) > 0 && sgn < 0) || (get.attitude(player, target) < 0 && preAtt < 0)) {
						eff = -Math.abs(eff);
					}
					return eff;
				},
			},
		},
	},
	sbjieming: {
		audio: 2,
		trigger: { player: "damageEnd" },
		async cost(event, trigger, player) {
			const num = Math.max(1, player.getDamagedHp());
			event.result = await player
				.chooseTarget({ prompt: get.prompt(event.skill), prompt2: `令一名角色摸四张牌，然后其可以弃置任意张牌。若其弃置的牌数小于${get.cnNumber(num)}张，你失去1点体力。` })
				.set("ai", target => {
					if (get.event().nope) {
						return 0;
					}
					const player = get.player();
					const att = get.attitude(player, target);
					if (att > 2) {
						const num = Math.sqrt(
							Math.min(
								5,
								Math.max(
									1,
									target.countCards("he", card => get.value(card) < 5.5)
								)
							)
						);
						return num * att;
					}
					return att / 3;
				})
				.set("nope", player.getHp() + player.countCards("hs", card => player.canSaveCard(card, player)) <= 1 && num > 2)
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			await target.draw(4);
			const num = Math.max(1, player.getDamagedHp());
			const { bool, cards } = await target
				.chooseToDiscard({
					prompt: "节命：是否弃置任意张牌？",
					prompt2: `若你本次弃置的牌数小于${get.cnNumber(num)}张，${get.translation(player)}失去1点体力。`,
					selectCard: [1, Infinity],
					position: "he",
					allowChooseAll: true,
				})
				.set("ai", card => {
					if (get.event().nope) {
						return 0;
					}
					if (ui.selected.cards.length >= get.event().num) {
						return 0;
					}
					return 9 - get.value(card);
				})
				.set("nope", get.effect(player, { name: "losehp" }, player, target) >= 0)
				.set("num", num)
				.forResult();
			if (!bool || cards.length < num) {
				player.loseHp();
			}
		},
		ai: {
			maixie: true,
			maixie_hp: true,
			effect: {
				target(card, player, target, current) {
					if (get.tag(card, "damage") && target.hp > 1) {
						if (player.hasSkillTag("jueqing", false, target)) {
							return [1, -2];
						}
						if (!target.hasFriend()) {
							return;
						}
						return [1, 0.6 * (4 - 0.9 * Math.max(1, player.getDamagedHp()))];
					}
				},
			},
		},
	},
};

export const translate = {
	sb_xunyu: "谋荀彧",
	sb_xunyu_prefix: "谋",
	sbquhu: "驱虎",
	sbquhu_info: "出牌阶段限一次。你可以选择两名有牌的其他角色，你与这些角色同时将任意张牌扣置于武将牌上。若你以此法扣置的牌唯一最少，则扣置牌最多的其他角色获得你扣置的牌，且这些角色获得各自扣置的牌；否则这两名角色中扣置牌较多的角色对较少的角色造成1点伤害，获得你扣置的牌，然后这些角色将各自扣置的牌置入弃牌堆（若这两名角色扣置的牌数相同，视为与你逆时针最近座次的角色扣置牌较多）。",
	sbjieming: "节命",
	sbjieming_info: "当你受到伤害后，你可以令一名角色摸四张牌，然后其可以弃置任意张牌。若其弃置的牌数小于X，你失去1点体力（X为你已损失的体力值，至少为1）。",
	"#sbquhu1": "驱他山之虎，抗近身之豺。",
	"#sbquhu2": "引狼喰虎，待虎吞狼。",
	"#sbjieming1": "守誓心之节，达百里之命。",
	"#sbjieming2": "成佐王定策之功，守殉国忘身之节。",
	"#sb_xunyu:die": "北风化王境，空萦荀令香……",
};

export const characterTitle = {
	sb_xunyu: "王佐之才",
};

export const rank = "b";

export const rarity = "rare";
