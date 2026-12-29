import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	shen_jiangwei: {
		sex: "male",
		group: "shen",
		hp: 4,
		skills: ["jiufa", "tianren", "pingxiang"],
		groupInGuozhan: "shu",
	},
};

export const skill = {
	//神姜维
	jiufa: {
		getList(player, event, mark = true) {
			const list = [];
			const history = game.getAllGlobalHistory("everything", evt => ["jiufa", "useCard", "respond"].includes(evt.name) && evt.player === player, event);
			for (let i = history.length - 1; i >= 0; i--) {
				const evt = history[i];
				if (evt.name === "jiufa") {
					if (evt.jiufa_mark) {
						break;
					}
				}
				if (["useCard", "respond"].includes(evt.name)) {
					list.add(evt.card.name);
				}
			}
			if (list.length && mark) {
				player.markAuto("jiufa", list);
			}
			return list;
		},
		init(player, skill) {
			const list = get.info("jiufa").getList(player, null, false);
			if (list.length) {
				player.markAuto("jiufa", list);
			}
		},
		onremove: true,
		audio: 2,
		trigger: { player: ["useCard", "respond"] },
		frequent: true,
		filter(event, player) {
			return get.info("jiufa").getList(player, event).length >= 9;
		},
		async content(event, trigger, player) {
			player.setStorage("jiufa", [], true);
			event.set("jiufa_mark", true);
			const cards = get.cards(9);
			event.cards = cards;
			event.cards.sort((a, b) => get.number(b) - get.number(a));
			await game.cardsGotoOrdering(event.cards);
			event.videoId = lib.status.videoId++;
			game.broadcastAll(
				(player, id, cards) => {
					let str;
					if (player === game.me && !_status.auto) {
						str = "九伐：选择点数满足条件的牌各一张";
					} else {
						str = "九伐";
					}
					const dialog = ui.create.dialog(str, cards);
					dialog.videoId = id;
				},
				player,
				event.videoId,
				event.cards
			);
			event.time = get.utc();
			game.addVideo("showCards", player, ["九伐", get.cardsInfo(event.cards)]);
			game.addVideo("delay", null, 2);
			const num = [...cards.map(card => get.number(card)).reduce((map, number) => map.set(number, (map.get(number) || 0) + 1), new Map())].filter(([number, count]) => count > 1).length;
			const next = player.chooseButton(num, true);
			next.set("dialog", event.videoId);
			next.set("filterButton", button => {
				const num = get.number(button.link);
				const cards = _status.event.getParent().cards;
				for (const buttonx of ui.selected.buttons) {
					if (get.number(buttonx.link) === num) {
						return false;
					}
				}
				for (const card of cards) {
					if (card !== button.link && get.number(card) === num) {
						return true;
					}
				}
				return false;
			});
			next.set("ai", button => get.value(button.link, get.player()));
			const result = await next.forResult();
			const time = 1000 - (get.utc() - event.time);
			if (time > 0) {
				await game.delay(0, time);
			}
			game.broadcastAll("closeDialog", event.videoId);
			if (result?.links?.length) {
				await player.gain(result.links, "log", "gain2");
			}
		},
		marktext: "⑨",
		intro: {
			content: "已记录牌名：$",
			onunmark: true,
		},
	},
	tianren: {
		audio: 2,
		trigger: { global: ["loseAfter", "cardsDiscardAfter", "loseAsyncAfter"] },
		forced: true,
		filter(event, player) {
			if (event.name.indexOf("lose") === 0) {
				if (event.getlx === false || event.position !== ui.discardPile) {
					return false;
				}
			} else {
				const evt = event.getParent();
				if (evt?.relatedEvent?.name === "useCard") {
					return false;
				}
			}
			for (const card of event.cards) {
				let owner = false;
				if (event.hs && event.hs.includes(card)) {
					owner = event.player;
				}
				const type = get.type(card, null, owner);
				if (type === "basic" || type === "trick") {
					return true;
				}
			}
			return false;
		},
		async content(event, trigger, player) {
			let num = 0;
			for (const card of trigger.cards) {
				let owner = false;
				if (trigger.hs && trigger.hs.includes(card)) {
					owner = trigger.player;
				}
				const type = get.type(card, null, owner);
				if (type === "basic" || type === "trick") {
					num++;
				}
			}
			player.addMark("tianren", num);
		},
		group: "tianren_maxHp",
		intro: { content: "mark" },
		subSkill: {
			maxHp: {
				audio: "tianren",
				trigger: { player: "addMark" },
				forced: true,
				filter(event, player) {
					if (event.markName !== "tianren") {
						return false;
					}
					return player.countMark("tianren") >= player.maxHp;
				},
				async content(event, trigger, player) {
					player.removeMark("tianren", player.maxHp);
					await player.gainMaxHp();
					await player.draw(2);
				},
			},
		},
	},
	pingxiang: {
		audio: 2,
		enable: "phaseUse",
		limited: true,
		skillAnimation: true,
		animationColor: "ice",
		filter(event, player) {
			return player.maxHp > 9;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.loseMaxHp(9);
			await player.removeSkills("jiufa");
			player.addSkill("pingxiang_effect");
			for (let i = 0; i < 9; i++) {
				const result = await player
					.chooseUseTarget(
						{
							name: "sha",
							nature: "fire",
							isCard: true,
						},
						`平襄：请选择火【杀】的目标（${i === 8 ? "⑨" : i + 1}/9）`,
						false
					)
					.forResult();

				if (!result?.bool) {
					break;
				}
			}
		},
		ai: {
			order() {
				return get.order({
					name: "sha",
					nature: "fire",
					isCard: true,
				});
			},
			result: {
				player(player) {
					if (
						player.hasValueTarget({
							name: "sha",
							nature: "fire",
							isCard: true,
						})
					) {
						return 1;
					}
					return 0;
				},
			},
			combo: "tianren",
		},
		derivation: ["jiufa"],
		subSkill: {
			effect: {
				marktext: "襄",
				intro: { content: "手牌上限基数改为体力上限" },
				mod: {
					maxHandcardBase(player) {
						return player.maxHp;
					},
				},
			},
		},
	},
};

