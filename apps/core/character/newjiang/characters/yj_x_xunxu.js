import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yj_x_xunxu: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["diyin", "boqia"],
	},
};

export const skill = {
	//笛音荀勖
	diyin: {
		audio: 2,
		forced: true,
		trigger: {
			global: ["loseAfter", "loseAsyncAfter", "cardsDiscardAfter"],
		},
		filter(event, player) {
			return player.countMark("diyin") >= 7 && event.getd()?.filterInD("d")?.length > 0;
		},
		async content(event, trigger, player) {
			const cards = trigger.getd().filterInD("d");
			player.setMark(event.name, 0, false);
			await player.gain({ cards, animate: "gain2" });
		},
		init(player, skill) {
			player.addSkill(`${skill}_mark`);
		},
		onremove(player, skill) {
			delete player.storage[skill];
			player.removeSkill(`${skill}_mark`);
		},
		intro: {
			markcount: "mark",
			content: "当前已失去：#/7",
		},
		group: ["diyin_damage"],
		subSkill: {
			mark: {
				charlotte: true,
				forced: true,
				popup: false,
				trigger: {
					global: ["loseEnd", "loseAsyncEnd", "equipEnd", "gainEnd", "addJudgeEnd", "addToExpansionEnd"],
				},
				filter(event, player) {
					return event.getl?.(player)?.cards2?.length > 0 && player.countMark("diyin") < 7;
				},
				async content(event, trigger, player) {
					const skill = "diyin";
					player.addMark(skill, 1, false);
				},
			},
			damage: {
				audio: "diyin",
				forced: true,
				trigger: {
					player: "damageEnd",
				},
				logTarget(event, player) {
					return game.filterPlayer(target => target.hp == player?.hp).sortBySeat();
				},
				async content(event, trigger, player) {
					const { targets } = event;
					await game.asyncDraw(targets);
				},
			},
		},
	},
	boqia: {
		audio: 2,
		usable: 1,
		hiddenCard(player, name) {
			if (player.getStat().skill?.boqia >= 0 || player.countCards("hes") < 3 || player.getStorage("boqia_used").includes(name)) {
				return false;
			}
			return get.type(name) == "basic" || (get.type(name) == "trick" && !get.tag({ name }, "damage"));
		},
		enable: "chooseToUse",
		getList(event, player) {
			return get.inpileVCardList(info => {
				if (player.getStorage("boqia_used").includes(info[2])) {
					return false;
				}
				return (info[0] == "basic" || (info[0] == "trick" && !get.tag({ name: info[2] }, "damage"))) && event.filterCard(get.autoViewAs({ name: info[2], nature: info[3] }, "unsure"), player, event);
			});
		},
		filter(event, player) {
			return player.countCards("hes") >= 3 && get.info("boqia").getList(event, player).length > 0;
		},
		chooseButton: {
			dialog(event, player) {
				return ui.create.dialog("博洽", [get.info("boqia").getList(event, player), "vcard"], "hidden");
			},
			check(button) {
				const event = get.event().getParent();
				if (event.type !== "phase") {
					return 1;
				}
				return get.player().getUseValue(get.autoViewAs({ name: button.link[2], nature: button.link[3] }, "unsure"));
			},
			prompt(links) {
				return '###博洽###<div class="text center">将三张牌当作' + (get.translation(links[0][3]) || "") + "【" + get.translation(links[0][2]) + "】使用</div>";
			},
			backup(links) {
				return {
					audio: "boqia",
					filterCard: true,
					selectCard: 3,
					position: "hes",
					popname: true,
					log: false,
					viewAs: { name: links[0][2], nature: links[0][3] },
					check(card) {
						const selected = ui.selected.cards.slice();
						if (selected.length) {
							const types = selected
								.concat([card])
								.map(card => get.type2(card))
								.unique();
							const suits = selected
								.concat([card])
								.map(card => get.suit(card))
								.unique();
							if (types.length == selected.length + 1 || suits.length == selected.length + 1) {
								return 8 - get.value(card);
							}
							return 6 - get.value(card);
						}
						return 6.5 - get.value(card);
					},
					async precontent(event, trigger, player) {
						player.logSkill("boqia");
						player.addTempSkill("boqia_used");
						player.markAuto("boqia_used", [event.result.card.name]);
						const { cards } = event.result;
						if (["type2", "suit"].some(key => cards?.map(card => get[key](card)).unique().length == 3)) {
							event.getParent().oncard = () => {
								const { card } = get.event();
								player
									.when("useCardAfter")
									.filter(evt => evt.card == card)
									.then(async (event, trigger, player) => {
										const result = await player
											.chooseTarget({
												prompt: `博洽：令一名角色将手牌调整至体力上限`,
												filterTarget: lib.filter.all,
												ai(target) {
													const player = get.player();
													const num = target.maxHp - target.countCards("h");
													if (num > 0) {
														return get.effect(target, { name: "draw" }, player, player) * num;
													} else if (num < 0) {
														return get.effect(target, { name: "guohe_copy2", position: "h" }, target, player) * -num;
													}
													return 0;
												},
												forced: true,
											})
											.forResult();
										if (result.targets?.length) {
											const {
												targets: [target],
											} = result;
											player.line(target);
											const num = target.maxHp - target.countCards("h");
											if (num > 0) {
												await target.draw({ num });
											} else if (num < 0) {
												await target.chooseToDiscard({ position: "h", selectCard: -num, forced: true });
											}
										}
										const stat = player.getStat().skill;
										if (typeof stat.boqia == "number") {
											delete stat.boqia;
										}
									});
							};
						}
					},
				};
			},
		},
		ai: {
			fireAttack: true,
			respondSha: true,
			respondShan: true,
			skillTagFilter(player, tag, arg) {
				if (arg === "respond") {
					return false;
				}
				return (() => {
					switch (tag) {
						case "fireAttack":
							return ["sha"];
						default:
							return [tag.slice("respond".length).toLowerCase()];
					}
				})().some(name => get.info("boqia").hiddenCard(player, name));
			},
			order() {
				const player = get.player();
				if (player.hasSkill("diyin")) {
					const mark = player.countMark("boqia_mark");
					if (mark + 3 >= 7) {
						return 8;
					}
					return 6;
				}
				return 5;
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
		subSkill: {
			backup: {},
			used: { charlotte: true, onremove: true },
		},
	},
};

export const translate = {
	yj_x_xunxu: "荀勖",
	diyin: "笛音",
	diyin_info: "锁定技，你每失去七次牌后，你获得下一次进入弃牌堆的牌；当你受到伤害后，所有体力与你相同的角色各摸一张牌。",
	boqia: "博洽",
	boqia_info: "每回合限一次，你可以将三张牌当一张基本牌或非伤害普通锦囊牌使用，若这三张牌的花色或类型均不同，此牌结算后你令一名角色将手牌调整至其体力上限，然后此技能可再次发动（每回合每种牌名限一次）。",
	"#diyin1": "五声十二律，一管纳乾坤。",
	"#diyin2": "昆山采蓝玉，裂石穿云，不若此间笛响。",
	"#boqia1": "夫金石丝竹之音，发自器而通于天。",
	"#boqia2": "天下之理，虽万变而卒归乎中。",
	"#yj_x_xunxu:die": "夺我凤皇池，诸君贺我邪！",
};

export const characterTitle = {
	yj_x_xunxu: "博律明识",
};
