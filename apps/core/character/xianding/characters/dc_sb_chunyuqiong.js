import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_sb_chunyuqiong: {
		sex: "male",
		group: "qun",
		hp: 5,
		skills: ["dcsblingshu", "dcsbwankang"],
		names: "淳于|琼",
	},
};

export const skill = {
	//谋淳于琼
	dcsblingshu: {
		audio: 2,
		enable: ["chooseToUse", "chooseToRespond"],
		onChooseToUse(event) {
			if (game.online) {
				return;
			}
			const player = event.player;
			event.set("lingshuEnable", player.hasHistory("damage") || player.hasHistory("sourceDamage"));
		},
		onChooseToRespond(event) {
			if (game.online) {
				return;
			}
			const player = event.player;
			event.set("lingshuEnable", player.hasHistory("damage") || player.hasHistory("sourceDamage"));
		},
		filter(event, player) {
			if (event.type === "wuxie") {
				return false;
			}
			if (event.lingshuEnable) {
				return false;
			}
			if (
				!player.countCards("hes", card => {
					if (_status.connectMode) {
						return true;
					}
					return get.type2(card) !== "basic";
				})
			) {
				return false;
			}
			return (
				get.inpileVCardList(info => {
					if (info[0] !== "basic") {
						return false;
					}
					return event.filterCard(get.autoViewAs({ name: info[2], nature: info[3] }, "unsure"), player, event);
				}).length > 0
			);
		},
		chooseButton: {
			dialog(event, player) {
				const vcards = get.inpileVCardList(info => {
					if (info[0] !== "basic") {
						return false;
					}
					return event.filterCard(get.autoViewAs({ name: info[2], nature: info[3] }, "unsure"), player, event);
				});
				return ui.create.dialog("领戍", [vcards, "vcard"]);
			},
			check(button) {
				if (get.event().getParent().type !== "phase") {
					return 1;
				}
				return get.player().getUseValue({ name: button.link[2], nature: button.link[3] });
			},
			backup(links, player) {
				return {
					audio: "dcsblingshu",
					popname: true,
					viewAs: { name: links[0][2], nature: links[0][3] },
					filterCard(card, player) {
						return get.type2(card) !== "basic";
					},
					selectCard: 1,
					position: "hes",
				};
			},
			prompt(links, player) {
				return `将一张非基本牌当${get.translation(links[0][3]) || ""}${get.translation(links[0][2])}使用或打出`;
			},
		},
		hiddenCard(player, name) {
			if (player.hasHistory("damage") || player.hasHistory("sourceDamage")) {
				return false;
			}
			return get.type(name) === "basic" && player.countCards("hes", card => _status.connectMode || get.type2(card) !== "basic") > 0;
		},
		ai: {
			respondSha: true,
			respondShan: true,
			skillTagFilter(player) {
				if (player.hasHistory("damage") || player.hasHistory("sourceDamage")) {
					return false;
				}
				return player.countCards("hes", card => _status.connectMode || get.type2(card) !== "basic") > 0;
			},
			order: 2,
			result: {
				player(player) {
					if (get.event().dying) {
						return get.attitude(player, get.event().dying);
					}
					return 1;
				},
			},
			tag: {
				recover: 1,
				save: 1,
			},
		},
		group: ["dcsblingshu_gain"],
		subSkill: {
			backup: {},
			gain: {
				audio: "dcsblingshu",
				trigger: {
					source: "damageSource",
					player: "damageEnd",
				},
				filter(event, player, name) {
					const key = name === "damageSource" ? "sourceDamage" : "damage";
					return player.getHistory(key, evt => evt.num > 0).indexOf(event) === 0 && _status.discarded?.length > 0;
				},
				prompt2: "随机获得一张本回合进入弃牌堆的牌",
				async content(event, trigger, player) {
					await player.gain(_status.discarded.randomGet(), "gain2");
				},
			},
		},
	},
	dcsbwankang: {
		audio: 2,
		trigger: {
			player: "dying",
		},
		async content(event, trigger, player) {
			await player.recover();
			player.addMark(event.name, 1);
			await player.draw(2);
			player.addTempSkill("dcsbwankang_sha");
		},
		marktext: "抗",
		intro: {
			name: "抗",
			name2: "抗",
			content: "mark",
		},
		ai: {
			save: true,
			order: 1,
			result: {
				player: 1,
			},
		},
		subSkill: {
			sha: {
				audio: "dcsbwankang",
				trigger: {
					global: "phaseEnd",
				},
				forced: true,
				charlotte: true,
				locked: false,
				async content(event, trigger, player) {
					while (true) {
						const targets = player.getHistory("damage").reduce((arr, evt) => {
							if (evt.source?.isIn()) {
								arr.add(evt.source);
							}
							return arr;
						}, []);
						const next = player
							.chooseToUse(function (card, player, event) {
								if (get.name(card) !== "sha") {
									return false;
								}
								return lib.filter.filterCard.apply(this, arguments);
							}, "顽抗：是否对本回合对你造成过伤害的角色使用一张【杀】？")
							.set("targetRequired", true)
							.set("complexSelect", true)
							.set("complexTarget", true)
							.set("filterTarget", function (card, player, target) {
								if (!get.event().targetx.includes(target)) {
									return false;
								}
								return lib.filter.filterTarget.apply(this, arguments);
							})
							.set("oncard", (card, player) => {
								player.removeMark("dcsbwankang", 1);
							})
							.set("targetx", targets);
						const result = await next.forResult();
						if (
							game.hasGlobalHistory("everything", evt => {
								if (evt.name !== "die") {
									return false;
								}
								return evt.reason?.getParent(next.name) === next;
							})
						) {
							player.clearMark("dcsbwankang");
						}
						if (!result?.bool) {
							break;
						}
					}
					if (player.hasMark("dcsbwankang")) {
						await player.die();
					}
				},
			},
		},
	},
};

export const translate = {
	dc_sb_chunyuqiong: "新杀谋淳于琼",
	dc_sb_chunyuqiong_prefix: "新杀谋",
	dcsblingshu: "领戍",
	dcsblingshu_info: "若你本回合未造成或受到过伤害，你可将一张非基本牌当作基本牌使用或打出。你每回合首次造成或受到伤害后，可随机获得一张本回合进入弃牌堆的牌。",
	dcsbwankang: "顽抗",
	dcsbwankang_info: "当你进入濒死状态时，可以回复1点体力，然后获得一个“抗”并摸两张牌；若如此做，本回合结束时你可对本回合对你造成过伤害的角色使用任意张【杀】（每使用一张便移去一个“抗”，以此法杀死角色则移去全部“抗”），然后若你还有“抗”，你死亡。",
	"#dcsblingshu1": "难道我，不知兵吗！",
	"#dcsblingshu2": "乌巢有我镇守，本初大可放心！",
	"#dcsbwankang1": "本将贪杯贪财，何曾贪生怕死！",
	"#dcsbwankang2": "弟兄们！给本将军顶住！",
	"#dc_sb_chunyuqiong:die": "胜负自天，何用为问乎！",
};

export const characterTitle = {
	dc_sb_chunyuqiong: "殊死难当",
};

export const rank = "am";

export const rarity = "epic";
