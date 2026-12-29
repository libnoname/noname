import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhanghuyuechen: {
		sex: "male",
		group: "jin",
		hp: 4,
		skills: ["xijue"],
		names: "张|虎-乐|綝",
	},
};

export const skill = {
	xijue: {
		audio: 2,
		trigger: {
			global: "phaseBefore",
			player: ["enterGame", "showCharacterAfter"],
		},
		forced: true,
		filter(event, player) {
			if (get.mode() === "guozhan") {
				return game.getAllGlobalHistory("everything", evt => evt.name === "showCharacter" && evt.toShow?.some(i => get.character(i).skills?.includes("xijue"))).indexOf(event) === 0;
			}
			return event.name !== "showCharacter" && (event.name !== "phase" || game.phaseNumber === 0);
		},
		async content(event, trigger, player) {
			player.addMark("xijue", 4);
		},
		intro: {
			name2: "爵",
			content: "mark",
		},
		derivation: ["xijue_tuxi", "xijue_xiaoguo"],
		group: ["xijue_gain", "xijue_tuxi", "xijue_xiaoguo"],
		subSkill: {
			gain: {
				audio: "xijue",
				trigger: { player: "phaseJieshuBegin" },
				forced: true,
				filter(event, player) {
					const stat = player.getStat();
					return stat.damage != null && stat.damage > 0;
				},
				async content(event, trigger, player) {
					player.addMark("xijue", player.getStat().damage);
				},
			},
			tuxi: {
				audio: 2,
				trigger: {
					player: "phaseDrawBegin2",
				},
				filter(event, player) {
					return event.num > 0 && !event.numFixed && player.hasMark("xijue") && game.hasPlayer(target => player !== target && target.hasCards("h"));
				},
				async cost(event, trigger, player) {
					const num = get.mode() === "guozhan" ? Math.min(trigger.num, 2) : trigger.num;
					event.result = await player
						.chooseTarget({
							prompt: "是否弃置一枚“爵”发动【突袭】？",
							prompt2: `获得至多${get.translation(num)}名角色的各一张手牌，然后少摸等量的牌`,
							filterTarget(card, player, target) {
								return target !== player && target.hasCards("h");
							},
							selectTarget: [1, num],
							ai(target) {
								const attitude = get.attitude(get.player(), target);
								if (target.hasSkill("tuntian")) {
									return attitude / 10;
								}
								return 1 - attitude;
							},
						})
						.forResult();
				},
				logTarget: "targets",
				async content(event, trigger, player) {
					event.targets.sortBySeat();
					player.removeMark("xijue", 1);
					await player.gainMultiple(event.targets);
					trigger.num -= event.targets.length;
					if (trigger.num <= 0) {
						await game.delay();
					}
				},
				ai: { expose: 0.2 },
			},
			xiaoguo: {
				audio: 2,
				trigger: { global: "phaseJieshuBegin" },
				filter(event, player) {
					return player.hasMark("xijue") && event.player.isAlive() && event.player !== player && player.hasCards("h", card => _status.connectMode || get.mode() !== "guozhan" || get.type(card) === "basic");
				},
				async cost(event, trigger, player) {
					const target = trigger.player;
					let nono = true;
					if (get.damageEffect(target, player, player) > 0) {
						nono = Math.abs(get.attitude(player, target)) < 3 || target.hp > player.countMark("xijue") * 1.5 || target.hasCards("e", card => get.value(card, trigger.player) <= 0);
					}
					event.result = await player
						.chooseToDiscard({
							prompt: `是否弃置一枚“爵”和一张${get.mode() === "guozhan" ? "基本" : "手"}牌，对${get.translation(target)}发动【骁果】？`,
							filterCard(card, player) {
								return get.mode() !== "guozhan" || get.type2(card, player) === "basic";
							},
							position: "h",
							chooseonly: true,
							ai(card) {
								const { nono } = get.event();
								return nono ? 0 : 8 - get.useful(card);
							},
						})
						.set("nono", nono)
						.forResult();
					event.result.targets = [target];
				},
				logTarget: "targets",
				async content(event, trigger, player) {
					const { cards, targets } = event;
					const target = targets[0];
					player.removeMark("xijue", 1);
					await player.discard({ cards: event.cards });
					const result = await target
						.chooseToDiscard({
							prompt: `弃置一张装备牌并令${get.translation(player)}摸一张牌，或受到1点伤害`,
							filterCard: get.filter({ type: "equip" }),
							position: "he",
							ai(card) {
								const { player, nono } = get.event();
								if (nono) {
									return 0;
								}
								if (player.hp === 1) {
									return 10 - get.value(card);
								}
								return 9 - get.value(card);
							},
						})
						.set("nono", get.damageEffect(target, player, target) >= 0)
						.forResult();
					if (result.bool) {
						if (get.mode() !== "guozhan") {
							await player.draw();
						}
						return;
					}
					await target.damage();
				},
				ai: {
					expose: 0.3,
					threaten: 1.3,
				},
			},
		},
	},
};

