import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	hm_shen_huangfusong: {
		sex: "male",
		group: "shen",
		hp: 4,
		skills: ["hm_shice", "hm_podai"],
		names: "皇甫|嵩",
	},
};

export const skill = {
	//神皇甫嵩---配音来自b站up主孤独妙妙
	hm_shice: {
		audio: 2,
		zhuanhuanji: true,
		mark: true,
		marktext: "☯",
		intro: {
			content(storage, player, skill) {
				if (!storage) {
					return "当你受到属性伤害时，若你的技能数不大于伤害来源，你可以防止此伤害并视为使用一张【火攻】。";
				}
				return "当你不因此技能使用牌指定唯一目标后，你可以令其弃置装备区任意张牌，然后此牌额外结算X次（X为其装备区的牌数）。";
			},
		},
		trigger: { player: ["damageBegin4", "useCardToPlayered"] },
		filter(event, player) {
			const storage = player.storage.hm_shice;
			if (!storage && event.name === "damage") {
				const { source } = event;
				if (!source) {
					return false;
				}
				return event.hasNature() && lib.skill.jsrgjuxia.countSkill(source) >= lib.skill.jsrgjuxia.countSkill(player);
			} else if (storage && event.name === "useCardToPlayered") {
				return event.getParent(3).name !== "hm_shice" && event.targets?.length === 1 && event.targets[0].countCards("e");
			}
			return false;
		},
		async cost(event, trigger, player) {
			const { source, target, card, nature } = trigger;
			if (trigger.name === "damage") {
				event.result = await player
					.chooseBool(get.prompt(event.skill), "防止此伤害并视为使用一张【火攻】")
					.set("choice", get.damageEffect(player, source, player, nature) < 0)
					.forResult();
			} else {
				const { bool } = await player
					.chooseBool(get.prompt(event.skill, target), "令其弃置装备区任意张牌，然后此牌额外结算X次（X为其装备区的牌数）")
					.set("choice", get.effect(target, card, player, player) > 0)
					.forResult();
				event.result = {
					bool: bool,
					targets: [target],
				};
			}
		},
		async content(event, trigger, player) {
			player.changeZhuanhuanji(event.name);
			if (trigger.name === "damage") {
				trigger.cancel();
				const huogong = get.autoViewAs({ name: "huogong", isCard: true });
				if (player.hasUseTarget(huogong)) {
					await player.chooseUseTarget(huogong, true);
				}
			} else {
				const { target, card } = trigger;
				if (target.countCards("e")) {
					await target
						.chooseToDiscard("e", [1, Infinity], `弃置装备区任意张牌，然后${get.translation(card)}额外结算X次（X为你装备区的牌数）`, "allowChooseAll")
						.set("ai", card => {
							if (get.event().goon) {
								return 0;
							}
							return 7 - get.value(card);
						})
						.set("goon", get.effect(target, card, player, target) > 0);
				}
				const num = target.countCards("e");
				if (!num) {
					return;
				}
				trigger.getParent().effectCount += num;
				game.log(card, `额外结算${num}次`);
			}
		},
	},
	//看不懂，破怠了
	hm_podai: {
		audio: 2,
		trigger: { global: ["phaseBegin", "phaseEnd"] },
		filter(event, player) {
			const storage = player.getStorage("hm_podai_round");
			if (!event.player.isIn() || storage.length > 1) {
				return false;
			}
			return !storage.includes("draw") || (!storage.includes("disable") && lib.skill.hm_podai.getSkills(event.player).length);
		},
		infoTranslationIncludesString(skill, list, player) {
			const text = get.skillInfoTranslation(skill, player);
			return list.some(key => text.includes(key));
		},
		derivation: "hm_podai_faq",
		getSkills(player) {
			return player.getSkills(null, false, true).filter(skill => {
				const info = get.info(skill);
				//无人生还
				const list = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"]
					.concat(["零", "一", "二", "两", "三", "四", "五", "六", "七", "八", "九", "十"])
					.concat(["壹", "贰", "叁", "肆", "伍", "陆", "柒", "捌", "玖", "拾", "佰", "仟", "万", "亿"])
					.concat(get.cardTranslation(c => get.type(c) === "basic"));
				if (!info || info.charlotte || info.persevereSkill) {
					return false;
				}
				return lib.skill.hm_podai.infoTranslationIncludesString(skill, list, player);
			});
		},
		async cost(event, trigger, player) {
			const { player: target } = trigger;
			const storage = player.getStorage("hm_podai_round");
			const name = get.translation(target);
			const dialog = [
				"请选择一项",
				[
					[
						["disable", `令${name}描述中含有基本牌名或数字的一个技能失效`],
						["draw", `令${name}摸三张牌，然后对其造成1点火焰伤害。`],
					],
					"textbutton",
				],
			];
			const next = player.chooseButton(dialog);
			next.set("ai", button => {
				const { player, target } = get.event();
				const { link } = button;
				if (link === "disable") {
					return -(get.threaten(target, player) * get.attitude(player, target));
				}
				if (
					get.attitude(player, target) > 0 &&
					(target.hasSkillTag("nofire") ||
						target.hasSkillTag("nodamage", null, {
							source: player,
							natures: ["fire"],
						}))
				) {
					return 1;
				}
				return get.damageEffect(target, player, player, "fire") + get.effect(target, { name: "draw" }, player, player) * 3;
			});
			next.set("filterButton", button => {
				const { player, target, storage } = get.event();
				const { link } = button;
				if (storage.includes(link)) {
					return false;
				}
				const skill = lib.skill.hm_podai.getSkills(target);
				return link !== "disable" || skill.length;
			});
			next.set("target", target);
			next.set("storage", storage);
			const result = await next.forResult();
			event.result = {
				bool: result.bool,
				cost_data: result.links?.[0],
			};
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const { cost_data } = event;
			const { player: target } = trigger;
			player.addTempSkill("hm_podai_round", "roundStart");
			player.markAuto("hm_podai_round", [cost_data]);
			if (cost_data === "disable") {
				const list = lib.skill.hm_podai.getSkills(target);
				if (!list.length) {
					return;
				}
				const next = player.chooseButton([`令${get.translation(target)}的一个技能失效`, [list, "skill"]], true);
				const result = await next.forResult();
				if (result.bool) {
					target.addSkill("hm_podai_sb");
					target.markAuto("hm_podai_sb", [result.links[0]]);
				}
			} else if (cost_data === "draw") {
				await target.draw(3);
				await target.damage("fire", player);
			}
		},
		subSkill: {
			round: {
				charlotte: true,
				onremove: true,
			},
			sb: {
				init(player, skill) {
					player.storage[skill] = [];
					player.addSkillBlocker(skill);
				},
				onremove(player, skill) {
					player.removeSkillBlocker(skill);
				},
				charlotte: true,
				skillBlocker(skill, player) {
					return player.getStorage("hm_podai_sb").includes(skill);
				},
				mark: true,
				intro: {
					content(storage, player, skill) {
						const list = player.getSkills(null, false, false).filter(i => lib.skill.hm_podai_sb.skillBlocker(i, player));
						if (list.length) {
							return `失效技能：${get.translation(list)}`;
						}
						return "无失效技能";
					},
				},
			},
		},
	},
};

