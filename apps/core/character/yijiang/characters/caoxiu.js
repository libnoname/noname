import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	caoxiu: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["qianju", "qingxi"],
	},
};

export const skill = {
	qianju: {
		mod: {
			globalFrom(from, to, distance) {
				return distance - from.getDamagedHp();
			},
		},
	},
	reqianju: {
		mod: {
			globalFrom(from, to, distance) {
				return distance - Math.max(1, from.getDamagedHp());
			},
		},
	},
	reqingxi: {
		audio: 2,
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			return event.card.name == "sha" || event.card.name == "juedou";
		},
		check(event, player) {
			return get.attitude(player, event.target) < 0;
		},
		logTarget: "target",
		async content(event, trigger, player) {
			const num = Math.min(
				game.countPlayer(current => player.inRange(current)),
				player.getEquips(1).length ? 4 : 2
			);
			let result;
			if (trigger.target.countCards("h") < num) {
				result = { bool: false };
			} else {
				result = await trigger.target
					.chooseToDiscard({
						prompt: "弃置" + get.cnNumber(num) + "张手牌，或令" + get.translation(trigger.card) + "对" + get.translation(trigger.target) + "的伤害+1",
						selectCard: num,
						ai(card) {
							const player = get.player();
							if (player.hp == 1) {
								if (get.type(card) == "basic") {
									return 8 - get.value(card);
								}
								return 10 - get.value(card);
							}
							if (num > 2) {
								return 0;
							}
							return 8 - get.value(card);
						},
					})
					.forResult();
			}
			if (result.bool) {
				const e1 = player.getEquips(1);
				if (e1.length) {
					await player.modedDiscard({
						cards: e1,
						discarder: trigger.target,
					});
				}
				return;
			}
			if (trigger.card.name == "sha") {
				const map = trigger.customArgs;
				const id = trigger.target.playerid;
				if (id) {
					map[id] ??= {};
					if (typeof map[id].extraDamage != "number") {
						map[id].extraDamage = 0;
					}
					map[id].extraDamage++;
				}
			} else {
				trigger.getParent()[event.name] ??= [];
				trigger.getParent()[event.name].add(trigger.target);
				player.addTempSkill("reqingxi_damage");
			}
			result = await player
				.judge({
					judge(card) {
						if (get.color(card) == "red") {
							return 1;
						}
						return 0;
					},
					judge2(result) {
						return result.bool;
					},
				})
				.forResult();
			if (result.color == "red" && typeof trigger.directHit !== "boolean") {
				trigger.directHit.add(trigger.target);
			}
		},
		subSkill: {
			damage: {
				charlotte: true,
				trigger: {
					global: "damageBegin3",
				},
				filter(event, player) {
					return event.player !== player && event.notLink() && event.getParent(2)?.["reqingxi"]?.includes(event.player);
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					trigger.num++;
				},
			},
		},
	},
	reqingxi2: {
		mod: {
			cardEnabled(card, player) {
				if (
					player.storage.reqingxi2 &&
					player.storage.reqingxi2.filter(function (cd) {
						return get.color(cd) == get.color(card);
					}).length
				) {
					return false;
				}
			},
			cardRespondable(card, player) {
				if (
					player.storage.reqingxi2 &&
					player.storage.reqingxi2.filter(function (cd) {
						return get.color(cd) == get.color(card);
					}).length
				) {
					return false;
				}
			},
		},
		firstDo: true,
		onremove: true,
		trigger: {
			player: ["damage", "damageCancelled", "damageZero"],
			target: ["shaMiss", "useCardToExcluded"],
		},
		charlotte: true,
		sourceSkill: "reqingxi",
		filter(event, player) {
			const evt = event.getParent("useCard", true, true);
			if (evt && evt.effectedCount < evt.effectCount) {
				return false;
			}
			return player.storage.reqingxi2 && event.card && player.storage.reqingxi2.includes(event.card);
		},
		silent: true,
		forced: true,
		popup: false,
		priority: 12,
		async content(event, trigger, player) {
			player.storage.reqingxi2.remove(trigger.card);
			if (!player.storage.reqingxi2.length) {
				player.removeSkill("reqingxi2");
			}
		},
	},
	qingxi: {
		audio: 2,
		trigger: { source: "damageBegin1" },
		check(event, player) {
			return get.attitude(player, event.player) < 0;
		},
		filter(event, player) {
			return event.getParent()?.name === "sha" && player.getEquips(1).length > 0;
		},
		async content(event, trigger, player) {
			const num = player.getEquipRange();

			/** @type {Partial<Result>} */
			let result = { bool: false };
			if (trigger.player.countCards("h") >= num) {
				result = await trigger.player
					.chooseToDiscard({
						prompt: "弃置" + get.cnNumber(num) + "张手牌，或令杀的伤害+1",
						selectCard: num,
						ai(card) {
							const player = _status.event.player;
							if (player.hp == 1) {
								if (get.type(card) == "basic") {
									return 8 - get.value(card);
								}
								return 10 - get.value(card);
							}
							if (num > 2) {
								return 0;
							}
							return 8 - get.value(card);
						},
					})
					.forResult();
			}
			if (result.bool) {
				const e1 = player.getEquips(1);
				if (e1.length) {
					await player.modedDiscard({
						cards: e1,
						discarder: trigger.player,
					});
				}
			} else {
				trigger.num++;
			}
		},
	},
};

export const translate = {
	caoxiu: "曹休",
	qianju: "千驹",
	qianju_info: "锁定技，若你已受伤，你计算与其他角色的距离时-X（X为你已损失的体力值）。",
	qingxi: "倾袭",
	qingxi_info: "当你使用【杀】对目标角色造成伤害时，若你的装备区里有武器牌，你可以令其选择一项：1、弃置X张手牌（X为此武器牌的攻击范围），若如此做，其弃置你的此武器牌；2、令伤害值+1。",
	reqianju: "千驹",
	reqianju_info: "锁定技，若你已受伤，你计算与其他角色的距离时-X（X为你已损失的体力值且至少为1）。",
	reqingxi: "倾袭",
	reqingxi_info: "当你使用【杀】或【决斗】指定目标后，你可以令其选择一项：1、弃置X张手牌（X为你攻击范围内的角色数，且当你装备区内有武器牌/没有武器牌时至多为4/2），若如此做，其弃置你的此武器牌；2、令此牌对其的伤害值+1且你进行判定，若结果为红色，则其不能响应此牌。",
	"#qingxi1": "策马疾如电，溃敌一瞬间。",
	"#qingxi2": "虎豹骑岂能徒有虚名？杀！",
	"#caoxiu:die": "兵行险招，终有一失……",
};

export const characterTitle = {
	caoxiu: "千里骐骥",
};

export const characterIntro = {
	caoxiu: "曹操族子，曹操大宴铜雀台之时，射箭夺袍。曹休随曹操四处征伐，在攻蜀汉中之战，伐吴濡须口之战均有登场，曾放冷箭射倒凌统的马匹，后又协助夏侯惇平息洛阳纵火叛乱，总管御林兵马，协助曹丕代汉。",
};

export const rank = "c";

export const rarity = "junk";
