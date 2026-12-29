import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	clan_hanfu: {
		sex: "male",
		group: "qun",
		hp: 3,
		maxHp: 4,
		skills: ["clanheta", "clanyingxiang", "clanxumin"],
		clans: ["颍川韩氏"],
	},
};

export const skill = {
	//族韩馥
	clanheta: {
		audio: 2,
		trigger: {
			player: "phaseUseBegin",
		},
		filter(event, player) {
			return !player.isLinked();
		},
		async content(event, trigger, player) {
			await player.link(true);
			player.addTempSkill("clanheta_effect");
		},
		subSkill: {
			effect: {
				trigger: {
					player: "useCard1",
				},
				filter(event, player) {
					if (!player.isLinked() || ["equip", "delay"].includes(get.type(event.card))) {
						return false;
					}
					if (get.info(event.card)?.multitarget) {
						return false;
					}
					const targets = player
						.getHistory(
							"useCard",
							evt => {
								return evt?.targets?.length && evt != event;
							},
							event
						)
						.map(evt => evt.targets ?? [])
						.flat()
						.toUniqued();
					return targets.some(target => {
						if (event.targets?.includes(target)) {
							return true;
						}
						return lib.filter.targetEnabled2(event.card, player, target);
					});
				},
				charlotte: true,
				async cost(event, trigger, player) {
					const targets = player
						.getHistory(
							"useCard",
							evt => {
								return evt?.targets?.length && evt != trigger;
							},
							trigger
						)
						.map(evt => evt.targets ?? [])
						.flat()
						.toUniqued();
					event.result = await player
						.chooseTarget(
							(card, player, target) => {
								const { targetx, targety, cardx } = get.event();
								if (!targetx.includes(target)) {
									return false;
								}
								if (ui.selected.targets?.length) {
									const first = ui.selected.targets[0];
									if (targety.includes(first) !== targety.includes(target)) {
										return false;
									}
								}
								return targety.includes(target) || lib.filter.targetEnabled2(cardx, player, target);
							},
							[1, Infinity]
						)
						.set("targetx", targets)
						.set("targety", trigger.targets)
						.set("cardx", trigger.card)
						.set("complexTarget", true)
						.set("targetprompt", target => {
							const { targety } = get.event();
							return targety.includes(target) ? "取消目标" : "成为目标";
						})
						.set("prompt", get.translation(event.skill))
						.set("prompt2", "为此牌增加或减少任意个目标")
						.set("ai", target => {
							const { targety, cardx, player } = get.event(),
								eff = get.effect(target, cardx, player, player);
							if (targety.includes(target)) {
								return -eff * get.attitude(player, target);
							}
							return eff * get.attitude(player, target);
						})
						.forResult();
				},
				async content(event, trigger, player) {
					await player.link(false);
					const bool = trigger.targets.containsSome(...event.targets);
					trigger.targets[bool ? "removeArray" : "addArray"](event.targets);
					await game.delay();
				},
			},
		},
	},
	clanyingxiang: {
		audio: 3,
		trigger: {
			player: "phaseUseEnd",
		},
		filter(event, player) {
			return game.hasPlayer(current => player.canCompare(current));
		},
		async cost(event, trigger, player) {
			const list = get.inpileVCardList(info => {
				if (info[0] == "basic" && !info[3]) {
					return true;
				}
				if (info[0] != "trick") {
					return false;
				}
				const infox = lib.card[info[2]];
				if (infox.notarget || (info.selectTarget && infox.selectTarget != 1)) {
					return false;
				}
				return infox.type == "trick";
			});
			if (!list.length) {
				return;
			}
			const result = await player
				.chooseButtonTarget({
					createDialog: [get.prompt2(event.skill), [list, "vcard"]],
					filterTarget(card, player, target) {
						return player.canCompare(target);
					},
					ai1(button) {
						const card = player.getCards("h").maxBy(
							card => {
								return get.number(card);
							},
							card => card.name == button.link[2]
						);
						if (card) {
							return get.number(card);
						}
						return 0;
					},
					ai2(target) {
						return -get.attitude(get.player(), target);
					},
				})
				.forResult();
			if (result.bool) {
				event.result = {
					bool: true,
					targets: result.targets,
					cost_data: result.links[0][2],
				};
			}
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
				cost_data: name,
			} = event;
			game.log(player, "声明的牌名为", `#y${get.translation(name)}`);
			player.chat(get.translation(name));
			const result = await player.chooseToCompare(target).forResult();
			if (!result.tie) {
				const winner = result.bool ? player : target,
					card = new lib.element.VCard({ name: name, isCard: true });
				if (winner.hasUseTarget(card)) {
					await winner.chooseUseTarget(card, true);
				}
			}
			const cards = [result.player, result.target];
			if (cards.some(card => card.name == name)) {
				if (player.hasSkill("clanxumin", null, null, false) && !player.hasSkill("clanxumin")) {
					player.restoreSkill("clanxumin");
					game.log(player, "重置了", "【恤民】");
				}
			} else {
				if (cards.someInD("od")) {
					await player.gain(cards.filterInD("od"), "gain2");
				}
				const skills = player.getSkills(null, false, false).filter(skill => {
					let info = get.info(skill);
					if (!info || info.charlotte || get.skillInfoTranslation(skill, player).length == 0) {
						return false;
					}
					return true;
				});
				const result2 =
					skills.length > 1
						? await player
								.chooseButton(["迎乡：失去一个技能", [skills, "skill"]], true)
								.set("ai", button => {
									const { link } = button;
									const info = get.info(link);
									if (info?.ai?.neg || info?.ai?.halfneg) {
										return 3;
									}
									return ["clanyingxiang", "clanxumin"].indexOf(link) + 1;
								})
								.forResult()
						: {
								bool: true,
								links: skills,
							};
				if (result2?.bool && result2?.links?.length) {
					await player.removeSkills(result2.links);
				}
			}
		},
	},
	clanxumin: {
		audio: 2,
		audioname: ["clan_hanshao", "clan_hanrong", "clan_hanfu"],
		enable: "phaseUse",
		viewAs: { name: "wugu" },
		filterCard: true,
		filterTarget(card, player, target) {
			if (player == target) {
				return false;
			}
			return player.canUse(card, target);
		},
		selectTarget: [1, Infinity],
		check(card) {
			return 6 - get.value(card);
		},
		position: "he",
		limited: true,
		clanSkill: true,
		skillAnimation: true,
		animationColor: "soil",
		log: false,
		async precontent(event, trigger, player) {
			player.logSkill("clanxumin");
			player.awakenSkill("clanxumin");
		},
		ai: {
			order: 7,
			result: { target: 1 },
		},
	},
};