export const translate = {
	shen_jiangwei: "神姜维",
	shen_jiangwei_prefix: "神",
	jiufa: "九伐",
	jiufa_info: "当你每累计使用或打出至少九张不同牌名的牌时，你可以亮出牌堆顶的九张牌，选择并获得其中点数有重复的牌各一张，将其余牌置入弃牌堆。",
	tianren: "天任",
	tianren_info: "锁定技。①当有一张基本牌或普通锦囊牌不因使用而进入弃牌堆后，你获得1枚“天任”标记。②当你获得“天任”标记后，若你的“天任”数不小于X，则你移去X枚“天任”，加1点体力上限并摸两张牌（X为你的体力上限）。",
	pingxiang: "平襄",
	pingxiang_info: `限定技，出牌阶段，若你的体力上限大于⑨，则你可减⑨点体力上限，视为使用至多⑨张火【杀】。若如此做，你失去${get.poptip("jiufa")}，并将手牌上限基数改为体力上限直到游戏结束。`,
	"#jiufa1": "九伐中原，以圆先帝遗志。",
	"#jiufa2": "日日砺剑，相报丞相厚恩。",
	"#tianren1": "举石补苍天，舍我更复其谁？",
	"#tianren2": "天地同协力，何愁汉道不昌？",
	"#pingxiang1": "策马纵慷慨，捐躯抗虎豺。",
	"#pingxiang2": "解甲事仇雠，竭力挽狂澜。",
	"#shen_jiangwei:die": "武侯遗志，已成泡影矣……",
};

export const characterTitle = {
	shen_jiangwei: "怒麟布武",
};

export const rank = "a";

export const rarity = "legend";
