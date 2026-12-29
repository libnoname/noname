import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sm_liaoyuan: {
		sex: "female",
		group: "qun",
		hp: 4,
		skills: ["sm_chitu", "sm_aozhan", "liaoyuan_jipao"],
		names: "null|null",
	},
};

export const skill = {
	sm_chitu: {
		audio: 2,
		forced: true,
		trigger: {
			source: "damageBegin1",
		},
		filter(event, player) {
			return event.card;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const target = event.targets[0];
			for (const key of ["useCard", "respond"]) {
				if (
					target.hasHistory(key, evt => {
						if (!evt.respondTo) {
							return false;
						}
						return evt.respondTo[1] === trigger.card;
					})
				) {
					trigger.num++;
					return;
				}
			}
			if (target.countGainableCards(player, "h")) {
				await player.gainPlayerCard({
					target,
					position: "h",
					forced: true,
				});
			}
		},
	},
	sm_aozhan: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			if (!player.hasMark("liaoyuan_jipao")) {
				return false;
			}
			return get.info("sm_aozhan").derivation.some(skill => !player.hasSkill(skill, null, null, false));
		},
		chooseButton: {
			dialog(event, player) {
				const skills = get.info("sm_aozhan").derivation.filter(skill => !player.hasSkill(skill, null, null, false));
				return ui.create.dialog("傲战", [skills, "skill"], "hidden");
			},
			check(button) {
				if (button.link === "jsrgguanjue") {
					return 1;
				}
				return Math.random();
			},
			prompt(links, player) {
				return `消耗1点速度，获得${get.poptip(links[0])}并摸一张牌`;
			},
			backup(links, player) {
				return {
					choiceSkill: links[0],
					manualConfirm: true,
					async content(event, trigger, player) {
						player.removeMark("liaoyuan_jipao", 1, false);
						game.log(player, "消耗了1点", "<span style='color: #42f0f6'>速度</span>");
						const { choiceSkill: skill } = get.info(event.name);
						await player.addSkills(skill);
						await player.draw();
					},
				};
			},
		},
		ai: {
			order: 10,
			result: {
				player: 1,
			},
		},
		derivation: ["xinshensu", "wushuang", "dclima", "jsrgguanjue"],
		subSkill: {
			backup: {},
		},
	},
	liaoyuan_jipao: {
		inherit: "chixia_jipao",
		intro: {
			name: "速度·燎原",
			content(storage, player) {
				return `当前速度：${storage}/5`;
			},
		},
		filter(event, player) {
			const num = player.countMark("liaoyuan_jipao");
			if (event.name === "die") {
				return num >= 3;
			}
			return player?.isIn() && num < 5;
		},
	},
};

export const translate = {
	sm_liaoyuan: "赤兔·燎原",
	sm_chitu: "炽突",
	sm_chitu_info: "锁定技，你使用牌造成伤害时，若受伤角色：响应过此牌，此伤害+1；未响应过此牌，你获得其一张手牌。",
	sm_aozhan: "傲战",
	sm_aozhan_info: `出牌阶段限一次，你可消耗1点速度，然后选择一个技能获得并摸一张牌：${get.poptip("xinshensu")}${get.poptip("wushuang")}${get.poptip("dclima")}${get.poptip("jsrgguanjue")}。`,
	liaoyuan_jipao_append: "<span style='font-family: yuanli'>连我的尘烟都尝不到吗？</span>",
};

export const characterTitle = {
	sm_liaoyuan: "赛马娘",
};

export const characterIntro = {
	sm_liaoyuan: "传承自异世界的光辉姓名与竞跑能力，自久以来与人类共存。她们继承名留青史的异世界灵魂，身上长着“尾巴和耳朵”，拥有超越人类的奔跑能力，以奔跑为命运。",
};

export const rank = "bp";

export const rarity = "rare";
