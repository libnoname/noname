import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zj_jiangwei: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["zj_juta", "zj_linze", "zj_fuji"],
	},
};

export const skill = {
	//姜维
	zj_juta: {
		trigger: {
			target: "useCardToTarget",
			player: "useCardAfter",
		},
		filter(event, player, name) {
			if (name === "useCardAfter") {
				return event.card?.name === "sha";
			}
			return event.player !== player;
		},
		async cost(event, trigger, player) {
			event.result = {
				bool: true,
			};
			if (event.triggername !== "useCardAfter") {
				event.result.targets = [trigger.player];
			}
		},
		locked: true,
		async content(event, trigger, player) {
			if (event.triggername === "useCardAfter") {
				await player.changeSkills(["zj_buji"], ["zj_juta"]);
			} else {
				const target = trigger.player;
				const num = get.distance(player, target);
				const result =
					target.countDiscardableCards(target, "he") >= num
						? await target
								.chooseToDiscard(`###据沓###弃置${get.cnNumber(num)}张牌或令${get.translation(trigger.card)}对${get.translation(player)}无效`, num)
								.set("ai", card => {
									const { player, source, numx } = get.event();
									const trigger = get.event().getTrigger();
									if (get.effect(source, trigger.card, player, player) < numx) {
										return 0;
									}
									return 5 - get.value(card);
								})
								.set("numx", num)
								.set("source", player)
								.forResult()
						: {
								bool: false,
							};
				if (!result?.bool) {
					trigger.getParent().excluded.add(player);
				}
			}
		},
		mod: {
			globalTo(from, to, current) {
				return current + 1;
			},
		},
		ai: {
			effect: {
				target(card, player, target, current) {
					const distance = get.distance(target, player);
					const cards = player.getCards("he");
					cards.remove(card);
					if (card.cards) {
						cards.removeArray(card.cards);
					} else {
						cards.removeArray(ui.selected.cards);
					}
					if (cards?.length < distance) {
						return "zerotarget";
					}
					return [1, 0, 1, distance * -0.4];
				},
			},
		},
		derivation: "zj_buji",
	},
	zj_buji: {
		trigger: {
			player: "gainAfter",
			global: ["loseAfter", "loseAsyncAfter"],
		},
		filter(event, player) {
			const canUse = card => {
				if (player.hasUseTarget(card)) {
					return true;
				}
				return get.info(card).notarget && lib.filter.cardEnabled(card, player);
			};
			if (event.type === "discard") {
				return event.getl?.(player)?.cards2?.some(card => canUse(card));
			}
			return event.getg(player)?.some(card => canUse(card));
		},
		async cost(event, trigger, player) {
			const cards = [];
			if (trigger.type === "discard") {
				cards.addArray(trigger.getl(player).cards2);
			} else {
				cards.addArray(trigger.getg(player));
			}
			const canUse = card => {
				if (player.hasUseTarget(card)) {
					return true;
				}
				return get.info(card).notarget && lib.filter.cardEnabled(card, player);
			};
			const cardx = cards.filter(canUse);
			const result = await player
				.chooseButton([get.prompt2(event.skill), cards])
				.set("filterButton", button => get.event().cardx.includes(button.link))
				.set("cardx", cardx)
				.set("ai", button => {
					const player = get.player();
					const val = player.getUseValue(button.link);
					if (player.hp <= 1 && !get.tag(button.link, "damage")) {
						return 0;
					}
					return val - get.effect(player, { name: "losehp" }, player, player) * 0.5;
				})
				.forResult();
			if (result.bool) {
				event.result = {
					bool: true,
					cards: result.links,
				};
			}
		},
		async content(event, trigger, player) {
			const card = event.cards[0];
			await player.showCards(card, `${get.translation(player)}发动了【不戢】`);
			await player.chooseUseTarget(card, true, false);
			if (!player.hasHistory("sourceDamage", evt => evt.cards?.includes(card) && evt.getParent(event.name) === event)) {
				await player.loseHp();
			}
		},
	},
	zj_linze: {
		init(player, skill) {
			player.setStorage("kunfen", true);
			const skills = [];
			const hp = player.getHp();
			const dhp = player.getDamagedHp();
			if (hp >= dhp) {
				skills.add("retiaoxin");
			}
			if (hp <= dhp) {
				skills.add("kunfen");
			}
			const currentSkills = player?.additionalSkills?.[skill];
			if (!currentSkills?.length || !currentSkills.containsAll(...skills) || !skills.containsAll(...currentSkills)) {
				player.addAdditionalSkill(skill, skills);
			}
		},
		trigger: { player: ["changeHpAfter", "gainMaxHpAfter", "loseMaxHpAfter"] },
		forced: true,
		popup: false,
		async content(event, trigger, player) {
			get.info(event.name).init(player, event.name);
		},
		derivation: ["retiaoxin", "kunfenx"],
	},
	zj_fuji: {
		trigger: {
			player: "phaseJieshuBegin",
		},
		init(player, skill) {
			player.addSkill("zj_fuji_effect");
		},
		filter(event, player) {
			const bool = game.hasPlayer(current => current.getSeatNum() > 0);
			const first = game.findPlayer(current => (bool ? current.getSeatNum() === 1 : current === _status.roundStart));
			if (!first) {
				return false;
			}
			return first.hasAllHistory("lose", evt => {
				if (evt.type !== "discard" || !evt?.cards2?.length) {
					return false;
				}
				return evt.getParent("phase", true)?.player === first;
			});
		},
		limited: true,
		skillAnimation: true,
		animationColor: "fire",
		check(event, player) {
			return game.hasPlayer(current => {
				if (get.attitude(player, current) >= 0) {
					return false;
				}
				const num = player.countCards("hs", card => get.tag(card, "damage") && player.canUse(card, current)) + 1;
				return current.getHp() <= num;
			});
		},
		async content(event, trigger, player) {
			player.awakenSkill("zj_fuji");
			player.insertPhase();
		},
		subSkill: {
			effect: {
				trigger: {
					source: "dieAfter",
				},
				filter(event, player) {
					const phase = event.getParent("phase", true);
					return phase?.skill === "zj_fuji" && phase.player === player;
				},
				charlotte: true,
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					await player.draw(3);
					await player.recoverTo(player.maxHp);
					player.restoreSkill("zj_fuji");
					game.log(player, "重置了", "【扶稷】");
				},
			},
		},
	},
};

