import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_sb_zhuran: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["dcsbzhenyu", "dcsbjielu"],
	},
};

export const skill = {
	//谋朱然
	dcsbzhenyu: {
		audio: 2,
		enable: "chooseToUse",
		filter(event, player) {
			if (!game.hasPlayer(current => !current.isLinked())) {
				return false;
			}
			return (
				get.inpileVCardList(info => {
					if (info[0] !== "basic") {
						return false;
					}
					const card = get.autoViewAs({ name: info[2], nature: info[3], isCard: true });
					return event.filterCard(card, player, event);
				}).length > 0
			);
		},
		chooseButton: {
			dialog(event, player) {
				const list = get.inpileVCardList(info => {
					if (info[0] !== "basic") {
						return false;
					}
					const card = get.autoViewAs({ name: info[2], nature: info[3], isCard: true });
					return event.filterCard(card, player, event);
				});
				return ui.create.dialog("镇御", [list, "vcard"]);
			},
			check(button) {
				if (get.event().getParent().type !== "phase") {
					return 1;
				}
				return get.player().getUseValue(get.autoViewAs({ name: button.link[2], nature: button.link[3], isCard: true }));
			},
			backup(links, player) {
				return {
					audio: "dcsbzhenyu",
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
						isCard: true,
					},
					selectCard: -1,
					filterCard: () => false,
					log: false,
					async precontent(event, trigger, player) {
						if (!game.hasPlayer(current => !current.isLinked())) {
							event.getParent().goto(0);
							return;
						}
						const { targets } = await player
							.chooseTarget("镇御：请横置一名角色", true, (_, player, target) => !target.isLinked())
							.set("ai", target => {
								return get.effect(target, { name: "tiesuo" }, get.player(), get.player());
							})
							.forResult();
						if (targets?.length) {
							await player.logSkill("dcsbzhenyu");
							player.line(targets[0]);
							await targets[0].link(true);
							player.addSkill("dcsbzhenyu_disable");
							player.markAuto("dcsbzhenyu_disable", event.result.card.name);
						}
					},
				};
			},
		},
		subSkill: {
			backup: {},
			disable: {
				audio: "dcsbzhenyu",
				charlotte: true,
				init(player, skill) {
					player.disableSkill(skill, "dcsbzhenyu");
				},
				onremove(player, skill) {
					player.enableSkill(skill);
					player.removeStorage(skill);
				},
				trigger: {
					player: "useCard",
					global: "roundEnd",
				},
				filter(event, player) {
					if (event.name !== "useCard") {
						return true;
					}
					if (!player.hasStorage("dcsbzhenyu_disable", get.name(event.card))) {
						return false;
					}
					return player.hasHistory("lose", evt => {
						const evtx = evt.relatedEvent || evt.getParent();
						if (evtx !== event) {
							return false;
						}
						return evt.getl(player)?.hs?.length;
					});
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					player.removeSkill(event.name);
				},
			},
		},
		hiddenCard(player, name) {
			return get.type(name) === "basic" && lib.inpile.includes(name) && game.hasPlayer(current => !current.isLinked());
		},
		ai: {
			respondSha: true,
			respondShan: true,
			order: 15,
			//save: true,
			skillTagFilter(player, tag, arg) {
				if (arg === "respond") {
					return false;
				}
				if (!game.hasPlayer(current => !current.isLinked())) {
					return false;
				}
			},
			result: {
				player(player) {
					if (_status.event.dying) {
						return get.attitude(player, _status.event.dying);
					}
					return 1;
				},
			},
		},
	},
	dcsbjielu: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return game.hasPlayer(current => get.info("dcsbjielu").filterTarget(null, player, current));
		},
		filterTarget(card, player, target) {
			if (target.hasSkill("nzry_jieying")) {
				return target.isLinked() && target.hasDiscardableCards(player, "he");
			}
			return target.isLinked();
		},
		async content(event, trigger, player) {
			const [target] = event.targets;
			await target.link(false);
			if (target.countDiscardableCards(player, "he")) {
				const { links } = await player.discardPlayerCard(target, true, "he").forResult();
				if (links?.length) {
					const number = get.number(links[0]);
					if (typeof number === "number") {
						player.setStorage("dcsbjielu_effect", [target, number], true);
						player.addTempSkill("dcsbjielu_effect");
					}
				}
			}
		},
		subSkill: {
			effect: {
				charlotte: true,
				init(player, skill) {
					const [target, num] = player.getStorage(skill);
					if (target) {
						player.markSkillCharacter(skill, target, "截路", `若下一张进入弃牌堆的牌点数大于${num}，你对${get.translation(target)}造成1点伤害`);
					}
				},
				onremove: true,
				trigger: {
					global: ["loseAfter", "loseAsyncAfter", "cardsDiscardAfter"],
				},
				filter(event, player) {
					return event.getd()?.length;
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const [target, num] = player.getStorage(event.name);
					player.removeSkill(event.name);
					const number = get.number(trigger.getd()[0]);
					if (typeof number === "number") {
						if (target?.isIn() && typeof num === "number" && number > num) {
							player.logSkill("dcsbjielu", target);
							await target.damage();
						}
					}
				},
			},
		},
		ai: {
			order: 10,
			result: {
				target: -1,
			},
		},
	},
};

export const translate = {
	dc_sb_zhuran: "新杀谋朱然",
	dc_sb_zhuran_prefix: "新杀|谋",
	dcsbzhenyu: "镇御",
	dcsbzhenyu_info: "当你需要使用基本牌时，你可以横置一名角色，然后视为使用此牌。若如此做，此技能失效直到每轮结束或你从手牌中使用同名牌。",
	dcsbjielu: "截路",
	dcsbjielu_info: "出牌阶段，你可以重置一名已横置的角色并弃置其一张牌，然后若此回合下一次进入弃牌堆的牌点数大于此牌，你对其造成1点伤害。",
	"#dcsbzhenyu1": "敌如浪、城如礁，碎之如雪！",
	"#dcsbzhenyu2": "纵有千军来犯，吾亦不退半分！",
	"#dcsbjielu1": "刘备望风披靡，我等釜底抽薪！",
	"#dcsbjielu2": "取兵断其归途，汉王必成瓮中之鳖。",
	"#dc_sb_zhuran:die": "不好！叫刘备那厮逃了！",
};

export const characterTitle = {
	dc_sb_zhuran: "孤城镇岳",
};

export const rank = "ap";

export const rarity = "epic";
