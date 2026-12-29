import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yanghuiyu: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["hongyi", "requanfeng"],
		groupBorder: "jin",
	},
};

export const skill = {
	hongyi: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget: lib.filter.notMe,
		async content(event, trigger, player) {
			const skill = event.name + "_effect",
				target = event.target;
			player.addTempSkill(skill, { player: "phaseBeginStart" });
			player.markAuto(skill, target);
		},
		ai: {
			order: 1,
			result: {
				target(player, target) {
					if (target.hasJudge("lebu")) {
						return -0.5;
					}
					return -1 - target.countCards("h");
				},
			},
		},
		subSkill: {
			effect: {
				audio: "hongyi",
				trigger: { global: "damageBegin1" },
				charlotte: true,
				forced: true,
				logTarget: "source",
				filter(event, player) {
					return event.source && player.getStorage("hongyi_effect").includes(event.source);
				},
				async content(event, trigger, player) {
					const result = await trigger.source.judge().forResult();
					if (result.color == "black") {
						trigger.num--;
					} else {
						await trigger.player.draw();
					}
				},
				onremove: true,
				intro: {
					content: "已选中$为技能目标",
				},
			},
		},
	},
	requanfeng: {
		audio: "quanfeng",
		enable: "chooseToUse",
		limited: true,
		skillAnimation: true,
		animationColor: "thunder",
		prompt2: "（限定技）失去技能【劝封】，并获得该角色武将牌上的所有技能，然后加1点体力上限并回复1点体力",
		logTarget: "player",
		trigger: { global: "die" },
		check: (event, player) => {
			if (
				event.player
					.getStockSkills("仲村由理", "天下第一")
					.filter(skill => {
						let info = get.info(skill);
						return info && !info.hiddenSkill && !info.zhuSkill && !info.charlotte;
					})
					.some(i => {
						let info = get.info(i);
						if (info && info.ai) {
							return info.ai.neg || info.ai.halfneg;
						}
					})
			) {
				return false;
			}
			return true;
		},
		filter(event, player) {
			if (event.name == "die") {
				return (
					player.hasSkill("hongyi") &&
					event.player.getStockSkills("仲村由理", "天下第一").filter(function (skill) {
						var info = get.info(skill);
						return info && !info.hiddenSkill && !info.zhuSkill && !info.charlotte;
					}).length > 0
				);
			}
			return event.type == "dying" && player == event.dying;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			if (trigger?.name == "die") {
				await player.removeSkills("hongyi");
				const skills = trigger.player.getStockSkills("仲村由理", "天下第一").filter(function (skill) {
					const info = get.info(skill);
					return info && !info.hiddenSkill && !info.zhuSkill && !info.charlotte;
				});
				if (skills.length) {
					await player.addSkills(skills);
					game.broadcastAll(function (list) {
						game.expandSkills(list);
						for (const i of list) {
							const info = lib.skill[i];
							if (!info) {
								continue;
							}
							if (!info.audioname2) {
								info.audioname2 = {};
							}
							info.audioname2.yanghuiyu = "quanfeng";
						}
					}, skills);
				}
				await player.gainMaxHp();
				await player.recover();
			} else {
				await player.gainMaxHp(2);
				await player.recover(4);
			}
		},
		ai: {
			save: true,
			skillTagFilter(player, tag, arg) {
				return player == arg;
			},
			order: 10,
			result: {
				player: 1,
			},
		},
	},
	quanfeng: {
		audio: 2,
		trigger: { global: "die" },
		filter(event, player) {
			return (
				event.player.getStockSkills("仲村由理", "天下第一").filter(function (skill) {
					var info = get.info(skill);
					return info && !info.juexingji && !info.hiddenSkill && !info.zhuSkill && !info.charlotte && !info.limited && !info.dutySkill;
				}).length > 0
			);
		},
		logTarget: "player",
		skillAnimation: true,
		limited: true,
		forced: true,
		animationColor: "thunder",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const list = trigger.player.getStockSkills("仲村由理", "天下第一").filter(function (skill) {
				var info = get.info(skill);
				return info && !info.juexingji && !info.hiddenSkill && !info.zhuSkill && !info.charlotte && !info.limited && !info.dutySkill;
			});
			let control;
			if (list.length == 1) {
				control = list[0];
			} else {
				const result = await player
					.chooseControl(list)
					.set("prompt", "选择获得" + get.translation(trigger.player) + "的一个技能")
					.set("forceDie", true)
					.set("ai", function () {
						return list.randomGet();
					})
					.forResult();
				control = result.control;
			}
			player.addSkills(control);
			game.broadcastAll(function (skill) {
				var list = [skill];
				game.expandSkills(list);
				for (var i of list) {
					var info = lib.skill[i];
					if (!info) {
						continue;
					}
					if (!info.audioname2) {
						info.audioname2 = {};
					}
					info.audioname2.yanghuiyu = "quanfeng";
				}
			}, control);
			await player.gainMaxHp();
			await player.recover();
		},
	},
};

export const translate = {
	yanghuiyu: "羊徽瑜",
	hongyi: "弘仪",
	hongyi_info: "出牌阶段限一次，你可以选择一名其他角色。你的下回合开始前，该角色造成伤害时进行判定，若结果为：黑色，此伤害-1。红色，受到伤害的角色摸一张牌。",
	requanfeng: "劝封",
	requanfeng_gain: "劝封",
	requanfeng_info: `限定技。①其他角色死亡时，你可失去${get.poptip("hongyi")}，然后获得其武将牌上的所有非主公技，非隐匿技和非Charlotte技，加1点体力上限并回复1点体力。②当你处于濒死状态时，你可以加2点体力上限，然后回复4点体力。`,
	quanfeng: "劝封",
	quanfeng_info: "锁定技，限定技，一名角色死亡时，你选择获得其的一个技能（主公技，限定技，觉醒技，隐匿技，使命技，带有Charlotte标签的技能除外），然后加1点体力上限并回复1点体力。",
	"#hongyi1": "克明礼教，约束不端之行。",
	"#hongyi2": "训成弘操，以扬正明之德。",
	"#quanfeng1": "媛容德懿，应追谥之。",
	"#quanfeng2": "景怀之号，方配得上前人之德。",
	"#yanghuiyu:die": "桃符，一定要平安啊……",
};

export const characterTitle = {
	yanghuiyu: "温慧母仪",
};

export const characterIntro = {
	yanghuiyu: "羊徽瑜（214年－278年），泰山南城（今山东新泰）人，晋景帝司马师第三任妻子。羊徽瑜出身官宦世家泰山羊氏，她是南阳太守羊续的孙女，上党太守羊衜之女；其母为东汉名士左中郎将蔡邕之女、蔡文姬的姐妹。羊徽瑜聪慧贤德，嫁给司马师后未有子女。以司马师之弟司马昭的次子司马攸为继子。司马师死后，司马攸侍奉羊徽瑜非常孝顺。泰始元年（265年），司马昭长子司马炎受禅登基，建立西晋，追谥伯父司马师为景皇帝。泰始二年（266年），尊奉羊徽瑜为景皇后，因居弘训宫，故称弘训太后。咸宁四年（278年），羊徽瑜去世，时年六十五岁，谥号景献皇后，与司马师合葬峻平陵。",
};

export const rank = "bp";

export const rarity = "epic";
