import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	db_wenyang: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["dbquedi", "dbzhuifeng", "dbchongjian", "dbchoujue"],
		doubleGroup: ["wei", "wu"],
	},
};

export const skill = {
	//文鸯
	dbquedi: {
		audio: 2,
		trigger: { player: "useCardToPlayered" },
		usable(skill, player) {
			return 1 + player.countMark("dbchoujue_add");
		},
		filter(event, player) {
			const { card, targets, target } = event;
			return ["sha", "juedou"].includes(card.name) && targets.length === 1 && (target.countGainableCards(player, "h") > 0 || player.hasCard(card => _status.connectMode || (get.type(card, null, player) === "basic" && lib.filter.cardDiscardable(card, player, "dbquedi")), "h"));
		},
		async cost(event, trigger, player) {
			const { target } = trigger;
			const list = [];
			if (target.countGainableCards(player, "h") > 0) {
				list.push("选项一");
			}
			if (player.hasCard(card => get.type(card, null, player) === "basic" && lib.filter.cardDiscardable(card, player, "dbquedi"), "h")) {
				list.push("选项二");
			}
			list.push("背水！");
			list.push("cancel2");
			const result = await player
				.chooseControl(list)
				.set("choiceList", [`获得${get.translation(target)}的一张手牌`, `弃置一张基本牌并令${get.translation(trigger.card)}伤害+1`, "背水！减1点体力上限并执行所有选项"])
				.set("prompt", get.prompt(event.skill, target))
				.set("ai", () => {
					const evt = _status.event.getTrigger();
					const player = evt.player;
					const target = evt.target;
					const card = evt.card;
					if (get.attitude(player, target) > 0) {
						return "cancel2";
					}
					const bool1 = target.countGainableCards(player, "h") > 0;
					const bool2 =
						player.hasCard(cardx => get.type(cardx, null, player) === "basic" && lib.filter.cardDiscardable(cardx, player, "dbquedi") && get.value(card, player) < 5, "h") &&
						!target.hasSkillTag("filterDamage", null, {
							player: player,
							card: card,
						});
					if (bool1 && bool2 && player.isDamaged() && player.maxHp > 1) {
						return "背水！";
					}
					if (bool1) {
						return "选项一";
					}
					if (bool2) {
						return "选项二";
					}
					return "cancel2";
				})
				.forResult();
			if (typeof result?.control == "string" && result.control != "cancel2") {
				event.result = {
					bool: true,
					cost_data: result.control,
				};
			}
		},
		logTarget: "target",
		async content(event, trigger, player) {
			const { cost_data: control } = event;
			const { target } = trigger;
			if (["选项一", "背水！"].includes(control) && target.countGainableCards(player, "h") > 0) {
				await player.gainPlayerCard(target, true, "h");
			}
			if (["选项二", "背水！"].includes(control) && player.hasCard(card => get.type(card, null, player) === "basic" && lib.filter.cardDiscardable(card, player, "dbquedi"), "h")) {
				const { bool } = await player.chooseToDiscard("h", "弃置一张基本牌", { type: "basic" }).forResult();
				if (bool) {
					trigger.getParent().baseDamage++;
				}
			}
			if (control === "背水！") {
				await player.loseMaxHp();
			}
		},
		ai: {
			directHit_ai: true,
			skillTagFilter(player, tag, arg) {
				if (tag !== "directHit_ai" || !arg || !arg.card || !arg.target || (arg.card.name !== "sha" && arg.card.name !== "juedou")) {
					return false;
				}
				if (player.storage.counttrigger?.dbquedi > 0) {
					return false;
				}
				if (
					arg.target.countCards("h") === 1 &&
					(arg.card.name !== "sha" ||
						!arg.target.hasSkillTag("freeShan", false, {
							player: player,
							card: arg.card,
							type: "use",
						}) ||
						player.hasSkillTag("unequip", false, {
							name: arg.card ? arg.card.name : null,
							target: arg.target,
							card: arg.card,
						}) ||
						player.hasSkillTag("unequip_ai", false, {
							name: arg.card ? arg.card.name : null,
							target: arg.target,
							card: arg.card,
						}))
				) {
					return true;
				}
				return false;
			},
		},
	},
	dbzhuifeng: {
		audio: 2,
		groupSkill: "wei",
		enable: "chooseToUse",
		usable: 2,
		viewAsFilter(player) {
			return player.group === "wei" && player.hp > 0;
		},
		viewAs: { name: "juedou", isCard: true },
		filterCard: () => false,
		selectCard: -1,
		log: false,
		async precontent(event, trigger, player) {
			player.logSkill("dbzhuifeng");
			const loseHpEvent = player.loseHp();
			event.forceDie = true;
			await loseHpEvent;
			//特殊处理
			if (player.isDead()) {
				const result = player.useResult(event.result, event.getParent());
				if (result != null) {
					result.forceDie = true;
				}
			}
		},
		ai: {
			order() {
				return get.order({ name: "juedou" }) - 0.5;
			},
		},
		group: "dbzhuifeng_self",
		subSkill: {
			self: {
				audio: "dbzhuifeng",
				trigger: { player: "damageBegin2" },
				forced: true,
				filter(event, player) {
					const evt = event.getParent();
					return evt?.skill === "dbzhuifeng" && evt.player === player;
				},
				async content(event, trigger, player) {
					trigger.cancel();
					player.tempBanSkill("dbzhuifeng", { player: "phaseUseEnd" });
				},
			},
		},
	},
	dbchongjian: {
		audio: 2,
		groupSkill: "wu",
		hiddenCard(player, name) {
			if (player.group === "wu" && (name === "sha" || name === "jiu") && player.hasCard(card => get.type(card) === "equip", "hes")) {
				return true;
			}
			return false;
		},
		enable: "chooseToUse",
		filter(event, player) {
			return player.group === "wu" && player.hasCard(card => get.type(card) === "equip", "hes") && (event.filterCard({ name: "sha" }, player, event) || event.filterCard({ name: "jiu" }, player, event));
		},
		locked: false,
		mod: {
			targetInRange(card) {
				if (card?.storage?.dbchongjian) {
					return true;
				}
			},
		},
		chooseButton: {
			dialog() {
				let list = [];
				list.push(["基本", "", "sha"]);
				for (const i of lib.inpile_nature) {
					list.push(["基本", "", "sha", i]);
				}
				list.push(["基本", "", "jiu"]);
				return ui.create.dialog("冲坚", [list, "vcard"]);
			},
			filter(button, player) {
				let evt = _status.event.getParent();
				return evt.filterCard({ name: button.link[2], nature: button.link[3], isCard: true }, player, evt);
			},
			check(button) {
				if (_status.event.getParent().type !== "phase") {
					return 1;
				}
				let player = _status.event.player;
				if (
					button.link[2] === "jiu" &&
					(player.hasCard(card => get.name(card) === "sha", "hs") ||
						player.countCards("hes", card => {
							if (get.type(card) !== "equip") {
								return false;
							}
							if (get.position(card) === "e") {
								if (player.hasSkillTag("noe")) {
									return 10 - get.value(card) > 0;
								}
								let sub = get.subtype(card);
								if (player.hasCard(card => get.subtype(card) === sub && player.canUse(card, player) && get.effect(player, card, player, player) > 0, "hs")) {
									return 10 - get.value(card) > 0;
								}
							}
							return 5 - get.value(card) > 0;
						}) > 1)
				) {
					return player.getUseValue({ name: "jiu" }) * 4;
				}
				return player.getUseValue({ name: button.link[2], nature: button.link[3] }, false);
			},
			backup(links, player) {
				return {
					audio: "dbchongjian",
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
						storage: { dbchongjian: true },
					},
					filterCard: { type: "equip" },
					position: "hes",
					popname: true,
					async precontent(event, trigger, player) {
						player.addTempSkill("dbchongjian_effect");
					},
					check(card) {
						let player = _status.event.player;
						if (get.position(card) === "e") {
							if (player.hasSkillTag("noe")) {
								return 10 - get.value(card);
							}
							let sub = get.subtype(card);
							if (player.hasCard(card => get.subtype(card) === sub && player.canUse(card, player) && get.effect(player, card, player, player) > 0, "hs")) {
								return 10 - get.value(card);
							}
						}
						return 5 - get.value(card);
					},
				};
			},
			prompt(links) {
				return `将一张装备牌当做${links[0][3] ? get.translation(links[0][3]) : ""}【${get.translation(links[0][2])}】使用`;
			},
		},
		ai: {
			respondSha: true,
			unequip_ai: true,
			skillTagFilter(player, tag, arg) {
				if (arg === "respond" || player.group !== "wu") {
					return false;
				}
				if (tag == "unequip_ai") {
					return arg?.card?.storage?.dbchongjian;
				}
				return player.hasCard({ type: "equip" }, "hes");
			},
			order(item, player) {
				if (_status.event.type !== "phase") {
					return 1;
				}
				player = _status.event.player;
				if (
					player.hasCard(card => {
						if (get.value(card, player) < 0) {
							return true;
						}
						let sub = get.subtype(card);
						return player.hasCard(card => get.subtype(card) === sub && player.canUse(card, player) && get.effect(player, card, player, player) > 0, "hs") > 0;
					}, "e")
				) {
					return 10;
				}
				if (player.countCards("hs", "sha") || player.countCards("he", card => get.type(card) === "equip" && get.value(card, player) < 5) > 1) {
					return get.order({ name: "jiu" }) - 0.1;
				}
				return get.order({ name: "sha" }) - 0.1;
			},
			result: { player: 1 },
		},
		subSkill: {
			effect: {
				audio: "dbchongjian",
				charlotte: true,
				mod: {
					targetInRange(card) {
						if (card?.storage?.dbchongjian) {
							return true;
						}
					},
				},
				trigger: {
					source: "damageSource",
					player: "useCardToPlayer",
				},
				forced: true,
				logTarget(event, player) {
					return event.name == "damage" ? event.player : event.target;
				},
				filter(event, player, name) {
					if (!event.card || event.card.name !== "sha" || !event.card.storage?.dbchongjian) {
						return false;
					}
					return event.player.hasGainableCards(player, "e") || name == "useCardToPlayer";
				},
				async content(event, trigger, player) {
					const target = event.targets[0];
					if (trigger.name == "damage") {
						await player.gainPlayerCard({ target, position: "e", forced: true, selectButton: trigger.num });
					} else {
						target.addTempSkill("qinggang2");
						target.storage.qinggang2.add(trigger.card);
						target.markSkill("qinggang2");
					}
				},
			},
		},
	},
	dbchoujue: {
		audio: 2,
		trigger: { source: "dieAfter" },
		forced: true,
		async content(event, trigger, player) {
			await player.gainMaxHp();
			await player.draw(2);
			player.addTempSkill(`${event.name}_add`);
			player.addMark(`${event.name}_add`, 1, false);
		},
		subSkill: {
			add: {
				charlotte: true,
				onremove: true,
				mark: true,
				intro: {
					markcount: (storage, player) => storage || 0,
					content: (storage, player) => `本回合〖却敌〗可发动次数+${storage || 0}`,
				},
			},
		},
	},
};

