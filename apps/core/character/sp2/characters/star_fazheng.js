import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	star_fazheng: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["starzhiji", "staranji"],
	},
};

export const skill = {
	//法正
	starzhiji: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		async cost(event, trigger, player) {
			const next = player.chooseToDiscard(get.prompt2(event.skill), [0, Infinity], "allowChooseAll").set("logSkill", "starzhiji");
			if (_status.auto || !(player === game.me || player.isOnline())) {
				next.complexCard = true;
				next.ai = function (card) {
					const player = get.player();
					switch (get.sgn(player.countCards("h") - 5)) {
						case 1: {
							const num = game.countPlayer(target => target !== player && get.damageEffect(target, player, player) > 0);
							if (ui.selected.cards.length < num) {
								return 8 - get.value(card);
							}
							return 0;
						}
						default:
							return lib.skill.zhiheng.check(card) + (5 - player.countCards("h")) * get.effect(player, { name: "draw" }, player, player);
					}
				};
			}
			event.result = await next.forResult();
		},
		popup: false,
		async content(event, trigger, player) {
			const discardedCards = event.cards || [];
			const num = discardedCards.length - ((await player.drawTo(5).forResult()).cards || []).length;
			switch (get.sgn(num)) {
				case 1: {
					const result = await player
						.chooseTarget("是否对至多" + num + "名其他角色各造成1点伤害？", lib.filter.notMe, [1, num])
						.set("ai", target => {
							const player = get.player();
							return get.damageEffect(target, player, player);
						})
						.forResult();
					if (result.bool) {
						const targets = result.targets.sortBySeat();
						player.line(targets);
						for (const i of targets) {
							await i.damage();
						}
					}
					break;
				}
				case 0:
					player.addTempSkill("starzhiji_fuqi");
					break;
				case -1:
					player.addTempSkill("starzhiji_hand");
					player.addMark("starzhiji_hand", 2, false);
					break;
			}
		},
		subSkill: {
			fuqi: {
				charlotte: true,
				audio: "starzhiji",
				trigger: { player: "useCard" },
				forced: true,
				async content(event, trigger, player) {
					trigger.directHit.addArray(game.players);
					game.log(trigger.cards, "不可被响应");
				},
				ai: { directHit_ai: true },
				mark: true,
				intro: { content: "使用牌不可被响应" },
			},
			hand: {
				charlotte: true,
				onremove: true,
				mod: { maxHandcard: (player, num) => num + player.countMark("starzhiji_hand") },
				intro: { content: "手牌上限+#" },
			},
		},
	},
	staranji: {
		getUsed(player) {
			let history = game.getRoundHistory("useCard"),
				suits = lib.suit.slice();
			const map = history.reduce((map, evt) => {
				const suit = get.suit(evt.card);
				if (!map[suit]) {
					map[suit] = 1;
					suits.add(suit);
				} else {
					map[suit]++;
				}
				return map;
			}, {});
			return [map, suits];
		},
		audio: 2,
		trigger: { global: "useCard" },
		filter(event, player) {
			const [map, suits] = get.info("staranji").getUsed(player),
				min = Math.min(...suits.slice().map(suit => map[suit] || 0));
			return map[get.suit(event.card)] === min;
		},
		forced: true,
		logTarget: "player",
		async content(event, trigger, player) {
			await player.draw();
		},
		init(player, skill) {
			const [map] = get.info(skill).getUsed(player);
			if (Object.keys(map).length) {
				player.storage[skill] = map;
				player.markSkill(skill);
			}
		},
		onremove: true,
		intro: {
			content(storage = {}, player) {
				if (!storage) {
					return "当前暂无记录";
				}
				let str = "本轮游戏所有角色使用牌的花色情况：<br>";
				const list = lib.suit.slice();
				const entries = Object.entries(storage).sort((a, b) => list.indexOf(a[0]) - list.indexOf(b[0]));
				for (const entry of entries) {
					str += "<li>" + get.translation(entry[0]) + "：" + entry[1];
				}
				return str;
			},
		},
		ai: { threaten: 2 },
		group: "staranji_count",
		subSkill: {
			count: {
				charlotte: true,
				trigger: { global: ["useCard1", "roundStart"] },
				filter(event, player, name) {
					return name == "useCard1" || Object.keys(player.storage.staranji || {}).length;
				},
				firstDo: true,
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					if (event.triggername == "roundStart") {
						delete player.storage.staranji;
						player.unmarkSkill("staranji");
					} else {
						const key = get.suit(trigger.card);
						player.storage.staranji ??= {};
						player.storage.staranji[key] ??= 0;
						player.storage.staranji[key]++;
						player.markSkill("staranji");
					}
				},
			},
		},
	},
};

export const translate = {
	star_fazheng: "星法正",
	star_fazheng_prefix: "星",
	starzhiji: "知机",
	starzhiji_info: "准备阶段，你可以弃置任意张手牌并将手牌数摸至五张，然后若你弃置的牌数与你摸的牌数之差X：大于0，你可以对至多X名其他角色各造成1点伤害；等于0，你本回合使用牌无法被响应；小于0，你本回合手牌上限+2。",
	staranji: "谙计",
	staranji_info: "锁定技，一名角色使用牌时，若此花色的牌本轮游戏使用的唯一最少，则你摸一张牌。",
	"#starzhiji1": "筹谋部划，知天机，行人事。",
	"#starzhiji2": "渊孤军出寨，可一鼓击之。",
	"#staranji1": "兵法谙熟于胸，今乃施为之时。",
	"#staranji2": "我军待时而动，以有备击不备。",
	"#star_fazheng:die": "我当为君之子房，奈何命寿将尽。",
};

export const characterTitle = {
	star_fazheng: "定军佐功",
};

export const rank = "bp";

export const rarity = "epic";
