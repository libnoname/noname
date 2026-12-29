import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mp_liuling: {
		sex: "male",
		group: "jin",
		hp: 3,
		skills: ["mpjiusong", "mpmaotao", "mpbishi"],
		doubleGroup: ["wei", "qun", "jin"],
	},
};

export const skill = {
	//小程序刘伶
	mpjiusong: {
		audio: 2,
		enable: "chooseToUse",
		trigger: { global: "useCard" },
		filterCard(card) {
			return get.type2(card) == "trick";
		},
		viewAs: { name: "jiu" },
		position: "hs",
		viewAsFilter(player) {
			return player.hasCard(card => get.type2(card) == "trick", "hs");
		},
		check(card) {
			if (get.itemtype(card) !== "card") {
				return true;
			}
			if (get.event().type == "dying") {
				return 1 / Math.max(0.1, get.value(card));
			}
			return 4 - get.value(card);
		},
		prompt: "将一张锦囊牌当【酒】使用",
		filter(event, player) {
			if (event.name == "chooseToUse") {
				return player.hasCard(card => get.type2(card) == "trick", "hs");
			}
			return event.card?.name == "jiu" && player.countMark("mpjiusong") < 3;
		},
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			player.addMark("mpjiusong");
		},
		marktext: "醉",
		intro: {
			name: "醉(酒颂/酕醄)",
			name2: "醉",
			content: "mark",
		},
	},
	mpmaotao: {
		audio: 2,
		trigger: { global: "useCardToPlayer" },
		filter(event, player) {
			if (event.targets.length != 1 || !event.isFirstTarget) {
				return false;
			}
			if (!["basic", "trick"].includes(get.type(event.card))) {
				return false;
			}
			return event.player != player && player.hasMark("mpjiusong");
		},
		prompt2(event, player) {
			const target = event.target;
			const card = event.card;
			const source = event.player;
			let list;
			if (get.type(card) != "delay") {
				list = game.filterPlayer(current => {
					return lib.filter.targetEnabled2(card, source, current);
				});
			} else {
				list = game.filterPlayer(current => lib.filter.judge(card, source, current));
			}
			const gainText = `${list.length > 1 && !player.storage.mpmaotao_gained ? `若新目标与原目标相同，你` : ""}${!player.storage.mpmaotao_gained ? "获得牌堆中的一张锦囊牌。" : ""}`;
			return `移去1枚“醉”${list.length > 1 ? `，令${get.translation(card)}目标改为${get.translation(list)}中的一名随机角色` : ""}。${gainText}`;
		},
		check(event, player) {
			const target = event.target;
			const card = event.card;
			const source = event.player;
			const eff = get.effect(target, card, source, player);
			let list;
			if (get.type(card) != "delay") {
				list = game.filterPlayer(current => {
					return lib.filter.targetEnabled2(card, source, current);
				});
			} else {
				list = game.filterPlayer(current => lib.filter.judge(card, source, current));
			}
			if (list.length == 1 && !player.storage.mpmaotao_gained) {
				return true;
			}
			if (eff > 0) {
				return false;
			}
			let list2 = list.filter(current => get.effect(current, card, source, player) > eff);
			let list3 = list.filter(current => get.effect(current, card, source, player) > 0);
			return list2.length >= list.length / 2 || (player.countMark("mpjiusong") >= 2 && list3.length >= list.length / 2);
		},
		async content(event, trigger, player) {
			player.removeMark("mpjiusong", 1);
			const card = trigger.card;
			const source = trigger.player;
			let target = trigger.target;
			let list,
				oriTarget = trigger.target;
			trigger.targets.remove(oriTarget);
			trigger.getParent().triggeredTargets1.remove(oriTarget);
			trigger.untrigger();
			await game.delayx();
			if (get.type(trigger.card) != "delay") {
				list = game.filterPlayer(current => {
					return lib.filter.targetEnabled2(card, source, current);
				});
			} else {
				list = game.filterPlayer(current => lib.filter.judge(card, source, current));
			}
			if (list.length) {
				target = list.randomGet();
			}
			trigger.targets.push(target);
			source.line(target, "thunder");
			game.log(card, "的目标被改为", target);
			if (target == oriTarget && !player.storage.mpmaotao_gained) {
				const card = get.cardPile2(card => get.type2(card) == "trick");
				if (card) {
					player.addTempSkill("mpmaotao_gained");
					await player.gain(card, "gain2");
				} else {
					player.chat("没牌了！");
					game.log("但是牌堆中已经没有", "#y锦囊牌", "了!");
				}
			}
		},
		ai: { combo: "mpjiusong" },
		subSkill: {
			gained: {
				charlotte: true,
				init(player, skill) {
					player.storage[skill] ??= true;
				},
				onremove: true,
				mark: true,
				intro: { content: "本回合已因【酕醄】获得过锦囊牌" },
			},
		},
	},
	mpbishi: {
		audio: 2,
		forced: true,
		trigger: { global: "useCard1" },
		filter(event, player) {
			if (get.type2(event.card) != "trick" || !get.tag(event.card, "damage")) {
				return false;
			}
			if (!lib.skill.xunshi.isXunshi(event.card)) {
				return false;
			}
			const targets = event.targets.slice();
			targets.remove(event.player);
			return targets.length == game.countPlayer() - 2;
		},
		async content(event, trigger, player) {},
		mod: {
			targetEnabled(card) {
				if (get.type2(card) == "trick" && get.tag(card, "damage") > 0) {
					return false;
				}
			},
		},
	},
};

export const translate = {
	mp_liuling: "刘伶",
	mpjiusong: "酒颂",
	mpjiusong_info: "①你可以将一张锦囊牌当【酒】使用。②当一名角色使用【酒】时，你获得1枚“醉”标记（“醉”数至多为3）。",
	mpmaotao: "酕醄",
	mpmaotao_info: "当其他角色使用基本牌或普通锦囊牌指定唯一目标时，你可以移去1枚“醉”，令此牌的目标改为随机一名合法角色（无距离限制）。若目标角色与原目标相同且你本回合未以此法获得过牌，你从牌堆中随机获得一张锦囊牌。",
	mpbishi: "避世",
	mpbishi_info: "锁定技，你不能成为伤害类锦囊牌的目标。",
	"#mpjiusong1": "大人以天地为一朝，以万期为须臾。",
	"#mpjiusong2": "以天为幕，以地为席！",
	"#mpmaotao1": "痛饮酕醄，醉生梦死！",
	"#mpmaotao2": "杜康既为酒圣，吾定为醉侯！",
	"#mpbishi1": "往矣！吾将曳尾于涂中。",
	"#mpbishi2": "仕途多舛，哪有醉卧山野痛快！",
	"#mp_liuling:die": "哈……呼……（鼾声渐小）",
};

export const characterTitle = {
	mp_liuling: "醉侯",
};

export const rank = "bp";

export const rarity = "rare";