export const translate = {
	hm_shen_huangfusong: "汉末神皇甫嵩",
	hm_shen_huangfusong_prefix: "汉末神",
	hm_shice: "势策",
	hm_shice_info: "转换技，阳：当你受到属性伤害时，若你的技能数不大于伤害来源，你可以防止此伤害并视为使用一张【火攻】；阴：当你不因此技能使用牌指定唯一目标后，你可以令其弃置装备区任意张牌，然后此牌额外结算X次（X为其装备区的牌数）。",
	hm_podai: "破怠",
	hm_podai_info: "每轮各限一次，一名角色的回合开始或结束时，你可以选择一项：1.令其描述中含有基本牌名或数字的一个技能失效；2.令其摸三张牌，然后对其造成1点火焰伤害。",
	hm_podai_faq: "关于破怠",
	hm_podai_faq_info: "<br>技能能被破怠失效需要满足以下其中至少一个条件：<br>①技能描述中含有阿拉伯数字；<br>②技能描述中含有中文数字；<br>③含有基本牌名（包含未开启卡包）。",
};

export const dynamicTranslate = {
	hm_shice(player) {
		const bool = player.storage.hm_shice;
		let yang = "当你受到属性伤害时，若你的技能数不大于伤害来源，你可以防止此伤害并视为使用一张【火攻】",
			yin = "当你不因此技能使用牌指定唯一目标后，你可以令其弃置装备区任意张牌，然后此牌额外结算X次（X为其装备区的牌数）";
		if (bool) {
			yin = `<span class='bluetext'>${yin}</span>`;
		} else {
			yang = `<span class='firetext'>${yang}</span>`;
		}
		let start = "转换技，",
			end = "。";
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
};

export const characterTitle = {
	hm_shen_huangfusong: "厥功至伟",
};

export const rank = "s";

export const rarity = "legend";
