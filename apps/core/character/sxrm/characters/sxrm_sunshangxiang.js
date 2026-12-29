import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sxrm_sunshangxiang: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["sxrmjiaozong", "sxrmfusui"],
	},
};

export const skill = {
	//嗔孙尚香
	sxrmjiaozong: {
		audio: 2,
		trigger: {
			player: "phaseZhunbeiBegin",
			target: "useCardToTargeted",
		},
		filter(event, player) {
			if (event.name !== "phaseZhunbei" && event.card.name !== "sha") {
				return false;
			}
			return player.canMoveCard(null, true);
		},
		direct: true,
		async content(event, trigger, player) {
			let result = await player.moveCard(get.prompt2(event.name)).set("nojudge", true).set("logSkill", event.name).forResult();
			if (!result?.bool) {
				return;
			}
			const targets = result.targets;
			const color = get.color(result.card);
			targets[1].addTempSkill(event.name + "_ban");
			targets[1].markAuto(event.name + "_ban", color);
		},
		subSkill: {
			ban: {
				charlotte: true,
				onremove: true,
				intro: {
					content(storage, player) {
						let str = "";
						if (storage?.length) {
							str = "本回合不能使用" + storage.map(i => get.translation(i)).join("、") + "牌且";
						}
						str += "受到的伤害+1";
						return str;
					},
				},
				mod: {
					cardEnabled(card, player) {
						if (player.getStorage("sxrmjiaozong_ban").includes(get.color(card))) {
							return false;
						}
					},
					cardSavable(card, player) {
						if (player.getStorage("sxrmjiaozong_ban").includes(get.color(card))) {
							return false;
						}
					},
				},
				trigger: { player: "damageBegin3" },
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					trigger.num++;
				},
			},
		},
	},
	sxrmfusui: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return game.hasPlayer(current => get.info("sxrmfusui").filterTarget(null, player, current));
		},
		filterTarget(card, player, target) {
			const skills = target.getSkills(null, false, false).filter(skill => {
				const list = get.skillCategoriesOf(skill, target);
				return !list.length;
			});
			return target !== player && target.hasSex("male") && skills.length > 0;
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			player.awakenSkill(event.name);
			const skills = target.getSkills(null, false, false).filter(skill => {
				const list = get.skillCategoriesOf(skill, target);
				return !list.length;
			});
			if (!skills.length) {
				return;
			}
			const result = await player
				.chooseButton({
					createDialog: [`妇随：令${get.translation(target)}失去其中一个技能`, [skills, "skill"]],
					forced: true,
				})
				.forResult();
			if (!result?.links?.length) {
				return;
			}
			const skill = result.links[0];
			await target.removeSkills(skill);
			for (const current of [player, target]) {
				current.setStorage("sxrmbiyi_skill", [skill], true);
				await current.changeSkills(["sxrmbiyi"], []).set("$handle", (player, addSkills, removeSkills) => {
					if (addSkills.length) {
						player.addSkillLog(addSkills);
						// 单独处理因【妇随】失去的技能init，（不失去【比翼】情况再次【妇随】，如【中流】刷新，是不会二次触发init的，详见player.addSkill）
						if (addSkills.includes("sxrmbiyi")) {
							lib.skill.sxrmbiyi.init(player, "sxrmbiyi");
						}
					}
				});
				current.addTempSkill(event.name + "_muteki", "roundStart");
			}
		},
		limited: true,
		derivation: "sxrmbiyi",
		ai: {
			order: 7,
			result: { target: 1 },
		},
		subSkill: {
			muteki: {
				audio: "sxrmfusui",
				charlotte: true,
				mark: true,
				marktext: "随",
				intro: { content: "防止本轮受到的伤害" },
				trigger: { player: "damageBegin4" },
				forced: true,
				async content(event, trigger, player) {
					trigger.cancel();
				},
				ai: {
					nofire: true,
					nothunder: true,
					nodamage: true,
					effect: {
						target(card, player, target, current) {
							if (get.tag(card, "damage")) {
								return [0, 0];
							}
						},
					},
				},
			},
		},
	},
	sxrmbiyi: {
		audio: 2,
		mark: true,
		marktext: "☯",
		init(player, skill) {
			player.removeAdditionalSkill(skill);
			const skills = !player.storage[skill] ? player.getStorage("sxrmbiyi_skill") : ["xiaoji"];
			if (skills.length) {
				player.addAdditionalSkill(skill, skills);
			}
		},
		onremove(player, skill) {
			player.removeAdditionalSkill(skill);
			delete player.storage.sxrmbiyi_skill;
		},
		// 由于转换有特殊效果，需要像新杀大谋武将一样采用函数形式
		zhuanhuanji(player, skill) {
			player.storage[skill] = !player.storage[skill];
			player.removeAdditionalSkill(skill);
			const skills = !player.storage[skill] ? player.getStorage("sxrmbiyi_skill") : ["xiaoji"];
			if (skills.length) {
				player.addAdditionalSkill(skill, skills);
			}
		},
		intro: {
			content(storage, player) {
				if (!storage) {
					const skills = player.getStorage("sxrmbiyi_skill");
					if (skills.length) {
						return `当前状态：阳（${skills.map(skill => get.poptip(skill)).join("、")}）`;
					}
					return `当前状态：阳（${skills.length ? `${skills.map(skill => get.poptip(skill)).join("、")}` : "无技能"}）`;
				} else {
					return `当前状态：阴（${get.poptip("xiaoji")}）`;
				}
			},
		},
		trigger: { player: ["useSkill", "logSkillBegin"] },
		filter(event, player) {
			const skill = get.sourceSkillFor(event);
			if (!skill) {
				return false;
			}
			const info = get.info(skill);
			if (info?.charlotte) {
				return false;
			}
			const skills = !player.storage.sxrmbiyi ? player.getStorage("sxrmbiyi_skill") : ["xiaoji"];
			return skills.includes(skill);
		},
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			player.changeZhuanhuanji(event.name);
		},
		derivation: "xiaoji",
		ai: { combo: "sxrmfusui" },
	},
};

