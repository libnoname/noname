import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	liuzhang: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["jutu", "yaohu", "rehuaibi"],
		isZhugong: true,
	},
};

export const skill = {
	//新刘璋
	jutu: {
		audio: "xiusheng",
		trigger: { player: "phaseZhunbeiBegin" },
		forced: true,
		filter(event, player) {
			return player.storage.yaohu && game.hasPlayer(current => current.group === player.storage.yaohu);
		},
		async content(event, trigger, player) {
			const cards = player.getExpansions("jutu");
			if (cards.length > 0) {
				await player.gain({
					cards,
					animate: "gain2",
				});
			}
			const num = game.countPlayer(current => current.group === player.storage.yaohu);
			await player.draw(num + 1);
			if (!num) {
				return;
			}
			const he = player.getCards("he");
			if (!he.length) {
				return;
			}
			let cards2 = he;
			if (he.length >= num) {
				const result = await player
					.chooseCard({
						prompt: `选择${get.cnNumber(num)}张牌作为“生”`,
						selectCard: num,
						position: "he",
						forced: true,
						allowChooseAll: true,
					})
					.forResult();
				if (result.bool && result.cards?.length) {
					cards2 = result.cards;
				}
			}
			if (cards2) {
				await player.addToExpansion({
					cards: cards2,
					source: player,
					animate: "give",
					gaintag: ["jutu"],
				});
			}
			await game.delayx();
		},
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
		onremove(player, skill) {
			const cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile({ cards });
			}
		},
		ai: {
			combo: "yaohu",
		},
	},
	yaohu: {
		audio: "yinlang",
		trigger: { player: "phaseBegin" },
		locked: false,
		filter(event, player) {
			return !player.hasSkill("yaohu_round") && game.hasPlayer(current => current.group && current.group !== "unknown");
		},
		async cost(event, trigger, player) {
			const list = game
				.filterPlayer(current => current.group != null && current.group !== "unknown")
				.map(current => current.group)
				.unique();
			list.sort((a, b) => lib.group.indexOf(a) - lib.group.indexOf(b));
			if (!player.hasSkill("yaohu")) {
				list.push("cancel2");
			}

			const getn = group =>
				game.countPlayer(current => {
					if (current.group !== group) {
						return false;
					}
					if (player === current) {
						return 2;
					}
					if (get.attitude(current, player) > 0) {
						return 1;
					}
					return 1.3;
				});
			const list2 = list.toSorted((a, b) => getn(b) - getn(a));
			const choice = list2[0];

			const result = await player
				.chooseControl({
					prompt: "邀虎：请选择一个势力",
					controls: list,
					ai() {
						return get.event().choice;
					},
				})
				.set("choice", choice)
				.forResult();

			event.result = {
				bool: result.control !== "cancel2",
				targets: game.filterPlayer(current => current.group === result.control),
				cost_data: {
					group: result.control,
				},
			};
		},
		async content(event, trigger, player) {
			const group = event.cost_data.group;
			game.log(player, "选择了", `#y${get.translation(`${group}2`)}`);
			player.storage.yaohu = group;
			player.markSkill("yaohu");
		},
		ai: {
			combo: "jutu",
		},
		intro: { content: "已选择了$势力" },
		group: "yaohu_gain",
		subSkill: {
			round: {},
			gain: {
				audio: "yinlang",
				trigger: { global: "phaseUseBegin" },
				filter(event, player) {
					return event.player !== player && event.player.group === player.storage.yaohu && event.player.isIn() && player.hasExpansions("jutu");
				},
				forced: true,
				locked: false,
				logTarget: "player",
				async content(event, trigger, player) {
					const target = trigger.player;
					if (!player.hasExpansions("jutu")) {
						return;
					}
					const result = await target
						.chooseButton({
							createDialog: ["选择获得一张“生”", player.getExpansions("jutu")],
							direct: true,
							forced: true,
							ai(button) {
								const player = get.player();
								return get.value(button.link, player);
							},
						})
						.forResult();
					if (result?.bool && result.links?.length) {
						await target.gain({
							cards: result.links,
							source: player,
							animate: "give",
							bySelf: true,
						});
					}
					let useSha = true;

					if (game.hasPlayer(current => current !== player && current !== target)) {
						let result = await player
							.chooseTarget({
								prompt: `选择${get.translation(target)}使用【杀】的目标`,
								filterTarget(card, player, target) {
									return target !== player && target !== _status.event.source;
								},
								forced: true,
								ai(target) {
									const evt = get.event();
									return get.effect(target, { name: "sha" }, evt.source, evt.player);
								},
							})
							.set("source", target)
							.forResult();
						if (!result?.bool || !result.targets?.length) {
							useSha = false;
						} else {
							const target2 = result.targets[0];
							result = await target
								.chooseToUse({
									prompt: `你可以对${get.translation(target2)}使用一张杀，否则本阶段你对${get.translation(player)}使用牌时，须交给其两张牌`,
									filterCard(card, player, event) {
										if (get.name(card) !== "sha") {
											return false;
										}
										return lib.filter.filterCard(card, player, event);
									},
									filterTarget(card, player, target) {
										if (target !== _status.event.sourcex && !ui.selected.targets.includes(_status.event.sourcex)) {
											return false;
										}
										return lib.filter.targetEnabled(card, player, target);
									},
									complexTarget: true,
								})
								.set("targetRequired", true)
								.set("complexSelect", true)
								.set("sourcex", target2)
								.set("addCount", false)
								.forResult();
							if (!result?.bool) {
								useSha = false;
							}
						}
					} else {
						useSha = false;
					}
					if (!useSha) {
						player.addTempSkill("yaohu_give", "phaseUseAfter");
						player.markAuto("yaohu_give", [target]);
					}
				},
			},
			give: {
				charlotte: true,
				onremove: true,
				audio: "yinlang",
				trigger: { target: "useCardToPlayer" },
				filter(event, player) {
					return player.getStorage("yaohu_give").includes(event.player) && get.is.damageCard(event.card);
				},
				forced: true,
				logTarget: "player",
				async content(event, trigger, player) {
					const target = event.targets[0];
					const result =
						target.countCards("he") < 2
							? { bool: false }
							: await target
									.chooseToGive({
										prompt: `交给${get.translation(player)}两张牌，或点击“取消”取消其为${get.translation(trigger.card)}的目标`,
										selectCard: 2,
										position: "he",
										target: player,
										ai(card) {
											const { player, target } = get.event();
											const att = get.attitude(player, target);
											if (att > 0) {
												return 7 - get.value(card);
											}
											if (player.countCards("he") <= 4) {
												return 0;
											}
											return 6 - get.value(card);
										},
									})
									.forResult();
					if (!result?.bool) {
						trigger.targets.remove(player);
						trigger.getParent().triggeredTargets1.remove(player);
						trigger.untrigger();
					}
				},
				intro: { content: "本阶段$使用伤害牌指定你为目标时，除非交给你两张牌，否则取消之" },
				ai: {
					effect: {
						target(card, player, target) {
							if (target.getStorage("yaohu_give").includes(player) && player.countCards("he") < 3 && get.tag(card, "damage")) {
								return "zerotarget";
							}
						},
					},
				},
			},
		},
	},
	rehuaibi: {
		audio: "huaibi",
		zhuSkill: true,
		mod: {
			maxHandcard(player, num) {
				if (player.storage.yaohu && player.hasZhuSkill("rehuaibi")) {
					return num + game.countPlayer(current => current.group === player.storage.yaohu);
				}
			},
		},
		ai: { combo: "yaohu" },
	},
	//刘璋
	xiusheng: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		forced: true,
		filter(event, player) {
			return player.storage.yinlang && game.hasPlayer(current => current.group === player.storage.yinlang);
		},
		async content(event, trigger, player) {
			if (player.storage.xiusheng && player.storage.xiusheng.length > 0) {
				player.unmarkSkill("xiusheng");
			}
			const num = game.countPlayer(current => current.group === player.storage.yinlang);
			if (num <= 0) {
				return;
			}
			await player.draw(num);
			const he = player.getCards("he");
			if (!he.length) {
				return;
			}
			let cards = he;
			if (he.length >= num) {
				const result = await player
					.chooseCard({
						prompt: `选择${get.cnNumber(num)}张牌作为“生”`,
						selectCard: num,
						position: "he",
						forced: true,
						allowChooseAll: true,
					})
					.forResult();
				if (!result?.bool || !result.cards?.length) {
					await game.delayx();
					return;
				}
				cards = result.cards;
			}
			player.markAuto("xiusheng", cards);
			game.log(player, "将", cards, "放在了武将牌上");
			await player.lose({
				cards,
				position: ui.special,
				toStorage: true,
			});
			await game.delayx();
		},
		intro: {
			content: "cards",
			onunmark: "throw",
		},
		ai: { combo: "yinlang" },
	},
	yinlang: {
		audio: 2,
		trigger: { player: "phaseBegin" },
		filter(event, player) {
			return !player.hasSkill("yinlang_round") && game.hasPlayer(current => current.group && current.group !== "unknown");
		},
		async cost(event, trigger, player) {
			const list = game
				.filterPlayer(current => current.group && current.group !== "unknown")
				.map(current => current.group)
				.toUniqued();
			list.sort((a, b) => lib.group.indexOf(a) - lib.group.indexOf(b));
			if (!player.hasSkill("yinlang")) {
				list.push("cancel2");
			}

			const getn = group =>
				game.countPlayer(current => {
					if (current.group !== group) {
						return false;
					}
					if (get.attitude(current, player) > 0) {
						return 1.5;
					}
					if (!current.inRange(player)) {
						return 1;
					}
					return 0.6;
				});
			const choice = list.toSorted((a, b) => getn(b) - getn(a))[0];

			const result = await player
				.chooseControl({
					prompt: "引狼：请选择一个势力",
					controls: list,
					ai() {
						return get.event().choice;
					},
				})
				.set("choice", choice)
				.forResult();

			event.result = {
				bool: result.control !== "cancel2",
				targets: game.filterPlayer(current => current.group === result.control),
				cost_data: {
					group: result.control,
				},
			};
		},
		async content(event, trigger, player) {
			const group = event.cost_data.group;

			game.log(player, "选择了", `#y${get.translation(`${group}2`)}`);
			player.storage.yinlang = group;
			player.markSkill("yinlang");
		},
		ai: { combo: "xiusheng" },
		intro: { content: "已选择了$势力" },
		group: "yinlang_gain",
		subSkill: {
			round: {},
			gain: {
				audio: "yinlang",
				trigger: { global: "phaseUseBegin" },
				forced: true,
				locked: false,
				filter(event, player) {
					return event.player.group === player.storage.yinlang && event.player.isIn() && player.getStorage("xiusheng").length > 0;
				},
				logTarget: "player",
				async content(event, trigger, player) {
					const str = get.translation(player);
					const target = trigger.player;
					const result = await target
						.chooseControl({
							choiceList: [`获得${str}的一张“生”，然后本阶段使用牌时只能指定其为目标`, `令${str}获得一张“生”`],
							ai() {
								const { player, target } = get.event();
								if (get.attitude(player, target) > 0) {
									return 1;
								}
								if (!player.hasCards("hs", card => player.hasValueTarget(card, null, true) && (!player.canUse(card, target, null, true) || get.effect(target, card, player, player) < 0))) {
									return 0;
								}
								return 1;
							},
						})
						.set("target", target)
						.forResult();
					if (typeof result?.index !== "number") {
						return;
					}
					const gainner = result.index === 0 ? target : player;
					if (player.getStorage("xiusheng").length) {
						const result2 = await gainner
							.chooseButton({
								createDialog: ["选择获得一张“生”", player.storage.xiusheng],
								forced: true,
							})
							.forResult();
						if (result2?.links?.length) {
							player.unmarkAuto("xiusheng", result2.links);
							await gainner.gain(result2.links, "gain2");
						}
					}
					if (result.index === 0) {
						target.markAuto("yinlang_block", [player]);
						target.addTempSkill("yinlang_block", "phaseUseAfter");
					}
				},
			},
			block: {
				mod: {
					playerEnabled(card, player, target) {
						const info = get.info(card);
						if (info && info.singleCard && ui.selected.cards.length) {
							return;
						}
						if (!player.getStorage("yinlang_block").includes(target)) {
							return false;
						}
					},
				},
				onremove: true,
			},
		},
	},
	huaibi: {
		audio: 2,
		zhuSkill: true,
		mod: {
			maxHandcard(player, num) {
				if (player.storage.yinlang && player.hasZhuSkill("huaibi")) {
					return num + game.countPlayer(current => current.group === player.storage.yinlang);
				}
			},
		},
		ai: { combo: "yinlang" },
	},
};

