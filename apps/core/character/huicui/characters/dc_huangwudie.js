import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_huangwudie: {
		sex: "female",
		group: "shu",
		hp: 4,
		skills: ["dcshuangrui", "dcfuxie"],
	},
};

export const skill = {
	//黄舞蝶
	dcshuangrui: {
		onChooseTarget(event, player) {
			event.targetprompt2.add(target => {
				if (event.getParent().skill !== "dcshuangrui" || !target.classList.contains("selectable")) {
					return;
				}
				if (player.inRange(target)) {
					return "加伤";
				} else {
					return "不可响应";
				}
			});
		},
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return game.hasPlayer(current => {
				return current != player && player.canUse({ name: "sha", isCard: true }, current, false);
			});
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), function (card, player, target) {
					return target != player && player.canUse({ name: "sha", isCard: true }, target, false);
				})
				.set("ai", target => {
					const player = get.player(),
						card = { name: "sha", isCard: true };
					return get.effect(target, card, player, player);
				})
				.set("_get_card", { name: "sha", isCard: true })
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			let directHit = [],
				baseDamage = 1;
			if (player.inRange(target)) {
				baseDamage++;
				await player.addTempSkills("dcshaxue");
			} else {
				directHit.addArray(game.players);
				await player.addTempSkills("dcshouxing");
			}
			await player.useCard({ name: "sha", isCard: true }, target, false).set("directHit", directHit).set("baseDamage", baseDamage);
		},
		ai: {
			skillTagFilter(player, tag, arg) {
				if (!_status.event.getParent("dcshuangrui_cost", true, true)) {
					return false;
				}
				return !player.inRange(arg.target);
			},
			directHit_ai: true,
		},
		derivation: ["dcshouxing", "dcshaxue"],
	},
	dcfuxie: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return game.hasPlayer(current => current != player && current.countCards("he"));
		},
		chooseButton: {
			dialog(event, player) {
				const skills = player.getSkills(null, false, false).filter(skill => {
					let info = get.info(skill);
					if (!info || info.charlotte || get.skillInfoTranslation(skill, player).length == 0) {
						return false;
					}
					return true;
				});
				const dialog = ui.create.dialog("伏械：弃置一张武器牌或失去1个技能");
				dialog.direct = true;
				dialog.add([
					[["discardEquip1", "弃置武器牌"]],
					(item, type, position, noclick, node) => {
						node = ui.create.buttonPresets.tdnodes(item, type, position, noclick);
						node.link = ["discard", "equip1"];
						return node;
					},
				]);
				dialog.add([skills, "skill"]);
				return dialog;
			},
			filter(button, player) {
				if (Array.isArray(button.link)) {
					return player.countDiscardableCards(player, "he", card => get.subtype(card) == button.link[1]);
				}
				return true;
			},
			check(button) {
				const player = get.player();
				if (Array.isArray(button.link)) {
					if (player.countDiscardableCards(player, "he", card => get.subtype(card) == button.link[1] && get.value(card) < 10)) {
						return 3;
					}
					return 1;
				}
				if (["dcshouxing", "dcshaxue"].includes(button.link)) {
					return 4;
				}
				return 2;
			},
			backup(links, player) {
				return {
					audio: "dcfuxie",
					choice: links[0],
					filterCard(card) {
						const { choice } = get.info("dcfuxie_backup");
						if (Array.isArray(choice)) {
							return get.subtype(card) == "equip1" && lib.filter.cardDiscardable(card, player, "dcfuxie");
						}
						return false;
					},
					position: "he",
					selectCard() {
						const { choice } = get.info("dcfuxie_backup");
						if (Array.isArray(choice)) {
							return 1;
						}
						return -1;
					},
					filterTarget(card, player, target) {
						return target != player && target.countCards("he");
					},
					async content(event, trigger, player) {
						const { choice } = get.info("dcfuxie_backup");
						if (Array.isArray(choice)) {
							await player.modedDiscard(event.cards);
						} else {
							await player.removeSkills(choice);
						}
						const target = event.target;
						await target.chooseToDiscard(2, true, "he");
					},
					ai1(card) {
						return 10 - get.value(card);
					},
					ai2(target) {
						const player = get.player();
						return get.effect(target, { name: "guohe_copy2" }, player, player);
					},
				};
			},
			prompt(links, player) {
				let prompt = Array.isArray(links[0]) ? "弃置一张武器牌" : `失去【${get.translation(links[0])}】`;
				return `${prompt}，令一名角色弃置两张牌`;
			},
		},
		subSkill: {
			backup: {},
		},
		ai: {
			order: 3,
			result: {
				player(player, target) {
					if (["dcshouxing", "dcshaxue"].some(skill => player.hasSkill(skill))) {
						return 1;
					}
					if (player.countCards("he", card => get.subtype(card) == "equip1")) {
						return 1;
					}
					return 0;
				},
			},
		},
	},
	dcshouxing: {
		audio: 2,
		enable: "chooseToUse",
		filterCard: true,
		selectCard: [1, Infinity],
		position: "hse",
		viewAs: { name: "sha" },
		viewAsFilter(player) {
			if (!player.countCards("hse")) {
				return false;
			}
		},
		filterTarget(card, player, target) {
			const cards = ui.selected.cards;
			if (!cards || !cards.length) {
				return false;
			}
			if (player.inRange(target)) {
				return false;
			}
			if (get.distance(player, target) != cards.length) {
				return false;
			}
			return lib.filter.targetEnabled(card, player, target);
		},
		complexSelect: true,
		prompt: "将X张牌当杀对一名攻击范围外的角色使用（X为你计算与其的距离）",
		check(card) {
			return 4.5 - get.value(card);
		},
		async precontent(event) {
			event.getParent().addCount = false;
		},
		ai: {
			skillTagFilter(player) {
				if (!player.countCards("hes")) {
					return false;
				}
			},
			respondSha: true,
		},
	},
	dcshaxue: {
		audio: 2,
		trigger: {
			source: "damageSource",
		},
		filter(event, player) {
			return event.player != player;
		},
		check(event, player) {
			return get.distance(player, event.player) <= 2;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			await player.draw(2);
			const num = get.distance(player, trigger.player);
			if (num > 0 && trigger.player.isIn()) {
				await player.chooseToDiscard(num, "he", true);
			}
		},
	},
};

