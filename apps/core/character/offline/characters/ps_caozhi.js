import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ps_caozhi: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["psliushang", "psqibu"],
	},
};

export const skill = {
	//官盗S曹植
	psliushang: {
		trigger: { player: "phaseDrawBegin1" },
		forced: true,
		filter(event, player) {
			return !event.numFixed;
		},
		group: "psliushang_give",
		async content(event, trigger, player) {
			trigger.changeToZero();
			const drawEvent = player.draw(1 + Math.max(3, game.countPlayer()));
			const targets = game.filterPlayer(current => current !== player);
			await drawEvent;
			for (const current of targets) {
				if (!player.hasCards("h")) {
					return;
				}
				const result = await player
					.chooseCardTarget({
						prompt: `流殇：将一张牌置于${get.translation(current)}武将牌上`,
						current,
						filterCard: true,
						forced: true,
						filterTarget(card, player, target) {
							return target === _status.event.current;
						},
						selectTarget: -1,
						ai1(card) {
							const current = _status.event.current;
							return get.value(card, current) * get.attitude(_status.event.player, current);
						},
						ai2: () => 1,
					})
					.forResult();
				if (result.bool) {
					const next = result.targets[0].addToExpansion(result.cards, player, "give");
					next.gaintag.add("psliushang");
					await next;
				}
			}
		},
		marktext: "殇",
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
		subSkill: {
			give: {
				trigger: { global: "phaseZhunbeiBegin" },
				filter(event, player) {
					return event.player !== player && event.player.getExpansions("psliushang").length;
				},
				forced: true,
				logTarget: "player",
				async content(event, trigger, player) {
					const cards = trigger.player.getExpansions("psliushang");
					const name = get.translation(cards);
					let choice = 0;
					if (get.damageEffect(player, trigger.player, trigger.player) > 0 && (get.value(cards, trigger.player) < 0 || trigger.player.hasCard(card => get.tag(card, "damage") && trigger.player.canUse(card, player) && get.effect(player, card, trigger.player, trigger.player) > 0, "hs"))) {
						choice = 1;
					}
					const result = await trigger.player
						.chooseControl()
						.set("choiceList", [`获得${name}，且于本回合防止对${get.translation(player)}的伤害`, `将${name}置入弃牌堆`])
						.set("ai", () => _status.event.choice)
						.set("choice", choice)
						.forResult();
					if (result.index === 0) {
						const next = trigger.player.gain(cards, "gain2");
						trigger.player.addTempSkill("psliushang_prevent");
						trigger.player.markAuto("psliushang_prevent", [player]);
						await next;
					} else {
						await trigger.player.loseToDiscardpile(cards);
					}
					await game.delayx();
				},
			},
			prevent: {
				trigger: { source: "damageBegin2" },
				filter(event, player) {
					return player.getStorage("psliushang_prevent").includes(event.player);
				},
				forced: true,
				onremove: true,
				charlotte: true,
				logTarget: "player",
				async content(event, trigger, player) {
					trigger.cancel();
				},
				ai: {
					effect: {
						target(card, player, target, current) {
							if (player.getStorage("psliushang_prevent").includes(target) && get.tag(card, "damage")) {
								return "zeroplayertarget";
							}
						},
					},
				},
			},
		},
	},
	psqibu: {
		trigger: { player: "dying" },
		filter(event, player) {
			return player.hp <= 0;
		},
		limited: true,
		skillAnimation: true,
		animationColor: "water",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const cards = game.cardsGotoOrdering(get.cards(7)).cards;
			game.updateRoundNumber();
			await player.showCards(cards, `${get.translation(player)}发动了【流殇】`);
			const num = cards.filter(card => get.suit(card) === "heart").length;
			const gains = cards.filter(card => get.suit(card) === "club");
			if (num > 0) {
				await player.recover(num);
			}
			if (gains.length) {
				await player.gain({
					cards: gains,
					animate: "gain2",
				});
			}
		},
	},
};

export const translate = {
	ps_caozhi: "★曹植",
	ps_caozhi_prefix: "★",
	psliushang: "流殇",
	psliushang_info: "锁定技。①摸牌阶段，你改为摸X+1张牌，然后依次将一张手牌置于所有其他角色的武将牌上，称为“流殇”牌（X为场上角色数且至少为3）。②其他角色的准备阶段，其选择一项：1.获得其“流殇”牌，且当其于本回合对你造成伤害时，防止此伤害；2.将其“流殇”牌置入弃牌堆。",
	psqibu: "七步",
	psqibu_info: "限定技，当你进入濒死状态时，你可以亮出牌堆顶的七张牌，回复等同于其中♥牌数的体力，并获得所有♣牌。",
};

export const characterTitle = {
	ps_caozhi: "洛阳感怀",
};

export const rank = "bm";

export const rarity = "rare";
