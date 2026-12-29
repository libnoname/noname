import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xin_simayi: {
		sex: "male",
		group: "shen",
		hp: 4,
		skills: ["xinrenjie", "xinbaiyin", "xinlianpo"],
		tempname: ["new_simayi"],
		groupInGuozhan: "wei",
		names: "司马|懿",
		dieAudios: ["new_simayi"],
	},
};

export const skill = {
	//手杀神司马？
	//极略神司马！
	xinrenjie: {
		audio: 2,
		trigger: {
			player: ["chooseToUseAfter", "chooseToRespondAfter"],
			global: "_wuxieAfter",
		},
		filter(event, player) {
			if (player.countMark("xinrenjie_used") >= 4) {
				return false;
			}
			if (event.name == "chooseToUse" && event.type == "wuxie") {
				return false;
			}
			if (event.name == "_wuxie") {
				const directHit = event._trigger?.getParent()?.directHit;
				if (directHit?.length && directHit.includes(player)) {
					return false;
				}
				if (event.wuxieresult && event.wuxieresult == player) {
					return false;
				}
				if (event._info_map.player == player) {
					return false;
				}
				return true;
			}
			return event.respondTo && event.respondTo[0] !== player && !event.result.bool;
		},
		forced: true,
		async content(event, trigger, player) {
			player.addMark("xinrenjie", 1);
			player.addTempSkill("xinrenjie_used", "roundStart");
			player.addMark("xinrenjie_used", 1, false);
		},
		intro: {
			name2: "忍",
			content: "mark",
		},
		marktext: "忍",
		hiddenCard: player => player.countMark("xinrenjie_used") < 4,
		ai: {
			combo: "xinjilve",
			respondSha: true,
			respondShan: true,
			skillTagFilter(player) {
				if (player.countMark("xinrenjie_used") >= 4) {
					return false;
				}
			},
		},
		group: "xinrenjie_change",
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
			},
			change: {
				audio: "xinrenjie",
				trigger: {
					global: "phaseBefore",
					player: "enterGame",
				},
				filter(event, player) {
					if (event.name === "phase" && game.phaseNumber > 0) {
						return false;
					}
					if (!lib.group.some(group => group !== "shen")) {
						return false;
					}
					return player.group === "shen" && player._groupChosen !== "kami";
				},
				async cost(event, trigger, player) {
					const groups = lib.group.filter(group => group !== "shen");
					const result = (event.result = await player
						.chooseControl(groups, "cancel2")
						.set("ai", () => {
							const groups = get.event().controls.filter(group => !["wei", "shu", "wu", "qun"].includes(group));
							return groups.length ? groups.randomGet() : "cancel2";
						})
						.set("prompt", get.translation("xinrenjie") + "：是否变更势力？")
						.forResult());
					event.result.bool = typeof result.control === "string" && result.control !== "cancel2";
					event.result.cost_data = result.control;
				},
				async content(event, trigger, player) {
					await player.changeGroup(event.cost_data);
				},
			},
		},
	},
	xinbaiyin: {
		audio: 2,
		inherit: "sbaiyin",
		filter(event, player) {
			return player.countMark("xinrenjie") >= 4;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.loseMaxHp();
			await player.addSkills("xinjilve");
		},
		derivation: ["xinjilve", "guicai", "fangzhu", "jizhi", "zhiheng", "wansha"],
		ai: { combo: "xinrenjie" },
	},
	xinlianpo: {
		audio: "lianpo",
		audioname: ["new_simayi"],
		trigger: { source: "dieAfter" },
		filter(event, player) {
			return !player.hasSkill("xinlianpo_mark") || get.info("xinbaiyin").derivation.some(skill => !["xinjilve", "guicai"].includes(skill) && !player.hasSkill(skill, null, null, false));
		},
		async cost(event, trigger, player) {
			const skills = get
				.info("xinbaiyin")
				.derivation.removeArray(["xinjilve", "guicai"])
				.filter(skill => !player.hasSkill(skill, null, null, false));
			if (skills.length && player.hasSkill("xinjilve", null, null, false)) {
				const next = player.chooseButton(["连破：请选择一项", [skills.map(i => [i, `获得【${get.translation(i)}】`]).concat(["于此回合结束后获得一个额外回合"]), "textbutton"]]);
				next.set("ai", button => {
					const link = button.link,
						skills = get.event().skills,
						player = get.player();
					if ((skills.length <= 2 || game.countPlayer() <= 2) && !player.hasSkill("xinlianpo_mark", null, null, false) && link == "于此回合结束后获得一个额外回合") {
						return 6;
					}
					if (link == "zhiheng" && player.countCards("h") > 0) {
						return 5;
					}
					if (link == "jizhi" && (!skills.includes("zhiheng") || player.countCards("hs", { type: "trick" }))) {
						return 3;
					}
					if (link == "wansha" && game.hasPlayer(current => get.attitude(player, current) < 0 && current.getHp() < 2 && (player == _status.currentPhase || player.hasSkill("xinlianpo_mark", null, null, false)))) {
						return 2;
					}
					return 1;
				});
				next.set("skills", skills);
				next.set("filterButton", button => {
					return lib.skill[button.link] || !get.player().hasSkill("xinlianpo_mark");
				});
				const { bool, links } = await next.forResult();
				event.result = {
					bool: bool,
					cost_data: links,
				};
			} else {
				const { bool } = await player.chooseBool("连破：于此回合结束后获得一个额外回合？").forResult();
				event.result = {
					bool: bool,
				};
			}
		},
		async content(event, trigger, player) {
			const links = event.cost_data;
			if (links && get.info("xinbaiyin").derivation.includes(links[0])) {
				await player.addSkills(links[0]);
			} else {
				player.addTempSkill("xinlianpo_mark");
				player.insertPhase();
			}
		},
		subSkill: {
			mark: {
				charlotte: true,
				mark: true,
				intro: {
					content: "本回合结束后执行一个额外回合",
				},
			},
		},
	},
	xinjilve: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			return player.hasMark("xinrenjie");
		},
		async cost(event, trigger, player) {
			const limit = Math.min(3, player.countMark("xinrenjie"));
			const choices = Array.from({
				length: limit,
			}).map((_, i) => [i, get.cnNumber(i + 1, true)]);
			const history = game.getAllGlobalHistory("everything", evt => evt.name == "xinjilve" && evt.player == player && Array.isArray(evt.cost_data) && get.info("xinbaiyin").derivation.includes(evt.cost_data[0]));
			const num = Math.max(2, history.length + 1);
			const skills = get
				.info("xinbaiyin")
				.derivation.removeArray(["xinjilve", "guicai"])
				.filter(skill => !player.hasSkill(skill, null, null, false));
			if (skills.length && limit >= num) {
				const next = player.chooseButton(2, ["极略：请选择你要移去的“忍”标记数和相应操作", '<div class="text center">移去“忍”标记数</div>', [choices, "tdnodes"], '<div class="text center">执行的操作</div>', [skills.map(i => [i, `获得【${get.translation(i)}】`]).concat(["摸牌"]), "tdnodes"]]);
				next.set("filterButton", button => {
					const link = button.link;
					if (Boolean(ui.selected.buttons.length) !== (typeof link == "number")) {
						return false;
					}
					if (ui.selected.buttons.length) {
						if (ui.selected.buttons[0].link == "摸牌") {
							return link <= 1;
						}
						return link == get.event().num - 1;
					}
					return true;
				});
				next.set("ai", button => {
					const link = button.link,
						{ num, skills, player } = get.event();
					if (!ui.selected.buttons.length) {
						if (num > 0 && link == "摸牌") {
							return 2;
						}
						if (link == "zhiheng" && player.hasCards("h")) {
							return 10;
						}
						if (link == "jizhi" && (!skills.includes("zhiheng") || player.countCards("hs", { type: "trick" }))) {
							return 8;
						}
						if (link == "fangzhu") {
							return 6;
						}
						return 0;
					}
					return link == (ui.selected.buttons.length && ui.selected.buttons[0].link != "摸牌" ? num - 1 : 1);
				});
				next.set("num", num);
				next.set("skills", skills);
				const { bool, links } = await next.forResult();
				event.result = {
					bool: bool,
					cost_data: links,
				};
			} else {
				const draw = Array.from({
					length: Math.min(2, limit),
				}).map((_, i) => get.cnNumber(i + 1, true));
				const result = await player
					.chooseControl(draw, "cancel2")
					.set("prompt", get.prompt("xinrenjie"))
					.set("prompt2", `你可以移去至多${get.cnNumber(draw.length)}枚“忍”标记并摸等量张牌`)
					.set("ai", () => {
						return get.event().choice;
					})
					.set(
						"choice",
						(function () {
							if (!player.hasSkill("jizhi", null, null, false)) {
								return "cancel2";
							}
							return draw[draw.length - 1];
						})()
					)
					.forResult();
				event.result = {
					bool: result.control != "cancel2",
					cost_data: result.index,
				};
			}
		},
		async content(event, trigger, player) {
			const choice = event.cost_data;
			if (typeof choice == "number") {
				player.removeMark("xinrenjie", choice + 1);
				await player.draw(choice + 1);
			} else if (get.info("xinbaiyin").derivation.includes(choice[0])) {
				const history = game.getAllGlobalHistory("everything", evt => evt.name == "xinjilve" && evt.player == player && Array.isArray(evt.cost_data) && get.info("xinbaiyin").derivation.includes(evt.cost_data[0]));
				const num = Math.max(2, history.length);
				player.removeMark("xinrenjie", num);
				await player.addSkills(choice[0]);
			} else {
				player.removeMark("xinrenjie", choice[1] + 1);
				await player.draw(choice[1] + 1);
			}
		},
		group: "xinjilve_gain",
		subSkill: {
			gain: {
				audio: "xinjilve",
				trigger: {
					player: "changeSkillsAfter",
				},
				filter(event, player) {
					return event.addSkill.includes("xinjilve");
				},
				forced: true,
				async content(event, trigger, player) {
					let skills = ["guicai"];
					const groupList = new Map([
						["wei", "fangzhu"],
						["shu", "jizhi"],
						["wu", "zhiheng"],
						["qun", "wansha"],
						["key", "hiroto_zonglve"],
					]);
					if (Array.from(groupList.keys()).includes(player.group)) {
						skills.push(groupList.get(player.group));
					}
					skills = skills.filter(skill => !player.hasSkill(skill, null, null, false));
					if (skills.length) {
						await player.addSkills(skills);
					}
				},
			},
		},
		ai: {
			notemp: true,
		},
	},
};

