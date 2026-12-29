import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_yangang: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["twzhiqu", "twxianfeng"],
	},
};

export const skill = {
	//严纲
	twzhiqu: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		async cost(event, trigger, player) {
			const count = get.cnNumber(
				game.countPlayer(current => {
					return get.distance(player, current) <= 1;
				})
			);
			event.result = await player
				.chooseTarget({
					prompt: get.prompt(event.skill),
					prompt2: `选择一名其他角色并视为使用牌堆顶${count}张牌中的【杀】。若你与其均在对方的攻击范围内，你改为依次对其使用牌堆顶${count}张牌中的【杀】或锦囊牌。`,
					filterTarget: lib.filter.notMe,
					ai: target => {
						const player = _status.event.player;
						return get.effect(target, { name: "sha" }, player, player) * (get.distance(player, target) === 1 ? 2 : 1);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const fight = player.inRange(target) && target.inRange(player);
			if (fight) {
				game.log(player, "触发了", "#y搏击", "效果");
			}
			const cards = get.cards(
				game.countPlayer(current => {
					return get.distance(player, current) <= 1;
				})
			);
			await game.cardsGotoOrdering(cards);
			for (const card of cards) {
				if (!player.isIn() || !target.isIn()) {
					break;
				}
				if (get.name(card) !== "sha" && (!fight || get.type2(card) !== "trick")) {
					continue;
				}
				await player.showCards([card], `${get.translation(player)}发动了【直取】`);
				await player
					.chooseUseTarget({
						card,
						forced: true,
						addCount: false,
						nodistance: true,
						filterTarget: (card, player, target) => {
							let evt = _status.event;
							if (_status.event.name === "chooseTarget") {
								evt = evt.getParent();
							}
							if (target !== player && target !== evt.twzhiqu_target) {
								return false;
							}
							return lib.filter.targetEnabledx(card, player, target);
						},
					})
					.set("twzhiqu_target", target);
			}
		},
	},
	twxianfeng: {
		audio: 2,
		trigger: { source: "damageSource" },
		filter(event, player) {
			if (!player.isPhaseUsing()) {
				return false;
			}
			if (player === event.player) {
				return false;
			}
			if (!event.player.isIn()) {
				return false;
			}
			if (!event.card) {
				return false;
			}
			return event.card.name === "sha" || (get.type(event.card) === "trick" && get.tag(event.card, "damage"));
		},
		logTarget: "player",
		check(event, player) {
			let att = get.attitude(player, event.player);
			if (att > 0) {
				return true;
			}
			if (!player.hasSkill("twzhiqu")) {
				return false;
			}
			let cnt = game.countPlayer(current => get.distance(player, current) === 2);
			if (cnt > 2 || (cnt === 2 && Math.abs(att) < 2) || (cnt && Math.abs(att) < 1)) {
				return true;
			}
			return false;
		},
		async content(event, trigger, player) {
			const target = trigger.player;
			const choice = (() => {
				const att = get.attitude(target, player);
				if (att === 0) {
					return 0;
				}
				if (player.hasSkill("twzhiqu")) {
					const cnt = game.countPlayer(current => get.distance(player, current) === 2);
					if (att > 0) {
						if (cnt || player.needsToDiscard(1)) {
							return 0;
						}
						return 1;
					}
					if (!cnt) {
						return 0;
					}
					if (cnt >= 2 || get.distance(target, player, "attack") === 2 || get.distance(target, player) === 2) {
						return 1;
					}
					return 0;
				}
				if (att < 0 || (player.needsToDiscard(1) && game.hasPlayer(current => current !== player && current !== target && !player.inRange(current)))) {
					return 0;
				}
				return [0, 1].randomGet();
			})();
			const result = await target
				.chooseControl({
					choiceList: [`你摸一张牌，然后直到${get.translation(player)}下个回合开始时，其至其他角色的距离-1`, `${get.translation(player)}摸一张牌，然后直到其下个回合开始时，你至其的距离-1`],
					prompt: "先锋：请选择一项",
					ai: () => _status.event.choice,
				})
				.set("choice", choice)
				.forResult();
			if (result.index === 0) {
				const draw = target.draw();
				player.addTempSkill("twxianfeng_me", { player: "phaseBegin" });
				player.addMark("twxianfeng_me", 1, false);
				await draw;
			} else {
				const draw = player.draw();
				target.addSkill("twxianfeng_others");
				game.broadcastAll(
					(target, id) => {
						if (!target.storage.twxianfeng_others) {
							target.storage.twxianfeng_others = {};
						}
						if (typeof target.storage.twxianfeng_others[id] !== "number") {
							target.storage.twxianfeng_others[id] = 1;
						} else {
							target.storage.twxianfeng_others[id]++;
						}
					},
					target,
					player.playerid
				);
				await draw;
			}
		},
		subSkill: {
			me: {
				charlotte: true,
				mark: true,
				intro: { content: "至其他角色的距离-#" },
				mod: {
					globalFrom(from, to, distance) {
						return distance - from.countMark("twxianfeng_me");
					},
				},
			},
			others: {
				trigger: { global: ["phaseBegin", "die"] },
				filter(event, player) {
					return player.storage.twxianfeng_others && player.storage.twxianfeng_others[event.player.playerid];
				},
				charlotte: true,
				mark: true,
				forced: true,
				intro: {
					markcount(storage, player) {
						let max = 0;
						for (const id in storage) {
							if (storage[id] > max) {
								max = storage[id];
							}
						}
						return max;
					},
					content(storage, player) {
						if (!storage) {
							return "";
						}
						let str = "";
						const map = _status.connectMode ? lib.playerOL : game.playerMap;
						for (const id in storage) {
							str += `至${get.translation(map[id])}的距离-${storage[id]}、`;
						}
						return str.slice(0, -1);
					},
				},
				async content(event, trigger, player) {
					delete player.storage.twxianfeng_others[trigger.player.playerid];
					if (get.is.empty(player.storage.twxianfeng_others)) {
						player.removeSkill("twxianfeng_others");
					}
				},
				mod: {
					globalFrom(from, to, distance) {
						if (from.storage.twxianfeng_others && typeof from.storage.twxianfeng_others[to.playerid] === "number") {
							return distance - from.storage.twxianfeng_others[to.playerid];
						}
					},
				},
			},
		},
	},
};

export const translate = {
	tw_yangang: "严纲",
	twzhiqu: "直取",
	twzhiqu_info: `结束阶段，你可以选择一名其他角色并依次使用牌堆顶X张牌中的【杀】。${get.poptip("rule_boji")}：依次使用牌堆顶X张牌中的锦囊牌（X为你距离不大于1内的角色数，且你或其以外的角色不是你以此法使用牌的合法目标）。`,
	twxianfeng: "先锋",
	twxianfeng_info: "当你于出牌阶段使用【杀】或伤害类锦囊牌对其他角色造成伤害后，你可以令受伤角色选择一项：1.其摸一张牌，然后直到你下个回合开始时，你至其他角色的距离-1；2.你摸一张牌，然后直到你下个回合开始时，其至你的距离-1。",
	"#twzhiqu1": "八百之众，哼，须臾可灭！",
	"#twzhiqu2": "此战首功，当由我取之！",
	"#twxianfeng1": "吾领万余白马，可堪此战先锋！",
	"#twxianfeng2": "白马先发，敌不攻而散！",
	"#tw_yangang:die": "诸将，冲锋！呃啊！",
};

export const characterTitle = {
	tw_yangang: "马下败将",
};
