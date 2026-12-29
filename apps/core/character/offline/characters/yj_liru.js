import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yj_liru: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["yjdumou", "yjweiquan", "yjrenwang"],
	},
};

export const skill = {
	//用间篇李儒
	yjdumou: {
		forced: true,
		mod: {
			cardname(card, player, name) {
				if (player === _status.currentPhase && card.name === "du") {
					return "guohe";
				}
			},
			aiValue(player, card, num) {
				if (card.name === "du") {
					return get.value({ name: "guohe" });
				}
			},
		},
		init: () => {
			game.addGlobalSkill("yjdumou_du");
			game.addGlobalSkill("g_du");
		},
		onremove: () => {
			if (!game.hasPlayer(i => i.hasSkill("yjdumou", null, null, false), true)) {
				game.removeGlobalSkill("yjdumou_du");
			}
		},
		subSkill: {
			du: {
				mod: {
					cardname(card, player, name) {
						if (_status.currentPhase && player !== _status.currentPhase && _status.currentPhase.hasSkill("yjdumou") && get.color(card) === "black") {
							return "du";
						}
					},
					aiValue(player, card, num) {
						if (get.name(card) === "du" && card.name !== "du") {
							return get.value({ name: card.name });
						}
					},
				},
				trigger: { player: "dieAfter" },
				filter: () => !game.hasPlayer(current => current.hasSkill("yjdumou", null, null, false), true),
				silent: true,
				forceDie: true,
				content: async () => {
					game.removeGlobalSkill("yjdumou_du");
				},
			},
		},
		ai: { threaten: 2.1 },
	},
	yjweiquan: {
		enable: "phaseUse",
		skillAnimation: true,
		animationColor: "soil",
		filterTarget: true,
		limited: true,
		selectTarget: () => [1, game.roundNumber],
		async contentBefore(event, trigger, player) {
			const targets = event.targets;
			player.awakenSkill("yjweiquan");
			const result = await player
				.chooseTarget({
					prompt: "威权：选择获得牌的角色",
					forced: true,
					ai: target => {
						const attitude = get.attitude(_status.event.player, target);
						const num = target.needsToDiscard(targets.filter(current => current !== target && current.countCards("h")).length);
						if (attitude > 0 && num <= 2) {
							return 0;
						}
						if (attitude < 0 && target.needsToDiscard(-5)) {
							return -attitude - Math.sqrt(num);
						}
						return attitude - Math.sqrt(num);
					},
				})
				.forResult();
			event.getParent()._yjweiquan = result.targets[0];
		},
		async content(event, trigger, player) {
			const target = event.target;
			const recipient = event.getParent()._yjweiquan;
			if (target === recipient || !target.countCards("h")) {
				return;
			}
			const result = await target
				.chooseCard({
					prompt: `威权：将一张手牌交给${get.translation(recipient)}`,
					forced: true,
				})
				.forResult();
			if (!result.bool) {
				return;
			}
			await target.give(result.cards, recipient);
		},
		async contentAfter(event, trigger, player) {
			const recipient = event.getParent()._yjweiquan;
			if (recipient.countCards("h") <= recipient.hp) {
				return;
			}
			const next = recipient.phase();
			event.next.remove(next);
			event.getParent().after.push(next);
			next.player = recipient;
			next._noTurnOver = true;
			next._triggered = null;
			next.setContent(async (event, trigger, player) => {
				game.broadcastAll(() => {
					if (ui.tempnowuxie) {
						ui.tempnowuxie.close();
						delete ui.tempnowuxie;
					}
				});
				player.phaseDiscard();
				if (!player.noPhaseDelay) {
					game.delayx();
				}
				delete player._noSkill;
			});
		},
		ai: {
			order: 6,
			result: {
				player(player) {
					const num = game.countPlayer(current => get.attitude(player, current) < 0 && current.countCards("h"));
					if ((game.roundNumber < num && player.hp > 2) || !game.hasPlayer(current => (get.attitude(player, current) > 0 && current.needsToDiscard(num) < 2) || (get.attitude(player, current) < 0 && current.needsToDiscard(-5)))) {
						return -10;
					}
					return 1;
				},
				target: -1,
			},
		},
	},
	yjrenwang: {
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			for (const card of ui.discardPile.childNodes) {
				if (get.color(card) === "black" && get.type(card) === "basic") {
					return true;
				}
			}
			return false;
		},
		async content(event, trigger, player) {
			const cards = Array.from(ui.discardPile.childNodes).filter(card => get.color(card) === "black" && get.type(card) === "basic");
			const cardResult = await player
				.chooseButton({
					createDialog: ["人望：选择一张黑色基本牌", cards],
					forced: cards.length > 0,
					ai: get.buttonValue,
				})
				.forResult();
			if (!cardResult.bool) {
				return;
			}
			const card = cardResult.links[0];
			const targetResult = await player
				.chooseTarget({
					prompt: `选择一名角色获得${get.translation(card)}`,
					forced: true,
					ai: target => get.attitude(_status.event.player, target),
				})
				.forResult();
			if (!targetResult.bool) {
				return;
			}
			const target = targetResult.targets[0];
			player.line(target);
			await target.gain({
				cards: [card],
				animate: "gain2",
			});
		},
		ai: {
			order: 10,
			result: { player: 1 },
		},
	},
};

export const translate = {
	yj_liru: "用间李儒",
	yj_liru_prefix: "用间",
	yjdumou: "毒谋",
	yjdumou_info: "锁定技，你的回合内，其他角色的黑色手牌均视为【毒】，你的【毒】均视为【过河拆桥】。",
	yjweiquan: "威权",
	yjweiquan_info: "限定技，出牌阶段，你可以选择至多X名角色（X为游戏轮数），然后选择一名角色A，这些角色依次将一张手牌交给A。然后若A的手牌数大于体力值，其插入执行一个仅有弃牌阶段的回合。",
	yjrenwang: "人望",
	yjrenwang_info: "出牌阶段限一次。你可以选择弃牌堆中的一张黑色基本牌，令一名角色获得之。",
};

export const characterTitle = {
	yj_liru: "魔王之脑",
};

export const rank = "bm";

export const rarity = "rare";
