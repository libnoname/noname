import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	wufan: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["tianyun", "wfyuyan"],
	},
};

export const skill = {
	//吴范
	tianyun: {
		audio: 2,
		trigger: { global: "phaseBegin" },
		frequent: true,
		filter(event, player) {
			return event.player.getSeatNum() === game.roundNumber && player.countCards("h") > 0;
		},
		seatRelated: true,
		async content(event, trigger, player) {
			const hs = player.getCards("h");
			const suits = hs.map(i => get.suit(i, player)).unique();
			const num = suits.length;
			const next = player.chooseToGuanxing(num);
			next.set("prompt", "天运：点击或拖动将牌移动到牌堆顶或牌堆底");
			next.processAI = function (list) {
				const cards = list[0][1];
				return [[], cards];
			};
			const result = await next.forResult();
			if (result.moved?.length) {
				const {
					moved: [top, bottom],
				} = result;
				if (bottom.length !== num) {
					return;
				}
				const result2 = await player
					.chooseTarget({
						prompt: `天运：是否令一名角色摸${get.cnNumber(num)}张牌，然后失去1点体力？`,
						ai(target) {
							if (!_status.event.goon || target.hasSkillTag("nogain")) {
								return 0;
							}
							const isCurrent = _status.currentPhase === target ? 1 : 0;
							return get.attitude(get.player(), target) * (Math.sqrt(Math.max(1, 5 - target.countCards("h"))) + isCurrent);
						},
					})
					.set("goon", num > 1 && player.hp > 5 - num)
					.forResult();
				if (result2.bool && result2.targets?.length) {
					const {
						targets: [target],
					} = result2;
					player.line(target, "green");
					await target.draw({ num });
					await player.loseHp();
				}
			}
		},
		group: "tianyun_gain",
		subSkill: {
			gain: {
				audio: "tianyun",
				trigger: {
					global: "phaseBefore",
					player: "enterGame",
				},
				forced: true,
				locked: false,
				filter(event, player) {
					if (event.name === "phase" && game.phaseNumber !== 0) {
						return false;
					}
					const suits = lib.suit.slice(0);
					const hs = player.getCards("h");
					for (const i of hs) {
						suits.remove(get.suit(i, player));
						if (!suits.length) {
							return false;
						}
					}
					return true;
				},
				async content(event, trigger, player) {
					const suits = lib.suit.slice(0);
					const hs = player.getCards("h");
					for (const i of hs) {
						suits.remove(get.suit(i, player));
					}
					const cards = [];
					for (const i of suits) {
						const card = get.cardPile(card => {
							return get.suit(card, false) === i;
						});
						if (card) {
							cards.push(card);
						}
					}
					if (cards.length) {
						await player.gain(cards, "gain2");
					}
				},
			},
		},
	},
	wfyuyan: {
		audio: 2,
		// derivation: "refenyin",
		trigger: { global: "roundStart" },
		derivation: "iwasawa_refenyin",
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget("请选择【预言】的目标", true)
				.set("ai", target => {
					return Math.random();
				})
				.set("animate", false)
				.forResult();
		},
		logLine: false,
		async content(event, trigger, player) {
			const [target] = event.targets;
			player.addTempSkill(`${event.name}_dying`, "roundEnd");
			player.markAuto(`${event.name}_dying`, [target]);
			player.addTempSkill(`${event.name}_damage`, "roundEnd");
			player.markAuto(`${event.name}_damage`, [target]);
		},
		subSkill: {
			dying: {
				trigger: { global: "dying" },
				charlotte: true,
				onremove: true,
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const storage = player.getStorage(event.name);
					player.removeSkill(event.name);
					if (storage.includes(trigger.player)) {
						player.logSkill("wfyuyan", trigger.player);
						await player.addTempSkills("iwasawa_refenyin", { player: "phaseEnd" });
					}
				},
			},
			damage: {
				trigger: { global: "damageSource" },
				charlotte: true,
				onremove: true,
				forced: true,
				popup: false,
				filter(event, player) {
					return event.source;
				},
				async content(event, trigger, player) {
					const storage = player.getStorage(event.name);
					player.removeSkill(event.name);
					if (storage.includes(trigger.source)) {
						player.logSkill("wfyuyan", trigger.source);
						await player.draw(2);
					}
				},
			},
		},
	},
};

export const translate = {
	wufan: "吴范",
	tianyun: "天运",
	tianyun_info: "①游戏的第一个回合开始前，你从牌堆中获得手牌区内没有的花色的各一张牌。②一名角色的回合开始时，若其座位号等于游戏轮数，则你可观看牌堆顶的X张牌并以任意顺序置于牌堆顶或牌堆底。若你将所有的牌均置于了牌堆底，则你可以令一名角色摸X张牌，然后失去1点体力（X为你手牌中包含的花色数）。",
	wfyuyan: "预言",
	wfyuyan_info: `每轮开始时，你选择一名角色（对其他角色不可见）：当第一次有角色于本轮内进入濒死状态时，若其是你选择的角色，则你获得${get.poptip("refenyin")}直到你的回合结束；当第一次有角色于本轮内造成伤害后，若其是你选择的角色，则你摸两张牌。`,
	"#tianyun1": "天垂象，见吉凶。",
	"#tianyun2": "治历数，知风气。",
	"#wfyuyan1": "差若毫厘，谬以千里，需慎之。",
	"#wfyuyan2": "六爻之动，三极之道也。",
	"#wufan:die": "天运之术今绝矣……",
	"#refenyin_wufan1": "奋音鼓劲，片甲不留！",
	"#refenyin_wufan2": "奋勇杀敌，声罪致讨！",
};

export const characterTitle = {
	wufan: "占星定卜",
};

export const characterIntro = {
	wufan: "吴范（？－226年），字文则，会稽上虞（今浙江绍兴上虞区）人。三国时期孙吴官员，擅长术数。与刘惇、赵达、严武、曹不兴、皇象、宋寿和郑妪合称“吴中八绝”。吴范以推算天象节气和观察气候闻名于郡中。孙权起于东南，他委身事奉，每推算灾祥多应验，遂显名。孙权委以骑都尉，领太史令。初，孙权为将军时，他曾说江南有王气。及孙权立为吴王，论功行封，欲以为都亭侯，但因不愿将其术要诀告知孙权，为权所怨恨，被除名。黄武中，病死。",
};

export const rank = "bp";

export const rarity = "rare";
