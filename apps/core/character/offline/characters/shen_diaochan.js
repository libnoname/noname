import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	shen_diaochan: {
		sex: "female",
		group: "shen",
		hp: 3,
		skills: ["meihun", "huoxin"],
		groupInGuozhan: "qun",
		names: "null|null",
	},
};

export const skill = {
	meihun: {
		audio: 2,
		trigger: {
			player: "phaseJieshuBegin",
			target: "useCardToTargeted",
		},
		direct: true,
		filter(event, player) {
			if (event.name !== "phaseJieshu" && event.card.name !== "sha") {
				return false;
			}
			return game.hasPlayer(current => current !== player && current.countCards("h"));
		},
		async content(event, trigger, player) {
			let result = await player
				.chooseTarget(get.prompt2("meihun"), (card, player, target) => target !== player && target.countCards("h") > 0)
				.set("ai", target => {
					const player = _status.event.player;
					const att = get.attitude(player, target);
					if (att > 0) {
						return 0;
					}
					return 0.1 - att / target.countCards("h");
				})
				.forResult();
			if (!result.bool) {
				return;
			}

			const target = result.targets[0];
			player.logSkill("meihun", target);
			event.target = target;
			result = await player
				.chooseControl(lib.suit)
				.set("prompt", "请选择一种花色")
				.set("ai", () => lib.suit.randomGet())
				.forResult();

			const suit = result.control;
			player.chat(get.translation(suit + 2));
			game.log(player, "选择了", `#y${get.translation(suit + 2)}`);
			if (target.countCards("h", { suit })) {
				result = await target
					.chooseCard("h", `交给${get.translation(player)}一张${get.translation(suit)}花色的手牌`, true, (card, player) => get.suit(card, player) === _status.event.suit)
					.set("suit", suit)
					.forResult();
			} else {
				await player.discardPlayerCard(target, true, "h", "visible");
				return;
			}
			if (result.bool && result.cards && result.cards.length) {
				await target.give(result.cards, player, "give");
			}
		},
	},
	//Connect Mode support after Angel Beats! -2nd beat-
	huoxin: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			if (game.countPlayer() < 3) {
				return false;
			}
			for (const suit of lib.suit) {
				if (player.countCards("h", { suit }) > 1) {
					return true;
				}
			}
			return false;
		},
		complexCard: true,
		position: "h",
		filterCard(card, player) {
			if (!ui.selected.cards.length) {
				const suit = get.suit(card);
				return player.countCards("h", card2 => card !== card2 && get.suit(card2, player) === suit) > 0;
			}
			return get.suit(card, player) === get.suit(ui.selected.cards[0], player);
		},
		selectCard: 2,
		selectTarget: 2,
		filterTarget: lib.filter.notMe,
		multitarget: true,
		multiline: true,
		delay: false,
		discard: false,
		lose: false,
		check(card) {
			return 6 - get.value(card);
		},
		targetprompt: ["拼点发起人", "拼点目标"],
		async content(event, trigger, player) {
			const { targets, cards } = event;
			const list = [];
			for (const [index, target] of targets.entries()) {
				list.push([target, cards[index]]);
			}
			await game
				.loseAsync({
					gain_list: list,
					player: player,
					cards: cards,
					giver: player,
					animate: "giveAuto",
				})
				.setContent("gaincardMultiple");
			await game.delayx();

			if (!targets[0].canCompare(targets[1])) {
				return;
			}

			const result = await targets[0].chooseToCompare(targets[1]).forResult();
			if (result.winner !== targets[0]) {
				targets[0].addMark("huoxin", 1);
			}
			if (result.winner !== targets[1]) {
				targets[1].addMark("huoxin", 1);
			}
		},
		marktext: "魅",
		intro: {
			name: "魅惑",
			name2: "魅惑",
			content: "mark",
		},
		group: "huoxin_control",
		ai: {
			order: 1,
			result: {
				target(player, target) {
					if (target.hasMark("huoxin")) {
						return -2;
					}
					return -1;
				},
			},
		},
	},
	huoxin_control: {
		audio: "huoxin",
		forced: true,
		trigger: { global: "phaseBeginStart" },
		sourceSkill: "huoxin",
		filter(event, player) {
			return player !== event.player && !event.player._trueMe && event.player.countMark("huoxin") > 1;
		},
		logTarget: "player",
		skillAnimation: true,
		animationColor: "key",
		async content(event, trigger, player) {
			trigger.player.removeMark("huoxin", trigger.player.countMark("huoxin"));
			trigger.player._trueMe = player;
			game.addGlobalSkill("autoswap");
			if (trigger.player === game.me) {
				game.notMe = true;
				if (!_status.auto) {
					ui.click.auto();
				}
			}
			trigger.player.addSkill("huoxin2");
		},
	},
	huoxin2: {
		trigger: {
			player: ["phaseAfter", "dieAfter"],
			global: "phaseBeforeStart",
		},
		lastDo: true,
		charlotte: true,
		forceDie: true,
		forced: true,
		silent: true,
		sourceSkill: "huoxin",
		async content(event, trigger, player) {
			player.removeSkill("huoxin2");
		},
		onremove(player) {
			if (player === game.me) {
				if (!game.notMe) {
					game.swapPlayerAuto(player._trueMe);
				} else {
					delete game.notMe;
				}
				if (_status.auto) {
					ui.click.auto();
				}
			}
			delete player._trueMe;
		},
	},
};

export const translate = {
	shen_diaochan: "神貂蝉",
	shen_diaochan_prefix: "神",
	meihun: "魅魂",
	meihun_info: "结束阶段或当你成为【杀】的目标后，你可以令一名其他角色交给你一张你声明的花色的手牌，若其没有则你观看其手牌然后弃置其中一张。",
	huoxin_control: "惑心",
	huoxin: "惑心",
	huoxin_info: "出牌阶段限一次，你可以展示两张花色相同的手牌并分别交给两名其他角色，然后令这两名角色拼点，没赢的角色获得1个“魅惑”标记。拥有2个或更多“魅惑”的角色回合即将开始时，该角色移去其所有“魅惑”，此回合改为由你操控。",
	"#meihun1": "这个和这个不要，其他全给我吧~",
	"#meihun2": "嗯~~妾身就是喜欢这些，给我嘛~",
	"#huoxin1": "一笑倾城，一眼惑心~",
	"#huoxin2": "哎呀~妾身~能有什么坏心思呢？",
	"#shen_diaochan:die": "纵使消逝，妾影长存……",
};

export const characterTitle = {
	shen_diaochan: "欲界非天",
};

export const characterFilter = {
	shen_diaochan(mode) {
		return mode == "identity" || mode == "doudizhu" || mode == "single" || (mode == "versus" && _status.mode != "standard" && _status.mode != "three");
	},
};

export const rank = "b";

export const rarity = "rare";
