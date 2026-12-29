import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	luyi: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["dcyaoyi", "dcshoutan", "dcfuxue"],
	},
};

export const skill = {
	//路易
	dcyaoyi: {
		audio: 2,
		getZhuanhuanji(player, bool) {
			const skills = player.getSkills(null, false, false).filter(i => {
				return get.is.zhuanhuanji(i, player);
			});
			if (!bool) {
				return skills;
			}
			if (!skills.length) {
				return "none";
			}
			const state = lib.skill.dcyaoyi.getState(player, skills[0]);
			for (let i = 1; i < skills.length; i++) {
				if (lib.skill.dcyaoyi.getState(player, skills[i]) !== state) {
					return "none";
				}
			}
			return state;
		},
		getState(player, skill) {
			const info = get.info(skill);
			const zhuanhuan = info.zhuanhuanji;
			if (zhuanhuan && zhuanhuan === "number") {
				return player.countMark(skill) % 2 === 1;
			}
			return Boolean(player.storage[skill]);
		},
		trigger: {
			player: "enterGame",
			global: "phaseBefore",
		},
		forced: true,
		filter(event, player) {
			if (event.name === "phase" && game.phaseNumber !== 0) {
				return false;
			}
			return game.hasPlayer(current => {
				return lib.skill.dcyaoyi.getZhuanhuanji(current).length === 0;
			});
		},
		logTarget() {
			return game.filterPlayer(current => {
				return lib.skill.dcyaoyi.getZhuanhuanji(current).length === 0;
			});
		},
		async content(event, trigger, player) {
			const targets = lib.skill.dcyaoyi.logTarget().sortBySeat();
			for (const target of targets) {
				target.addSkills("dcshoutan");
			}
			game.delayx();
		},
		derivation: "dcshoutan",
		global: "dcyaoyi_blocker",
		subSkill: {
			blocker: {
				mod: {
					targetEnabled(card, player, target) {
						if (
							player === target ||
							!game.hasPlayer(current => {
								return current.hasSkill("dcyaoyi");
							})
						) {
							return;
						}
						const state1 = lib.skill.dcyaoyi.getZhuanhuanji(player, true);
						if (state1 === "none") {
							return;
						}
						if (lib.skill.dcyaoyi.getZhuanhuanji(target, true) === state1) {
							return false;
						}
					},
					cardSavable(card, player, target) {
						if (
							player === target ||
							!game.hasPlayer(current => {
								return current.hasSkill("dcyaoyi");
							})
						) {
							return;
						}
						const state1 = lib.skill.dcyaoyi.getZhuanhuanji(player, true);
						if (state1 === "none") {
							return;
						}
						if (lib.skill.dcyaoyi.getZhuanhuanji(target, true) === state1) {
							return false;
						}
					},
				},
			},
		},
	},
	dcshoutan: {
		audio: 2,
		enable: "phaseUse",
		position: "h",
		filter(event, player) {
			if (player.hasSkill("dcyaoyi")) {
				return !player.hasSkill("dcshoutan_blocker", null, null, false);
			}
			return player.countCards("h") > 0 && !player.getStat("skill").dcshoutan;
		},
		selectCard() {
			if (_status.event.player.hasSkill("dcyaoyi")) {
				return [0, 1];
			}
			return [1, 1];
		},
		filterCard(card, player) {
			if (player.hasSkill("dcyaoyi")) {
				return false;
			}
			const color = get.color(card, player);
			if (player.storage.dcshoutan) {
				return color === "black";
			}
			return color !== "black";
		},
		prompt() {
			const player = _status.event.player;
			if (player.hasSkill("dcyaoyi")) {
				return "点击“确认”来变更转换技状态";
			}
			if (player.storage.dcshoutan) {
				return "弃置一张黑色手牌，变更转换技状态";
			}
			return "弃置一张非黑色手牌，变更转换技状态";
		},
		check(card) {
			return 11 - get.value(card);
		},
		async content(event, trigger, player) {
			player.changeZhuanhuanji("dcshoutan");
			player.addTempSkill("dcshoutan_blocker", {
				player: ["useCard1", "useSkillBegin", "phaseUseEnd"],
			});
		},
		zhuanhuanji: true,
		mark: true,
		marktext: "☯",
		intro: {
			content(storage, player) {
				if (storage) {
					return "转换技。出牌阶段限一次，你可以弃置一张黑色手牌。";
				}
				return "转换技。出牌阶段限一次，你可以弃置一张不为黑色的手牌。";
			},
		},
		ai: {
			order: 0.1,
			result: {
				player(player) {
					let base = 0;
					if (ui.selected.cards.length) {
						base = get.value(ui.selected.cards[0]);
					}
					const status = player.storage.dcshoutan;
					const cards = player.getCards("hs", card => {
						return !ui.selected.cards.includes(card);
					});
					for (const card of cards) {
						const val1 = player.getUseValue(card, null, true);
						player.storage.dcshoutan = !status;
						let val2 = 0;
						try {
							val2 = player.getUseValue(card, null, true);
						} catch (e) {
							player.storage.dcshoutan = status;
						}
						player.storage.dcshoutan = status;
						if (val2 > val1) {
							base -= val2 - val1;
						}
					}
					if (base < 0) {
						return 1;
					}
					return 0;
				},
			},
		},
		subSkill: { blocker: { charlotte: true } },
	},
	dcfuxue: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return player.hp > 0 && ui.discardPile.childNodes.length > 0;
		},
		async cost(event, trigger, player) {
			const cards = Array.from(ui.discardPile.childNodes);
			const gains = cards.slice();
			const history = game.getAllGlobalHistory("cardMove", evt => {
				if (evt.name === "lose") {
					return evt.position === ui.discardPile;
				}
				return evt.name === "cardsDiscard";
			});
			for (const evt of history.slice().reverse()) {
				const cards2 = evt.cards.filter(card => cards.includes(card));
				if (cards2.length) {
					if (lib.skill.dcfuxue.isUse(evt)) {
						gains.removeArray(cards2);
					}
					cards.removeArray(cards2);
				}
				if (!cards.length) {
					break;
				}
			}
			if (!gains.length) {
				event.result = { bool: false };
				return;
			}
			const num = player.hp;
			const result = await player
				.chooseButton({
					createDialog: [`复学：选择获得至多${get.cnNumber(num)}张牌`, gains],
					selectButton: [1, num],
					ai: button => {
						const card = button.link;
						const getCount = card => player.countCards("h", card.name) + ui.selected.buttons.filter(button => button.link.name === card.name).length;
						const value = player.getUseValue(card);
						if (card.name === "tao" && getCount(card) >= player.getDamagedHp()) {
							return 0;
						}
						if (card.name === "sha" && getCount(card) >= player.getCardUsable("sha")) {
							return 0;
						}
						return value;
					},
				})
				.forResult();
			event.result = {
				bool: result.bool,
				cost_data: result.links,
			};
		},
		async content(event, trigger, player) {
			await player.gain({
				cards: event.cost_data,
				animate: "gain2",
				gaintag: ["dcfuxue"],
			});
		},
		isUse(event) {
			if (event.name !== "cardsDiscard") {
				return false;
			}
			const evtx = event.getParent();
			if (evtx.name !== "orderingDiscard") {
				return false;
			}
			const relatedEvent = evtx.relatedEvent || evtx.getParent();
			return relatedEvent.name === "phaseJudge" || relatedEvent.name === "useCard";
		},
		group: "dcfuxue_draw",
		subSkill: {
			draw: {
				audio: "dcfuxue",
				trigger: { player: "phaseJieshuBegin" },
				forced: true,
				locked: false,
				mod: {
					aiOrder(player, card, num) {
						if (get.itemtype(card) === "card" && card.hasGaintag("dcfuxue")) {
							return num + 0.5;
						}
					},
				},
				filter(event, player) {
					return player.hp > 0 && !player.hasCard(card => card.hasGaintag("dcfuxue"), "h");
				},
				async content(event, trigger, player) {
					await player.draw(player.hp);
				},
			},
		},
	},
};