export const translate = {
	dc_huangwudie: "黄舞蝶",
	dcshuangrui: "双锐",
	dcshuangrui_info: `准备阶段，你可以选择一名其他角色，视为对其使用一张【杀】；若该角色不在你攻击范围内，你令此【杀】不可被响应且本回合获得${get.poptip("dcshouxing")}，否则你令此【杀】伤害+1且本回合获得${get.poptip("dcshaxue")}。`,
	dcfuxie: "伏械",
	dcfuxie_info: "出牌阶段，你可以弃置一张武器牌或失去一个技能，令一名其他角色弃置两张牌。",
	dcshouxing: "狩星",
	dcshouxing_info: "你可以将X张牌当作一张不计入次数限制的【杀】对一名攻击范围外的角色使用（X为你计算与其的距离）。",
	dcshaxue: "铩雪",
	dcshaxue_info: "你对其他角色造成伤害后，可以摸两张牌并弃置X张牌（X为你计算与其的距离）。",
	"#dcshuangrui1": "刚柔并济，武学之道可不分男女。",
	"#dcshuangrui2": "人言女子柔弱，我偏要以武证道。",
	"#dcfuxie1": "箭射辕角，夏侯老贼必中疑兵之计。",
	"#dcfuxie2": "借父三矢以诱敌，佯装黄汉升在此。",
	"#dcshouxing1": "古时后羿射日，今我以星为狩。",
	"#dcshouxing2": "柔荑挽雕弓，箭出大星落。",
	"#dcshaxue1": "短兵奋进，杀人于无形。",
	"#dcshaxue2": "霜刃映雪，三步之内，必取汝性命！",
	"#dc_huangwudie:die": "谁说，战死沙场专属男儿？",
};

export const characterTitle = {
	dc_huangwudie: "刀弓双绝",
};

export const rank = "a";

export const rarity = "legend";
