import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_yanxiang: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["twkujian", "twruilian"],
	},
};

export const skill = {
	//阎象
	twkujian: {
		audio: 3,
		enable: "phaseUse",
		filterCard: true,
		selectCard: [1, 3],
		usable: 1,
		discard: false,
		lose: false,
		delay: false,
		filterTarget: lib.filter.notMe,
		global: "twkujian_ai",
		check(card) {
			if (ui.selected.cards.length && ui.selected.cards[0].name == "du") {
				return 0;
			}
			if (!ui.selected.cards.length && card.name == "du") {
				return 20;
			}
			var player = get.owner(card);
			if (ui.selected.cards.length >= Math.max(2, player.countCards("h") - player.hp)) {
				return 0;
			}
			if (player.hp == player.maxHp || player.storage.jsprende < 0 || player.countCards("h") <= 1) {
				var players = game.filterPlayer();
				for (var i = 0; i < players.length; i++) {
					if (players[i].hasSkill("haoshi") && !players[i].isTurnedOver() && !players[i].hasJudge("lebu") && get.attitude(player, players[i]) >= 3 && get.attitude(players[i], player) >= 3) {
						return 11 - get.value(card);
					}
				}
				if (player.countCards("h") > player.hp) {
					return 10 - get.value(card);
				}
				if (player.countCards("h") > 2) {
					return 6 - get.value(card);
				}
				return -1;
			}
			return 10 - get.value(card);
		},
		logAudio: () => 1,
		async content(event, trigger, player) {
			const { target, cards } = event;
			player.give(cards, target).gaintag.add("twkujianx");
			player.addSkill("twkujian_draw");
			player.addSkill("twkujian_discard");
		},
		ai: {
			expose: 0.2,
			order: 7,
			result: {
				target(player, target) {
					if (target.hasSkillTag("nogain")) {
						return 0;
					}
					if (ui.selected.cards.length && ui.selected.cards[0].name == "du") {
						if (target.hasSkillTag("nodu")) {
							return 0;
						}
						return -10;
					}
					if (target.hasJudge("lebu")) {
						return 0;
					}
					var nh = target.countCards("h");
					var np = player.countCards("h");
					if (player.hp == player.maxHp || player.storage.jsprende < 0 || player.countCards("h") <= 1) {
						if (nh >= np - 1 && np <= player.hp && !target.hasSkill("haoshi")) {
							return 0;
						}
					}
					return Math.max(1, 5 - nh);
				},
			},
			effect: {
				target_use(card, player, target) {
					if (player == target && get.type(card) == "equip") {
						if (player.countCards("e", { subtype: get.subtype(card) })) {
							if (
								game.hasPlayer(function (current) {
									return current != player && get.attitude(player, current) > 0;
								})
							) {
								return 0;
							}
						}
					}
				},
			},
		},
		subSkill: {
			draw: {
				audio: "twkujian2.mp3",
				trigger: { global: ["useCardAfter", "respondAfter"] },
				forced: true,
				logTarget: "player",
				charlotte: true,
				filter(event, player) {
					return player !== event.player;
				},
				getIndex(event, player) {
					let num = 0;
					event.player.getHistory("lose", evt => {
						const evtx = evt.relatedEvent || evt.getParent();
						if (event != evtx) {
							return false;
						}
						for (let i in evt.gaintag_map) {
							if (evt.gaintag_map[i].includes("twkujianx")) {
								num++;
							}
						}
					});
					return num;
				},
				async content(event, trigger, player) {
					await game.asyncDraw([player, trigger.player]);
					await game.delayx();
				},
			},
			discard: {
				audio: "twkujian3.mp3",
				trigger: {
					global: ["loseAfter", "equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
				},
				forced: true,
				charlotte: true,
				filter(event, player, name, target) {
					return target.isIn();
				},
				getIndex(event, player) {
					let targets = [];
					game.filterPlayer(current => {
						if (player === current) {
							return false;
						}
						let evt = event.getl(current);
						if (!evt || !evt.hs || !evt.hs.length) {
							return false;
						}
						if (event.name == "lose") {
							let name = event.getParent().name;
							if (name == "useCard" || name == "respond") {
								return false;
							}
							for (let i in event.gaintag_map) {
								if (event.gaintag_map[i].includes("twkujianx")) {
									targets.push(current);
								}
							}
							return false;
						}
						return current.hasHistory("lose", function (evt) {
							if (event != evt.getParent()) {
								return false;
							}
							let name = evt.relatedEvent?.name;
							if (name == "useCard" || name == "respond") {
								return false;
							}
							for (let i in evt.gaintag_map) {
								if (evt.gaintag_map[i].includes("twkujianx")) {
									targets.push(current);
								}
							}
							return false;
						});
					});
					return targets.sortBySeat();
				},
				logTarget(event, player, triggername, target) {
					return target;
				},
				async content(event, trigger, player) {
					let targets = [player, event.indexedData].sortBySeat();
					for (let tar of targets) {
						if (tar.countCards("he") > 0) {
							await tar.chooseToDiscard("he", true);
						}
					}
				},
			},
			ai: {
				charlotte: true,
				ai: {
					effect: {
						player_use(card, player, target) {
							if (
								card.cards &&
								card.cards.some(i => i.hasGaintag("twkujianx")) &&
								game.hasPlayer(current => {
									return get.attitude(player, current) > 0;
								})
							) {
								return [1, 1];
							}
						},
					},
				},
				mod: {
					aiOrder(player, card, num) {
						if (
							get.itemtype(card) == "card" &&
							card.hasGaintag("twkujianx") &&
							game.hasPlayer(current => {
								return get.attitude(player, current) > 0;
							})
						) {
							return num + 0.5;
						}
					},
					aiValue(player, card, num) {
						if (
							get.itemtype(card) == "card" &&
							card.hasGaintag("twkujianx") &&
							game.hasPlayer(current => {
								return get.attitude(player, current) > 0;
							})
						) {
							return num + 0.5;
						}
					},
				},
			},
		},
	},
	twruilian: {
		audio: 2,
		trigger: { global: "roundStart" },
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					ai(target) {
						const att = get.attitude(player, target);
						const eff = att / (player === target ? 2 : 1) + 1;
						if (att >= 0) {
							if (target.hasSkill("yongsi")) {
								return eff * 5;
							}
							if (target.hasSkill("zhiheng") || target.hasSkill("rezhiheng")) {
								return eff * 4;
							}
							if (target.hasSkill("rekurou")) {
								return eff * 3;
							}
							if (target.hasSkill("xinlianji") || target.hasSkill("dclianji")) {
								return eff * 2;
							}
							if (target.needsToDiscard()) {
								return eff * 1.5;
							}
							return eff;
						}
						return 0;
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const [target] = event.targets;
			player.markAuto("twruilian2", [target]);
			player.addSkill("twruilian2");
		},
	},
	twruilian2: {
		audio: "twruilian",
		trigger: { global: "phaseEnd" },
		direct: true,
		charlotte: true,
		onremove: true,
		sourceSkill: "twruilian",
		filter(event, player) {
			return player.getStorage("twruilian2").includes(event.player);
		},
		intro: { content: "已选择$" },
		async content(event, trigger, player) {
			player.removeSkill("twruilian2");
			const target = trigger.player;
			const cards = [];
			target.getHistory("lose", evt => {
				if (evt.type === "discard") {
					cards.addArray(evt.cards2);
				}
			});
			if (cards.length < 2) {
				return;
			}

			const controls = [];
			for (const type of ["basic", "trick", "equip"]) {
				if (cards.some(card => get.type2(card) === type)) {
					controls.push(type);
				}
			}
			controls.push("cancel2");
			const result = await player
				.chooseControl({
					controls,
					prompt: `睿敛：是否与${get.translation(target)}各获得一种类型的牌？`,
					ai() {
						const { controls, player } = get.event();
						if (player.hp <= 3 && !player.hasCards("h", { name: ["shan", "tao"] }) && controls.includes("basic")) {
							return "basic";
						}
						if (player.countCards("he", { type: "equip" }) < 2 && controls.includes("equip")) {
							return "equip";
						}
						if (controls.includes("trick")) {
							return "trick";
						}
						return controls.filter(control => control !== "cancel2").randomGet();
					},
				})
				.forResult();
			if (result.control === "cancel2") {
				return;
			}

			player.logSkill("twruilian2", target);
			const type = result.control;
			const targets = [target, player].sortBySeat(_status.currentPhase);
			const gains = [];
			for (const current of targets) {
				const card = get.discardPile(card => get.type2(card) === type && !gains.some(([, gainedCard]) => gainedCard === card));
				if (card) {
					gains.push([current, card]);
				}
			}
			for (const [current, card] of gains) {
				await current.gain({
					cards: [card],
					animate: "gain2",
				});
			}
		},
	},
};

export const translate = {
	tw_yanxiang: "TW阎象",
	tw_yanxiang_prefix: "TW",
	twkujian: "苦谏",
	twkujian_info: "出牌阶段限一次。你可以将至多三张手牌交给一名其他角色，称为“谏”，你获得以下效果：当其他角色使用或打出“谏”牌后，你与其各摸一张牌；当其他角色不因使用或打出而失去“谏”牌后，你与其各弃置一张牌。",
	twruilian: "睿敛",
	twruilian2: "睿敛",
	twruilian_info: "每轮开始时，你可以选择一名角色。其下回合结束时，若其本回合弃置过至少两张牌，你可以选择其本回合弃置过的一种类别，你与其各从弃牌堆中获得一张此类别的牌。",
	"#twkujian1": "吾之所言，皆为公之大业。",
	"#twkujian2": "明公虽奕世克昌，未若有周之盛。",
	"#twkujian3": "公岂徒有纳谏之名乎？",
	"#twruilian1": "公若擅进庸肆，必失民心！",
	"#twruilian2": "外敛虚进之势，内减弊民之政。",
	"#tw_yanxiang:die": "若遇明主，或可青史留名……",
};

export const characterTitle = {
	tw_yanxiang: "明尚夙达",
};

export const rank = "bp";

export const rarity = "epic";
