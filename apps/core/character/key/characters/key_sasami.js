import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_sasami: {
		sex: "female",
		group: "key",
		hp: 3,
		skills: ["sasami_miaobian"],
		names: "笹濑川|佐佐美",
	},
};

export const skill = {
	//笹濑川佐佐美
	sasami_miaobian: {
		derivation: ["sasami_gongqing", "sasami_funan", "sasami_baoqiu"],
		init2(player) {
			if (player.hp <= 3) {
				player.addSkill("sasami_gongqing");
			}
			if (player.hp <= 2) {
				player.addSkill("sasami_funan");
			}
			if (player.hp <= 1) {
				player.addSkill("sasami_baoqiu");
			}
		},
		trigger: { player: "changeHp" },
		filter(event, player) {
			return event.changedHp !== 0;
		},
		firstDo: true,
		silent: true,
		async content(event, trigger, player) {
			lib.skill.sasami_miaobian.init2(player);
		},
	},
	sasami_baoqiu: {
		line: { color: [173, 149, 206] },
		inherit: "rin_baoqiu",
	},
	sasami_gongqing: {
		audio: true,
		trigger: {
			player: ["damageBegin3", "damageBegin4"],
		},
		forced: true,
		filter(event, player, name) {
			if (!event.source) {
				return false;
			}
			let range = event.source.getAttackRange();
			if (name == "damageBegin3") {
				return range > 3;
			}
			return event.num > 1 && range < 3;
		},
		async content(event, trigger, player) {
			trigger.num = event.triggername == "damageBegin4" ? 1 : trigger.num + 1;
		},
		ai: {
			filterDamage: true,
			skillTagFilter(player, tag, arg) {
				if (arg && arg.player) {
					if (arg.player.hasSkillTag("jueqing", false, player)) {
						return false;
					}
					if (arg.player.getAttackRange() < 3) {
						return true;
					}
				}
				return false;
			},
		},
	},
	sasami_funan: {
		audio: 2,
		trigger: { global: ["respond", "useCard"] },
		line: { color: [173, 149, 206] },
		filter(event, player) {
			if (!event.respondTo) {
				return false;
			}
			if (event.player == player) {
				return false;
			}
			if (player != event.respondTo[0]) {
				return false;
			}
			if (!player.hasSkill("sasami_funan_jiexun")) {
				let cards = [];
				if (get.itemtype(event.respondTo[1]) == "card") {
					cards.push(event.respondTo[1]);
				} else if (event.respondTo[1].cards) {
					cards.addArray(event.respondTo[1].cards);
				}
				return cards.filterInD("od").length > 0;
			} else {
				return event.cards.filterInD("od").length > 0;
			}
		},
		check(event, player) {
			if (player.hasSkill("sasami_funan_jiexun") || get.attitude(player, event.player) > 0) {
				return true;
			}
			let cards = [];
			if (get.itemtype(event.respondTo[1]) == "card") {
				cards.push(event.respondTo[1]);
			} else if (event.respondTo[1].cards) {
				cards.addArray(event.respondTo[1].cards);
			}
			return (
				event.cards.filterInD("od").reduce((acc, card) => {
					return acc + get.value(card);
				}, 0) -
				cards.filterInD("od").reduce((acc, card) => {
					return acc + get.value(card);
				})
			);
		},
		logTarget: "player",
		async content(event, trigger, player) {
			if (!player.hasSkill("sasami_funan_jiexun")) {
				const cards1 = [];
				if (get.itemtype(trigger.respondTo[1]) == "card") {
					cards1.push(trigger.respondTo[1]);
				} else if (trigger.respondTo[1].cards) {
					cards1.addArray(trigger.respondTo[1].cards);
				}
				const filtered1 = cards1.filterInD("od");
				if (filtered1.length) {
					const next = trigger.player.gain(filtered1, "gain2", "log");
					next.gaintag.add("sasami_funan");
					await next;
				}
				trigger.player.addTempSkill("sasami_funan_use");
			}
			const cards2 = trigger.cards.filterInD("od");
			if (cards2.length) {
				await player.gain(cards2, "log", "gain2");
			}
		},
		subSkill: {
			use: {
				onremove(player) {
					player.removeGaintag("sasami_funan");
				},
				charlotte: true,
				mod: {
					cardEnabled2(card, player) {
						if (get.itemtype(card) == "card" && card.hasGaintag("sasami_funan")) {
							return false;
						}
					},
				},
			},
		},
	},
};

export const translate = {
	key_sasami: "笹濑川佐佐美",
	sasami_miaobian: "喵变",
	sasami_miaobian_info: `锁定技，当你的体力值变为：3以下时，你获得技能${get.poptip("sasami_gongqing")}，2以下时，你获得技能${get.poptip("sasami_funan")}，1以下时，你获得技能${get.poptip("sasami_baoqiu")}。`,
	sasami_gongqing: "公清",
	sasami_gongqing_info: "锁定技，当你受到伤害时，若伤害来源的攻击范围：<3，则你令此伤害的数值减为1。>3，你令此伤害+1。",
	sasami_funan: "复难",
	sasami_funan_info: "其他角色使用或打出牌响应你使用的牌时，你可令其获得你使用的牌（其本回合不能使用或打出这些牌），然后你获得其使用或打出的牌。",
	sasami_baoqiu: "暴球",
	sasami_baoqiu_info: "锁定技，你的攻击范围+2。当你使用【杀】指定目标后，你进行判定。若结果：为红色，此【杀】对其的伤害值基数+1；为黑色，其无法闪避此【杀】；为♠/♥，此【杀】不计入使用次数限制且你摸一张牌；为♦/♣，目标角色的所有非锁定技失效直到回合结束，且你弃置其一张牌。",
};

export const rank = "b";

export const rarity = "epic";
