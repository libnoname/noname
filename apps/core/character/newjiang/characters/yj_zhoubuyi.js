import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yj_zhoubuyi: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["mbhuiyao", "mbquesong"],
	},
};

export const skill = {
	//☆周不疑
	mbhuiyao: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		// filterTarget:lib.filter.notMe,
		async content(event, trigger, player) {
			await player.damage("nosource");

			const players = game.filterPlayer(current => current !== player);
			if (players.length < 1) {
				return;
			}
			const result =
				players.length === 1
					? { bool: true, targets: [players[0], player] }
					: await player
							.chooseTarget({
								prompt: `慧夭：请选择两名角色`,
								prompt2: `令不为你的第一名角色视为对第二名角色造成过1点伤害。`,
								filterTarget(card, player, target) {
									return ui.selected.targets.length > 0 || player !== target;
								},
								selectTarget: 2,
								forced: true,
								ai(target) {
									return target === get.event().aiTargets[ui.selected.targets.length] ? 10 : 0;
								},
							})
							.set("multitarget", true)
							.set("targetprompt", ["伤害来源", "受伤角色"])
							.set("aiTargets", lib.skill.mbhuiyao.getUnrealDamageTargets(player, [players, [...players, player]], true))
							.forResult();
			if (!result.bool || !result.targets?.length) {
				return;
			}
			const targets = result.targets;
			player.line2(targets, "green");
			await game.delaye();
			await targets[1].damage({
				source: targets[0],
				unreal: true,
			});
		},
		getUnrealDamageTargets(player, lists, forced) {
			const targets = [null, null];
			let sourceList;
			let targetList;
			if (lists.length === 2 && lists.every(l => Array.isArray(l))) {
				sourceList = lists[0];
				targetList = lists[1];
			} else {
				sourceList = lists.slice();
				targetList = lists.slice();
			}
			const list = targetList
				.map(current => {
					const hp = current.hp;
					const maxHp = current.maxHp;
					current.hp = 100;
					current.maxHp = 100;
					const att = -get.sgnAttitude(player, current);
					let val = get.damageEffect(current, player, current) * att;
					current.getSkills(null, false, false).forEach(skill => {
						const info = get.info(skill);
						if (info && info.ai && (info.ai.maixie || info.ai.maixie_hp || info.ai.maixie_defend)) {
							val = Math[val > 0 ? "max" : "min"](val > 0 ? 0.1 : -0.1, val + 2 * att);
						}
					});
					const eff = 100 / val + 15;
					current.hp = hp;
					current.maxHp = maxHp;
					return [current, eff];
				})
				.sort((a, b) => b[1] - a[1])[0];
			if (list[1] < 0 && !forced) {
				return targets;
			}
			const targetx = list[0];
			targets[1] = targetx;
			const list2 = sourceList
				.filter(i => i !== targetx)
				.map(current => {
					const hp = targetx.hp;
					const maxHp = targetx.maxHp;
					targetx.hp = 100;
					targetx.maxHp = 100;
					const att = -get.sgnAttitude(player, current);
					const eff = get.damageEffect(targetx, current, current) * att;
					targetx.hp = hp;
					targetx.maxHp = maxHp;
					return [current, eff];
				})
				.sort((a, b) => b[1] - a[1])[0];
			if (!list2) {
				return targets;
			}
			targets[0] = list2[0];
			return targets;
		},
		ai: {
			order: 6,
			result: {
				player(player) {
					if (player.getHp() + player.countCards("hs", card => player.canSaveCard(card, player)) <= 1) {
						return 0;
					}
					let limit = 25;
					const quesong = player.hasSkill("mbquesong") && !player.getStat().damaged;
					if (quesong) {
						limit -= 7.5;
					}
					if (
						quesong &&
						game.hasPlayer(target => {
							const att = get.attitude(player, target);
							if (att < 0) {
								return false;
							}
							return (
								att *
									Math.sqrt(
										Math.max(
											1,
											[1, 2, 3, 4].reduce((p, c) => p + target.countEmptySlot(c), 0)
										)
									) >=
									10 || target.getHp() <= 2
							);
						})
					) {
						return 1;
					}
					if (
						!quesong &&
						game.hasPlayer(target => {
							if (target === player) {
								return false;
							}
							const hp = target.hp;
							const maxHp = target.maxHp;
							target.hp = 100;
							target.maxHp = 100;
							const att = -get.sgnAttitude(player, target);
							let val = get.damageEffect(target, player, target) * att;
							target.getSkills(null, false, false).forEach(skill => {
								const info = get.info(skill);
								if (info && info.ai && (info.ai.maixie || info.ai.maixie_hp || info.ai.maixie_defend)) {
									val = Math[val > 0 ? "max" : "min"](val > 0 ? 0.1 : -0.1, val + 2 * att);
								}
							});
							const eff = 100 / val;
							target.hp = hp;
							target.maxHp = maxHp;
							if (eff < limit) {
								return false;
							}
							return true;
						})
					) {
						return 1;
					}
					return 0;
				},
			},
			combo: "mbquesong",
			halfneg: true,
		},
	},
	mbquesong: {
		audio: 2,
		trigger: { global: "phaseJieshuBegin" },
		filter(event, player) {
			return player.hasHistory("damage");
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), [1, 3])
				.set("ai", target => {
					const player = get.player();
					if (get.attitude(player, target) <= 0) {
						return 0;
					}
					var len = 4 - (ui.selected.targets.length + 1),
						hp = target.getHp();
					return len + target.isTurnedOver() * 2 + (1.5 * Math.min(4, target.getDamagedHp())) / (hp + 1);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const { targets } = event;
			const num = targets.length;
			await game.doAsyncInOrder(targets, async target => {
				const bool = num > 1 ? target.countDiscardableCards(target, "he") >= num - 1 : target.isDamaged();
				const list = [`摸${get.cnNumber(4 - num)}张牌并复原武将牌`];
				if (bool) {
					list.push(`${num > 1 ? `弃置${get.cnNumber(num - 1)}张牌，然后` : ""}回复1点体力`);
					if (player.getHistory("damage").length > num) {
						list.push(`依次执行以上两项，然后非锁定失效直到你下个回合开始`);
					}
				}
				const result =
					list.length == 1
						? { index: 0 }
						: await target
								.chooseControl()
								.set("choiceList", list)
								.set("prompt", "雀颂：请选择一项")
								.set("ai", () => {
									const { num, player } = get.event();
									return get.effect(player, { name: "draw" }, player, player) * (4 - num) >= get.effect(player, { name: "guohe_copy2" }, player, player) + get.recoverEffect(player, player, player) ? 0 : 1;
								})
								.set("num", num)
								.forResult();
				if (typeof result?.index == "number") {
					const { index } = result;
					if (index % 2 == 0) {
						await target.draw(4 - num);
						await target.link(false);
						await target.turnOver(false);
					}
					if (index > 0) {
						if (num > 1) {
							await target.chooseToDiscard(num - 1, "he", true);
						}
						await target.recover();
					}
					if (index == 2) {
						target.addTempSkill("fengyin", { player: "phaseBeforeStart" });
					}
				}
			});
		},
		ai: {
			expose: 0.2,
			maixie: true,
			skillTagFilter(player, tag) {
				if (player.getStat().damaged) {
					return false;
				}
			},
		},
	},
	old_mbquesong: {
		audio: "mbquesong",
		trigger: { global: "phaseJieshuBegin" },
		filter(event, player) {
			return player.hasHistory("damage");
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2("mbquesong"),
					ai(target) {
						const player = get.player();
						if (get.attitude(player, target) <= 0) {
							return 0;
						}
						const len = lib.skill.old_mbquesong.getNum(target);
						const hp = target.getHp();
						return len + target.isTurnedOver() * 2 + (1.5 * Math.min(4, target.getDamagedHp())) / (hp + 1);
					},
				})
				.forResult();
		},
		logTarget: "targets",
		async content(event, trigger, player) {
			const target = event.targets[0];
			const len = lib.skill.old_mbquesong.getNum(target);
			const choice = target.isHealthy()
				? { index: 0 }
				: await target
						.chooseControl({
							prompt: "雀颂：请选择一项",
							choiceList: [`摸${get.cnNumber(len)}张牌并复原武将牌`, "回复1点体力"],
							ai() {
								const { player, len } = get.event();
								return get.effect(player, { name: "draw" }, player, player) * len >= get.recoverEffect(player, player, player) ? 0 : 1;
							},
						})
						.set("len", len)
						.forResult();
			if (choice.index == 1) {
				await target.recover();
				return;
			}
			await target.draw(lib.skill.old_mbquesong.getNum(target));
			await target.link(false);
			await target.turnOver(false);
		},
		getNum(player) {
			return player.countCards("e", card => get.subtype(card) !== "equip5") >= 3 ? 2 : 3;
		},
		ai: {
			expose: 0.2,
			maixie: true,
			skillTagFilter(player, tag) {
				if (player.getStat().damaged) {
					return false;
				}
			},
		},
	},
};

