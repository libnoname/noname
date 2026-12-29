import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_sb_fazheng: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["dcsbzhenjian", "dcsbxixing"],
	},
};

export const skill = {
	//谋法正
	dcsbzhenjian: {
		audio: 2,
		trigger: { global: "roundStart" },
		filter(event, player) {
			return game.hasPlayer(current => current !== player);
		},
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			const list = get.inpileVCardList(info => {
				return info[0] === "trick";
			});
			if (!list.length || !game.hasPlayer(current => current !== player)) {
				return;
			}
			const result = await player
				.chooseButtonTarget({
					createDialog: [`###缜鉴###<div class='text center'>请选择一名其他角色和一个普通锦囊牌的牌名</div>`, [list, "vcard"]],
					filterTarget: lib.filter.notMe,
					forced: true,
					ai1(button) {
						return button.link[2] === "wanjian" ? 2 : Math.random();
					},
					ai2(target) {
						const player = get.player();
						return Math.max(0.1, get.attitude(player, target));
					},
				})
				.forResult();
			if (result?.bool) {
				const {
					targets: [target],
					links: [link],
				} = result;
				const skill = "dcsbzhenjian";
				player.addTip(skill, `缜鉴 ${get.translation(target)}`);
				player.setStorage(skill, [target, link[2]], true);
				player
					.when({ global: "roundStart" })
					.filter(evt => evt !== trigger)
					.step(async (event, trigger, player) => {
						player.setStorage(skill, null, true);
						player.removeTip(skill);
					});
			}
		},
		onremove(player, skill) {
			player.setStorage(skill, null, true);
			player.removeTip(skill);
		},
		marktext: "鉴",
		intro: {
			name: "缜鉴",
			mark(dialog, storage, player) {
				const list = player.getStorage("dcsbzhenjian");
				if (!list.length) {
					return "无信息";
				}
				if (player === game.me || player.isUnderControl()) {
					dialog.addSmall([[list[1]], "vcard"]);
					dialog.addText(`本轮${get.translation(list[0])}使用普通锦囊牌时，若不为${get.translation(list[1])}，你可为此牌增加或减少一个目标（目标数至少为1），否则你摸一张牌且【缜鉴】本回合失效`, false);
				} else {
					return `${get.translation(player)}本轮缜鉴了${get.translation(list[0])}`;
				}
			},
		},
		group: "dcsbzhenjian_sheyan",
		subSkill: {
			sheyan: {
				audio: "dcsbzhenjian",
				trigger: { global: "useCard" },
				filter(event, player) {
					const list = player.getStorage("dcsbzhenjian");
					if (!list.length || event.player !== list[0] || get.type(event.card) !== "trick") {
						return false;
					}
					if (event.card.name === list[1]) {
						return true;
					}
					if (!event.targets?.length) {
						return false;
					}
					return game.hasPlayer(current => {
						if (event.targets?.includes(current)) {
							return event.targets.length > 1;
						}
						return lib.filter.targetEnabled2(event.card, event.player, current);
					});
				},
				async cost(event, trigger, player) {
					const list = player.getStorage("dcsbzhenjian");
					if (trigger.card.name === list[1]) {
						event.result = { bool: true };
					} else {
						const targets = game.filterPlayer(current => {
							if (trigger.targets?.includes(current)) {
								if (trigger.targets.length > 1) {
									return true;
								}
							} else if (lib.filter.targetEnabled2(trigger.card, trigger.player, current)) {
								return true;
							}
							return false;
						});
						const next = player
							.chooseTarget(get.prompt(event.skill), `为${get.translation(trigger.card)}增加或减少一个目标（至少为1）`, (card, player, target) => {
								return get.event().targetx.includes(target);
							})
							.set("targetx", targets)
							.set("ai", target => {
								const player = get.player();
								const trigger = get.event().getTrigger();
								const eff = get.effect(target, trigger.card, trigger.player, player);
								if (trigger.targets.includes(target)) {
									return -eff;
								}
								return eff;
							});
						next.set(
							"targetprompt2",
							next.targetprompt2.concat([
								target => {
									if (!target.isIn() || !get.event().filterTarget(null, get.player(), target)) {
										return false;
									}
									const trigger = get.event().getTrigger();
									if (trigger.targets?.includes(target)) {
										return "减少目标";
									}
									return "增加目标";
								},
							])
						);
						event.result = await next.forResult();
					}
				},
				async content(event, trigger, player) {
					if (!event.targets?.length) {
						await player.draw();
						player.tempBanSkill("dcsbzhenjian");
					} else {
						const {
							targets: [target],
						} = event;
						const bool = trigger.targets.includes(target);
						trigger.targets[bool ? "remove" : "add"](target);
					}
				},
			},
		},
	},
	dcsbxixing: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return game.hasPlayer(current => current !== player && current.countCards("h") > 0);
		},
		filterTarget(card, player, target) {
			return player !== target && target.countCards("h") > 0;
		},
		async content(event, trigger, player) {
			const { target, name } = event;
			if (!target.countCards("h")) {
				return;
			}
			const bool = target.countGainableCards(player, "h");
			if (bool) {
				await player.gainPlayerCard(target, "h", true, "visible");
			} else {
				await player.viewHandcards(target);
			}
			player.setStorage("dcsbxixing_record", target);
			player.addTempSkill("dcsbxixing_record", { global: "phaseAnyAfter" });
		},
		subSkill: {
			record: {
				trigger: {
					player: "useCard1",
				},
				init(player, skill) {
					const target = player.getStorage(skill);
					if (get.itemtype(target) === "player") {
						player.addTip(skill, `悉性 ${get.translation(target)}`);
					}
				},
				charlotte: true,
				onremove(player, skill) {
					player.removeTip(skill);
					player.setStorage(skill, null);
				},
				direct: true,
				async content(event, trigger, player) {
					const target = player.getStorage(event.name);
					const name = "dcsbxixing";
					player
						.when("useCardAfter")
						.filter(evt => evt === trigger)
						.step(async (event, trigger, player) => {
							if (get.itemtype(target) !== "player") {
								return;
							}
							if (target.hasHistory("damage", evt => evt.card === trigger.card)) {
								if (player.getStat("skill")[name]) {
									delete player.getStat("skill")[name];
									game.log(player, "重置了", "#g【悉性】");
								}
							}
						});
					player.removeSkill(event.name);
				},
				mod: {
					aiOrder(player, card, num) {
						const target = player.getStorage("dcsbxixing_record");
						if (!target?.isIn()) {
							return num;
						}
						if (get.tag(card, "damage") && !player.hasSkillTag("jueqing", false, target)) {
							return num * 10;
						}
					},
				},
				ai: {
					effect: {
						player(card, player, target) {
							if (target !== player.getStorage("dcsbxixing_record")) {
								return;
							}
							if (!get.tag(card, "damage")) {
								return;
							}
							if (player.hasSkillTag("jueqing", false, target)) {
								return;
							}
							return [1, 2499];
						},
					},
				},
			},
		},
		ai: {
			order: 9,
			result: {
				target: -2,
			},
		},
	},
};

