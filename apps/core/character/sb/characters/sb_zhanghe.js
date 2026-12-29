import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sb_zhanghe: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["sbqiaobian", "sbliaoshi"],
	},
};

export const skill = {
	//谋张郃·重做
	sbqiaobian: {
		getNum(player) {
			let num = 0;
			for (const position of ["h", "e", "j"]) {
				const cards = player.getDiscardableCards(player, position);
				if (position === "j") {
					num += cards.filter(card => {
						const cardj = card.viewAs ? { name: card.viewAs } : card;
						if (cardj.name === "xumou_jsrg") {
							return false;
						}
						return get.effect(player, cardj, player, player) < 0;
					}).length;
				} else if (position === "e") {
					num += cards.filter(card => {
						if (get.value(card, player) < 7) {
							return true;
						}
						if (player.isDamaged() && card.name === "baiyin" && get.recoverEffect(player, player, player) > 0) {
							return player.hp === 1 && !player.hujia;
						}
						return false;
					}).length;
				} else {
					num += cards.filter(card => get.value(card, player) < 6.5).length;
				}
			}
			// 一次至多弃置三张牌
			return Math.min(3, num);
		},
		choice: {
			phaseDraw(player, bool = false, numx = 0) {
				let i;
				let num = 0;
				let num2 = 0;
				const players = game.players;
				for (i = 0; i < players.length; i++) {
					if (player !== players[i] && players[i].countCards("h")) {
						const att = get.attitude(player, players[i]);
						if (att <= 0) {
							num++;
						}
						if (att < 0) {
							num2++;
						}
					}
				}
				if (num >= 2 && num2 > 0) {
					if (bool) {
						const max = get.info("sbqiaobian").getNum(player);
						if (max === 1 && !player.needsToDiscard()) {
							return 4.5;
						}
					} else {
						if (numx === 1 && !player.needsToDiscard()) {
							return 4.5;
						}
					}
					return !player.needsToDiscard() ? 3 : 2;
				}
				if (!num2) {
					return 0;
				}
				return 1.5;
			},
			phaseUse(player, bool = false, numx = 0) {
				if (player.canMoveCard(true)) {
					if (bool) {
						const max = get.info("sbqiaobian").getNum(player);
						if (max === 1 && player.countCards("h", card => player.hasValueTarget(card)) > 2) {
							return 0;
						}
						return player.countCards("h") >= game.players.length - 1 ? 2 : 1;
					} else {
						if (numx === 1 && player.countCards("h", card => player.hasValueTarget(card)) > 2) {
							return 0;
						}
						return 1.5;
					}
				}
				return 0;
			},
			phaseDiscard(player, bool = false, numx = 0) {
				if (player.countCards("h") >= game.players.length - 1 || player.needsToDiscard() >= 3) {
					return 4;
				}
				return 3.5;
			},
		},
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return player.hasDiscardableCards(player, "hej");
		},
		async cost(event, trigger, player) {
			const num1 = ["phaseDraw", "phaseUse", "phaseDiscard"].filter(phase => get.info(event.skill).choice[phase](player, true) > 0).length;
			const num2 = get.info(event.skill).getNum(player);
			event.result = await player
				.discardPlayerCard({
					prompt: get.prompt2(event.skill),
					target: player,
					position: "hej",
					selectButton: [1, 3],
				})
				.set("chooseonly", true)
				.set("filterButton", button => {
					const card = button.link;
					const player = get.player();
					return lib.filter.cardDiscardable(card, player);
				})
				.set("ai", button => {
					const { player, numx } = get.event();
					const card = button.link;
					if (ui.selected.buttons.length >= numx) {
						return 0;
					}
					if (get.position(card) === "j") {
						const cardj = card.viewAs ? { name: card.viewAs } : card;
						if (cardj.name === "xumou_jsrg") {
							return 0;
						}
						return -get.effect(player, cardj, player, player);
					}
					return 7 - get.value(card);
				})
				.set("numx", Math.min(num1, num2))
				.forResult();
		},
		async content(event, trigger, player) {
			const { cards } = event;
			await player.discard({ cards });
			const num = cards.length;
			const list = ["phaseDraw", "phaseUse", "phaseDiscard"];
			const result = await player
				.chooseButton({
					createDialog: [`###巧变###<div class='text center'>请选择要跳过的${get.cnNumber(num)}个阶段</div>`, [list.map(phase => [phase, get.translation(phase)]), "tdnodes"]],
					forced: true,
					selectButton: num,
				})
				.set("direct", true)
				.set("ai", button => {
					const { player, numx } = get.event();
					const link = button.link;
					return get.info("sbqiaobian").choice[link](player, true, numx);
				})
				.set("numx", num)
				.forResult();
			for (const phase of list.filter(phase => result.links?.includes(phase))) {
				player.skip(phase);
				game.log(player, "跳过了", `#y${get.translation(phase)}`);
				player.addTempSkill(`${event.name}_${phase}`);
			}
		},
		subSkill: {
			phaseDraw: {
				audio: "sbqiaobian",
				charlotte: true,
				trigger: { player: ["Skipped", "Cancelled"].map(i => `phaseDraw${i}`) },
				filter(event, player) {
					return game.hasPlayer(target => target !== player && target.hasGainableCards(player, "h"));
				},
				async cost(event, trigger, player) {
					event.result = await player
						.chooseTarget({
							prompt: get.prompt(event.skill),
							prompt2: "获得至多两名其他角色各一张手牌",
							selectTarget: [1, 2],
							filterTarget: (card, player, target) => target !== player && target.hasGainableCards(player, "h"),
							ai: target => get.effect(target, { name: "shunshou_copy2", position: "h" }, get.player(), get.player()),
						})
						.forResult();
				},
				async content(event, trigger, player) {
					const next = player.gainMultiple(event.targets);
					next.gaintag.add("sbqiaobian");
					await next;
				},
			},
			phaseUse: {
				audio: "sbqiaobian",
				charlotte: true,
				trigger: { player: ["Skipped", "Cancelled"].map(i => `phaseUse${i}`) },
				filter(event, player) {
					return player.canMoveCard();
				},
				prompt2: "移动场上一张牌",
				check(event, player) {
					return player.canMoveCard(true);
				},
				async content(event, trigger, player) {
					const num = player.countCards("he");
					const result = await player.moveCard({ forced: true }).forResult();
					if (result?.targets?.length) {
						const target = result.targets[1];
						if (target === player) {
							const { card } = result;
							player.addGaintag(card, "sbqiaobian");
						}
						if (num === player.countCards("he")) {
							const result = await player
								.chooseBool({
									prompt: `巧变：你可以令${get.translation(target)}摸两张牌`,
									choice: get.effect(target, { name: "draw" }, player, player) > 0,
								})
								.forResult();
							if (result?.bool) {
								const next = target.draw(2);
								next.gaintag.add("sbqiaobian");
								await next;
							}
						}
					}
				},
			},
			phaseDiscard: {
				audio: "sbqiaobian",
				charlotte: true,
				trigger: { player: ["Skipped", "Cancelled"].map(i => `phaseDiscard${i}`) },
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					const next = player.draw(2);
					next.gaintag.add("sbqiaobian");
					await next;
					player.addTempSkill("sbqiaobian_phaseJieshu");
				},
			},
			phaseJieshu: {
				audio: "sbqiaobian",
				charlotte: true,
				forced: true,
				locked: false,
				trigger: { player: "phaseJieshuBegin" },
				filter(event, player) {
					return player.countCards("h") >= game.players.length;
				},
				async content(event, trigger, player) {
					player.removeSkill(event.name);
					const evt = trigger.getParent("phase", true);
					if (evt) {
						evt.phaseList.splice(evt.num + 1, 0, `phaseUse|${event.name}`);
					}
				},
			},
		},
	},
	sbliaoshi: {
		audio: 2,
		enable: ["chooseToUse", "chooseToRespond"],
		hiddenCard(player, name) {
			return (
				/*get.type(name) === "basic" &&
				lib.inpile.includes(name) &&*/
				["sha", "shan"].includes(name) && player.hasCards("he", card => card.hasGaintag("sbqiaobian")) && !player.getStat().skill.sbliaoshi
			);
		},
		getList(event, player) {
			return get.inpileVCardList(info => {
				/*if (info[0] !== "basic") {
					return false;
				}*/
				if (!["sha", "shan"].includes(info[2])) {
					return false;
				}
				const card = get.autoViewAs({ name: info[2], nature: info[3] }, "unsure");
				return event.filterCard(card, player, event);
			});
		},
		usable: 1,
		filter(event, player) {
			return get.info("sbliaoshi").getList(event, player).length && player.hasCards("he", card => card.hasGaintag("sbqiaobian"));
		},
		chooseButton: {
			dialog(event, player) {
				const list = get.info("sbliaoshi").getList(event, player);
				const dialog = ui.create.dialog("料势", [list, "vcard"], "hidden");
				dialog.direct = true;
				return dialog;
			},
			check(button) {
				if (_status.event.getParent().type !== "phase") {
					return 1;
				}
				if (button.link[2] === "shan") {
					return 3;
				}
				const player = get.player();
				if (button.link[2] === "jiu") {
					if (player.getUseValue({ name: "jiu" }) <= 0) {
						return 0;
					}
					if (player.countCards("h", "sha")) {
						return player.getUseValue({ name: "jiu" });
					}
				}
				return player.getUseValue({ name: button.link[2], nature: button.link[3] }) / 4;
			},
			backup(links, player) {
				return {
					audio: "sbliaoshi",
					filterCard(card, player) {
						return card.hasGaintag("sbqiaobian");
					},
					position: "he",
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
					},
					popname: true,
				};
			},
			prompt(links, player) {
				return `将一张“巧变”牌当作${get.translation(links[0][3]) || ""}【${get.translation(links[0][2])}】使用或打出`;
			},
		},
		ai: {
			order: 6,
			combo: "sbqiaobian",
			respondShan: true,
			respondSha: true,
			skillTagFilter(player) {
				if (!player.hasCards("he", card => card.hasGaintag("sbqiaobian"))) {
					return false;
				}
			},
			/*tag: {
				recover: 1,
				save: 1,
			},*/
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
};

