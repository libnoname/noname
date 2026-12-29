import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	clan_yangzhong: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["clanjuetu", "clankudu", "clanquhuo"],
		clans: ["弘农杨氏"],
	},
};

export const skill = {
	//族杨众
	clanjuetu: {
		audio: 2,
		trigger: { player: "phaseDiscardBegin" },
		forced: true,
		async content(event, trigger, player) {
			trigger.setContent(lib.skill[event.name].phaseDiscard);
		},
		phaseDiscard: [
			async (event, trigger, player) => {
				game.log(player, "进入了弃牌阶段");
				game.broadcastAll(function (player) {
					if (lib.config.show_phase_prompt) {
						player.popup("弃牌阶段", null, false);
					}
				}, player);
				event.trigger("phaseDiscard");
			},
			async (event, trigger, player) => {
				const cards = player.getCards("h"),
					suits = cards.map(card => get.suit(card, player));
				if (!cards.length) {
					event.finish();
					return;
				}
				if (lib.suits.some(suit => suits.filter(suitx => suitx == suit).length > 1)) {
					const result = await player
						.chooseCard("请保留每种花色的手牌各一张，将其余手牌置入弃牌堆", [1, Infinity], true, (card, player) => {
							const selected = ui.selected.cards;
							if (!selected?.length) {
								return true;
							}
							return !selected.some(cardx => get.suit(cardx, player) == get.suit(card, player));
						})
						.set("complexCard", true)
						.set("suits", suits)
						.set("ai", card => get.value(card))
						.forResult();
					if (!result?.cards?.length) {
						event.finish();
						return;
					}
					const discard = cards.removeArray(result.cards);
					await player.loseToDiscardpile(discard);
				}
				if (game.hasPlayer(target => target.countDiscardableCards(target, "h"))) {
					const result2 = await player
						.chooseTarget(`绝途：令一名角色弃置一张手牌`, true, (card, player, target) => {
							return target.countDiscardableCards(target, "h");
						})
						.set("ai", target => {
							return get.effect(target, { name: "guohe_copy", position: "h" }, target, get.player());
						})
						.forResult();
					if (!result2?.targets?.length) {
						event.finish();
						return;
					}
					const target = result2.targets[0];
					player.line(target);
					//修复有些角色的牌不能在弃牌阶段弃置的bug
					const next = game.createEvent("clanjuetu_discard", false);
					next.player = player;
					next.target = target;
					next.setContent(async (event, trigger, player) => {
						const result = await target.chooseToDiscard("绝途：请弃置一张手牌", true, "h").forResult();
						if (!result?.cards?.length) {
							event.finish();
							return;
						}
						const suit = get.suit(result.cards[0], target);
						if (!player.hasCard(cardx => get.suit(cardx, player) == suit, "h")) {
							await target.damage();
						}
					});
					await next;
				}
			},
		],
	},
	clankudu: {
		audio: 2,
		limited: true,
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			return player.countCards("he", card => player.canRecast(card)) > 1;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCardTarget({
					prompt: get.prompt2(event.skill),
					filterCard: (card, player) => player.canRecast(card),
					selectCard: 2,
					filterTarget: true,
					position: "he",
					ai1(card) {
						return 6 - get.value(card);
					},
					ai2(target) {
						return get.attitude(get.player(), target);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const cards = event.cards,
				num = Math.min(5, Math.abs(get.number(cards[0]) - get.number(cards[1]))),
				target = event.targets[0],
				skill = event.name + "_effect";
			await player.recast(cards);
			if (num > 0) {
				target.addSkill(skill);
				target.addMark(skill, num, false);
			}
		},
		subSkill: {
			effect: {
				intro: {
					content: "<li>下#个回合结束时摸一张牌<br><li>第#个回合后执行一个额外回合",
				},
				onremove: true,
				charlotte: true,
				forced: true,
				popup: false,
				trigger: { global: "phaseEnd" },
				async content(event, trigger, player) {
					player.removeMark(event.name, 1, false);
					player.draw();
					if (!player.hasMark(event.name)) {
						player.insertPhase();
						player.removeSkill(event.name);
					}
				},
			},
		},
	},
};

export const translate = {
	clan_yangzhong: "族杨众",
	clan_yangzhong_prefix: "族",
	clanjuetu: "绝途",
	clanjuetu_info: "锁定技，弃牌阶段开始前，你将此阶段执行的效果改为：保留手牌中每个花色各一张，将其余手牌置入弃牌堆，然后你令一名角色弃置一张手牌，若你手牌中没有此花色的牌，你对其造成1点伤害。",
	clankudu: "苦渡",
	clankudu_info: "限定技，结束阶段，你可以重铸两张牌，令一名角色下X个回合结束时摸一张牌，第X个回合后其执行一个额外回合（X为你重铸牌点数差且至多为5）。",
	"#clanjuetu1": "此天子銮驾，尔可有异心耶？",
	"#clanjuetu2": "断途绝路，莫使凉州人追来。",
	"#clankudu1": "大河汤汤，行路艰难辛苦。",
	"#clankudu2": "羁途苦旅，终见月明花开。",
	"#clan_yangzhong:die": "为之奈何，为之奈何！",
	"#clanquhuo_clan_yangzhong1": "莫愁前路漫漫，脚下便是归途。",
	"#clanquhuo_clan_yangzhong2": "多疑离情无用，长歌可以当哭。",
};

export const characterTitle = {
	clan_yangzhong: "岐路也汤汤",
};

export const rank = "bp";

export const rarity = "rare";
