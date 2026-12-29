import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yanxiang: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["kujian", "ruilian"],
		dieAudios: ["tw_yanxiang"],
	},
};

export const skill = {
	//阎象
	kujian: {
		audio: "twkujian",
		inherit: "twkujian",
		selectCard: [1, 2],
		logAudio: () => "twkujian1.mp3",
		async content(event, trigger, player) {
			const { cards, target } = event;
			player.addSkill("kujian_discard");
			const next = player.give(cards, target);
			next.gaintag.add("twkujianx");
			await next;
		},
		subSkill: {
			discard: {
				trigger: {
					global: ["loseAfter", "equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
				},
				forced: true,
				getIndex(event, player) {
					let list = [],
						players = game.filterPlayer().sortBySeat();
					for (const current of players) {
						let bool = ["useCard", "respond"].includes(event.getParent().name);
						if (current == player) {
							continue;
						}
						const evt = event.getl(current);
						if (!evt || !evt.hs || !evt.hs.length) {
							continue;
						}
						if (event.name == "lose") {
							for (const i in event.gaintag_map) {
								if (event.gaintag_map[i].includes("twkujianx")) {
									list.push([current, bool]);
								}
							}
							continue;
						}
						current.getHistory("lose", evt => {
							if (event != evt.getParent()) {
								return false;
							}
							for (const i in evt.gaintag_map) {
								if (evt.gaintag_map[i].includes("twkujianx")) {
									list.push([current, bool]);
								}
							}
						});
					}
					return list;
				},
				charlotte: true,
				logTarget(event, player, name, data) {
					return data[0];
				},
				logAudio(event, player, name, data) {
					let type = data[1];
					if (type) {
						return "twkujian2.mp3";
					}
					return "twkujian3.mp3";
				},
				async content(event, trigger, player) {
					const target = event.targets[0];
					const type = event.indexedData[1];
					if (type) {
						await game.asyncDraw([player, target], 2);
					} else {
						if (player.countCards("h")) {
							await player.chooseToDiscard(1, true, "h");
						}
						if (target.countCards("h")) {
							await target.chooseToDiscard(1, true, "h");
						}
					}
				},
			},
		},
	},
	ruilian: {
		audio: "twruilian",
		trigger: { global: "roundStart" },
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill))
				.set("ai", target => {
					let player = _status.event.player,
						att = get.attitude(player, target),
						eff = att / (player == target ? 2 : 1) + 1;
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
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			player.addSkill("ruilian_target");
			player.markAuto("ruilian_target", [target]);
		},
		subSkill: {
			target: {
				audio: "twruilian",
				onremove: true,
				intro: { content: "已选择$" },
				trigger: { global: "phaseEnd" },
				filter(event, player) {
					return player.getStorage("ruilian_target").includes(event.player);
				},
				direct: true,
				charlotte: true,
				async content(event, trigger, player) {
					const target = trigger.player;
					let cards = [];
					player.removeSkill("ruilian_target");
					target.getHistory("lose", evt => {
						if (evt.type == "discard") {
							cards.addArray(evt.cards2);
						}
					});
					if (!cards.length) {
						return;
					}
					let list = [];
					for (let type of ["basic", "trick", "equip"]) {
						for (let card of cards) {
							if (get.type2(card) == type) {
								list.push(type);
								break;
							}
						}
					}
					list.push("cancel2");
					const result = await player
						.chooseControl(list)
						.set("prompt", "睿敛：是否与" + get.translation(target) + "各获得一种类型的牌？")
						.set("ai", function () {
							let player = _status.event.player,
								list = _status.event.controls;
							if (player.hp <= 3 && !player.countCards("h", { name: ["shan", "tao"] }) && list.includes("basic")) {
								return "basic";
							}
							if (player.countCards("he", { type: "equip" }) < 2 && list.includes("equip")) {
								return "equip";
							}
							if (list.includes("trick")) {
								return "trick";
							}
							return list.remove("cancel2").randomGet();
						})
						.forResult();
					if (result.control != "cancel2") {
						player.logSkill("ruilian_target", target);
						let type = result.control;
						list = [target, player].sortBySeat(_status.currentPhase);
						cards = [];
						for (let current of list) {
							let card = get.discardPile(function (card) {
								return get.type2(card) == type && !cards.includes(card);
							});
							if (card) {
								cards.push(card);
								await current.gain(card, "gain2");
							}
						}
					}
				},
			},
		},
	},
};

export const translate = {
	yanxiang: "阎象",
	kujian: "苦谏",
	kujian_info: "出牌阶段限一次，你可以将至多两张手牌称为“谏”并交给一名其他角色，然后你获得以下效果：其他角色失去“谏”后，若为因使用或打出而失去，你与其各摸两张牌；否则你与其各弃置一张牌。",
	ruilian: "睿敛",
	ruilian_info: "每轮开始时，你可以选择一名角色。其下回合结束时，若其本回合弃置过牌，你可以选择其本回合弃置过的一种类别，你与其各从弃牌堆中获得一张此类别的牌。",
	"#yanxiang:die": "若遇明主，或可青史留名……",
};

export const characterTitle = {
	yanxiang: "明尚夙达",
};

export const rank = "bp";

export const rarity = "rare";
