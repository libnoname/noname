import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_pot_sunchen: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["twnigu", "twlulian"],
		dieAudios: ["pot_sunchen"],
	},
};

export const skill = {
	//孙綝 用一摸一肘一神将
	twnigu: {
		audio: "potnigu",
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.hasDiscardableCards(player, "he");
		},
		complexCard: true,
		filterCard(card, player) {
			if (ui.selected.cards?.some(cardx => get.suit(cardx) == get.suit(card))) {
				return false;
			}
			return lib.filter.cardDiscardable(card, player);
		},
		position: "he",
		check(card) {
			const player = get.player();
			const cards = player.getCards("h", card => !player.hasUseTarget(card) && get.type(card) == "basic");
			if (cards.length > 2) return 0;
			//只尽量丢用不出去的牌
			if (!player.hasUseTarget(card)) {
				return 114514 - get.value(card, player);
			}
			return 0;
		},
		selectCard: [1, Infinity],
		async content(event, trigger, player) {
			const targets = game.filterPlayer(target => player.inRange(target));
			player.line(targets);
			const resultMap = await game.chooseAnyOL(targets, get.info(event.name).chooseToGive, [player]).forResult();
			for (const target of targets.sortBySeat()) {
				const result = resultMap.get(target);
				if (result?.bool) {
					await target.give(result.cards, player);
				}
			}
		},
		chooseToGive(player, source, eventId) {
			const next = player.chooseCard({
				prompt: `逆固：是否交给${get.translation(source)}一张牌`,
				position: "he",
				ai(card) {
					const { sourcex, player } = get.event();
					return get.attitude(player, sourcex) > 0 ? sourcex.getUseValue(card) : 0;
				},
			});
			next.set("sourcex", source);
			next.set("id", eventId);
			next.set("_global_waiting", true);
			return next;
		},
		ai: {
			order: 7,
			result: {
				player: 1,
			},
		},
	},
	twlulian: {
		audio: "potlulian",
		forced: true,
		trigger: { player: "useCardAfter" },
		filter(event, player) {
			const type = get.type2(event.card);
			return (
				player.hasHistory("lose", evt => (evt.relatedEvent || evt.getParent()) == event && evt.hs?.length) &&
				!player.hasCards("h", card => get.type2(card) == type) &&
				event.targets?.some(target => {
					return target.getHp() <= player.getHp() || target.countCards("e") <= player.countCards("e");
				})
			);
		},
		async content(event, trigger, player) {
			const { targets } = trigger;
			let bool1 = false,
				bool2 = false;
			for (const target of targets) {
				if (!bool1 && target.getHp() <= player.getHp()) {
					bool1 = true;
				}
				if (!bool2 && target.countCards("e") <= player.countCards("e")) {
					bool2 = true;
				}
			}
			if (bool1) {
				await game.doAsyncInOrder(targets, async target => target.link(true));
			}
			if (bool2) {
				await player.draw();
			}
			if (bool1 && bool2) {
				const result = await player
					.chooseTarget({
						prompt: "戮连：对一名角色造成1点火焰伤害",
						forced: true,
						ai(target) {
							return get.damageEffect(target, get.player(), get.player(), "fire");
						},
					})
					.forResult();
				if (result?.targets?.length) {
					const {
						targets: [target],
					} = result;
					player.line(target, "fire");
					await target.damage({ num: 1, nature: "fire" });
				}
			}
		},
	},
};

export const translate = {
	tw_pot_sunchen: "TW势孙綝",
	tw_pot_sunchen_prefix: "TW|势",
	twnigu: "逆固",
	twnigu_info: "出牌阶段限一次，你可以弃置任意张花色不同的牌，令攻击范围内的角色同时选择是否交给你一张牌。",
	twlulian: "戮连",
	twlulian_info: `锁定技，你使用手牌结算后，若你没有此类别的手牌，且有目标角色：体力值小于等于你，横置此牌所有目标；装备区牌数小于等于你，你摸一张牌。${get.poptip("rule_chengshi")}：你对一名角色造成1点火焰伤害。`,
};

export const characterTitle = {
	tw_pot_sunchen: "蚺影缚天",
};

export const rank = "bm";

export const rarity = "legend";
