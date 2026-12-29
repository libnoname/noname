import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ty_anyingx: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["tyliupo", "tyzhuiling", "tyxihun", "tyxianqi", "tyfansheng"],
		names: "null|null",
		img: "image/character/ty_anying.jpg",
	},
};

export const skill = {
	//桃园挽歌
	//铠甲合体
	_taoyuanwange: {
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		filter(event, player) {
			if (event.name === "phase" && game.phaseNumber !== 0) {
				return false;
			}
			return Object.keys(lib.skill._taoyuanwange.getEquip).some(name => get.nameList(player).includes(name));
		},
		direct: true,
		getEquip: {
			ty_liubei: ["dilu", "ty_feilongduofeng"],
			ty_luxun: ["shangfangbaojian"],
			ty_sunquan: ["qingmingjian"],
		},
		getAudio: {
			ty_liubei: "jizhao2",
			ty_luxun: "nzry_cuike2",
			ty_sunquan: "sbzhiheng2",
		},
		async content(event, trigger, player) {
			const list = get.nameList(player);
			const info = lib.skill._taoyuanwange;
			const names = Object.keys(info.getEquip);
			for (const name of names) {
				if (list.includes(name)) {
					const equips = [];
					for (const card of info.getEquip[name]) {
						const cardx = get.cardPile(cardx => cardx.name === card && player.canEquip(cardx));
						if (cardx) {
							equips.push(cardx);
						}
					}
					if (equips.length) {
						game.broadcastAll(audio => {
							if (lib.config.background_speak) {
								game.playAudio("skill", audio);
							}
						}, info.getAudio[name]);
						player.$gain2(equips);
						await player.equip(equips);
					}
				}
			}
		},
	},
	//刺客×4
	//孩子们，我分身了
	tyliupo: {
		mark: true,
		zhuanhuanji: true,
		marktext: "☯",
		intro: {
			content(storage, player, skill) {
				if (storage) {
					return "回合开始时，你可令本轮所有所有即将造成的伤害均视为体力流失";
				}
				return "回合开始时，你可令所有角色不能使用【桃】";
			},
		},
		trigger: {
			player: "phaseBegin",
		},
		logTarget: () => game.players,
		async content(event, trigger, player) {
			player.changeZhuanhuanji(event.name);
			const skill = `${event.name}_${player.storage[event.name] ? "wansha" : "jueqing"}`;
			for (const i of game.players) {
				i.addTempSkill(skill, "roundStart");
			}
		},
		subSkill: {
			wansha: {
				charlotte: true,
				mod: {
					cardSavable(card, player) {
						if (card.name === "tao") {
							return false;
						}
					},
					cardEnabled(card, player) {
						if (card.name === "tao") {
							return false;
						}
					},
				},
				mark: true,
				marktext: '<span style="text-decoration: line-through;">桃</span>',
				intro: {
					content: "不能使用桃",
				},
			},
			jueqing: {
				trigger: { player: "damageBefore" },
				forced: true,
				charlotte: true,
				async content(event, trigger, player) {
					trigger.cancel();
					trigger.player.loseHp(trigger.num);
				},
				ai: {
					jueqing: true,
				},
				mark: true,
				marktext: '<span style="text-decoration: line-through;">伤</span>',
				intro: {
					content: "造成伤害改为失去体力",
				},
			},
		},
	},
	tyzhuiling: {
		trigger: {
			global: "loseHpEnd",
		},
		filter(event, player) {
			return player.countMark("tyzhuiling") < 3 && event.num > 0;
		},
		forced: true,
		logTarget: "player",
		async content(event, trigger, player) {
			const num = Math.min(3 - player.countMark(event.name), trigger.num);
			player.addMark(event.name, num);
		},
		marktext: "魂",
		intro: {
			name: "魂",
			content: "mark",
		},
		mod: {
			cardUsableTarget(card, player, target) {
				if (!target.countCards("h")) {
					return Infinity;
				}
			},
			targetInRange(card, player, target) {
				if (!target.countCards("h")) {
					return true;
				}
			},
		},
	},
	tyxihun: {
		trigger: { global: "roundEnd" },
		forced: true,
		async content(event, trigger, player) {
			for (const target of game.players) {
				if (target === player) {
					continue;
				}
				const result = await target
					.chooseToDiscard(2, "h", "弃置两张手牌，或点取消失去1点体力")
					.set("ai", card => {
						const player = get.player();
						if (get.effect(player, { name: "losehp" }, player, player) > 0) {
							return 0;
						}
						return 6 - get.value(card);
					})
					.forResult();
				if (!result.bool) {
					await target.loseHp();
				}
			}
			if (!player.hasMark("tyzhuiling")) {
				return;
			}
			const list = [];
			for (let i = 1; i <= player.countMark("tyzhuiling"); i++) {
				list.push(get.cnNumber(i, true));
			}
			const result = await player
				.chooseControl(list)
				.set("prompt", "吸魂：选择要移去的“魂”数")
				.set("ai", () => {
					const player = get.player();
					return get.cnNumber(Math.max(1, Math.min(player.countMark("tyzhuiling"), player.getDamagedHp())), true);
				})
				.forResult();
			const num = result.index + 1;
			player.removeMark("tyzhuiling", num);
			if (player.isDamaged()) {
				await player.recover(num);
			}
		},
	},
	tyxianqi: {
		global: "tyxianqi_damage",
		subSkill: {
			damage: {
				enable: "phaseUse",
				usable: 1,
				prompt: "弃置两张牌或对自身造成1点伤害，然后令有【献气】的其他角色受到1点伤害",
				filterCard: true,
				position: "he",
				selectCard: [0, 2],
				filter(event, player) {
					return game.hasPlayer(current => current.hasSkill("tyxianqi") && current !== player);
				},
				filterTarget(card, player, target) {
					if (ui.selected.cards?.length === 1) {
						return false;
					}
					return target.hasSkill("tyxianqi") && target !== player;
				},
				selectTarget() {
					if (ui.selected.cards?.length === 1) {
						return 114514;
					}
					return -1;
				},
				chessForceAll: true,
				check(card) {
					const player = get.player();
					if (get.damageEffect(player, player, player) > 0) {
						return 0;
					}
					return 8 - get.value(card);
				},
				complexTarget: true,
				async contentBefore(event, trigger, player) {
					if (!event.cards || !event.cards.length) {
						await player.damage();
					}
				},
				async content(event, trigger, player) {
					await event.target.damage();
				},
				ai: {
					order: 6,
					result: {
						player(player, target) {
							if (ui.selected.cards.length) {
								return 0;
							}
							if (player.hp >= target.hp) {
								return -0.9;
							}
							if (player.hp <= 2) {
								return -10;
							}
							return -2;
						},
						target(player, target) {
							if (!ui.selected.cards.length) {
								if (player.hp < 2) {
									return 0;
								}
								if (player.hp === 2 && target.hp >= 2) {
									return 0;
								}
								if (target.hp > player.hp) {
									return 0;
								}
							}
							return get.damageEffect(target, player);
						},
					},
				},
			},
		},
	},
	tyfansheng: {
		trigger: {
			player: "dying",
		},
		filter(event, player) {
			return game.getAllGlobalHistory("everything", evt => evt.name === "dying" && evt.player === player).indexOf(event) === 0;
		},
		forced: true,
		skillAnimation: true,
		animationColor: "metal",
		async content(event, trigger, player) {
			await player.recoverTo(1);
			for (const target of game.players) {
				if (target === player) {
					continue;
				}
				const list = [];
				if (target.countCards("h")) {
					list.push("手牌区");
				}
				if (target.countCards("e")) {
					list.push("装备区");
				}
				if (list.length === 0) {
					continue;
				}
				let result;
				if (list.length === 1) {
					result = { control: list[0] };
				} else {
					result = await target
						.chooseControl(list)
						.set("prompt", "返生：弃置一个区域的所有牌")
						.set("ai", () => [0, 1].randomGet())
						.forResult();
				}
				const pos = result.control === "手牌区" ? "h" : "e";
				const cards = target.getCards(pos);
				if (cards.length) {
					await target.discard(cards);
				}
			}
		},
	},
};

