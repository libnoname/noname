import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sxrm_caoren: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["sxrmyangbei", "sxrmyinfeng"],
	},
};

export const skill = {
	//嗔曹仁
	sxrmyangbei: {
		audio: 2,
		trigger: { player: ["phaseZhunbeiBegin", "phaseJieshuBegin", "useCardToPlayered"] },
		filter(event, player, name) {
			if (name != "useCardToPlayered") {
				return true;
			}
			const { card } = event;
			if ((card.name !== "sha" && get.type(card) !== "trick") || event.targets?.length != 1) {
				return false;
			}
			const target = event.targets[0];
			const hs = target.getCards("h");
			if (!hs.length) {
				return false;
			}
			if (hs.some(card => !lib.filter.cardDiscardable(card, player, "sxrmyangbei"))) {
				return false;
			}
			return true;
		},
		async cost(event, trigger, player) {
			if (event.triggername != "useCardToPlayered") {
				event.result = await player
					.chooseBool({
						prompt: get.prompt(event.skill),
						prompt2: "你可以摸三张牌并翻面",
					})
					.forResult();
			} else {
				const { target, card } = trigger;
				const hs = target.getCards("h");
				event.result = await target
					.chooseBool({
						prompt: `###${player == target ? "" : `${get.translation(player)}对`}你使用了${get.translation(card)}###你可以弃置${get.translation(hs)}，令${player == target ? "" : "其"}【佯北】本回合失效`,
						ai() {
							const { player, target } = get.event();
							if (get.attitude(player, target) >= 0) {
								return false;
							}
							if (!target.isTurnedOver()) {
								return false;
							}
							switch (player.countCards("h")) {
								case 1:
									return true;
								case 2:
								case 3:
									return (
										player.countCards("h", card => {
											return ["shan", "tao"].includes(card.name);
										}) <= 1
									);
								default:
									return false;
							}
						},
					})
					.set("target", player)
					.forResult();
			}
		},
		async content(event, trigger, player) {
			if (event.triggername != "useCardToPlayered") {
				await player.draw(3);
				await player.turnOver();
			} else {
				const target = trigger.target;
				await target.modedDiscard(target.getCards("h"));
				player.tempBanSkill(event.name);
			}
		},
	},
	sxrmyinfeng: {
		audio: 2,
		trigger: { source: "damageSource" },
		filter(event, player) {
			return player.getHistory("sourceDamage").indexOf(event) == 0 && event.player.isIn();
		},
		forced: true,
		check(event, player) {
			return get.attitude(player, event.player) <= 0;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const target = event.targets[0];
			player.addSkill(event.name + "_effect");
			player.markAuto(event.name + "_effect", [target]);
			target.addSkill(event.name + "_debuff");
			const num = target.maxHp - target.getHp();
			if (num > 0) {
				await target.loseMaxHp(num);
				target.addMark(event.name + "_debuff", num, false);
			}
		},
		subSkill: {
			effect: {
				charlotte: true,
				onremove: true,
				intro: { content: "已偷袭角色：$" },
				trigger: { player: "phaseBegin" },
				filter(event, player) {
					return game.hasPlayer(current => player.getStorage("sxrmyinfeng_effect").includes(current));
				},
				forced: true,
				popup: false,
				logTarget(event, player) {
					return game.filterPlayer(current => player.getStorage("sxrmyinfeng_effect").includes(current)).sortBySeat();
				},
				async content(event, trigger, player) {
					player.removeSkill(event.name);
					for (const target of event.targets) {
						const num = target.countMark("sxrmyinfeng_debuff");
						target.removeSkill("sxrmyinfeng_debuff");
						await target.gainMaxHp(num);
					}
				},
			},
			debuff: {
				charlotte: true,
				init(player, skill) {
					game.addGlobalSkill("sxrmyinfeng_jueqing");
				},
				onremove(player, skill) {
					delete player.storage[skill];
					if (!game.hasPlayer(current => current.hasSkill("sxrmyinfeng", null, null, false), true)) {
						game.removeGlobalSkill("sxrmyinfeng_jueqing");
					}
				},
				marktext: "箭",
				intro: {
					content(storage = 0) {
						return `中了冷箭，${storage > 0 ? `暂时损失了${storage}点体力上限，` : ""}期间造成与受到伤害均视为失去体力。`;
					},
				},
				trigger: {
					player: "damageBefore",
					source: "damageBefore",
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					trigger.cancel();
					await trigger.player.loseHp(trigger.num);
				},
				ai: { jueqing: true },
			},
			juqing: {
				trigger: { player: "dieAfter" },
				filter(event, player) {
					return !game.hasPlayer(cur => cur.hasSkill("sxrmyinfeng_debuff", null, null, false));
				},
				silent: true,
				forceDie: true,
				async content(event, trigger, player) {
					game.removeGlobalSkill(event.name);
				},
				ai: {
					jueqing: true,
					skillTagFilter(player, tag, arg) {
						if (tag === "jueqing") {
							return arg?.hasSkill("sxrmyinfeng_debuff");
						}
					},
				},
			},
		},
	},
};

export const translate = {
	sxrm_caoren: "嗔曹仁",
	sxrm_caoren_prefix: "嗔",
	sxrmyangbei: "佯北",
	sxrmyangbei_info: "准备阶段或结束阶段，你可以翻面并摸三张牌。当你使用【杀】或普通锦囊牌指定唯一目标后，其可以弃置所有手牌令此技能本回合失效。",
	sxrmyinfeng: "阴锋",
	sxrmyinfeng_info: "锁定技，当你每回合首次造成伤害后，你令受伤角色获得以下效果直到你下回合开始：体力上限减至其体力值且其造成和受到的伤害均视为失去体力。",
};

export const characterTitle = {
	sxrm_caoren: "坚壳之蚌",
};

export const rank = "ap";

export const rarity = "legend";
