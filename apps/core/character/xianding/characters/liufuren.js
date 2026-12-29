import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	liufuren: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["dcdulu", "dcfuji"],
		names: "刘|null",
	},
};

export const skill = {
	//刘懿君
	dcdulu: {
		audio: 2,
		enable: "phaseUse",
		onChooseToUse(event) {
			if (game.online) {
				return;
			}
			const targets = game
				.getAllGlobalHistory("useCard", evt => evt.targets?.includes(event.player))
				.map(evt => evt.player)
				.toUniqued();
			event.set("dcduluTargets", targets);
		},
		usable: 1,
		filter(event, player) {
			return game.hasPlayer(current => get.info("dcdulu").filterTarget(null, player, current));
		},
		filterTarget(card, player, target) {
			return player !== target && get.event().dcduluTargets.includes(target);
		},
		selectTarget: [1, Infinity],
		async content(event, trigger, player) {
			const { target, name } = event;
			const skill = `${name}_effect`;
			await target.damage();
			await target.randomDiscard("h", player);
			player.addSkill(skill);
			player.markAuto(skill, target);
			player
				.when(["phaseEnd", `${name}Begin`])
				.filter(evt => {
					if (evt.name === "phase") {
						return evt !== event.getParent("phase");
					}
					return evt.target === target;
				})
				.step(async (event, trigger, player) => {
					player.unmarkAuto(skill, target);
				});
		},
		ai: {
			order: 6,
			result: {
				target(player, target) {
					return get.damageEffect(target, player, target);
				},
			},
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
			},
			effect: {
				audio: "dcdulu",
				charlotte: true,
				onremove: true,
				intro: {
					content: "$进入濒死时，你获得其所有黑色牌",
				},
				trigger: {
					global: "dying",
				},
				filter(event, player) {
					return event.player?.isIn() && player.getStorage("dcdulu_effect").includes(event.player);
				},
				forced: true,
				locked: false,
				logTarget: "player",
				async content(event, trigger, player) {
					const target = trigger.player;
					const cards = target.getGainableCards(player, "he", card => get.color(card, target) === "black");
					if (cards.length) {
						await player.gain(cards, target, "giveAuto");
					}
				},
			},
		},
	},
	dcfuji: {
		audio: 2,
		trigger: { global: "phaseUseBegin" },
		filter(event, player) {
			if (!player.countCards("h")) {
				return false;
			}
			if (event.player === player) {
				return false;
			}
			return true;
		},
		round: 1,
		check(event, player) {
			return get.attitude(player, event.player) > 0;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			if (!player.countCards("h")) {
				return;
			}
			await target.viewHandcards(player);
			player.addTempSkill(`${event.name}_effect`, "roundStart");
			player
				.when({
					global: "phaseEnd",
				})
				.filter(evt => evt === trigger.getParent("phase"))
				.step(async (event, trigger, player) => {
					await player.recover();
					await player.draw(3);
				});
		},
		subSkill: {
			effect: {
				audio: "dcfuji",
				charlotte: true,
				onremove: true,
				trigger: { target: "useCardToPlayered" },
				intro: { content: "本轮其他角色使用牌指定你为目标后，你可将所有手牌交给一名其他角色并令此牌无效" },
				mark: true,
				filter(event, player) {
					if (!player.countCards("h") || !game.hasPlayer(current => current !== player)) {
						return false;
					}
					return event.player !== player;
				},
				async cost(event, trigger, player) {
					event.result = await player
						.chooseTarget(get.prompt(event.skill), `将所有手牌交给一名其他角色，令${get.translation(trigger.card)}无效`, lib.filter.notMe)
						.set("ai", target => {
							const player = get.player();
							const att = get.attitude(player, target);
							const { card, player: source, targets } = get.event().getTrigger();
							const eff = targets.reduce((sum, current) => {
								return sum + get.effect(current, card, source, player);
							}, 0);
							if (att > 0) {
								return (-eff - 4) * (114514 - target.countCards("h"));
							}
							return 0;
						})
						.forResult();
				},
				async content(event, trigger, player) {
					const {
						targets: [target],
					} = event;
					const cards = player.getCards("h");
					if (!cards.length) {
						return;
					}
					await player.give(cards, target);
					const evt = trigger.getParent();
					if (evt) {
						game.log(trigger.card, "被无效了");
						evt.all_excluded = true;
					}
				},
			},
		},
	},
};

export const translate = {
	liufuren: "刘懿君",
	dcdulu: "妒戮",
	dcdulu_info: "出牌阶段限一次，你可以对任意名对你使用过牌的其他角色各造成1点伤害并随机弃置其一张手牌，然后直到你的下个回合结束，这些角色进入濒死时你获得其所有黑色牌。",
	dcfuji: "缚己",
	dcfuji_info: "每轮限一次，其他角色出牌阶段开始时，你可令其观看你的手牌。若如此做，本回合结束时你回复1点体力并摸三张牌，且本轮其他角色使用牌指定你为目标后，你可将所有手牌交给一名其他角色并令此牌无效。",
	"#dcdulu1": "本初已死，是非对错我已无心分辨。",
	"#dcdulu2": "没了这头黑丝，看阎王收不收你这丑奴！",
	"#dcfuji1": "将军，妾这儿媳，可合您心意？",
	"#dcfuji2": "自缚双臂，效赧王衔玉，求曹公怜惜。",
	"#liufuren:die": "贞者不妒，妒者必不贞。",
};

export const characterTitle = {
	liufuren: "恶嫉蔑死",
};

export const rank = "bp";

export const rarity = "rare";
