import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sb_zhaoyun: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["sblongdan", "sbjizhu"],
	},
};

export const skill = {
	//赵云
	sblongdan: {
		audio: 2,
		enable: ["chooseToUse", "chooseToRespond"],
		chargeSkill: 3,
		init(player) {
			player.addCharge(1, false);
		},
		filter(event, player) {
			if (event.type === "wuxie" || !player.countCharge()) {
				return false;
			}
			const marked = player.hasSkill("sblongdan_mark", null, null, false);
			for (const name of lib.inpile) {
				if (!marked && name !== "sha" && name !== "shan") {
					continue;
				}
				if (get.type(name) !== "basic") {
					continue;
				}
				if (player.hasCard(lib.skill.sblongdan.getFilter(name, player), "hs")) {
					if (event.filterCard(get.autoViewAs({ name }, "unsure"), player, event)) {
						return true;
					}
					if (marked && name === "sha") {
						for (const nature of lib.inpile_nature) {
							if (event.filterCard(get.autoViewAs({ name, nature }, "unsure"), player, event)) {
								return true;
							}
						}
					}
				}
			}
			return false;
		},
		chooseButton: {
			dialog(event, player) {
				const list = [];
				const marked = player.hasSkill("sblongdan_mark", null, null, false);
				for (const name of lib.inpile) {
					if (!marked && name !== "sha" && name !== "shan") {
						continue;
					}
					if (get.type(name) !== "basic") {
						continue;
					}
					if (player.hasCard(lib.skill.sblongdan.getFilter(name, player), "hs")) {
						if (event.filterCard(get.autoViewAs({ name }, "unsure"), player, event)) {
							list.push(["基本", "", name]);
						}
						if (marked && name === "sha") {
							for (const nature of lib.inpile_nature) {
								if (event.filterCard(get.autoViewAs({ name, nature }, "unsure"), player, event)) {
									list.push(["基本", "", name, nature]);
								}
							}
						}
					}
				}
				const dialog = ui.create.dialog("龙胆", [list, "vcard"], "hidden");
				dialog.direct = true;
				return dialog;
			},
			check(button) {
				if (_status.event.getParent().type !== "phase") {
					return 1;
				}
				const player = _status.event.player;
				const card = { name: button.link[2], nature: button.link[3] };
				if (card.name === "jiu" && Math.min(player.countMark("charge"), player.countCards("h", { type: "basic" })) < 2) {
					return 0;
				}
				return player.getUseValue(card, null, true);
			},
			backup(links, player) {
				return {
					audio: "sblongdan",
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
					},
					filterCard: lib.skill.sblongdan.getFilter(links[0][2], player),
					position: "he",
					popname: true,
					check(card) {
						return 6 / Math.max(1, get.value(card));
					},
					async precontent(event, trigger, player) {
						player.removeCharge();
						player.addTempSkill("sblongdan_draw");
					},
				};
			},
			prompt(links, player) {
				const marked = player.hasSkill("sblongdan_mark", null, null, false);
				const card = {
					name: links[0][2],
					nature: links[0][3],
					isCard: true,
				};
				if (marked) {
					return `将一张基本牌当做${get.translation(card)}使用`;
				}
				return `将一张${card.name === "sha" ? "闪" : "杀"}当做${get.translation(card)}使用`;
			},
		},
		hiddenCard(player, name) {
			if (get.type(name) !== "basic" || !player.countCharge()) {
				return false;
			}
			const marked = player.hasSkill("sblongdan_mark", null, null, false);
			if (!marked && name !== "sha" && name !== "shan") {
				return false;
			}
			return player.hasCard(lib.skill.sblongdan.getFilter(name, player), "hs");
		},
		ai: {
			respondSha: true,
			respondShan: true,
			skillTagFilter(player, tag) {
				return lib.skill.sblongdan.hiddenCard(player, tag === "respondSha" ? "sha" : "shan");
			},
			order: 9,
			result: {
				player(player) {
					if (_status.event.dying) {
						return get.attitude(player, _status.event.dying);
					}
					return 1;
				},
			},
		},
		getFilter(name, player) {
			if (!player.hasSkill("sblongdan_mark", null, null, false)) {
				if (name === "sha") {
					return { name: "shan" };
				}
				if (name === "shan") {
					return { name: "sha" };
				}
				return () => false;
			}
			return { type: "basic" };
		},
		group: "sblongdan_charge",
		derivation: "sblongdan_shabi",
		onremove(player) {
			player.removeSkill("sblongdan_mark");
		},
		subSkill: {
			backup: {},
			mark: { charlotte: true },
			draw: {
				charlotte: true,
				trigger: { player: ["useCardAfter", "respondAfter"] },
				forced: true,
				popup: false,
				filter(event, player) {
					return event.skill === "sblongdan_backup";
				},
				async content(event, trigger, player) {
					await player.draw();
				},
			},
			charge: {
				audio: "sblongdan",
				trigger: {
					global: "phaseEnd",
				},
				forced: true,
				filter(event, player) {
					return player.countCharge(true);
				},
				async content(event, trigger, player) {
					player.addCharge();
				},
			},
		},
	},
	sbjizhu: {
		audio: 3,
		logAudio: () => 2,
		trigger: { player: "phaseZhunbeiBegin" },
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({ filterTarget: lib.filter.notMe, prompt: get.prompt(event.skill), prompt2: "和一名其他角色进行“协力”" })
				.set("ai", target => {
					return get.threaten(target) * Math.sqrt(1 + target.countCards("h")) * (target.isTurnedOver() || target.hasJudge("lebu") ? 0.1 : 1);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			await player
				.chooseCooperationFor(target, "sbjizhu")
				.set("ai", button => {
					let base = 0;
					switch (button.link) {
						case "cooperation_damage":
							base = 0.1;
							break;
						case "cooperation_draw":
							base = 0.6;
							break;
						case "cooperation_discard":
							base = 0.1;
							break;
						case "cooperation_use":
							base = 0.6;
							break;
					}
					return base + Math.random();
				})
				.forResult();
			player.addAdditionalSkill("cooperation", "sbjizhu_effect");
			await game.delayx();
		},
		subSkill: {
			effect: {
				audio: "sbjizhu3.mp3",
				charlotte: true,
				trigger: { global: "phaseJieshuBegin" },
				forced: true,
				logTarget: "player",
				filter(event, player) {
					return player.checkCooperationStatus(event.player, "sbjizhu") && ["sblongdan", "jdlongdan"].some(skill => player.hasSkill(skill, null, null, false));
				},
				async content(event, trigger, player) {
					game.log(player, "和", trigger.player, "的协力成功");
					player.addTempSkill("sblongdan_mark", { player: "phaseAfter" });
					await game.delayx();
				},
			},
		},
		ai: {
			combo: "sblongdan",
		},
	},
};

