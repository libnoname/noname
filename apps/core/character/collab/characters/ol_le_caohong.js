import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_le_caohong: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["olmojin", "oldingbao"],
	},
};

export const skill = {
	olmojin: {
		audio: 2,
		trigger: {
			player: ["enterGame", "mojinSucces"],
			global: ["phaseBefore"],
		},
		extraCards: ["bintieshuangji", "wuxinghelingshan", "wutiesuolian", "wushuangfangtianji", "chixueqingfeng", "guilongzhanyuedao", "huxinjing", "heiguangkai", "linglongshimandai", "hongmianbaihuapao", "qimenbagua", "guofengyupao", "zhaogujing", "sanlve", "tianjitu", "taigongyinfu", "shufazijinguan", "xuwangzhimian", "huntianyi", "bachiqionggouyu", "bazhijing", "changandajian_equip1", "changandajian_equip2", "changandajian_equip3", "changandajian_equip4", "changandajian_equip5"],
		init(player, skill) {
			const mojinMap = [
				[
					"使用至少三张非基本牌",
					{ player: ["useCard"] },
					(evt, player) => {
						const history = player.getAllHistory("useCard", evt => get.type(evt.card, null, false) != "basic" && !player.getStorage("immojin").includes(evt));
						return history.length >= 3;
					},
					player => {
						const history = player.getAllHistory("useCard", evt => get.type(evt.card, null, false) != "basic");
						player.setStorage("immojin", history);
					},
				],
				[
					"本回合因弃置失去至少两张牌",
					{ player: ["loseAfter"], global: ["loseAsyncAfter"] },
					(evt, player) => {
						if (evt.type != "discard") {
							return false;
						}
						const count = player.getHistory("lose", evt => evt.type == "discard" && !player.getStorage("immojin").includes(evt)).reduce((num, evt) => (num += evt.cards2.length), 0);
						return count >= 2;
					},
					player => {
						const history = player.getAllHistory("lose", evt => evt.type == "discard");
						player.setStorage("immojin", history);
					},
				],
				[
					"使用至少两张装备牌",
					{ player: ["useCard"] },
					(evt, player) => {
						const history = player.getAllHistory("useCard", evt => get.type(evt.card, null, false) == "equip" && !player.getStorage("immojin").includes(evt));
						return history.length >= 2;
					},
					player => {
						const history = player.getAllHistory("useCard", evt => get.type(evt.card, null, false) == "equip");
						player.setStorage("immojin", history);
					},
				],
				[
					"使用三张基本牌",
					{ player: ["useCard"] },
					(evt, player) => {
						const history = player.getAllHistory("useCard", evt => get.type(evt.card, null, false) == "basic" && !player.getStorage("immojin").includes(evt));
						return history.length >= 3;
					},
					player => {
						const history = player.getAllHistory("useCard", evt => get.type(evt.card, null, false) == "basic");
						player.setStorage("immojin", history);
					},
				],
				[
					"使用两张锦囊牌",
					{ player: ["useCard"] },
					(evt, player) => {
						const history = player.getAllHistory("useCard", evt => get.type(evt.card, "trick", false) == "trick" && !player.getStorage("immojin").includes(evt));
						return history.length >= 2;
					},
					player => {
						const history = player.getAllHistory("useCard", evt => get.type(evt.card, "trick", false) == "trick");
						player.setStorage("immojin", history);
					},
				],
				[
					"单次造成至少2点伤害",
					{ source: ["damageSource"] },
					(evt, player) => {
						const history = player.getAllHistory("sourceDamage", evt => evt.num >= 2 && !player.getStorage("immojin").includes(evt));
						return history.length >= 1;
					},
					player => {
						const history = player.getAllHistory("sourceDamage", evt => evt.num >= 2);
						player.setStorage("immojin", history);
					},
				],
				[
					"令一名角色进入濒死",
					{ source: ["dying"] },
					(evt, player) => {
						return true;
					},
				],
				[
					"造成1点属性伤害",
					{ source: ["damageSource"] },
					(evt, player) => {
						return evt.hasNature();
					},
				],
				[
					"获得一名角色至少一张牌",
					{ player: ["gainAfter"] },
					(evt, player) => {
						return evt.source && evt.source != player;
					},
				],
				[
					"使用【酒】【杀】",
					{ player: ["useCard"] },
					(evt, player) => {
						return evt.card.name == "sha" && evt.jiu;
					},
				],
				[
					"连续使用牌指定同一角色为目标",
					{ player: ["useCardToPlayered"] },
					(evt, player) => {
						const last = player.getAllHistory("useCard").at(-2);
						return last?.targets?.includes(evt.target);
					},
				],
				[
					"本回合获得至少四张牌",
					{ player: ["gainAfter"] },
					(evt, player) => {
						const count = player.getHistory("gain", evt => !player.getStorage("immojin").includes(evt)).reduce((num, evt) => (num += evt.cards.length), 0);
						return count >= 4;
					},
					player => {
						const history = player.getAllHistory("gain");
						player.setStorage("immojin", history);
					},
				],
				[
					"装备区牌数变化后最多",
					{ player: "loseAfter", global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"] },
					(evt, player) => {
						if (
							(() => {
								if (evt.name == "equip" && evt.player == player) {
									return false;
								}
								const evtx = evt.getl(player);
								if (evtx?.es?.length) {
									return false;
								}
								return true;
							})()
						) {
							return false;
						}
						return !evt.immojin && player.isMaxEquip();
					},
				],
				[
					"使用至少一张延时锦囊牌",
					{ player: ["useCard"] },
					(evt, player) => {
						const history = player.getAllHistory("useCard", evt => get.type(evt.card, null, false) == "delay" && !player.getStorage("immojin").includes(evt));
						return history.length >= 1;
					},
					player => {
						const history = player.getAllHistory("useCard", evt => get.type(evt.card, null, false) == "delay");
						player.setStorage("immojin", history);
					},
				],
				[
					"一名其他角色失去最后手牌",
					{ global: ["loseAfter", "loseAsyncAfter", "gainAfter", "addToExpansionAfter", "equipAfter", "addJudgeAfter"] },
					(evt, player) => {
						return game.hasPlayer(current => {
							if (current == player || current.countCards("h")) {
								return false;
							}
							return evt.getl?.(current)?.hs?.length;
						});
					},
				],
			];
			const list = get.info(skill).extraCards;
			for (let pack in lib.cardPack) {
				if (!["standard", "extra", "yingbian", "mode_boss_card"].includes(pack)) {
					continue;
				}
				const cards = lib.cardPack[pack].filter(card => {
					if (card.destroy) {
						return false;
					}
					return pack != "mode_boss_card" || card.type == "equip";
				});
				list.addArray(cards);
			}
			game.loadModeAsync("boss", function (mode) {
				for (let i in mode.translate) {
					if (lib.translate[i]) {
						continue;
					}
					lib.translate[i] = mode.translate[i];
				}
				lib.cardPack["mode_boss_card"] ??= Object.keys(mode.card);
				for (let i in mode.card) {
					if (lib.card[i]) {
						continue;
					}
					lib.card[i] = mode.card[i];
				}
				for (let i in mode.skill) {
					if (lib.skill[i]) {
						continue;
					}
					lib.skill[i] = mode.skill[i];
				}
				Object.keys(mode.card).forEach(i => game.finishCard(i));
				Object.keys(mode.skill).forEach(i => game.finishSkill(i));

				const list = [];
				for (let pack in lib.cardPack) {
					if (!["standard", "extra", "yingbian", "mode_boss_card"].includes(pack)) {
						continue;
					}
					const cards = lib.cardPack[pack].filter(card => {
						const info = lib.card[card];
						if (info.destroy) {
							return false;
						}
						return pack != "mode_boss_card" || info.type == "equip";
					});
					list.addArray(cards);
				}
				game.countPlayer(current => {
					if (current.hasSkill("olmojin", null, null, false)) {
						current.markAuto("mojinAward", list);
					}
				});
			});
			player.setStorage("mojinMap", mojinMap);
			player.setStorage("mojinAward", list);
		},
		marktext: "摸金",
		intro: {
			content(storage) {
				return storage;
			},
		},
		filter(event, player, triggername) {
			return event.name != "phase" || game.phaseNumber == 0;
		},
		async cost(event, trigger, player) {
			const list = player.getStorage("mojinMap").randomGets(3);
			const buttons = list.map(info => [info, info[0]]);
			const result = await player
				.chooseButton(["选择一项进行摸金", [buttons, "textbutton"]])
				.set("forced", true)
				.forResult();
			event.result = {
				bool: result.bool,
				confirm: result.confirm,
				cost_data: result.links[0],
			};
		},
		async content(event, trigger, player) {
			const data = event.cost_data;
			if (data[3]) {
				game.broadcastAll((player, data) => data[3](player), player, data);
			}
			player.setStorage("olmojin", data[0]);
			player.markSkill(event.name);
			player
				.when(data[1])
				.filter(data[2])
				.step(async (event, trigger, player) => {
					if (data[3]) {
						game.broadcastAll((player, data) => data[3](player), player, data);
					}
					const type = ["basic", "trick", "equip"].randomGet();
					const info = [
						player
							.getStorage("mojinAward")
							.filter(name => get.type2(name) == type)
							.randomGet(),
						lib.suit.randomGet(),
						get.rand(1, 13),
					];
					if (info[0] == "sha") {
						info[3] = ["ice", "thunder", "fire", undefined].randomGet();
					}
					const card = game.createCard(...info);
					const next = player.gain(card, "draw");
					next.set("immojin", true);
					if (["basic", "trick"].includes(get.type2(card.name, false))) {
						let gaintag = "olmojin_directHit";
						if (get.tag(card, "recover") && Math.random() > 0.5) {
							gaintag = "olmojin_baseDamage";
						}
						next.gaintag.add(gaintag);
					}
					await next;
					event.trigger("mojinSucces");
				});
		},
		group: ["olmojin_equip", "olmojin_effect"],
		subSkill: {
			equip: {
				audio: "olmojin",
				trigger: {
					player: ["phaseBegin"],
				},
				filter(event, player) {
					return player.hasEquipableSlot(1);
				},
				forced: true,
				async content(event, trigger, player) {
					const card = game.createCard("luoyangchan", "spade", 13);
					await player.equip(card, "gain2");
				},
			},
			effect: {
				audio: "olmojin",
				trigger: {
					player: "useCard",
					global: "recoverBegin",
				},
				filter(event, player) {
					const useCard = event.getParent("useCard", true, true);
					return (
						useCard?.player == player &&
						player.hasHistory("lose", evt => {
							const evtx = evt.relatedEvent || evt.getParent();
							if (evtx != useCard) {
								return false;
							}
							const list = Object.values(evt.gaintag_map).flat();
							if (event.name == "useCard") {
								return list.includes("olmojin_directHit");
							}
							return list.includes("olmojin_baseDamage");
						})
					);
				},
				forced: true,
				async content(event, trigger, player) {
					if (trigger.name == "useCard") {
						trigger.directHit.addArray(game.players);
					} else {
						trigger.num++;
					}
				},
			},
		},
	},
	oldingbao: {
		audio: 2,
		enable: ["phaseUse"],
		filterTarget: () => false,
		limited: true,
		selectTarget: -1,
		filterCArd: () => false,
		selectCard: -1,
		filter(event, player) {
			return player.storage.olmojin;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const phase = get.event().getParent("phaseUse");
			if (phase?.name == "phaseUse") {
				phase.skipped = true;
			}
			const data = player.getStorage("mojinMap").find(data => player.getStorage("olmojin") == data[0]);
			if (data?.[3]) {
				game.broadcastAll((player, data) => data[3](player), player, data);
			}
			const type = ["basic", "trick", "equip"].randomGet();
			const info = [
				player
					.getStorage("mojinAward")
					.filter(name => get.type2(name) == type)
					.randomGet(),
				lib.suit.randomGet(),
				get.rand(1, 13),
			];
			if (info[0] == "sha") {
				info[3] = ["ice", "thunder", "fire", undefined].randomGet();
			}
			const card = game.createCard(...info);
			const next = player.gain(card, "draw");
			next.set("immojin", true);
			if (["basic", "trick"].includes(get.type2(card.name, false))) {
				let gaintag = "olmojin_directHit";
				if (get.tag(card, "recover") && Math.random() > 0.5) {
					gaintag = "olmojin_baseDamage";
				}
				next.gaintag.add(gaintag);
			}
			await next;
			event.trigger("mojinSucces");
		},
	},
	luoyangchan_skill: {
		enable: ["phaseUse"],
		usable: 1,
		equipSkill: true,
		filterCard(card, player) {
			if (!player.hasSkill("luoyangchan_skill", null, false)) {
				const cards = player.getCards("e", cardx => get.name(cardx) == "luoyangchan");
				if (cards.every(cardx => cardx == card)) {
					return false;
				}
			}
			return get.color(card, player) == "black" && lib.filter.cardDiscardable(card, player, "luoyangchan_skill");
		},
		filter(event, player) {
			return player.countCards("he", card => {
				if (!player.hasSkill("luoyangchan_skill", null, false)) {
					const cards = player.getCards("e", cardx => get.name(cardx) == "luoyangchan");
					if (cards.every(cardx => cardx == card)) {
						return false;
					}
				}
				return get.color(card, player) == "black" && lib.filter.cardDiscardable(card, player, "luoyangchan_skill");
			});
		},
		position: "he",
		discard: false,
		lose: false,
		async content(event, trigger, player) {
			await player.modedDiscard(event.cards);
			const cards = player.getCards("h");
			await player.loseToDiscardpile(cards);
			await player.draw(cards.length);
		},
	},
};

export const translate = {
	ol_le_caohong: "OL乐曹洪",
	ol_le_caohong_prefix: "OL乐",
	olmojin: "摸金",
	olmojin_info: `锁定技，游戏开始时，你进行一次${get.poptip({
		id: "olmojin_tip",
		name: "摸金",
		type: "character",
		info: "从随机的三个操作中选择一个(对其他角色可见)。摸金成功会获得奖励，然后继续“摸金”。",
	})}。每当${get.poptip("olmojin_tip")}成功后，你获得奖励并重新进行一次${get.poptip("olmojin_tip")}。回合开始时，将${get.poptip("luoyangchan")}置入你的武器栏。`,
	olmojin_directHit: "不可响应",
	olmojin_baseDamage: "回复+1",
	oldingbao: "定宝",
	oldingbao_info: `限定技，出牌阶段，你可以直接完成一次${get.poptip("olmojin_tip")}并结束此阶段。`,
	luoyangchan_skill: "洛阳铲",
	luoyangchan_skill_info: "出牌阶段限一次，你可以弃置一张黑色牌，执行一次手气卡效果(不消耗手气卡)。",
	"#olmojin1": " 此山是我开，此宝是我财，今日从此过，带着兄弟来！哈哈哈哈……",
	"#olmojin2": " 兄弟此来，嘿嘿……只为钱财，不伤人。",
	"#oldingbao1": " 好宝贝，商周的，九成九新稀罕物！",
	"#oldingbao2": " 挖着了！挖着了！一等一的稀世珍宝！",
	"#ol_le_caohong:die": " 往前走哎，莫回头！",
};

export const rank = "d";

export const rarity = "junk";
