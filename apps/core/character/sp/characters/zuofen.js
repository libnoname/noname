import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zuofen: {
		sex: "female",
		group: "jin",
		hp: 3,
		skills: ["zhaosong", "lisi"],
	},
};

export const skill = {
	//左棻
	zhaosong: {
		audio: 2,
		trigger: { global: "phaseDrawAfter" },
		logTarget: "player",
		filter(event, player) {
			if (player == event.player || !event.player.countCards("h")) {
				return false;
			}
			return !["basic", "trick", "equip"].some(mark => event.player.hasMark("zhaosong_" + mark));
		},
		prompt2: "令其交给你一张手牌，并根据类型获得对应的标记",
		check(event, player) {
			return get.attitude(player, event.player) > 0;
		},
		async content(event, trigger, player) {
			const { player: target } = trigger;
			if (!target.countCards("h")) {
				return;
			}
			const { cards } = await target.chooseToGive(player, "h", true, `${get.translation(player)}发动了【诏颂】；请交给其一张手牌`).forResult();
			if (!cards?.length) {
				return;
			}
			const mark = event.name + "_" + get.type2(cards[0], target);
			if (lib.skill[mark]) {
				target.addSkill(mark);
				target.addMark(mark);
			}
		},
		subSkill: {
			basic: {
				marktext: "颂",
				intro: {
					name: "诏颂(颂)",
					name2: "颂",
					content: "当你使用【杀】选择唯一目标时，你可移去“颂”，并为此【杀】增加至多两个目标。",
				},
				trigger: { player: "useCard2" },
				charlotte: true,
				onremove: true,
				filter(event, player) {
					return player.hasMark("zhaosong_basic") && event.card.name == "sha" && event.targets.length == 1 && game.hasPlayer(current => current != player && current != event.targets[0] && lib.filter.targetEnabled2(event.card, player, current));
				},
				async cost(event, trigger, player) {
					event.result = await player
						.chooseTarget([1, 2], "是否弃置“颂”标记？", `为${get.translation(trigger.card)}增加至多两个目标`, (card, player, target) => {
							const evt = get.event().getTrigger();
							return target != player && target != evt.targets[0] && lib.filter.targetEnabled2(evt.card, player, target) && lib.filter.targetInRange(evt.card, player, target);
						})
						.set("ai", target => {
							const evt = get.event().getTrigger();
							return get.effect(target, evt.card, evt.player, evt.player);
						})
						.forResult();
				},
				async content(event, trigger, player) {
					if (player != event.player && !player.isOnline()) {
						await game.delayx();
					}
					player.removeMark(event.name, 1);
					player.removeSkill(event.name);
					trigger.targets.addArray(event.targets);
				},
			},
			trick: {
				marktext: "诔",
				intro: {
					name: "诏颂(诔)",
					name2: "诔",
					content: "当你进入濒死状态时，你可移去“诔”，然后将体力回复至1点并摸一张牌。",
				},
				trigger: { player: "dying" },
				prompt: "是否弃置“诔”标记？",
				prompt2: "回复体力至1点并摸一张牌。",
				charlotte: true,
				onremove: true,
				filter(event, player) {
					return player.hasMark("zhaosong_trick") && player.hp < 1;
				},
				check(event, player) {
					if (player.countCards("hs", card => player.canSaveCard(card, player)) >= 1 - player.hp) {
						return false;
					}
					return true;
				},
				async content(event, trigger, player) {
					player.removeMark(event.name, 1);
					player.removeSkill(event.name);
					await player.recoverTo(1);
					await player.draw();
				},
			},
			equip: {
				marktext: "赋",
				intro: {
					name: "诏颂(赋)",
					name2: "赋",
					content: "出牌阶段开始时，你可移去“赋”并弃置一名角色区域内的至多两张牌。",
				},
				trigger: { player: "phaseUseBegin" },
				charlotte: true,
				onremove: true,
				filter(event, player) {
					return player.hasMark("zhaosong_equip") && game.hasPlayer(current => current.countDiscardableCards(player, "hej"));
				},
				async cost(event, trigger, player) {
					event.result = await player
						.chooseTarget("是否弃置“赋”标记？", "弃置一名角色区域内的至多两张牌", (card, player, target) => {
							return target.countDiscardableCards(player, "hej");
						})
						.set("ai", target => {
							const player = get.player(),
								att = get.attitude(player, target) > 0 ? 2 : 1;
							return get.effect(target, { name: "guohe_copy" }, player, player) * att;
						})
						.forResult();
				},
				async content(event, trigger, player) {
					const {
						targets: [target],
					} = event;
					player.removeMark(event.name, 1);
					player.removeSkill(event.name);
					if (target.countDiscardableCards(player, "hej")) {
						await player.discardPlayerCard(target, true, "hej", [1, 2]);
					}
				},
			},
		},
	},
	lisi: {
		audio: 2,
		trigger: { player: "useCardAfter" },
		filter(event, player) {
			if (player == _status.currentPhase || !event.cards.someInD()) {
				return false;
			}
			return game.hasPlayer(current => current != player && current.countCards("h") <= player.countCards("h"));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt(event.skill), `将${get.translation(trigger.cards.filterInD())}交给一名手牌数不大于你的其他角色`, (card, player, target) => {
					return target != player && target.countCards("h") <= player.countCards("h");
				})
				.set("ai", target => {
					const { player, cards } = get.event();
					let att = get.attitude(player, target),
						name = cards[0].name;
					if (att < 3) {
						return 0;
					}
					if (target.hasJudge("lebu")) {
						att /= 5;
					}
					if (name === "sha" && target.hasSha()) {
						att /= 5;
					}
					if (name === "wuxie" && target.needsToDiscard(cards)) {
						att /= 5;
					}
					return att / (1 + get.distance(player, target, "absolute"));
				})
				.set("cards", trigger.cards)
				.forResult();
		},
		async content(event, trigger, player) {
			await event.targets[0].gain(trigger.cards.filterInD(), "gain2");
		},
	},
};

