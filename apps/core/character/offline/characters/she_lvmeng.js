import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	she_lvmeng: {
		sex: "male",
		group: "wu",
		hp: 3,
		maxHp: 4,
		hujia: 1,
		skills: ["shefujing", "shefujiang", "shetonglu"],
	},
};

export const skill = {
	//蛇吕蒙
	shefujing: {
		trigger: {
			global: "roundStart",
		},
		filter(event, player, name) {
			return game.roundNumber === 1;
		},
		forced: true,
		async content(event, trigger, player) {
			await player.turnOver();
			await player.draw(3);
			const result = await player.chooseTarget("令一名其他角色获得“伏”", (card, player, target) => !target.getStorage("shefujing_mark").length && target !== player, true).forResult();
			if (result.bool) {
				const target = result.targets[0];
				player.line(target, "green");
				target.addSkill("shefujing_mark");
				target.markAuto("shefujing_mark", player);
			}
		},
		derivation: "shefujing_fu",
		subSkill: {
			mark: {
				charlotte: true,
				onremove: true,
				trigger: {
					player: "damageEnd",
					source: "damageSource",
				},
				filter(event, player, name) {
					if (!player.getStorage("shefujing_mark").some(p => p.isIn())) {
						return false;
					}
					const key = name === "damageEnd" ? "damage" : "sourceDamage";
					return player.getHistory(key, () => true, event).indexOf(event) === 0;
				},
				mark: true,
				marktext: "伏",
				intro: {
					markcount: () => null,
					content(storage, player) {
						const targets = player.getStorage("shefujing_mark").filter(i => i.isIn());
						if (!targets.length) {
							return "无效果";
						}
						return `你每回合首次受到/造成伤害后，${get.translation(targets[0])}可以选择一项：
						1.摸一张牌；2.获得1点护甲；3.${get.poptip("rule_beishui")}，失去1点体力并对你发动一次〖攻心〗`;
					},
				},
				async cost(event, trigger, player) {
					const target = player.getStorage("shefujing_mark").find(p => p.isIn());
					const result = await target
						.chooseControl("选项一", "选项二", "背水！", "cancel2")
						.set("prompt", get.prompt(event.skill, player, target))
						.set("choiceList", ["摸一张牌", "获得1点护甲", `背水：失去1点体力并对${get.translation(player)}发动一次【攻心】`])
						.set("ai", () => {
							const player = get.player();
							if (player.hujia > 4) {
								return "选项一";
							}
							if (player.hp > 1) {
								return "背水！";
							}
							return "选项二";
						})
						.forResult();
					event.result = {
						bool: result.control !== "cancel2",
						cost_data: result.index,
						skill_popup: false,
						targets: [target],
					};
				},
				async content(event, trigger, player) {
					const target = event.targets[0];
					const index = event.cost_data;
					target.logSkill("shefujing", player);
					if (index !== 1) {
						await target.draw();
					}
					if (index !== 0) {
						await target.changeHujia();
					}
					if (index === 2) {
						await target.loseHp();
						await target.useSkill("gongxin", [player]);
					}
				},
			},
			fu: {},
		},
	},
	shefujiang: {
		trigger: {
			global: "damageEnd",
		},
		usable: 1,
		filter(event, player) {
			return event.player.isIn();
		},
		check(event, player) {
			return get.attitude(player, event.player) < 0;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			for (const target of [trigger.player.getPrevious(), trigger.player.getNext()]) {
				if (!target.isIn() || !trigger.player.isIn()) {
					continue;
				}
				await target
					.chooseToUse(
						`浮江：是否对${get.translation(trigger.player)}使用一张【杀】？`,
						function (card, player, event) {
							if (get.name(card) !== "sha") {
								return false;
							}
							return lib.filter.filterCard.apply(this, arguments);
						},
						trigger.player,
						-1
					)
					.set("addCount", false);
			}
		},
	},
	shetonglu: {
		skillAnimation: true,
		animationColor: "wood",
		juexingji: true,
		trigger: {
			global: "roundEnd",
		},
		forced: true,
		filter(event, player) {
			return player.countCards("h") > player.hp;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.loseMaxHp();
			await player.addSkills(["gongxin", "rebotu", "sbduojing"]);
			const target = game.findPlayer(current => current.getStorage("shefujing_mark").includes(player));
			if (!target) {
				return;
			}
			const result = await player.chooseBool(`是否令${get.translation(target)}移动至你的上家或下家`).forResult();
			if (!result.bool) {
				return;
			}
			const result2 = await target
				.chooseControl("上家", "下家")
				.set("prompt", `选择移动至${get.translation(player)}的上家或下家`)
				.set("ai", () => ["上家", "下家"].randomGet())
				.forResult();
			const point = result2.index === 1 ? player.getNext() : player;
			if (target === point.getPrevious()) {
				return;
			}
			game.broadcastAll(
				(target1, target2) => {
					game.swapSeat(target1, target2, null, true);
				},
				target,
				point
			);
			player.insertPhase();
		},
		derivation: ["gongxin", "rebotu", "sbduojing"],
	},
};

export const translate = {
	she_lvmeng: "龙吕蒙",
	she_lvmeng_prefix: "龙",
	shefujing: "蝜荆",
	shefujing_info: "锁定技，首轮开始时，你翻面并摸三张牌，然后令一名其他角色获得“伏”标记。",
	shefujing_fu: "伏",
	shefujing_fu_info: `你每回合首次造成/受到伤害后，令你获得此标记的角色可以：1.摸一张牌；2.获得1点护甲；3.${get.poptip("rule_beishui")}：失去1点体力并对你发动一次${get.poptip("gongxin")}。`,
	shefujiang: "浮江",
	shefujiang_info: "每回合限一次，一名角色受到伤害后，你可以令其上家和下家依次选择是否对其使用一张【杀】。",
	shetonglu: "通陆",
	shetonglu_info: `觉醒技，每轮结束时，若你的手牌数大于体力值，你减少1点体力上限并获得${get.poptip("gongxin")}、${get.poptip("rebotu")}和${get.poptip("sbduojing")}。若如此做，你可令拥有“伏”的角色选择移动至你的上家或下家，然后你执行一个额外回合。`,
};

export const characterTitle = {
	she_lvmeng: "青龙入命",
};

export const rank = "bm";

export const rarity = "rare";
