import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	beimihu: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["zongkui", "guju", "baijia"],
		names: "null|null",
	},
};

export const skill = {
	bingzhao: {
		audio: 2,
		trigger: {
			global: ["phaseBefore", "zhuUpdate"],
			player: "enterGame",
		},
		filter(event, player) {
			if (player.storage.bingzhao) {
				return false;
			}
			return lib.group.some(group => group != player.group) && player.hasZhuSkill("bingzhao") && (event.name != "phase" || game.phaseNumber == 0);
		},
		zhuSkill: true,
		async cost(event, trigger, player) {
			const list = lib.group.filter(group => group != player.group).slice();
			const maxGroup = list.slice().sort((a, b) => {
				return (
					game.countPlayer(current => {
						return current.group == b && current != player;
					}) -
					game.countPlayer(current => {
						return current.group == a && current != player;
					})
				);
			})[0];
			const { control } = await player
				.chooseControl(list)
				.set("prompt", "秉诏：请选择一个其他势力")
				.set("ai", () => {
					return get.event().choice;
				})
				.set("choice", maxGroup)
				.forResult();
			event.result = { bool: true, cost_data: control };
		},
		async content(event, trigger, player) {
			const { cost_data: group } = event;
			player.popup(get.translation(group) + "势力", get.groupnature(group, "raw"));
			game.log(player, "选择了", "#y" + get.translation(group) + "势力");
			player.storage[event.name] = group;
			player.markSkill(event.name);
		},
		intro: { content: "已选择了$势力" },
		ai: { combo: "guju" },
	},
	baijia: {
		audio: 2,
		audioname: ["tw_beimihu"],
		derivation: "bmcanshi",
		juexingji: true,
		ai: { combo: "guju" },
		trigger: { player: "phaseZhunbeiBegin" },
		forced: true,
		skillAnimation: true,
		animationColor: "thunder",
		filter(event, player) {
			return player.getAllHistory("gain", evt => evt.getParent().name == "draw" && evt.getParent(2).name == "guju").reduce((num, evt) => num + evt.cards.length, 0) >= 7;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.gainMaxHp();
			await player.recover();
			const targets = game.filterPlayer(current => player != current && !current.hasMark("zongkui_mark"));
			if (targets.length) {
				for (const target of targets.sortBySeat()) {
					target.addMark("zongkui_mark", 1);
					player.line(target, "green");
				}
			}
			await player.changeSkills(["bmcanshi"], ["guju"]);
		},
	},
	bmcanshi: {
		audio: 2,
		audioname: ["tw_beimihu"],
		trigger: {
			player: "useCard2",
			target: "useCardToTarget",
		},
		filter(event, player, name) {
			const { targets, card } = event;
			if (!["basic", "trick"].includes(get.type(card))) {
				return false;
			}
			if (!targets || targets.length != 1) {
				return false;
			}
			if (name == "useCardToTarget") {
				return event.player.hasMark("zongkui_mark");
			}
			const info = get.info(card);
			if (info.multitarget) {
				return false;
			}
			if (info.allowMultiple == false) {
				return false;
			}
			return game.hasPlayer(current => {
				if (!current.hasMark("zongkui_mark")) {
					return false;
				}
				return !targets.includes(current) && lib.filter.targetEnabled2(card, player, current);
			});
		},
		check(event, player) {
			return get.attitude(event.player, player) < 0 && get.effect(player, event.card, event.player, player) < 0;
		},
		async cost(event, trigger, player) {
			if (event.triggername == "useCardToTarget") {
				const { player: target } = trigger;
				const result = await player.chooseBool(get.prompt2(event.skill, target)).set("choice", get.info(event.skill).check(trigger, player)).forResult();
				if (result?.bool) {
					event.result = { bool: true, targets: [target] };
				}
			} else {
				event.result = await player
					.chooseTarget(get.prompt2(event.skill), [1, Infinity], (card, player, target) => {
						if (!target.hasMark("zongkui_mark")) {
							return false;
						}
						const trigger = get.event().getTrigger();
						return !trigger.targets.includes(target) && lib.filter.targetEnabled2(trigger.card, player, target);
					})
					.set("ai", target => {
						const player = get.player();
						return get.effect(target, get.event().getTrigger().card, player, player);
					})
					.forResult();
			}
		},
		async content(event, trigger, player) {
			if (event.triggername == "useCardToTarget") {
				trigger.targets.remove(player);
				trigger.getParent().triggeredTargets2.remove(player);
				await game.delay();
				trigger.player.removeMark("zongkui_mark");
			} else {
				if (!event.isMine() && !event.isOnline()) {
					await game.delayx();
				}
				const { targets } = event;
				targets.sortBySeat().forEach(current => current.removeMark("zongkui_mark", 1));
				trigger.targets.addArray(event.targets);
			}
		},
		ai: { combo: "zongkui" },
	},
	guju: {
		audio: 2,
		audioname: ["tw_beimihu"],
		trigger: { global: "damageEnd" },
		forced: true,
		filter(event, player) {
			return event.player != player && event.player.hasMark("zongkui_mark");
		},
		async content(event, trigger, player) {
			await player.draw();
			player.addMark(event.name, 1, false);
			const { player: target } = trigger;
			if (player.hasZhuSkill("bingzhao", target) && target.group == player.storage.bingzhao && target.isIn()) {
				const result = await target
					.chooseBool(`是否对${get.translation(player)}发动【秉诏】？`)
					.set("choice", get.attitude(target, player) > 1)
					.forResult();
				if (!result?.bool) {
					return;
				}
				target.logSkill("bingzhao", player);
				await player.draw();
				player.addMark(event.name, 1, false);
			}
		},
		intro: { content: "已因〖骨疽〗获得#张牌" },
		ai: { combo: "zongkui" },
	},
	zongkui: {
		trigger: {
			player: "phaseBeforeEnd",
			global: "roundStart",
		},
		audio: 2,
		audioname: ["tw_beimihu"],
		filter(event, player, name) {
			return game.hasPlayer(current => {
				if (name == "roundStart" && !current.isMinHp()) {
					return false;
				}
				return current != player && !current.hasMark("zongkui_mark");
			});
		},
		async cost(event, trigger, player) {
			const targets = game.filterPlayer(current => {
				if (event.triggername == "roundStart" && !current.isMinHp()) {
					return false;
				}
				return current != player && !current.hasMark("zongkui_mark");
			});
			if (event.triggername == "roundStart" && targets.length == 1) {
				event.result = { bool: true, targets: targets };
			} else {
				const round = event.triggername == "roundStart";
				const next = player
					.chooseTarget(get.prompt(event.skill), `令一名${event.triggername == "roundStart" ? "体力值最小的" : ""}其他角色获得“傀”标记`, (card, player, target) => {
						if (get.event().round && !target.isMinHp()) {
							return false;
						}
						return target != player && !target.hasMark("zongkui_mark");
					})
					.set("ai", target => {
						const num = target.isMinHp() ? 0.5 : 1;
						return num * get.threaten(target);
					})
					.set("round", round);
				if (round) {
					next.set("forced", true);
				}
				event.result = await next.forResult();
			}
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			target.addMark("zongkui_mark", 1);
			await game.delayx();
		},
		subSkill: {
			mark: {
				marktext: "傀",
				intro: {
					name2: "傀",
					content: "mark",
				},
			},
		},
		ai: {
			combo: "guju",
			threaten: 1.4,
		},
	},
};