export const translate = {
	dc_sb_fazheng: "新杀谋法正",
	dc_sb_fazheng_prefix: "新杀谋",
	dcsbzhenjian: "缜鉴",
	dcsbzhenjian_info: "每轮开始时，你选择一名其他角色并秘密选择一个普通锦囊牌的牌名。本轮其使用普通锦囊牌时，若此牌与你本轮选择的牌名：不同，你可以为此牌增加或减少一个目标（目标数至少为1）；相同，你摸一张牌，然后此技能本回合失效。",
	dcsbxixing: "悉性",
	dcsbxixing_info: "出牌阶段限一次，你可观看一名其他角色的手牌并获得其中一张牌，然后若你使用的下一张牌对其造成了伤害，此技能视为未发动过。",
	"#dcsbzhenjian1": "我知季玉其人，必不为伤民之恶。",
	"#dcsbzhenjian2": "自古有拒敌以安民，无动民以避敌。",
	"#dcsbxixing1": "正受性无术，恐不明本末。",
	"#dcsbxixing2": "左将军英才盖世，可为良禽栖木。",
	"#dc_sb_fazheng:die": "璋公有恩，我却无义。",
};

export const characterTitle = {
	dc_sb_fazheng: "洞人识心",
};

export const rank = "ap";

export const rarity = "epic";