export const translate = {
	sb_zhanghe_prefix: "谋",
	sb_zhanghe: "谋张郃",
	sbqiaobian: "巧变",
	sbqiaobian_info: "准备阶段，你可以弃置你区域里的至多三张牌，跳过等量个阶段（判定阶段和结束阶段除外），并于跳过对应阶段后执行对应效果。若以此法跳过：摸牌阶段，你可以获得至多两名其他角色各一张手牌；出牌阶段，你可以移动场上的一张牌，然后若你的牌数未增加，你可以令牌数因此增加的角色摸两张牌；弃牌阶段，你摸两张牌，然后结束阶段，若你的手牌数不小于场上角色数，你执行一个额外的出牌阶段（你因此获得的牌或移动至你装备区的牌称为“巧变”牌）。",
	sbliaoshi: "料势",
	sbliaoshi_info: `每回合限一次，你可以将一张“巧变”牌当【杀】或【闪】使用或打出。`,
	"#sbqiaobian1": "将计就计，变夺胜机。",
	"#sbqiaobian2": "因势而变，则可引势而为。",
	"#sbliaoshi1": "能而示之不能，用而示之不用。",
	"#sbliaoshi2": "欲攻其东，先击其西，敌必分兵救之。",
	"#sb_zhanghe:die": "未料竟中孔明之计……",
};

export const characterTitle = {
	sb_zhanghe: "料敌机先",
};

export const rank = "am";

export const rarity = "rare";
