import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	pot_sunchen: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["potnigu", "potlulian"],
	},
};

export const skill = {
	//势孙綝
	potnigu: {
		audio: 4,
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
			//尽量丢用不出去的牌
			if (!player.hasUseTarget(card)) {
				return 100 - get.value(card, player);
			}
			return 6 - get.value(card);
		},
		selectCard: [1, Infinity],
		async content(event, trigger, player) {
			const targets = game.filterPlayer(target => player.inRange(target));
			player.line(targets);
			const resultMap = await game.chooseAnyOL(targets, get.info(event.name).chooseToGive, [player]).forResult();
			let count = 0;
			for (const target of targets.sortBySeat()) {
				const result = resultMap.get(target);
				if (result?.bool) {
					await target.give(result.cards, player);
				} else {
					count++;
				}
			}
			if (count > 0) {
				player.addMark(event.name + "_damage", count, false);
				player.addTempSkill(event.name + "_damage");
			}
		},
		/**
		 *
		 * @param {Player} player
		 * @param {Player} source
		 * @param {string} eventId
		 * @returns {GameEvent}
		 */
		chooseToGive(player, source, eventId) {
			const next = player.chooseCard({
				prompt: `逆固：是否交给${get.translation(source)}一张牌`,
				position: "he",
				ai(card) {
					const { sourcex, player } = get.event();
					return get.attitude(player, sourcex) > 0 ? sourcex.getUseValue(card) : 6 - get.value(card);
				},
			});
			next.set("sourcex", source);
			next.set("id", eventId);
			next.set("_global_waiting", true);
			return next;
		},
		subSkill: {
			damage: {
				audio: "potnigu",
				onremove: true,
				charlotte: true,
				forced: true,
				trigger: {
					source: "damageBegin1",
				},
				filter(event, player) {
					return player.hasMark("potnigu_damage");
				},
				logTarget: "player",
				async content(event, trigger, player) {
					player.removeMark(event.name, 1, false);
					trigger.num++;
					if (!player.hasMark(event.name)) {
						player.removeSkill(event.name);
					}
				},
				intro: {
					content: "本回合下#次伤害+1",
				},
			},
		},
		ai: {
			order: 7,
			result: {
				player: 1,
			},
		},
	},
	potlulian: {
		audio: 4,
		trigger: { player: "useCardAfter" },
		forced: true,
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
				const selectableTargets = game.filterPlayer(target => !target.isMinHp());
				if (selectableTargets.length) {
					let result;
					if (selectableTargets.length == 1) {
						result = { targets: selectableTargets };
					} else {
						result = await player
							.chooseTarget({
								prompt: "戮连：对一名体力值不为最小的角色造成1点火焰伤害",
								forced: true,
								filterTarget(card, player, target) {
									return get.event().targets.includes(target);
								},
								ai(target) {
									return get.damageEffect(target, get.player(), get.player(), "fire");
								},
							})
							.set("targets", selectableTargets)
							.forResult();
					}
					if (result?.targets?.length) {
						const {
							targets: [target],
						} = result;
						player.line(target, "fire");
						await target.damage({ num: 1, nature: "fire" });
					}
				}
			}
		},
	},
};

export const translate = {
	pot_sunchen: "势孙綝",
	pot_sunchen_prefix: "势",
	potnigu: "逆固",
	potnigu_info: "出牌阶段限一次，你可以弃置任意张花色不同的牌，令攻击范围内的角色同时选择是否交给你一张牌，然后你本回合造成的下X次伤害+1（X为选择不交给你牌的角色数）。",
	potlulian: "戮连",
	potlulian_info: `锁定技，你使用手牌结算后，若你没有此类别的手牌，且有目标角色：体力值小于等于你，横置此牌所有目标；装备区牌数小于等于你，你摸一张牌。${get.poptip("rule_chengshi")}：你对一名体力值不为最小的角色造成1点火焰伤害。`,
	"#potnigu1": "我令既不得行，我刑当得行也！",
	"#potnigu2": "天子若有他意，我亦当复改图！",
	"#potnigu3": "正值尽忠死战之时，何故生此迟疑！",
	"#potnigu4": "诸卿若不奉我，便是已有反心！",
	"#potlulian1": "我心性善，不忍见离，自许汝举族团圆！",
	"#potlulian2": "莫言泉下孤苦，自有汝族相陪！",
	"#potlulian3": "朝事在君，生杀在我！",
	"#potlulian4": "本朝可无天子，可无我孙綝否？",
	"#pot_sunchen:die": "臣无功劳亦有苦劳，望陛下饶命，饶命啊！",
};

export const characterTitle = {
	//pot_zhangren: "",
	pot_sunchen: "凶竖盈溢",
};

export const rank = "bp";

export const rarity = "rare";