export const translate = {
	xin_simayi: "手杀神司马懿",
	xin_simayi_prefix: "手杀神",
	xinrenjie: "忍戒",
	xinrenjie_info: "锁定技。①当你需要响应一张延时锦囊牌或其他角色使用的牌时，若你未响应此牌，你获得1枚“忍”标记（你每轮以此法至多获得4枚“忍”标记）。②游戏开始时，若你为神势力且你未执行神武将势力选择，则你可以变更势力。",
	xinbaiyin: "拜印",
	xinbaiyin_info: `觉醒技，准备阶段，若你的“忍”标记数不小于4，你减少1点体力上限，然后获得${get.poptip("xinjilve")}。`,
	xinlianpo: "连破",
	xinlianpo_info: `当你杀死一名角色后，你可以选择一项：1.于此回合结束后获得一个额外回合（每回合限一次）；2.若你拥有${get.poptip("xinjilve")}，你获得一个你未拥有的${get.poptip("xinjilve")}技能。`,
	xinjilve: "极略",
	xinjilve_info: `①当你获得此技能时，你获得${get.poptip("guicai")}并根据你的势力获得以下对应技能：魏：${get.poptip("fangzhu")}；蜀：${get.poptip("jizhi")}；吴：${get.poptip("zhiheng")}；群：${get.poptip("wansha")}。②出牌阶段开始时，你可以选择一项：1.弃置X枚“忍”标记并获得一个你未拥有的${get.poptip("xinjilve")}技能（X为你选择此项的次数+1且至少为2）；2.弃置至多2枚“忍”标记并摸等量张牌。`,
	"#xinrenjie1": "朝中大小事宜，自有大将军定夺。",
	"#xinrenjie2": "朝论政事，老夫唯大将军马首是瞻",
	"#xinbaiyin1": "乱世已尽，老夫当再开万世河山！",
	"#xinbaiyin2": "明出地上，自昭天德，此为晋也。",
	"#xinjilve1": "三分一统，天下归一！",
	"#xinjilve2": "大权独揽，朝野皆平！",
	"#new_simayi:die": "洛水滔滔，难诉吾一生坎坷……",
	"#wansha_new_simayi1": "连诛其族，翦其党羽，以夷后患！",
	"#wansha_new_simayi2": "绝汝生死，断汝轮回！",
	"#lianpo_new_simayi1": "能战当战，不能战当死耳！",
	"#lianpo_new_simayi2": "连下诸城以筑京观，足永平辽东之患。",
	"#reguicai_new_simayi1": "风雨雷电，皆由老夫决之！",
	"#reguicai_new_simayi2": "天地造化，不过老夫一念之间！",
	"#fangzhu_new_simayi1": "此非老夫不仁，实乃汝咎由自取。",
	"#rejizhi_new_simayi1": "一策一划，皆为成吾之远图！",
	"#rezhiheng_new_simayi1": "轮回不止，因果不休。",
};

export const characterTitle = {
	//hanxuan: "",
	xin_simayi: "控权曹魏",
};

export const rank = "ap";

export const rarity = "legend";
