import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_kotori: {
		sex: "female",
		group: "key",
		hp: 3,
		skills: ["kotori_yumo", "kotori_huazhan"],
		names: "神户|小鸟",
	},
};

export const skill = {
	//神户小鸟
	kotori_yumo: {
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		forced: true,
		charlotte: true,
		filter(event, player) {
			return event.name != "phase" || game.phaseNumber == 0;
		},
		derivation: ["kotori_skill_wei", "kotori_skill_shu", "kotori_skill_wu", "kotori_skill_qun", "kotori_skill_jin", "kotori_skill_key"],
		async content(event, trigger, player) {
			const list = ["wei", "shu", "wu", "qun", "jin"];
			for (const i of list) {
				if (!player.hasMark("kotori_yumo_" + i)) {
					player.addMark("kotori_yumo_" + i, 1, false);
					game.log(player, "获得了一个", lib.translate["kotori_yumo_" + i].replace(/魔物/g, "【魔物】"));
				}
			}
		},
		group: ["kotori_yumo_damage", "kotori_yumo_gain"],
	},
	kotori_yumo_damage: {
		trigger: { global: "damageEnd" },
		forced: true,
		filter(event, player) {
			let name = "kotori_yumo_" + event.player.group;
			return lib.skill[name] && !player.hasMark(name);
		},
		popup: false,
		async content(event, trigger, player) {
			game.log(player, "对", trigger.player, "发动了", "#g【驭魔】");
			const group = trigger.player.group;
			player.popup("驭魔", get.groupnature(group));
			player.addMark("kotori_yumo_" + group, 1, false);
			game.log(player, "获得了一个", lib.translate["kotori_yumo_" + group].replace(/魔物/g, "【魔物】"));
		},
	},
	kotori_yumo_gain: {
		trigger: { player: "phaseBegin" },
		filter(event, player) {
			let list = ["wei", "shu", "wu", "qun", "key", "jin"];
			for (const i in list) {
				if (player.hasMark("kotori_yumo_" + list[i])) {
					return true;
				}
			}
			return false;
		},
		async cost(event, trigger, player) {
			const list = ["wei", "shu", "wu", "qun", "key", "jin"];
			const list2 = [];
			for (const i of list) {
				if (player.hasMark("kotori_yumo_" + i)) {
					list2.push("kotori_skill_" + i);
				}
			}
			list2.push("cancel2");
			const { control } = await player
				.chooseControl(list2)
				.set("prompt", "###是否发动【驭魔】？###弃置对应的标记并获得下列技能中的一个，或点取消，不获得技能")
				.set(
					"choice",
					(function () {
						if (
							list2.includes("kotori_skill_shu") &&
							player.countCards("h", card => {
								return get.name(card, player) == "sha" && player.getUseValue(card) > 0;
							}) > 1
						) {
							return "kotori_skill_shu";
						}
						if (list2.includes("kotori_skill_key") && player.hp > 1) {
							return "kotori_skill_key";
						}
						if (list2.includes("kotori_skill_qun") && player.isDamaged() && player.needsToDiscard() > 1) {
							return "kotori_skill_qun";
						}
						return "cancel2";
					})()
				)
				.set("ai", () => {
					return _status.event.choice;
				})
				.forResult();
			event.result = {
				bool: control !== "cancel2",
				cost_data: { control },
			};
		},
		async content(event, trigger, player) {
			const result = event.cost_data;
			if (result.control != "cancel2") {
				const name = "kotori_yumo_" + result.control.slice(13);
				player.removeMark(name, 1, false);
				game.log(player, "移去了一个", lib.translate[name].replace(/魔物/g, "【魔物】"));
				await player.addTempSkills(result.control);
				game.log(player, "获得了技能", lib.translate[name].replace(/魔物/g, "【" + get.translation(result.control) + "】"));
			}
		},
	},
	kotori_skill_wei: {
		trigger: { player: "phaseBegin" },
		filter(event, player) {
			return player.countCards("he") > 0;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCardTarget({
					prompt: get.prompt2(event.skill),
					filterCard: lib.filter.cardDiscardable,
					filterTarget(card, player, target) {
						return player != target;
					},
					position: "he",
					ai1(card) {
						return 6 - get.value(card);
					},
					ai2(target) {
						return (1 / (1 + target.countCards("he"))) * -get.attitude(_status.event.player, target);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const { cards } = event;
			const target = event.targets[0];
			await player.discard(cards);
			const result = await target
				.chooseToDiscard("弃置一张牌，或令" + get.translation(player) + "摸一张牌", "he")
				.set("ai", lib.skill.zhiheng.check)
				.forResult();
			if (!result.bool) {
				await player.draw();
			}
		},
	},
	kotori_skill_shu: {
		mod: {
			cardUsable(card, player, num) {
				if (card.name == "sha") {
					return num + 1;
				}
			},
		},
		trigger: { player: "phaseUseEnd" },
		forced: true,
		filter(event, player) {
			return (
				player.getHistory("useCard", function (evt) {
					return evt.card && evt.card.name == "sha" && evt.getParent("phaseUse") == event;
				}).length > 1
			);
		},
		async content(event, trigger, player) {
			await player.draw();
		},
	},
	kotori_skill_wu: {
		trigger: { player: "phaseEnd" },
		forced: true,
		filter(event, player) {
			return player.countCards("h") != player.hp;
		},
		async content(event, trigger, player) {
			await player.draw();
		},
	},
	kotori_skill_qun: {
		trigger: { player: "phaseDiscardBegin" },
		forced: true,
		filter(event, player) {
			return player.getDamagedHp() > 1 || player.countCards("h") - player.getHp() > 1;
		},
		async content(event, trigger, player) {
			let num = 0;
			if (player.getDamagedHp() > 1) {
				num++;
			}
			if (player.countCards("h") - player.getHp() > 1) {
				num++;
			}
			player.addMark("kotori_qunxin_temp", num, false);
			player.addTempSkill("kotori_qunxin_temp", "phaseDiscardEnd");
		},
	},
	kotori_skill_key: {
		enable: "phaseUse",
		usable: 1,
		async content(event, trigger, player) {
			await player.draw();
			player.changeHujia(1);
			const evt = event.getParent("phase");
			if (evt && evt.after) {
				const next = player.loseHp();
				event.next.remove(next);
				evt.after.push(next);
			}
		},
		ai: {
			order: 10,
			result: {
				player(player) {
					return player.hp - 1;
				},
			},
		},
	},
	kotori_skill_jin: {
		trigger: { player: "phaseDrawEnd" },
		filter(event, player) {
			let hs = player.getCards("h");
			return (
				hs.length > 0 &&
				player.getHistory("gain", function (evt) {
					if (evt.getParent().name != "draw" || evt.getParent("phaseDraw") != event) {
						return false;
					}
					for (const i of evt.cards) {
						if (hs.includes(i)) {
							return true;
						}
					}
					return false;
				}).length > 0
			);
		},
		check(event, player) {
			let hs = player.getCards("h"),
				cards = [],
				suits = [];
			player.getHistory("gain", function (evt) {
				if (evt.getParent().name != "draw" || evt.getParent("phaseDraw") != event) {
					return false;
				}
				for (const i of evt.cards) {
					if (hs.includes(i)) {
						cards.add(i);
						suits.add(get.suit(i, player));
					}
				}
			});
			return cards.length == suits.length;
		},
		async content(event, trigger, player) {
			const hs = player.getCards("h");
			const cards = [];
			const suits = [];
			player.getHistory("gain", evt => {
				if (evt.getParent().name != "draw" || evt.getParent("phaseDraw") != trigger) {
					return false;
				}
				for (const i of evt.cards) {
					if (hs.includes(i)) {
						cards.add(i);
						suits.add(get.suit(i, player));
					}
				}
			});
			player.showCards(cards, get.translation(player) + "发动了【晋势】");
			if (cards.length == suits.length) {
				await player.draw();
			}
		},
	},
	kotori_qunxin_temp: {
		onremove: true,
		mod: {
			maxHandcard(player, num) {
				return num + player.countMark("kotori_qunxin_temp");
			},
		},
	},
	kotori_yumo_wei: {
		marktext: '<span class="thundertext">魔</span>',
		intro: {
			name: '<span class="thundertext">魔物</span>',
			content: "mark",
		},
	},
	kotori_yumo_shu: {
		marktext: '<span class="firetext">魔</span>',
		intro: {
			name: '<span class="firetext">魔物</span>',
			content: "mark",
		},
	},
	kotori_yumo_wu: {
		marktext: '<span class="greentext">魔</span>',
		intro: {
			name: '<span class="greentext">魔物</span>',
			content: "mark",
		},
	},
	kotori_yumo_qun: {
		marktext: '<span class="yellowtext">魔</span>',
		intro: {
			name: '<span class="yellowtext">魔物</span>',
			content: "mark",
		},
	},
	kotori_yumo_key: {
		marktext: '<span class="legendtext">魔</span>',
		intro: {
			name: '<span class="legendtext">魔物</span>',
			content: "mark",
		},
	},
	kotori_yumo_jin: {
		marktext: '<span class="icetext">魔</span>',
		intro: {
			name: '<span class="icetext">魔物</span>',
			content: "mark",
		},
	},
	kotori_huazhan: {
		charlotte: true,
		enable: "chooseToUse",
		filter(event, player) {
			let bool = false;
			let list = ["wei", "shu", "wu", "qun", "key", "jin"];
			for (const i of list) {
				if (player.hasMark("kotori_yumo_" + i) && !player.getStorage("kotori_huazhan2").includes("kotori_yumo_" + i)) {
					bool = true;
					break;
				}
			}
			return bool && event.filterCard({ name: "kaihua", isCard: true }, player, event);
		},
		chooseButton: {
			dialog(event, player) {
				return ui.create.dialog("###花绽###" + lib.translate.kotori_huazhan_info);
			},
			chooseControl(event, player) {
				let list = ["wei", "shu", "wu", "qun", "key", "jin"];
				let list2 = [];
				for (const i of list) {
					if (player.hasMark("kotori_yumo_" + i) && !player.getStorage("kotori_huazhan2").includes("kotori_yumo_" + i)) {
						list2.push("kotori_yumo_" + i);
					}
				}
				list2.push("cancel2");
				return list2;
			},
			check() {
				let player = _status.event.player;
				let list = ["wei", "shu", "wu", "qun", "key", "jin"];
				let list2 = [];
				for (const i of list) {
					if (player.hasMark("kotori_yumo_" + i) && !player.getStorage("kotori_huazhan2").includes("kotori_yumo_" + i)) {
						list2.push("kotori_yumo_" + i);
					}
				}
				if (list2.includes("kotori_yumo_wei")) {
					return "kotori_yumo_wei";
				}
				if (list2.includes("kotori_yumo_wu")) {
					return "kotori_yumo_wu";
				}
				if (list2.includes("kotori_yumo_qun")) {
					return "kotori_yumo_qun";
				}
				if (list2.includes("kotori_yumo_key")) {
					return "kotori_yumo_key";
				}
				if (
					list2.includes("kotori_yumo_shu") &&
					game.hasPlayer(current => {
						return current.group == "shu";
					})
				) {
					return "kotori_yumo_shu";
				}
				return "cancel2";
			},
			backup(result, player) {
				return {
					markname: result.control,
					viewAs: { name: "kaihua", isCard: true },
					filterCard() {
						return false;
					},
					selectCard: -1,
					log: false,
					async precontent(event, trigger, player) {
						const name = lib.skill.kotori_huazhan_backup.markname;
						if (!player.storage.kotori_huazhan2) {
							player.storage.kotori_huazhan2 = [];
						}
						player.storage.kotori_huazhan2.push(name);
						player.addTempSkill("kotori_huazhan2");
						player.popup("花绽", get.groupnature(name.slice(12)));
						game.log(player, "发动了技能", lib.translate[name].replace(/魔物/g, "【花绽】"));
						player.removeMark(name, 1, false);
						game.log(player, "移去了一个", lib.translate[name].replace(/魔物/g, "【魔物】"));
					},
				};
			},
		},
		ai: {
			order: 1,
			result: {
				player(player) {
					if (
						player.countCards("he", card => {
							if (get.type(card, null, player) == "equip") {
								return get.value(card) < 6;
							}
							return get.value(card) < 5;
						}) < 2
					) {
						return 0;
					}
					return player.getUseValue({ name: "kaihua" });
				},
			},
			combo: "kotori_yumo",
		},
	},
	kotori_huazhan2: { onremove: true, charlotte: true },
};

export const translate = {
	key_kotori: "神户小鸟",
	kotori_yumo: "驭魔",
	kotori_yumo_damage: "驭魔",
	kotori_yumo_gain: "驭魔",
	kotori_yumo_info: "异能技，游戏开始时，你获得蓝色、红色、绿色、黄色、灰色魔物各一个。当有角色受到伤害后，若你没有对应的标记，你根据其势力获得一个对应魔物：魏：蓝、蜀：红、吴：绿、群：黄、灰：晋、键：紫。回合开始时，你可以弃置一个对应的魔物并获得以下技能之一直到回合结束：蓝：魏业、红：蜀义、绿：吴耀、黄：群心、灰：晋势、紫：键魂。",
	kotori_yumo_append: `<span style="font-family:yuanli">异能技：带有Charlotte标签，带有该标签的技能不受【技能失效】效果以及【技能失去】效果的影响</span>`,
	kotori_skill_wei: "魏业",
	kotori_skill_wei_info: "回合开始时，你可以弃置一张牌并指定一名其他角色，该角色须弃置一张牌，否则你摸一张牌。",
	kotori_skill_shu: "蜀义",
	kotori_skill_shu_info: "你使用【杀】上限+1；出牌阶段结束时，若你于此阶段使用【杀】次数不少于2，摸一张牌。",
	kotori_skill_wu: "吴耀",
	kotori_skill_wu_info: "回合结束时，若你的手牌数不等于你的体力值，则你摸一张牌。",
	kotori_skill_qun: "群心",
	kotori_skill_qun_info: "锁定技，弃牌阶段开始时，若你的手牌数比体力值多2或更多，你本回合手牌上限+1；若你已损失体力值大于1，你手牌上限+1。",
	kotori_skill_key: "键魂",
	kotori_skill_key_info: "出牌阶段限一次，你可以摸一张牌并获得1点护甲。若如此做，你于当前回合结束时失去1点体力。",
	kotori_skill_jin: "晋势",
	kotori_skill_jin_info: "摸牌阶段结束时，你可以展示你于此阶段内因摸牌而得到的牌。若这些牌的花色均不同，则你摸一张牌。",
	kotori_yumo_wei: '<span class="thundertext">魔物</span>',
	kotori_yumo_shu: '<span class="firetext">魔物</span>',
	kotori_yumo_wu: '<span class="greentext">魔物</span>',
	kotori_yumo_qun: '<span class="yellowtext">魔物</span>',
	kotori_yumo_key: '<span class="legendtext">魔物</span>',
	kotori_yumo_jin: '<span class="icetext">魔物</span>',
	kotori_huazhan: "花绽",
	kotori_huazhan_info: "异能技，每回合每种魔物限一次，你可将一个蓝色/红色/绿色/黄色/紫色/灰色魔物当做【树上开花】使用。",
	kotori_huazhan_append: `<span style="font-family:yuanli">异能技：带有Charlotte标签，带有该标签的技能不受【技能失效】效果以及【技能失去】效果的影响</span>`,
};

export const rank = "bp";

export const rarity = "legend";
