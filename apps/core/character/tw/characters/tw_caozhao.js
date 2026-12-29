import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_caozhao: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["twfuzuan", "twchongqi", "twfeifu"],
	},
};

export const skill = {
	//曹肇
	twfuzuan: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return game.hasPlayer(current => {
				return (
					current.getSkills(null, false, false).filter(i => {
						return get.is.zhuanhuanji(i, current);
					}).length > 0
				);
			});
		},
		filterTarget(card, player, target) {
			return (
				target.getSkills(null, false, false).filter(i => {
					return get.is.zhuanhuanji(i, target);
				}).length > 0
			);
		},
		async content(event, trigger, player) {
			const { target } = event;
			const list = target.getSkills(null, false, false).filter(i => {
				return get.is.zhuanhuanji(i, target);
			});
			let control;
			if (list.length === 1) {
				control = list[0];
			} else {
				const result = await player
					.chooseControl({
						controls: list,
						prompt: `选择变更${get.translation(target)}一个技能的状态`,
						choice: list.includes("twfeifu") ? "twfeifu" : 0,
						ai: () => _status.event.choice,
					})
					.forResult();
				control = result.control;
			}
			target.changeZhuanhuanji(control);
			target.popup(control, "wood");
			game.log(target, "的", `#g【${get.translation(control)}】`, "发生了状态变更");
			await game.delayx();
		},
		ai: {
			order: 8,
			result: {
				target(player, target) {
					if (!target.hasSkill("twfeifu")) {
						return 0;
					}
					return target.storage.twfeifu ? -1 : 1;
				},
			},
		},
		group: "twfuzuan_damage",
		subSkill: {
			damage: {
				audio: "twfuzuan",
				trigger: {
					player: "damageEnd",
					source: "damageSource",
				},
				filter(event, player) {
					return game.hasPlayer(current => {
						return (
							current.getSkills(null, false, false).filter(i => {
								return get.is.zhuanhuanji(i, current);
							}).length > 0
						);
					});
				},
				async cost(event, trigger, player) {
					event.result = await player
						.chooseTarget({
							prompt: get.prompt(event.skill),
							prompt2: "变更一名角色的一个转换技的状态",
							filterTarget: lib.skill.twfuzuan.filterTarget,
							ai: target => get.effect(target, "twfuzuan", player, player),
						})
						.forResult();
				},
				async content(event, trigger, player) {
					const [target] = event.targets;
					const next = game.createEvent("twfuzuan");
					next.player = player;
					next.target = target;
					next.setContent(lib.skill.twfuzuan.content);
					await next;
				},
			},
		},
	},
	twchongqi: {
		audio: 2,
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		forced: true,
		filter(event, player) {
			return event.name !== "phase" || game.phaseNumber === 0;
		},
		logTarget: () => game.filterPlayer().sortBySeat(),
		async content(event, trigger, player) {
			for (const current of game.filterPlayer().sortBySeat()) {
				await current.addSkills("twfeifu");
			}
			//game.log(player,'令所有其他角色获得了技能','#g【非服】')
			await game.delayx();
			const result = await player
				.chooseTarget({
					prompt: "是否减1点体力上限，并令一名其他角色获得技能【复纂】？",
					filterTarget: lib.filter.notMe,
					ai(target) {
						if (player.hasUnknown() && !target.isZhu) {
							return 0;
						}
						if (player.getEnemies().includes(target)) {
							return 0;
						}
						return get.attitude(player, target);
					},
				})
				.forResult();
			if (!result.bool) {
				return;
			}

			await player.loseMaxHp();
			const target = result.targets[0];
			player.line(target, "fire");
			await target.addSkills("twfuzuan");
			await game.delayx();
		},
		derivation: ["twfeifu", "twfuzuan"],
	},
	twfeifu: {
		audio: 2,
		trigger: {
			player: "useCardToPlayered",
			target: "useCardToTargeted",
		},
		zhuanhuanji: true,
		forced: true,
		mark: true,
		marktext: "☯",
		intro: {
			content(storage, player) {
				return `${storage ? "当你使用【杀】指定唯一目标后" : "当你成为【杀】的唯一目标后"}目标角色须交给使用者一张牌。若此牌为装备牌，则使用者可使用此牌。`;
			},
		},
		filter(event, player, name) {
			return event.card.name === "sha" && event.targets.length === 1 && event.player.isIn() && event.target.hasCards("he") && (name === "useCardToPlayered") === Boolean(player.storage.twfeifu);
		},
		logTarget(event, player) {
			return player.storage.twfeifu ? event.target : event.player;
		},
		async content(event, trigger, player) {
			player.changeZhuanhuanji("twfeifu");
			const result = await trigger.target
				.chooseCard({
					position: "he",
					forced: true,
					prompt: `非服：交给${get.translation(trigger.player)}一张牌`,
					prompt2: "若选择装备牌，则其可以使用此牌",
				})
				.forResult();
			if (!result.bool) {
				return;
			}

			const card = result.cards[0];
			await trigger.target.give(card, trigger.player);
			const target = trigger.player;
			if (target.getCards("h").includes(card) && get.type(card, null, target) === "equip" && target.hasUseTarget(card)) {
				await target.chooseUseTarget({
					card,
					nopopup: true,
				});
			}
		},
	},
};

export const translate = {
	tw_caozhao: "曹肇",
	twfuzuan: "复纂",
	twfuzuan_info: "出牌阶段限一次/当你受到伤害后/当你对其他角色造成伤害后，你可选择一名拥有转换技的角色，变更其的一个转换技的状态。",
	twchongqi: "宠齐",
	twchongqi_info: `锁定技，游戏开始时，你令所有角色获得${get.poptip("twfeifu")}。然后你可减1点体力上限，令一名其他角色获得${get.poptip("twfuzuan")}。`,
	twfeifu: "非服",
	twfeifu_info: "锁定技，转换技。阳：当你成为【杀】的唯一目标后；阴：当你使用【杀】指定唯一目标后；目标角色须交给使用者一张牌。若此牌为装备牌，则使用者可使用此牌。",
	"#twfuzuan1": "望陛下听臣忠言，勿信资等无知之论。",
	"#twfuzuan2": "前朝王莽之乱，可为今事之鉴。",
	"#twchongqi1": "吾既身承宠遇，敢不为君分忧？",
	"#twchongqi2": "臣得君上垂青，已是此生之幸。",
	"#tw_caozhao:die": "虽极荣宠，亦有尽时……",
	"#twfeifu1": "此亦久矣，其能复几！",
	"#twfeifu2": "以侯归第？终败于其！",
};

export const dynamicTranslate = {
	twfeifu(player) {
		const bool = player.storage.twfeifu;
		let yang = "当你成为【杀】的唯一目标后",
			yin = "当你使用【杀】指定唯一目标后";
		if (bool) {
			yin = `<span class='bluetext'>${yin}</span>`;
		} else {
			yang = `<span class='firetext'>${yang}</span>`;
		}
		let start = "锁定技，转换技。",
			end = "，目标角色须交给使用者一张牌。若此牌为装备牌，则使用者可使用此牌。";
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
};

export const characterTitle = {
	tw_caozhao: "宛童啖桃",
};

export const rank = "ap";

export const rarity = "legend";