export const translate = {
	ty_anyingx: "暗影",
	tyliupo: "流魄",
	tyliupo_info: "转换技，回合开始时，你令本轮：阳：所有角色不能使用【桃】；阴：所有即将造成的伤害均视为体力流失。",
	tyzhuiling: "追灵",
	tyzhuiling_info: "锁定技，当一名角色失去体力后，你获得等量的“魂”（你至多拥有3枚“魂”）；你对没有手牌的角色使用牌无距离和次数限制。",
	tyxihun: "吸魂",
	tyxihun_info: "锁定技，每轮结束时，所有其他角色失去1点体力或弃置两张手牌。然后你弃置至多3枚“魂”并回复等量体力。",
	tyxianqi: "献气",
	tyxianqi_info: "其他角色的出牌阶段限一次，其可以对自身造成1点伤害或弃置两张手牌，若如此做，你受到1点伤害。",
	tyfansheng: "返生",
	tyfansheng_info: "锁定技，你首次进入濒死状态时，你回复体力至1点，然后令所有其他角色依次选择一项：1：弃置所有手牌；2：弃置装备区里的所有牌。",
};

export const dynamicTranslate = {
	tyliupo(player) {
		const bool = player.storage.tyliupo;
		let yang = "所有角色不能使用【桃】",
			yin = "所有即将造成的伤害均视为体力流失";
		if (bool) {
			yin = `<span class='bluetext'>${yin}</span>`;
		} else {
			yang = `<span class='firetext'>${yang}</span>`;
		}
		let start = "转换技，回合开始时，你令本轮：",
			end = "。";
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
};

export const characterTitle = {
	ty_anyingx: "黑影射沙",
};

export const characterIntro = {
	ty_anyingx: "刘备率蜀汉雄狮伐吴，途经诸乡。沿途黎庶咸感其仁德之召，箪食壶浆，夹道以迎。刘备屯军修整之际，亦不缀微服私访，察民情、恤疾苦，每以温语慰问，布施恩泽于四方。一日夜阑人静，玄德公自外回营，行至幽深之处，忽逢数名刺客，皆头戴乌鹊之冠，身披轻捷之裳。骤然暴起，意图行刺。虽侍卫忠勇奋激，终因寡不敌众，难以抵挡。玄德公亦年岁已高，此刻难以匹敌。",
};

export const rank = "a";

export const rarity = "epic";