export const translate = {
	db_wenyang_prefix: "手杀",
	db_wenyang: "手杀文鸯",
	dbquedi: "却敌",
	dbquedi_info: `每回合限一次。当你使用【杀】或【决斗】指定唯一目标后，你可选择：①获得目标角色的一张手牌。②弃置一张基本牌，并令此牌的伤害值基数+1。③${get.poptip("rule_beishui")}：减1点体力上限。`,
	dbzhuifeng: "椎锋",
	dbzhuifeng_info: "魏势力技。每回合限两次，你可以失去1点体力并视为使用一张【决斗】（你死亡后仍然结算）。当你因此【决斗】而受到伤害时，你防止此伤害并令此技能失效直到出牌阶段结束。",
	dbchongjian: "冲坚",
	dbchongjian_backup: "冲坚",
	dbchongjian_info: "吴势力技。你可以将一张装备牌当做一种【杀】（无距离限制且无视防具）或【酒】使用。当你以此法使用【杀】造成伤害后，你获得目标角色装备区内的X张牌（X为伤害值）。",
	dbchoujue: "仇决",
	dbchoujue_info: `锁定技，当你杀死其他角色后，你加1点体力上限并摸两张牌，然后你本回合发动${get.poptip("dbquedi")}的次数上限+1。`,
	"#dbquedi1": "力摧敌阵，如视天光破云！",
	"#dbquedi2": "让尔等有命追，无命回！",
	"#dbzhuifeng1": "率军冲锋，不惧刀枪所阻！",
	"#dbzhuifeng2": "登锋履刃，何妨马革裹尸！",
	"#dbchongjian1": "尔等良将，于我不堪一击！",
	"#dbchongjian2": "此等残兵，破之何其易也！",
	"#dbchoujue1": "血海深仇，便在今日来报！",
	"#dbchoujue2": "取汝之头，以祭先父！",
	"#db_wenyang:die": "半生功业，而见疑于一家之言，岂能无怨！",
};

export const characterTitle = {
	db_wenyang: "独骑破军",
};

export const rank = "am";

export const rarity = "legend";