export const translate = {
	yj_zhoubuyi: "☆周不疑",
	yj_zhoubuyi_prefix: "☆",
	mbhuiyao: "慧夭",
	mbhuiyao_info: "出牌阶段限一次。你可以受到1点无来源伤害，然后你选择一名其他角色，令其视为对另一名角色造成过1点伤害。",
	mbquesong: "雀颂",
	mbquesong_info: "一名角色的结束阶段，若你于本回合受到过伤害，你可以令至多三名角色选择一项：1.摸4-X张牌并复原武将牌；2.弃置X-1张牌然后回复1点体力（X为此次选择的角色数）。若你本回合受到过伤害的次数大于X，被选择的角色可以依次执行两项，然后其非锁定技失效直到其下个回合开始。",
	old_mbquesong: "雀颂",
	old_mbquesong_info: "一名角色的结束阶段，若你于本回合受到过伤害，你可以令一名角色选择一项：1.摸X张牌并复原武将牌（X为3，若其装备区非宝物牌牌数不小于三张则X为2）；2.回复1点体力。",
	"#mbhuiyao1": "幸有仓舒为伴，吾不至居高寡寒。",
	"#mbhuiyao2": "通悟而无笃学之念，则必盈天下之叹也。",
	"#mbquesong1": "承白雀之瑞，显周公之德。",
	"#mbquesong2": "挽汉室于危亡，继光武之中兴。",
	"#yj_zhoubuyi:die": "慧童亡，天下伤……",
};

export const characterTitle = {
	yj_zhoubuyi: "稚雀清声",
};

export const rank = "b";

export const rarity = "epic";