export const translate = {
	zongkui: "纵傀",
	zongkui_mark: "纵傀",
	zongkui_mark_bg: "傀",
	zongkui_info: "回合开始前，你可以指定一名未拥有“傀”标记的其他角色，令其获得一枚“傀”标记。每轮开始时，你指定一名体力值最少且没有“傀”标记的其他角色，令其获得一枚“傀”标记。",
	guju: "骨疽",
	guju_info: "锁定技，拥有“傀”标记的角色受到伤害后，你摸一张牌。",
	baijia: "拜假",
	baijia_info: `觉醒技，准备阶段，若你因${get.poptip("guju")}得到的牌不少于七张，则你增加1点体力上限，回复1点体力，然后令所有未拥有“傀”标记的其他角色获得“傀”标记，最后失去技能${get.poptip("guju")}，并获得技能${get.poptip("bmcanshi")}。`,
	bmcanshi: "蚕食",
	bmcanshi_info: "一名角色使用基本牌或普通锦囊牌指定你为唯一目标时，若其有“傀”标记，你可以取消之，然后其失去“傀”标记；你使用牌仅指定一名角色为目标时，你可以额外指定任意名带有“傀”标记的角色为目标（无距离限制），然后这些角色失去“傀”标记。",
	"#zongkui1": "准备好，听候女王的差遣了吗？",
	"#zongkui2": "契约已定！",
	"#guju1": "我能看到，你的灵魂在颤抖。",
	"#guju2": "你死后，我将超度你的亡魂。",
	"#baijia1": "以邪马台的名义！",
	"#baijia2": "我要摧毁你的一切，然后建立我的国度。",
	"#beimihu:die": "我还会从黄泉比良坂回来的……",
	"#bmcanshi1": "是你，在召唤我吗？",
	"#bmcanshi2": "这片土地的人，真是太有趣了。",
};

export const characterIntro = {
	beimihu: "卑弥呼（ひみこ，约159年-约249年，有的史书也写成“俾弥呼”）是日本弥生时代邪马台国（今日本本州近畿地区）的女王，在《三国志·魏书·倭人传》中有关于她的记载。关于她的真实身份一直众说纷纭，是个极具神秘色彩的古代女性统治者。亦是日本古代宗教鬼道教的发源者。",
};

export const rank = "b";

export const rarity = "rare";