export const translate = {
	clanxumin: "恤民",
	clanxumin_info: "宗族技，限定技。你可以将一张牌当做【五谷丰登】对任意名其他角色使用。",
	clan_hanfu: "族韩馥",
	clan_hanfu_prefix: "族",
	clanheta: "和他",
	clanheta_info: "出牌阶段开始时，你可以进入连环状态。然后本回合你使用牌时，可以解除连环状态并为此牌增加或减少任意名目标（无距离限制，仅能选择本回合你此前对其使用过牌的角色）。",
	clanyingxiang: "迎乡",
	clanyingxiang_info: `出牌阶段结束时，你可以声明一张基本牌或单目标锦囊牌的牌名并拼点，赢的角色视为使用你声明的牌。若声明的牌名与任意拼点牌：牌名相同，你视为未发动${get.poptip("clanxumin")}；牌名均不同，你获得所有拼点牌并失去一个技能。`,
	"#clan_hanfu:die": "动则门生，行必故吏，此馥何主也。",
	"#clanheta1": "兵者不可为首，待他州发动再和之不迟。",
	"#clanheta2": "学从袁，职自董，当助袁氏乎？当助董氏乎？",
	"#clanyingxiang1": "颖川冲要，不捍大难，冀州虽鄙，堪留余谷。",
	"#clanyingxiang2": "西山冷冷，众卿莫怀守土依依。",
	"#clanyingxiang3": "遣骑迎乡人，则韩氏不来唯荀姓独往。",
	"#clanxumin_clan_hanfu1": "不恤袁门恩举，馥无以至今日，况牧一州之民乎？",
	"#clanxumin_clan_hanfu2": "民尽主兴袁氏，我又怎能不恤此民意？",
};

export const characterTitle = {
	clan_hanfu: "挈瓶之知",
};

export const rank = "b";

export const rarity = "rare";
