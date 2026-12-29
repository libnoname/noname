import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	chunyuqiong: {
		sex: "male",
		group: "qun",
		hp: 5,
		skills: ["cangchu", "sushou", "liangying"],
		names: "淳于|琼",
	},
};

export const skill = {
	cangchu: {
		trigger: {
			global: "phaseBefore",
			player: ["damageEnd", "enterGame"],
		},
		audio: 2,
		forced: true,
		filter(event, player) {
			if (event.name !== "damage") {
				return event.name !== "phase" || game.phaseNumber === 0;
			}
			return event.hasNature("fire") && player.countMark("cangchu") > 0;
		},
		async content(event, trigger, player) {
			if (trigger.name !== "damage") {
				player.addMark("cangchu", 3);
				return;
			}
			player.removeMark("cangchu", Math.min(trigger.num, player.countMark("cangchu")));
			if (!player.hasMark("cangchu")) {
				event.trigger("cangchuAwaken");
			}
		},
		marktext: "粮",
		intro: {
			name2: "粮",
			content: "mark",
		},
		ai: {
			threaten(player, target) {
				return 1 + target.countMark("cangchu") / 2;
			},
			effect: {
				target(card, player, target, current) {
					if (target.hasMark("cangchu")) {
						if (card.name === "sha") {
							if (lib.skill.global.includes("huoshaowuchao") || game.hasNature(card, "fire") || player.hasSkill("zhuque_skill")) {
								return 2;
							}
						}
						if (get.tag(card, "fireDamage") && current < 0) {
							return 2;
						}
					}
				},
			},
			combo: "liangying",
		},
	},
	sushou: {
		audio: 2,
		trigger: { player: "phaseDiscardBegin" },
		frequent: true,
		async content(event, trigger, player) {
			await player.draw(1 + player.countMark("cangchu"));
			const num = Math.min(
				player.countCards("h"),
				player.countCards("he"),
				game.countPlayer(target => target != player && target.isFriendOf(player))
			);
			if (num) {
				let list = [];
				if (_status.connectMode) {
					game.broadcastAll(() => (_status.noclearcountdown = true));
				}
				while (num - list.length > 0) {
					const { bool, targets, cards } = await player
						.chooseCardTarget({
							prompt: "宿守：你可以交给友方角色各一张牌",
							position: "he",
							animate: false,
							filterCard(card, player) {
								return !get.event().list.some(list => list[1] == card);
							},
							filterTarget(card, player, target) {
								return target != player && target.isFriendOf(player) && !get.event().list.some(list => list[0] == target);
							},
							ai1(card) {
								if (card.name == "shan") {
									return 1;
								}
								return Math.random();
							},
							ai2(target) {
								return get.attitude(get.event().player, target);
							},
						})
						.set("list", list)
						.forResult();
					if (bool) {
						list.push([targets[0], cards[0]]);
						player.addGaintag(cards, "olsujian_given");
					} else {
						break;
					}
				}
				if (_status.connectMode) {
					game.broadcastAll(() => {
						delete _status.noclearcountdown;
						game.stopCountChoose();
					});
				}
				if (list.length) {
					await game
						.loseAsync({
							gain_list: list,
							player: player,
							cards: list.slice().flatMap(list => list[1]),
							giver: player,
							animate: "giveAuto",
						})
						.setContent("gaincardMultiple");
				}
			}
		},
	},
	liangying: {
		trigger: {
			global: "phaseDrawBegin2",
			player: "cangchuAwaken",
		},
		forced: true,
		audio: false,
		logTarget(event, player) {
			if (event.name === "phaseDraw") {
				return event.player;
			}
			return game.filterPlayer(current => current.isEnemyOf(player));
		},
		filter(event, player) {
			if (event.name === "cangchu") {
				return true;
			}
			return player.hasMark("cangchu") && !event.numFixed && event.player.isFriendOf(player);
		},
		async content(event, trigger, player) {
			if (trigger.name !== "cangchu") {
				trigger.num++;
				return;
			}
			const loseMaxHpEvent = player.loseMaxHp();
			const list = game.filterPlayer(current => current.isEnemyOf(player));
			const drawPromise = list.length ? game.asyncDraw(list, 2) : null;
			await loseMaxHpEvent;
			if (drawPromise) {
				await drawPromise;
			}
			await game.delay();
		},
		ai: {
			combo: "cangchu",
		},
	},
};

export const translate = {
	chunyuqiong: "淳于琼",
	sushou: "宿守",
	sushou_info: "弃牌阶段开始时，你可以摸X+1张牌（X为“粮”数），然后可以交给任意名友方角色各一张牌。",
	cangchu: "仓储",
	cangchu_info: "锁定技，游戏开始时，你获得3枚“粮”标记，当你受到1点火焰伤害后，你失去一枚“粮”标记。",
	liangying: "粮营",
	liangying_info: "锁定技，若你有“粮”标记，则友方角色摸牌阶段摸牌数+1；当你失去所有“粮”标记后，你减1点体力上限，然后令敌方角色各摸两张牌。",
	"#cangchu1": "敌袭！速度整军，坚守营寨！",
	"#cangchu2": "袁公所托，琼，必当死守！",
	"#sushou1": "吾军之所守，为重中之重，尔等、切莫懈怠！",
	"#sushou2": "今夜，需再加强巡逻，不要出了差池。",
	"#liangying1": "敌袭！速度整军，坚守营寨！",
	"#chunyuqiong:die": "子远老贼，吾死当追汝之魂！",
};

export const characterTitle = {
	chunyuqiong: "西园右校尉",
};

export const characterFilter = {
	chunyuqiong(mode) {
		return mode != "identity" && mode != "guozhan";
	},
};

export const rank = "am";

export const rarity = "legend";