export const translate = {
	liuzhang: "刘璋",
	xiusheng: "休生",
	xiusheng_info: `锁定技，准备阶段，你将所有“生”置入弃牌堆，然后摸X张牌，并将等量的牌置于武将牌上，称为“生”（X为你因${get.poptip("yinlang")}而选择的势力的存活角色数）。`,
	yinlang: "引狼",
	yinlang_info: "①每轮限一次。回合开始时，你选择场上的一个势力。②一名角色的出牌阶段开始时，若其势力与你选择的势力相同，则其选择一项：1.获得你的一张“生”，然后其本回合使用牌时不能指定你以外的角色为目标。2.你获得一张“生”。",
	huaibi: "怀璧",
	huaibi_info: `主公技，锁定技。你的手牌上限+X（X为你因${get.poptip("yinlang")}而选择的势力的存活角色数）。`,
	jutu: "据土",
	jutu_info: `锁定技，准备阶段，你获得所有你武将牌上的“生”，然后摸X+1张牌，然后将X张牌置于你的武将牌上，称为“生”（X为你因${get.poptip("yaohu")}选择势力的角色数量)。`,
	yaohu: "邀虎",
	yaohu_info: "每轮限一次，你的回合开始时，你须选择场上一个势力。该势力其他角色的出牌阶段开始时，其获得你的一张“生”，然后其须选择一项：①对你指定的另一名的其他角色使用一张【杀】（无距离和次数限制）；②直到本阶段结束，其使用伤害牌指定你为目标时，除非交给你两张牌，否则取消之。",
	rehuaibi: "怀璧",
	rehuaibi_info: `主公技，锁定技。你的手牌上限+X（X为你因${get.poptip("yaohu")}选择势力的角色数量)。`,
	"#xiusheng1": "百姓安乐足矣，穷兵黩武实不可取啊。",
	"#xiusheng2": "内乱初定，更应休养生息。",
	"#yinlang1": "益州疲敝，还望贤兄相助。",
	"#yinlang2": "内讨米贼，外拒强曹，璋无宗兄，万万不可啊。",
	"#huaibi1": "哎！吾本无罪，怀璧其罪啊。",
	"#huaibi2": "粮草尽皆在此，宗兄可自取之。",
	"#liuzhang:die": "引狼入室，噬脐莫及啊！",
};

export const characterTitle = {
	liuzhang: "半生黯然",
};

export const characterIntro = {
	liuzhang: "刘璋（生卒年不详），字季玉，江夏竟陵（今湖北省天门市）人。东汉末年宗室、军阀，益州牧刘焉幼子，在父亲刘焉死后继任益州牧。刘璋为人懦弱多疑。汉中张鲁骄纵，不听刘璋号令，于是刘璋杀张鲁母弟，双方成为仇敌，刘璋派庞羲攻击张鲁，战败。后益州内乱，平定后，又有曹操将前来袭击的消息。在内外交逼之下，刘璋听信手下张松、法正之言，迎接刘备入益州，想借刘备之力，抵抗曹操。不料此举乃引狼入室，刘备反手攻击刘璋，又有法正为内应，进至成都。成都吏民都想抵抗刘备，但刘璋为百姓计而开城出降，群下莫不流涕。刘备占据成都后，刘璋以振威将军的身份被迁往荆州居住，关羽失荆州后，刘璋归属东吴，被孙权任命为益州牧，不久后去世，卒年不详。",
};

export const rank = "b";

export const rarity = "rare";
