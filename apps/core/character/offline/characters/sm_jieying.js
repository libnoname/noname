import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sm_jieying: {
		sex: "female",
		group: "wei",
		hp: 4,
		skills: ["sm_jueying", "sm_xuneng", "jieying_jipao"],
		names: "null|null",
	},
};

export const skill = {
	sm_jueying: {
		audio: 2,
		forced: true,
		init(player, skill) {
			player.addExtraEquip(skill, "jueying", true, player => !player.isTempBanned("sm_jueying"));
		},
		onremove(player, skill) {
			player.removeExtraEquip(skill);
		},
		trigger: {
			player: "damageEnd",
		},
		async content(event, trigger, player) {
			await player.draw();
			const list = get.inpileVCardList(info => {
				if (info[0] !== "basic") {
					return false;
				}
				const card = get.autoViewAs({ name: info[2], nature: info[3], isCard: true });
				return player.hasUseTarget(card);
			});
			if (!list.length) {
				return;
			}
			const result = await player
				.chooseButton({
					createDialog: ["珏颖：是否令此技能本回合失效并视为使用一张基本牌？", [list, "vcard"]],
					ai: button => {
						const card = get.autoViewAs({ name: button.link[2], nature: button.link[3], isCard: true });
						return get.player().getUseValue(card);
					},
				})
				.forResult();
			if (!result?.bool || !result.links?.length) {
				return;
			}
			player.tempBanSkill(event.name);
			game.broadcastAll(player => {
				player.$handleEquipChange();
			}, player);
			player
				.when({
					global: "phaseBeginStart",
				})
				.step(async (event, trigger, player) => {
					game.broadcastAll(player => {
						player.$handleEquipChange();
					}, player);
				});
			const card = get.autoViewAs({ name: result.links[0][2], nature: result.links[0][3], isCard: true });
			if (player.hasUseTarget(card)) {
				await player.chooseUseTarget({
					card,
					forced: true,
					addCount: false,
				});
			}
		},
		mod: {
			globalTo(from, to, distance) {
				if (to.isTempBanned("sm_jueying")) {
					return;
				}
				return distance + 1;
			},
		},
	},
	sm_xuneng: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return player.hasMark("jieying_jipao");
		},
		manualConfirm: true,
		async content(event, trigger, player) {
			player.removeMark("jieying_jipao", 1, false);
			game.log(player, "消耗了1点", "<span style='color: #42f0f6'>速度</span>");
			const skill = `${event.name}_effect`;
			player.addTempSkill(skill);
			player.addMark(skill, 1, false);
		},
		ai: {
			order: 9,
			result: {
				player(player) {
					if (player.hasSkill("sm_xuneng_effect") || !player.getDamagedHp()) {
						return 0;
					}
					return player.countCards("hs", card => player.hasValueTarget(card) && ["basic", "trick"].includes(get.type(card)));
				},
			},
		},
		subSkill: {
			effect: {
				trigger: {
					player: "useCard",
				},
				charlotte: true,
				onremove: true,
				filter(event, player) {
					return event.targets?.length === 1;
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					const num = player.countMark(event.name) * player.getDamagedHp();
					trigger.baseDamage ??= 1;
					trigger.baseDamage += num;
					player.removeSkill(event.name);
				},
				mod: {
					aiOrder(player, card, num) {
						if (num > 0 && ["trick", "basic"].includes(get.type(card))) {
							return num + 12;
						}
					},
				},
			},
		},
	},
	jieying_jipao: {
		inherit: "chixia_jipao",
		intro: {
			name: "速度·婕媖",
			content(storage, player) {
				return `当前速度：${storage}/5`;
			},
		},
		filter(event, player) {
			const num = player.countMark("jieying_jipao");
			if (event.name === "die") {
				return num >= 3;
			}
			return player?.isIn() && num < 5;
		},
	},
};

export const translate = {
	sm_jieying: "绝影·婕媖",
	sm_jueying: "珏颖",
	sm_jueying_info: "锁定技，①你视为装备着【绝影】。②你受到伤害后，可以摸一张牌，然后你可令此技能本回合失效并视为使用一张基本牌。",
	sm_xuneng: "蓄能",
	sm_xuneng_info: "出牌阶段，你可消耗1点速度，令你本回合使用的下一张单目标牌数值+X（X为你已损失体力值）。",
	jieying_jipao_append: "<span style='font-family: yuanli'>任务完成。</span>",
};

export const characterTitle = {
	sm_jieying: "赛马娘",
};

export const characterIntro = {
	sm_jieying: "传承自异世界的光辉姓名与竞跑能力，自久以来与人类共存。她们继承名留青史的异世界灵魂，身上长着“尾巴和耳朵”，拥有超越人类的奔跑能力，以奔跑为命运。",
};

export const rank = "bp";

export const rarity = "rare";
