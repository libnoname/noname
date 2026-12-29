import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	eu_kaisa: {
		sex: "male",
		group: "western",
		hp: 4,
		skills: ["eu_ducai", "eu_zhitong", "eu_jiquan"],
		isZhugong: true,
		names: "尤利乌斯|盖乌斯",
	},
};

export const skill = {
	//欧陆凯撒
	eu_ducai: {
		init(player, skill) {
			if (_status?.currentPhase !== player) {
				return;
			}
			const targets = game.filterPlayer(current => current !== player);
			for (const target of targets) {
				target.addTempSkill(`${skill}_block`);
			}
		},
		onremove(player, skill) {
			if (_status?.currentPhase !== player) {
				return;
			}
			const targets = game.filterPlayer(current => current !== player);
			for (const target of targets) {
				target.removeSkill(`${skill}_block`);
			}
		},
		trigger: {
			player: "phaseBeginStart",
		},
		persevereSkill: true,
		forced: true,
		firstDo: true,
		priority: Infinity,
		async content(event, trigger, player) {
			get.info(event.name).init(player, event.name);
		},
		mod: {
			targetInRange(card, player) {
				if (player === _status.currentPhase) {
					return true;
				}
			},
			cardUsable(card, player) {
				if (player === _status.currentPhase) {
					return Infinity;
				}
			},
		},
		subSkill: {
			block: {
				inherit: "baiban",
				intro: {
					content(storage, player, skill) {
						let str = "<li>不能使用牌";
						const list = player.getSkills(null, false, false).filter(i => lib.skill.baiban.skillBlocker(i, player));
						if (list.length) {
							str += `<br><li>${get.translation(list)}失效`;
						}
						return str;
					},
				},
				mod: {
					cardEnabled(card) {
						return false;
					},
					cardSavable(card) {
						return false;
					},
				},
			},
		},
	},
	eu_zhitong: {
		mark: true,
		zhuanhuanji: true,
		marktext: "☯",
		intro: {
			content(storage, player, skill) {
				if (storage) {
					return "转换技，当你使用牌时，若目标包含其他角色，你依次获得这些角色装备区的所有牌并对其造成1点伤害。";
				}
				return "转换技，当你使用牌时，若目标包含自己，摸两张牌且回复1点体力。";
			},
		},
		trigger: {
			player: "useCard",
		},
		filter(event, player) {
			if (!event?.targets?.length) {
				return false;
			}
			const bool = player.storage?.eu_zhitong;
			return (bool && event.targets.some(current => current !== player)) || (!bool && event.targets.includes(player));
		},
		check(event, player) {
			if (!player.storage?.eu_zhitong) {
				return true;
			}
			return event.targets.filter(target => target !== player).reduce((eff, target) => eff + get.damageEffect(target, player, player), 0) > 0;
		},
		async content(event, trigger, player) {
			player.changeZhuanhuanji(event.name);
			if (player.storage?.eu_zhitong) {
				await player.draw(2);
				await player.recover();
			} else {
				const targets = trigger.targets.filter(current => current !== player).sortBySeat();
				for (const target of targets) {
					const cards = target.getGainableCards(player, "e");
					if (cards.length) {
						await player.gain(cards, target, "give", "bySelf");
					}
					await target.damage();
				}
			}
		},
	},
	eu_jiquan: {
		trigger: {
			global: "phaseBegin",
		},
		zhuSkill: true,
		forced: true,
		filter(event, player) {
			return event.player?.group === "western" && event.player?.isIn();
		},
		async content(event, trigger, player) {
			await player.recover();
			await player.draw();
		},
	},
};

export const translate = {
	eu_kaisa: "欧陆凯撒",
	eu_kaisa_prefix: "欧陆",
	eu_ducai: "独裁",
	eu_ducai_info: `${get.poptip("rule_chihengji")}，你的回合内使用牌无距离次数限制，其他角色不能使用牌且所有技能失效。`,
	eu_zhitong: "治统",
	eu_zhitong_info: "转换技，当你使用牌时，若目标包含，阳：自己，摸两张牌且回复1点体力；阴：其他角色，你获得其装备区所有牌并对其造成1点伤害。",
	eu_jiquan: "集权",
	eu_jiquan_info: "主公技，锁定技，西势力角色的回合开始时，你回复1点体力并摸一张牌。",
};

export const dynamicTranslate = {
	eu_zhitong(player) {
		const bool = player.storage.eu_zhitong;
		let yang = "自己，摸两张牌且回复1点体力",
			yin = "其他角色，你获得其装备区所有牌并对其造成1点伤害";
		if (bool) {
			yin = `<span class='bluetext'>${yin}</span>`;
		} else {
			yang = `<span class='firetext'>${yang}</span>`;
		}
		let start = "转换技，当你使用牌时，若目标包含，",
			end = "。";
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
};

export const characterTitle = {
	eu_kaisa: "无冕之皇",
};

export const rank = "ap";

export const rarity = "legend";
