import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	eu_Macrinus: {
		sex: "male",
		group: "western",
		hp: 4,
		skills: ["eu_dengtian", "eu_mingshu", "eu_juedou"],
		names: "马尔库斯|欧佩里乌斯",
	},
};

export const skill = {
	//马克里努斯
	eu_dengtian: {
		init(player, skill) {
			player.setStorage(skill, [0, 0, 0]);
			player.addTip(skill, `登天 ${player.getStorage(skill).join(" ")}`);
		},
		onremove(player, skill) {
			player.removeTip(skill);
			player.setStorage(skill, null);
		},
		trigger: {
			global: "roundStart",
		},
		forced: true,
		async content(event, trigger, player) {
			const list = player.getStorage(event.name, [0, 0, 0]);
			const choiceList = [`摸牌阶段摸牌数（当前+${list[0]}）`, `手牌上限（当前+${list[1]}）`, `每回合首次造成伤害值（当前+${list[2]}）`];
			const { index } = await player
				.chooseControl()
				.set("prompt", "登天：令一项数值+1")
				.set("choiceList", choiceList)
				.set(
					"resultx",
					(() => {
						const val = index => {
							let num = 3 - index;
							if (player.hasSkill("eu_mingshu") && list[index] === 2) {
								if (player.countCards("hs", card => ["tao", "jiu"].includes(card.name))) {
									num /= player.hp + 1;
								} else {
									num /= 114514;
								}
							}
							let rate = list[index] + 1;
							if (index === 1) {
								rate = player.getHandcardLimit() / 3 + 1;
							}
							return num / rate;
						};
						return [0, 1, 2].maxBy(val);
					})()
				)
				.set("ai", () => get.event().resultx)
				.forResult();
			list[index]++;
			const str = choiceList[index].slice(0, choiceList[index].indexOf("（"));
			game.log(player, "令", `#g${str}`, "+1");
			player.setStorage(event.name, list);
			player.addTip(event.name, `登天 ${player.getStorage(event.name).join(" ")}`);
			event.list = list;
			event.index = index;
		},
		mod: {
			maxHandcard(player, num) {
				const list = player.getStorage("eu_dengtian", [0, 0, 0]);
				return num + list[1];
			},
		},
		group: "eu_dengtian_effect",
		subSkill: {
			effect: {
				trigger: {
					source: "damageBegin1",
					player: "phaseDrawBegin2",
				},
				filter(event, player) {
					const list = player.getStorage("eu_dengtian", [0, 0, 0]);
					if (event.name === "damage") {
						const historys = game.getGlobalHistory("everything", evt => evt.name === "damage" && evt.source === player);
						return list[2] > 0 && historys.indexOf(event) === 0;
					}
					return list[0] > 0 && !event.numFixed;
				},
				forced: true,
				async content(event, trigger, player) {
					const list = player.getStorage("eu_dengtian", [0, 0, 0]);
					if (trigger.name === "damage") {
						trigger.num += list[2];
					} else {
						trigger.num += list[0];
					}
				},
			},
		},
	},
	eu_mingshu: {
		trigger: {
			player: "eu_dengtianAfter",
		},
		filter(event, player) {
			const { list, index } = event;
			return list[index] === 3 && player.getHp() > 0;
		},
		forced: true,
		async content(event, trigger, player) {
			await player.loseHp(player.getHp());
		},
		ai: {
			combo: "eu_dengtian",
			neg: true,
		},
	},
	eu_juedou: {
		trigger: {
			global: "useCardAfter",
		},
		filter(event, player) {
			if (event.player === player || event.card?.name !== "sha" || !event.player?.isIn()) {
				return false;
			}
			if (!event.targets?.includes(player) || player.hasHistory("damage", evt => evt.card === event.card)) {
				return false;
			}
			const card = new lib.element.VCard({ name: "sha", isCard: true });
			return player.canUse(card, event.player, false);
		},
		logTarget: "player",
		check(event, player) {
			const card = new lib.element.VCard({ name: "sha", isCard: true });
			return get.effect(event.player, card, player, player) > 0;
		},
		async content(event, trigger, player) {
			const card = new lib.element.VCard({ name: "sha", isCard: true });
			await player.useCard(card, event.targets);
		},
	},
};

export const translate = {
	eu_Macrinus: "马克里努斯",
	eu_dengtian: "登天",
	eu_dengtian_info: "锁定技，每轮开始时，你须选择一项数值+1：1.摸牌阶段摸牌数；2.手牌上限；3.每回合首次造成的伤害值。",
	eu_mingshu: "命数",
	eu_mingshu_info: `锁定技，你发动${get.poptip("eu_dengtian")}令任意一项增加的数值达到3后，失去所有体力。`,
	eu_juedou: "角斗",
	eu_juedou_info: "其他角色对你使用的【杀】结算后，若你未受到此【杀】造成的伤害，你可以视为对其使用一张无距离限制的【杀】。",
};

export const characterTitle = {
	eu_Macrinus: "传奇的角斗士",
};

export const rank = "a";

export const rarity = "epic";