export const translate = {
	sxrm_sunshangxiang: "嗔孙尚香",
	sxrm_sunshangxiang_prefix: "嗔",
	sxrmjiaozong: "骄纵",
	sxrmjiaozong_info: "准备阶段或当你成为【杀】的目标后，你可以移动场上一张装备牌，以此法装备区被置入牌的角色本回合不能使用与之颜色相同的牌且受到的伤害+1。",
	sxrmfusui: "妇随",
	sxrmfusui_info: `限定技，出牌阶段，你可以选择一名其他男性角色的一个非标签技能，你令其失去此技能，然后你与其获得${get.poptip("sxrmbiyi")}并防止你们本轮受到的伤害。`,
	sxrmbiyi: "比翼",
	sxrmbiyi_info: `转换技，你视为拥有：阳：因${get.poptip("sxrmfusui")}失去的技能；阴：${get.poptip("xiaoji")}。当你发动当前分支的对应技能时，切换本技能状态。`,
};

export const dynamicTranslate = {
	sxrmbiyi(player, skill) {
		const storage = player.storage[skill];
		const skills = player.getStorage("sxrmbiyi_skill");
		let yang = skills.length ? `${skills.map(skill => get.poptip(skill)).join("、")}` : "无技能",
			yin = `${get.poptip("xiaoji")}`;
		if (storage) {
			yin = `<span class='bluetext'>${yin}</span>`;
		} else {
			yang = `<span class='firetext'>${yang}</span>`;
		}
		let start = "转换技，你视为拥有：",
			end = "。当你发动当前分支的对应技能时，切换本技能状态。";
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
};

export const characterTitle = {
	sxrm_sunshangxiang: "生死相随",
};

export const rank = "ap";

export const rarity = "legend";