export const translate = {
	zj_jiangwei: "智将姜维",
	zj_jiangwei_prefix: "智将",
	zj_juta: "据沓",
	zj_juta_info: `锁定技。①其他角色计算与你的距离+1。②其他角色使用牌指定你为目标时，须弃置你与其距离数张牌，否则此牌对你无效。③你使用【杀】结算完成后，失去${get.poptip("zj_juta")}并获得${get.poptip("zj_buji")}。`,
	zj_buji: "不戢",
	zj_buji_info: "你获得或弃置牌后，可以展示其中一张牌并使用之；此牌结算完成后若你未因此牌造成伤害，你失去1点体力。",
	zj_linze: "麟择",
	zj_linze_info: `锁定技，若你的体力值与已损失体力值之差：不小于0，你视为拥有${get.poptip("retiaoxin")}；不大于0，你视为拥有${get.poptip("kunfenx")}。`,
	zj_fuji: "扶稷",
	zj_fuji_info: `限定技，结束阶段，若一号位于其回合内因弃置失去过牌，你可以执行一个额外回合；你于此回合内杀死角色后，摸三张牌，恢复体力至体力上限并重置此技能发动次数。`,
};

export const characterTitle = {
	//这是主公形态的钟会，一般形态下的称号叫权昭忠义
	zj_jiangwei: "残薪续志",
};

export const rank = "bp";

export const rarity = "rare";
