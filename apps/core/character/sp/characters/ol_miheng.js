import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_miheng: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["olkuangjuan", "olfeibian"],
	},
};

export const skill = {
	//OL猴子
	olkuangjuan: {
		audio: 2,
		enable: "phaseUse",
		usable(skill, player) {
			return player.maxHp;
		},
		filter(event, player) {
			return game.hasPlayer(target => get.info("olkuangjuan").filterTarget(null, player, target));
		},
		filterTarget(card, player, target) {
			return target.countCards("h") != player.countCards("h");
		},
		async content(event, trigger, player) {
			const num = player.countCards("h") - event.target.countCards("h");
			player.addTempSkill("olkuangjuan_effect");
			if (num > 0) {
				const result = await player.chooseToDiscard("h", num, true, "allowChooseAll").forResult();
				if (result?.cards?.length) {
					await player.draw(result.cards.length).set("gaintag", ["olkuangjuan_effect"]);
				}
			} else if (num < 0) {
				await player.drawTo(event.target.countCards("h")).set("gaintag", ["olkuangjuan_effect"]);
			}
		},
		ai: {
			order: 0.1,
			result: {
				player(player, target) {
					return Math.abs(target.countCards("h") - player.countCards("h"));
				},
			},
		},
		subSkill: {
			effect: {
				charlotte: true,
				onremove(player, skill) {
					player.removeGaintag(skill);
				},
				trigger: { player: "useCard0" },
				filter(event, player) {
					if (event.addCount === false) {
						return false;
					}
					return player.hasHistory("lose", evt => {
						const evtx = evt.relatedEvent || evt.getParent();
						if (evtx !== event) {
							return false;
						}
						return Object.values(evt.gaintag_map).flat().includes("olkuangjuan_effect");
					});
				},
				forced: true,
				popup: false,
				firstDo: true,
				async content(event, trigger, player) {
					trigger.addCount = false;
					const stat = player.getStat().card;
					const name = trigger.card.name;
					if (typeof stat[name] === "number") {
						stat[name]--;
					}
				},
				mod: {
					cardUsable(card, player) {
						if (!card.cards || card.cards.length !== 1) {
							return;
						}
						if (get.itemtype(card.cards[0]) === "card" && card.cards[0].hasGaintag("olkuangjuan_effect")) {
							return Infinity;
						}
					},
				},
			},
		},
	},
	olfeibian: {
		audio: 2,
		trigger: { global: "useCardAfter" },
		filter(event, player) {
			if (event.player === player) {
				return _status.currentPhase === player;
			}
			return event.targets?.includes(player);
		},
		forced: true,
		logTarget: "player",
		async content(event, trigger, player) {
			const target = trigger.player;
			const cards = target.getDiscardableCards(target, "h");
			if (cards.length) {
				await target.discard(cards.randomGets(1));
			}
			const info = target.forceCountChoose;
			if (_status.countDown) {
				return;
			}
			let time;
			if (typeof info?.["chooseToUse"] === "number") {
				time = info["chooseToUse"];
			} else if (typeof info?.default === "number") {
				time = info.default;
			} else {
				if (!_status.connectMode) {
					return;
				}
				time = lib.configOL.choose_timeout;
			}
			if (time) {
				time = parseInt(time);
				if (time > 1) {
					time--;
					target.addTempSkill("olfeibian_time", "roundStart");
					target.addMark("olfeibian_time", 1, false);
					game.broadcastAll(
						(player, time) => {
							if (!player.forceCountChoose) {
								player.forceCountChoose = {};
							}
							player.forceCountChoose.chooseToUse = time;
						},
						target,
						time
					);
					game.log(target, "出牌时限", "#y-1s");
				}
			}
		},
		group: ["olfeibian_init", "olfeibian_loseHp"],
		init() {
			game.broadcastAll(() => {
				const countDown = game.countDown;
				if (typeof countDown !== "function") {
					return;
				}
				game.countDown = function (time, onEnd) {
					const newOnEnd = () => {
						const event = get.event();
						if (event?.name === "chooseToUse" && event.player?.isIn()) {
							event.player.addTempSkill("olfeibian_effect");
						}
						if (typeof onEnd === "function") {
							onEnd();
						}
					};
					return countDown.call(this, time, newOnEnd);
				};
			});
		},
		subSkill: {
			effect: { charlotte: true },
			time: {
				charlotte: true,
				onremove(player, skill) {
					game.broadcastAll(
						(player, time) => {
							player.forceCountChoose.chooseToUse = time;
						},
						player,
						player.forceCountChoose.chooseToUse + player.countMark(skill)
					);
					delete player.storage[skill];
				},
			},
			init: {
				audio: "olfeibian",
				trigger: { global: "phaseBefore", player: "enterGame" },
				filter: event => event.name !== "phase" || game.phaseNumber === 0,
				forced: true,
				async content(event, trigger, player) {
					game.broadcastAll(player => {
						if (!player.forceCountChoose) {
							player.forceCountChoose = {};
						}
						player.forceCountChoose.chooseToUse = 15;
					}, player);
					game.log(player, "的出牌时限改为了", "#g15s");
				},
			},
			loseHp: {
				audio: "olfeibian",
				trigger: { global: "phaseEnd" },
				filter(event, player) {
					return game.hasPlayer(target => target.hasSkill("olfeibian_effect"));
				},
				logTarget(event, player) {
					return game.filterPlayer(target => target.hasSkill("olfeibian_effect"));
				},
				forced: true,
				async content(event, trigger, player) {
					for (const i of event.targets) {
						i.loseHp();
					}
				},
			},
		},
	},
};

export const translate = {
	ol_miheng: "OL祢衡",
	ol_miheng_prefix: "OL",
	olkuangjuan: "狂狷",
	olkuangjuan_info: "出牌阶段限X次（X为你的体力上限），你可将手牌调整至与一名其他角色相同，然后你摸弃置牌数的牌。你因此技能获得的牌本回合无次数限制。",
	olfeibian: "飞辩",
	olfeibian_info: "锁定技。①游戏开始时，你调整出牌时间为15s。②当你于回合内使用一张牌后，或其他角色对你使用一张牌后。使用牌的角色随机弃置一张手牌，且本轮出牌时间-1s（至多减至1s）。③一名角色的回合结束时，你令所有本回合出牌超时的角色失去1点体力。",
	olfeibian_append: '<span style="font-family: yuanli"><li>温馨提示：<br>单机模式人机没有出牌时限</span>',
	"#olkuangjuan1": "规矩？哼，那是给庸人定的！",
	"#olkuangjuan2": "哈哈哈哈，世人皆迷，唯我独醒！",
	"#olfeibian1": "论辩之道，我可从未输过！",
	"#olfeibian2": "舌灿莲花，字字珠玑！",
	"#ol_miheng:die": "天地虽大，难容我狂…",
};

export const characterTitle = {
	ol_miheng: "狂才傲世",
};

export const rank = "a";

export const rarity = "legend";
