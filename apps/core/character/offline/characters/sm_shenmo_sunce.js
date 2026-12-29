import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sm_shenmo_sunce: {
		sex: "male",
		group: "shen",
		hp: 6,
		skills: ["smxiaoyang", "smlinyuan"],
		doubleGroup: ["shen", "devil"],
		groupBorder: "devil",
		groupInGuozhan: "wu",
	},
};

export const skill = {
	//神魔孙策
	smxiaoyang: {
		init(player, skill) {
			player.addSkill(skill + "_use");
			if (player.countUsed("sha", true) && player.isPhaseUsing()) {
				player.addTempSkill(skill + "_mark", "phaseAnyAfter");
			}
		},
		onremove(player, skill) {
			player.removeSkill(skill + "_use");
			player.removeSkill(skill + "_mark");
		},
		audio: 2,
		locked: true,
		frequent: true,
		mod: {
			cardEnabled2(card, player, event) {
				if (card.name == "sha" && player.hasSkill("smxiaoyang_mark") && player.isPhaseUsing()) {
					return false;
				}
			},
		},
		trigger: {
			player: "loseAfter",
			global: ["gainAfter", "equipAfter", "loseAsyncAfter", "addToExpansionAfter", "addJudgeAfter"],
		},
		filter(event, player) {
			const evt = event.getl?.(player);
			return evt?.cards2?.length;
		},
		async content(event, trigger, player) {
			const num = trigger.getl(player).cards2.length;
			await player.draw({ num, nodelay: true });
		},
		subSkill: {
			use: {
				silent: true,
				charlotte: true,
				popup: false,
				trigger: { player: "useCard1" },
				filter(event, player) {
					return event.card.name == "sha" && player.isPhaseUsing() && !player.hasSkill("smxiaoyang_mark");
				},
				async content(event, trigger, player) {
					player.addTempSkill("smxiaoyang_mark", "phaseAnyAfter");
				},
			},
			mark: { charlotte: true },
		},
	},
	smlinyuan: {
		audio: 2,
		initGroup: "shen",
		juexingji: true,
		forced: true,
		skillAnimation: true,
		animationColor: "wood",
		trigger: { player: "phaseEnd" },
		filter(event, player) {
			const num = player.getHistory("sourceDamage").reduce((sum, evt) => sum + evt.num, 0);
			return num <= 1 || num > player.maxHp;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const num = player.getHistory("sourceDamage").reduce((sum, evt) => sum + evt.num, 0);
			const skills = num <= 1 ? ["smkuangfei", "smaodou", "smbifeng"] : ["smfuqing", "smchengrui"];
			const name = num <= 1 ? "sm_devil_sunce" : "sm_shen_sunce";
			const maxHp = 6;
			const hp = num <= 1 ? 6 : 1;
			await player.changeSkills(skills, ["smxiaoyang", "smlinyuan"]);
			player.changeSkin({ characterName: "sm_shenmo_sunce" }, name);
			player.maxHp = maxHp;
			player.hp = hp;
			player.update();
		},
	},
	smfuqing: {
		audio: 2,
		trigger: {
			player: "loseEnd",
			global: ["gainEnd", "equipEnd", "loseAsyncEnd", "addToExpansionEnd", "addJudgeEnd"],
		},
		filter(event, player) {
			const evt = event.getl?.(player);
			return evt?.cards2?.length && game.hasPlayer(current => current.isDamaged());
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					filterTarget(card, player, target) {
						return target.isDamaged();
					},
					ai(target) {
						return get.recoverEffect(target, get.player(), get.player());
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			await target.recover();
		},
	},
	smchengrui: {
		audio: 2,
		init(player, skill) {
			player.addSkill(skill + "_mark");
		},
		onremove(player, skill) {
			player.removeSkill(skill + "_mark");
		},
		trigger: { global: "phaseEnd" },
		filter(event, player) {
			const num = _status.smchengrui ?? 0;
			return num > 0;
		},
		async cost(event, trigger, player) {
			const num = _status.smchengrui ?? 0;
			if (num <= 0) return;
			const list = [["draw", "摸一张牌"]];
			const card = get.autoViewAs({ name: "juedou", isCard: true }, "unsure");
			if (player.hasUseTarget(card)) {
				list.push(["juedou", "视为使用一张【决斗】"]);
			}
			const result = await player
				.chooseButton({
					createDialog: [`骋锐：你可以执行以下项（还剩${num}次）`, [list, "textbutton"]],
					ai(button) {
						const player = get.player();
						const juedou = Math.max(...game.filterPlayer().map(current => get.effect(current, { name: "juedou" }, player, player)));
						const draw = get.effect(player, { name: "draw" }, player, player);
						return button.link == juedou >= draw ? "juedou" : "draw";
					},
				})
				.forResult();
			if (result?.bool && result.links?.length) {
				event.result = {
					bool: true,
					cost_data: {
						link: result.links[0],
						num: num - 1,
					},
				};
			}
		},
		async content(event, trigger, player) {
			let { link, num } = event.cost_data;
			const func = async (player, link) => {
				const card = get.autoViewAs({ name: "juedou", isCard: true }, "unsure");
				if (player.hasUseTarget(card) && link == "juedou") {
					await player.chooseUseTarget(card, true);
				}
				if (link == "draw") {
					await player.draw();
				}
			};
			await func(player, link);
			while (num > 0) {
				const list = [["draw", "摸一张牌"]];
				const card = get.autoViewAs({ name: "juedou", isCard: true }, "unsure");
				if (player.hasUseTarget(card)) {
					list.push(["juedou", "视为使用一张【决斗】"]);
				}
				const result = await player
					.chooseButton({
						createDialog: [`骋锐：你可以执行以下项（还剩${num}次）`, [list, "textbutton"]],
						ai(button) {
							const player = get.player();
							const juedou = Math.max(...game.filterPlayer().map(current => get.effect(current, { name: "juedou" }, player, player)));
							const draw = get.effect(player, { name: "draw" }, player, player);
							return button.link == juedou >= draw ? "juedou" : "draw";
						},
					})
					.forResult();
				if (result?.bool && result.links?.length) {
					link = result.links[0];
					await func(player, link);
				} else {
					break;
				}
				num--;
			}
		},
		subSkill: {
			mark: {
				charlotte: true,
				silent: true,
				popup: false,
				trigger: { global: ["phaseUseBefore", "phaseUseAfter"] },
				async content(event, trigger, player) {
					if (event.triggername == "phaseUseBefore") {
						_status.smchengrui = 0;
					} else {
						const targets = [];
						game.getGlobalHistory("changeHp", evt => {
							if (evt.num !== 0 && !targets.includes(evt.player) && evt.getParent(trigger.name) == trigger) {
								targets.push(evt.player);
							}
						});
						_status.smchengrui = targets.length;
					}
				},
			},
		},
	},
	smkuangfei: {
		audio: 2,
		enable: "phaseUse",
		usable: 50,
		manualConfirm: true,
		async content(event, trigger, player) {
			await player.draw();
		},
		ai: {
			order: 114514,
			result: {
				player(player) {
					if (player.hasSkill("smbifeng", null, false, false)) {
						if (player.isDamaged() && player.maxHp > 3) {
							return 1;
						}
						const num = player.countHistory("useSkill", evt => evt.skill != "smbifeng");
						if (num + 1 >= player.maxHp && player.isHealthy()) {
							return 0;
						}
					}
					return 1;
				},
			},
		},
	},
	smaodou: {
		audio: 2,
		trigger: {
			player: "gainEnd",
			global: "loseAsyncEnd",
		},
		filter(event, player) {
			const card = get.autoViewAs({ name: "juedou", isCard: true }, "unsure");
			return player.hasCards("hes") && player.hasUseTarget(card) && event.getg?.(player)?.length;
		},
		direct: true,
		clearTime: true,
		async content(event, trigger, player) {
			await player
				.chooseToUse()
				.set("openskilldialog", `###${get.prompt(event.name)}###将一张牌当作【决斗】使用`)
				.set("norestore", true)
				.set("_backupevent", `${event.name}_backup`)
				.set("custom", {
					add: {},
					replace: { window() {} },
				})
				.backup(`${event.name}_backup`)
				.set("targetRequired", true)
				.set("complexTarget", true)
				.set("complexSelect", true)
				.set("logSkill", event.name);
		},
		subSkill: {
			backup: {
				filterCard(card) {
					return get.itemtype(card) == "card";
				},
				filterTarget(card, player, target) {
					return lib.filter.targetEnabled.apply(this, arguments);
				},
				viewAs: { name: "juedou" },
				selectCard: 1,
				position: "hes",
				log: false,
				ai1(card) {
					return 7 - get.value(card);
				},
			},
		},
	},
	smbifeng: {
		audio: 2,
		forced: true,
		trigger: { player: ["logSkillBegin", "useSkill"] },
		filter(event, player) {
			if (["global", "equip"].includes(event.type)) return false;
			const skill = get.sourceSkillFor(event);
			if (!skill || skill === "smbifeng") return false;
			const info = get.info(skill);
			if (!info || info.charlotte || info.equipSkill) return false;
			const num = player.countHistory("useSkill", evt => evt.skill != "smbifeng");
			return num >= player.maxHp;
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseControl({
					prompt: "蔽锋：选择失去1点体力或减1点体力上限",
					controls: ["失去1点体力", "减1点体力上限"],
					ai() {
						const player = get.player();
						if (player.hp > 3) return "失去1点体力";
						if (player.isDamaged()) return "减1点体力上限";
						return "失去1点体力";
					},
				})
				.forResult();
			if (typeof result?.index == "number") {
				if (result.index == 0) {
					await player.loseHp();
				} else {
					await player.loseMaxHp();
				}
			}
		},
	},
};

export const translate = {
	sm_shenmo_sunce: "PE神魔孙策",
	sm_shenmo_sunce_prefix: "PE|神|魔",
	smxiaoyang: "枭扬",
	smxiaoyang_info: "锁定技，出牌阶段你只能使用一张【杀】；你失去一张牌后可以摸一张牌。",
	smlinyuan: "临渊",
	smlinyuan_info: `觉醒技，回合结束时，若你本回合造成的伤害值不大于1，你${get.poptip({
		id: "smlinyuan_rumo",
		name: "入魔",
		info: `<br>失去技能${get.poptip("smxiaoyang")}和${get.poptip("smlinyuan")}<br>获得技能${get.poptip("smkuangfei")}、${get.poptip("smaodou")}和${get.poptip("smbifeng")}<br>调整体力/体力上限至6/6`,
		type: "character",
	})}；若你本回合造成的伤害值大于体力上限，你${get.poptip({
		id: "smlinyuan_huashen",
		name: "化神",
		info: `<br>失去技能${get.poptip("smxiaoyang")}和${get.poptip("smlinyuan")}<br>获得技能${get.poptip("smfuqing")}和${get.poptip("smchengrui")}<br>调整体力/体力上限至1/6`,
		type: "character",
	})}。`,
	smfuqing: "扶倾",
	smfuqing_info: "当你失去牌时，你可以令一名角色回复1点体力。",
	smchengrui: "骋锐",
	smchengrui_info: "一名角色的回合结束时，你可以执行以下项至多X次：1.视为使用一张【决斗】；2.摸一张牌（X为上个出牌阶段体力值变化过的角色数）。",
	smkuangfei: "狂沸",
	smkuangfei_info: "出牌阶段限50次，你可以摸一张牌。",
	smaodou: "鏖斗",
	smaodou_info: "当你获得牌时，你可以将一张牌当做【决斗】使用。",
	smbifeng: "蔽锋",
	smbifeng_info: "锁定技，当你每回合第至少X次发动除此技能外的技能时，你选择一项：1.失去1点体力；2.减1点体力上限（X为你的体力上限）。",
};

export const characterTitle = {
	sm_shenmo_sunce: "一身纳神魔",
};

export const rank = "ap";

export const rarity = "legend";