export const translate = {
	sb_zhaoyun_prefix: "谋",
	sb_zhaoyun: "谋赵云",
	sblongdan: "龙胆",
	sblongdan_info: "蓄力技（1/3）。①你可以消耗1点蓄力值，将【杀】当做【闪】或将【闪】当做【杀】使用或打出，然后你摸一张牌。②一名角色的回合结束时，你获得1点蓄力值。",
	sbjizhu: "积著",
	sbjizhu_info: `准备阶段开始时，你可以和一名其他角色进行${get.poptip("rule_xieli")}。其的下个结束阶段开始时，若你与其协力成功，则你修改${get.poptip("sblongdan")}为${get.poptip("sblongdan_shabi")}直到你的下个回合结束后。`,
	sblongdan_shabi: "龙胆·改",
	sblongdan_shabi_info: "蓄力技（1/3），①你可以消耗1点蓄力值，将一张基本牌当做任意基本牌使用或打出，然后摸一张牌。②一名角色的回合结束时，你获得1点蓄力值。",
	"#sblongdan1": "长坂沥赤胆，佑主成忠名！",
	"#sblongdan2": "龙驹染碧血，银枪照丹心！",
	"#sbjizhu1": "义贯金石，忠以卫上！",
	"#sbjizhu2": "遵奉法度，功效可书！",
	"#sbjizhu3": "兴汉伟功，从今始成！",
	"#sb_zhaoyun:die": "汉室未兴，功业未成……",
};

export const dynamicTranslate = {
	sblongdan(player) {
		if (player.hasSkill("sblongdan_mark", null, null, false)) {
			return "蓄力技（1/3）。①你可以消耗1点蓄力值，将一张基本牌当做任意基本牌使用或打出，然后若你以此法使用牌，你摸一张牌。②一名角色的回合结束时，你获得1点蓄力值。";
		}
		return "蓄力技（1/3）。①你可以消耗1点蓄力值，将【杀】当做【闪】或将【闪】当做【杀】使用或打出，然后若你以此法使用牌，你摸一张牌。②一名角色的回合结束时，你获得1点蓄力值。";
	},
};

export const characterTitle = {
	sb_zhaoyun: "七进七出",
};

export const rank = "bp";

export const rarity = "rare";