export const translate = {
	zuofen: "左棻",
	zhaosong: "诏颂",
	zhaosong_info: `一名其他角色的摸牌阶段结束时，若其没有因此技能而获得的标记，则你可令其正面向上交给你一张手牌。根据此牌的类型，该角色获得对应的标记和效果：<br>锦囊牌：“诔”标记。当拥有者进入濒死状态时，其可弃置所有“诔”，将体力回复至1点并摸一张牌。<br>装备牌：“赋”标记。拥有者的出牌阶段开始时，其可弃置所有“赋”，弃置一名角色区域内的至多两张牌。<br>基本牌：“颂”标记。当使用者使用仅指定一个目标的【杀】时，其可弃置“颂”，为此【杀】增加至多两个目标（有距离限制）。`,
	lisi: "离思",
	lisi_info: "当你于回合外使用的牌结算结束后，你可将其交给一名手牌数不大于你的其他角色。",
	"#zhaosong1": "领诏者，可上而颂之。",
	"#zhaosong2": "今为诏，以上告下也。",
	"#lisi1": "骨肉至亲，化为他人。",
	"#lisi2": "梦想魂归，见所思兮。",
	"#zuofen:die": "惨怆愁悲……",
};

export const characterTitle = {
	zuofen: "无宠的才女",
};

export const characterIntro = {
	zuofen: "左芬（约253年－300年4月23日），出土墓志作左棻，字兰芝，齐国临淄（今山东临淄）人，西晋诗人。少好学，善属文。为晋武帝贵人。今存诗、赋、颂、赞、诔等20余篇，大都为应诏而作，《离思赋》最著名。原有集，已失传。",
};

export const rank = "am";

export const rarity = "legend";