export const translate = {
	zhanghuyuechen: "张虎乐綝",
	xijue: "袭爵",
	xijue_gain: "袭爵",
	xijue_info: `锁定技，游戏开始时，你获得4枚“爵”。结束阶段，你获得X枚“爵”（X为你本回合内造成的伤害数）。你可弃置一枚“爵”并在合适的时机发动${get.poptip("xijue_tuxi")}和${get.poptip("xijue_xiaoguo")}。`,
	xijue_info_guozhan: `锁定技，当你首次明置此武将牌时，你获得4枚“爵”。结束阶段，你获得X枚“爵”（X为你本回合内造成的伤害数）。你可弃置一枚“爵”并在合适的时机发动${get.poptip("xijue_tuxi")}和${get.poptip("xijue_xiaoguo")}。`,
	xijue_tuxi: "突袭",
	xijue_tuxi_info: "摸牌阶段摸牌时，你可以少摸任意张牌，然后获得等量的角色的各一张手牌。",
	xijue_tuxi_info_guozhan: "摸牌阶段摸牌时，你可以少摸至多两张牌，然后获得等量的角色的各一张手牌。",
	xijue_xiaoguo: "骁果",
	xijue_xiaoguo_info: "其他角色的结束阶段开始时，你可以弃置一张手牌，令该角色选择一项：1.弃置一张装备牌，然后你摸一张牌；2.受到你对其造成的1点伤害。",
	xijue_xiaoguo_info_guozhan: "其他角色的结束阶段开始时，你可以弃置一张基本牌，令该角色选择一项：1.弃置一张装备牌；2.受到你对其造成的1点伤害。",
	"#xijue1": "承爵于父，安能辱之！",
	"#xijue2": "虎父安有犬子乎？",
	"#zhanghuyuechen:die": "儿有辱……父亲威名……",
	"#xijue_tuxi1": "动如霹雳，威震宵小！",
	"#xijue_tuxi2": "行略如风，摧枯拉朽！",
	"#xijue_xiaoguo1": "大丈夫生于世，当沙场效忠！",
	"#xijue_xiaoguo2": "骁勇善战，刚毅果断！",
};

export const characterTitle = {
	zhanghuyuechen: "不辱门庭",
};

export const characterIntro = {
	zhanghuyuechen: "张虎，生卒年不详，雁门马邑（今山西朔城区大夫庄）人。三国时期曹魏将领。名将张辽之子。官至偏将军，袭封晋阳侯，有一子张统。乐綝（195~257年），字号不详，阳平郡卫国县（今河南省清丰县）人。三国时期曹魏将领，右将军乐进的儿子。果毅坚毅，袭封广昌亭侯，累迁扬州刺史。甘露二年，为叛乱的征东大将军诸葛诞所杀，追赠卫尉。",
};

export const rank = "bm";

export const rarity = "rare";
