import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jd_sb_zhaoyun: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["jdlongdan", "jdjizhu"],
		dieAudios: ["sb_zhaoyun"],
	},
};

export const skill = {
	//九鼎-赵云
	jdlongdan: {
		audio: "sblongdan",
		enable: ["chooseToUse", "chooseToRespond"],
		filter(event, player) {
			if (event.type === "wuxie") {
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
				if (player.hasCard(lib.skill.jdlongdan.getFilter(name, player), "hs")) {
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
					if (player.hasCard(lib.skill.jdlongdan.getFilter(name, player), "hs")) {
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
				return ui.create.dialog("龙胆", [list, "vcard"], "hidden");
			},
			check(button) {
				if (_status.event.getParent().type !== "phase") {
					return 1;
				}
				const player = _status.event.player;
				const card = { name: button.link[2], nature: button.link[3] };
				if (card.name === "jiu" && player.countCards("h", { type: "basic" }) < 2) {
					return 0;
				}
				return player.getUseValue(card, null, true);
			},
			backup(links, player) {
				return {
					audio: "jdlongdan",
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
					},
					filterCard: lib.skill.jdlongdan.getFilter(links[0][2], player),
					position: "he",
					popname: true,
					check(card) {
						return 6 / Math.max(1, get.value(card));
					},
					async precontent(event, trigger, player) {
						player.addTempSkill("jdlongdan_draw");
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
					return `将一张基本牌当作【${get.translation(card)}】使用`;
				}
				return `将一张【${card.name === "sha" ? "闪" : "杀"}】当作【${get.translation(card)}】使用`;
			},
		},
		hiddenCard(player, name) {
			if (get.type(name) !== "basic") {
				return false;
			}
			const marked = player.hasSkill("sblongdan_mark", null, null, false);
			if (!marked && name !== "sha" && name !== "shan") {
				return false;
			}
			return player.hasCard(lib.skill.jdlongdan.getFilter(name, player), "hs");
		},
		ai: {
			respondSha: true,
			respondShan: true,
			skillTagFilter(player, tag) {
				return lib.skill.jdlongdan.hiddenCard(player, tag === "respondSha" ? "sha" : "shan");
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
		derivation: "jdlongdanx",
		onremove(player) {
			player.removeSkill("sblongdan_mark");
		},
		subSkill: {
			backup: { audio: "sblongdan" },
			mark: { charlotte: true },
			draw: {
				charlotte: true,
				trigger: { player: ["useCardAfter", "respondAfter"] },
				filter(event, player) {
					if (player.hasSkill("jdlongdan_mark")) {
						return false;
					}
					return event.skill === "jdlongdan_backup";
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const result = (await player.draw(2).forResult()).cards;
					if (get.itemtype(result) === "cards") {
						player.addTempSkill("jdlongdan_mark", ["phaseChange", "phaseAfter"]);
					}
				},
			},
		},
	},
	jdjizhu: {
		inherit: "sbjizhu",
		audio: ["sbjizhu", 3],
		ai: {
			combo: "jdlongdan",
		},
	},
};

export const translate = {
	jd_sb_zhaoyun: "九鼎赵云",
	jd_sb_zhaoyun_prefix: "九鼎",
	jdlongdan: "龙胆",
	jdlongdan_info: "你可以将一张【杀】/【闪】当作【闪】/【杀】使用或打出。每阶段你首次以此法使用或打出牌结算结束后，摸两张牌。",
	jdjizhu: "积著",
	jdjizhu_info: `准备阶段开始时，你可以与一名其他角色“${get.poptip("rule_xieli")}”。其的下个结束阶段开始时，若你与其“协力”成功，则你修改${get.poptip("jdlongdan")}直到你的下个回合结束后。`,
};

export const dynamicTranslate = {
	jdlongdan(player) {
		return lib.translate["jdlongdan" + (player.hasSkill("sblongdan_mark", null, null, false) ? "x" : "") + "_info"];
	},
};

export const characterTitle = {
	jd_sb_zhaoyun: "截江救主",
};

export const rank = "bp";

export const rarity = "epic";