export const translate = {
	luyi: "卢弈",
	dcyaoyi: "邀弈",
	dcyaoyi_info: `锁定技。①游戏开始时，你令所有存活且未拥有转换技的角色获得${get.poptip("dcshoutan")}。②你发动${get.poptip("dcshoutan")}时无需弃置牌，且无次数限制。③所有拥有转换技的角色不能使用牌指定其他拥有转换技且双方所有转换技状态均相同的角色为目标。`,
	dcfuxue: "复学",
	dcfuxue_info: "①准备阶段，你可以从弃牌堆中选择获得至多X张不因使用而进入弃牌堆的牌。②结束阶段，若你的手牌区中没有因〖复学①〗得到的牌，则你摸X张牌（X为你的体力值）。",
	dcshoutan: "手谈",
	dcshoutan_info: "转换技，出牌阶段限一次，阳：你可以弃置一张不为黑色的手牌。阴：你可以弃置一张黑色手牌。",
	"#dcyaoyi1": "对弈未分高下，胜负可问春风。",
	"#dcyaoyi2": "我掷三十六道，邀君游弈其中。",
	"#dcshoutan1": "对弈博雅，落子珠玑胜无声。",
	"#dcshoutan2": "弈者无言，手执黑白谈古今。",
	"#dcfuxue1": "普天之大，唯此处可安书桌。",
	"#dcfuxue2": "书中自有风月，何故东奔西顾？",
	"#luyi:die": "此生博弈，落子未有悔……",
};

export const dynamicTranslate = {
	dcshoutan(player) {
		const bool = player.storage.dcshoutan;
		let yang = "你可以弃置一张不为黑色的手牌",
			yin = "你可以弃置一张黑色手牌";
		if (bool) {
			yin = `<span class='bluetext'>${yin}</span>`;
		} else {
			yang = `<span class='firetext'>${yang}</span>`;
		}
		let start = "转换技，出牌阶段限一次，",
			end = "。";
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
};

export const characterTitle = {
	luyi: "落子惊鸿",
};

export const characterIntro = {
	luyi: "卢弈，游卡桌游《三国杀》中虚构的人物。设定为卢植之女。至情至孝。其人虽体弱多病，然而却天资聪颖，有过目不忘、出口成章之才。先后拜蔡邕、王允等人为师，纳诸家之长融会贯通。又善弈棋，曾与当时国手山子道、王九真、郭凯对弈，不分胜负，一时之间名动京华，被太学征辟为女博士，世人皆称其为“女先生”。董卓之乱后，卢弈随父亲隐居乡野，创办上谷学宫，邀天下士子论道。相传诸葛亮、曹植、荀彧、张昭等人都参加过。各学派在卢弈主持下论道，成为一时佳话。后上谷学宫遭曹魏所忌，卢弈为请求曹叡赦免学宫，与司马懿对无棋之弈。卢弈破指凝血，以血为棋，终胜司马懿半子。但却旧伤复发，局终而陨。",
};

export const rank = "c";

export const rarity = "rare";
