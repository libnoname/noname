import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	db_key_liyingxia: {
		sex: "female",
		group: "shu",
		hp: 3,
		skills: ["liyingxia_sanli", "liyingxia_zhenjun", "liyingxia_wumai"],
		doubleGroup: ["shu", "key"],
		names: "李|映夏",
	},
};

export const skill = {
	//李映夏
	liyingxia_sanli: {
		trigger: { target: "useCardToTargeted" },
		forced: true,
		filter(event, player) {
			if (event.player == player || event.player != _status.currentPhase) {
				return false;
			}
			let index = event.player
				.getHistory("useCard", function (evt) {
					return evt.targets.includes(player);
				})
				.indexOf(event.getParent());
			if (index == 2) {
				return event.player.isIn() && player.countCards("he") > 0;
			}
			return index < 2 && index > -1;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const index = trigger.player.getHistory("useCard", evt => evt.targets.includes(player)).indexOf(trigger.getParent());
			if (index == 2) {
				const result = await player.chooseCard("he", true, "三礼：交给" + get.translation(trigger.player) + "一张牌").forResult();
				if (result.bool) {
					await player.give(result.cards, trigger.player);
				}
			} else {
				await player.draw();
			}
		},
	},
	liyingxia_zhenjun: {
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			return player.group == "key";
		},
		async cost(event, trigger, player) {
			const num =
				player.getHistory("useCard", function (evt) {
					return evt.card.name == "sha" || (get.type(evt.card) == "trick" && get.tag(evt.card, "damage") > 0);
				}).length + 1;
			event.result = await player
				.chooseTarget(get.prompt(event.skill), [1, num], "令至多" + get.cnNumber(num) + "名角色各摸一张牌")
				.set("ai", serafu => get.attitude(_status.event.player, serafu))
				.forResult();
		},
		groupSkill: "key",
		async content(event, trigger, player) {
			const { targets } = event;
			targets.sortBySeat();
			await game.asyncDraw(targets);
			for (const i of targets) {
				i.addTempSkill("liyingxia_zhenjun_enhance", {
					player: player == i ? "phaseJieshuBegin" : "phaseAfter",
				});
			}
			await game.delayx();
		},
		subSkill: {
			enhance: {
				trigger: { source: "damageBegin1" },
				forced: true,
				charlotte: true,
				mark: true,
				filter: (event, player) => player == _status.currentPhase,
				intro: { content: "下回合首次造成的伤害+1" },
				async content(event, trigger, player) {
					trigger.num++;
					player.removeSkill(event.name);
				},
			},
		},
	},
	liyingxia_wumai: {
		trigger: { global: "roundStart" },
		filter(event, player) {
			return player.group == "shu" && (player.getStorage("liyingxia_wumai").length < 4 || game.hasPlayer(current => current.isDamaged()));
		},
		async cost(event, trigger, player) {
			let list = lib.skill.liyingxia_wumai.derivation.slice(0);
			list.removeArray(player.getStorage("liyingxia_wumai"));
			if (list.length) {
				const result = await player.chooseControl(list, "cancel2").set("prompt", get.prompt(event.skill)).set("prompt2", "获得一个技能直到本轮结束").forResult();
				if (result.control !== "cancel2") {
					event.result = {
						bool: true,
						cost_data: {
							type: "addSkill",
							skill: result.control,
						},
					};
				}
			} else {
				const num = Math.min(
					3,
					game.countPlayer(current => current.isDamaged())
				);
				const result = await player.chooseBool(get.prompt(event.skill) + "（可摸" + get.cnNumber(num) + "张牌）").forResult();
				if (result.bool) {
					event.result = {
						bool: true,
						cost_data: {
							type: "drawCards",
							num,
						},
					};
				}
			}
		},
		groupSkill: "shu",
		async content(event, trigger, player) {
			const result = event.cost_data;
			if (result.type === "addSkill") {
				player.markAuto("liyingxia_wumai", [result.skill]);
				player.addTempSkills(result.skill, "roundStart");
			} else if (result.type === "drawCards") {
				player.draw(result.num);
			}
		},
		derivation: ["bazhen", "rejizhi", "reguanxing", "youlong"],
	},
};

export const translate = {
	db_key_liyingxia: "李映夏",
	liyingxia_sanli: "三礼",
	liyingxia_sanli_info: "锁定技，其他角色于其回合内前两次使用牌指定你为目标后，你摸一张牌；第三次使用牌指定你为目标后，你交给其一张牌。",
	liyingxia_zhenjun: "振军",
	liyingxia_zhenjun_info: "键势力技。结束阶段，你可以令至多X+1名角色各摸一张牌，且这些角色于自己的下个回合内第一次造成的伤害+1（X为你本回合内使用【杀】和伤害性锦囊牌的次数）。",
	liyingxia_wumai: "武脉",
	liyingxia_wumai_info: `蜀势力技。每轮开始时，你可以选择获得其中一个未选择过的技能直到本轮结束：${get.poptip("bazhen")}/${get.poptip("rejizhi")}/${get.poptip("reguanxing")}/${get.poptip("youlong")}。若均已选择过，则你可以摸X张牌（X为场上已受伤的角色数且至多为3）。`,
};

export const rank = "ap";

export const rarity = "epic";
