import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xunchen: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["fenglve", "mouzhi"],
		clans: ["颍川荀氏"],
	},
};

export const skill = {
	fenglve: {
		audio: 2,
		trigger: {
			player: "phaseUseBegin",
		},
		direct: true,
		async content(event, trigger, player) {
			const goon = player.hasCard(card => {
				if (get.position(card) !== "h") {
					return false;
				}
				const val = get.value(card);
				if (val < 0) {
					return true;
				}
				if (val <= 5) {
					return card.number >= 12;
				}
				if (val <= 6) {
					return card.number >= 13;
				}
				return false;
			});
			const targetResult = await player
				.chooseTarget({
					prompt: get.prompt2("fenglve"),
					filterTarget: (card, player, target) => player.canCompare(target),
					ai: target => {
						if (!_status.event.goon) {
							return 0;
						}
						return (-get.attitude(player, target) * (1 + target.countCards("e"))) / (1 + target.countCards("j"));
					},
				})
				.set("goon", goon)
				.forResult();
			if (!targetResult.bool) {
				return;
			}
			const target = targetResult.targets[0];
			player.logSkill("fenglve", target);
			const compareResult = await player.chooseToCompare(target).forResult();
			let gainner;
			let giver;
			let cardResult;
			if (compareResult.bool) {
				const num = ["h", "e", "j"].filter(position => target.hasCards(position)).length;
				if (!num) {
					return;
				}
				gainner = player;
				giver = target;
				cardResult = await target
					.choosePlayerCard({
						target,
						selectButton: num,
						position: "hej",
						forced: true,
						filterButton: button => ui.selected.buttons.every(selected => get.position(button.link) !== get.position(selected.link)),
						prompt: `选择交给${get.translation(gainner)}的牌`,
					})
					.forResult();
			} else {
				if (!player.countCards("he")) {
					return;
				}
				gainner = target;
				giver = player;
				cardResult = await player
					.choosePlayerCard({
						target: player,
						forced: true,
						position: "he",
						prompt: `选择交给${get.translation(gainner)}的牌`,
					})
					.forResult();
			}
			await giver.give(cardResult.links, gainner);
		},
		group: "fenglve2",
		ai: {
			expose: 0.25,
		},
	},
	fenglve2: {
		trigger: {
			player: "chooseToCompareAfter",
			target: "chooseToCompareAfter",
		},
		sourceSkill: "fenglve",
		check(event, player) {
			const card = player === event.player ? event.card1 : event.card2;
			const target = player === event.player ? event.target : event.player;
			return get.attitude(player, target) * get.value(card, target, "raw") > 0;
		},
		filter(event, player) {
			if (event.targets) {
				return false;
			}
			const card = player === event.player ? event.card1 : event.card2;
			return get.position(card, true) === "o";
		},
		prompt(event, player) {
			const card = player === event.player ? event.card1 : event.card2;
			const target = player === event.player ? event.target : event.player;
			return `是否发动【锋略】，令${get.translation(target)}获得${get.translation(card)}？`;
		},
		logTarget(event, player) {
			return player === event.player ? event.target : event.player;
		},
		async content(event, trigger, player) {
			const card = player === trigger.player ? trigger.card1 : trigger.card2;
			const target = player === trigger.player ? trigger.target : trigger.player;
			await target.gain({ cards: [card], animate: "gain2", log: true });
		},
	},
	mouzhi: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.hasCards("h");
		},
		filterCard: true,
		filterTarget(card, player, target) {
			if (target.storage.mouzhi2 && target.storage.mouzhi2.includes(player)) {
				return false;
			}
			return target !== player;
		},
		delay: 0,
		lose: false,
		discard: false,
		check(card) {
			if (card.name === "du") {
				return 20;
			}
			const player = _status.event.player;
			const useValue = player.getUseValue(card);
			let maxValue = 0;
			game.countPlayer(current => {
				if (current !== player && !current.hasSkillTag("nogain") && get.attitude(player, current) > 0) {
					const currentValue = current.getUseValue(card);
					if (currentValue > maxValue) {
						maxValue = currentValue;
					}
				}
			});
			if (maxValue > 0 && get.tag(card, "damage")) {
				return 15;
			}
			if (maxValue > useValue) {
				return 10;
			}
			if (player.needsToDiscard()) {
				return 1 / Math.max(0.1, get.value(card));
			}
			return -1;
		},
		async content(event, trigger, player) {
			const cards = event.cards;
			const target = event.target;
			const giveEvent = player.give(cards, target);
			target.addTempSkill("mouzhi2", { player: "phaseEnd" });
			target.storage.mouzhi2.add(player);
			target.storage.mouzhi2.sortBySeat(target);
			target.markSkill("mouzhi2");
			await giveEvent;
		},
		ai: {
			order: 10,
			result: {
				target(player, target) {
					if (!ui.selected.cards.length) {
						return 0;
					}
					const card = ui.selected.cards[0];
					if (card.name === "du") {
						return target.hasSkill("lucia_duqu") ? 1 : -1;
					}
					const targetValue = target.getUseValue(card);
					const playerValue = player.getUseValue(card);
					if (targetValue > playerValue) {
						return 2;
					}
					if (targetValue > 0) {
						return 1.5;
					}
					if (player.needsToDiscard()) {
						return 1;
					}
					return 0;
				},
			},
		},
	},
	mouzhi2: {
		init(player, skill) {
			if (!player.storage[skill]) {
				player.storage[skill] = [];
			}
		},
		onremove: true,
		trigger: { source: "damageSource" },
		forced: true,
		intro: {
			content: "出牌阶段内第一次对一名其他角色造成伤害时，$摸一张牌",
		},
		sourceSkill: "mouzhi",
		filter(event, player) {
			const phaseUseEvent = event.getParent("phaseUse");
			if (!phaseUseEvent || phaseUseEvent.player !== player) {
				return false;
			}
			const history = event.player.getHistory("damage", evt => evt.source === player && evt.getParent("phaseUse") === phaseUseEvent);
			return history[0] === event;
		},
		async content(event, trigger, player) {
			await game.asyncDraw(player.storage.mouzhi2);
			await game.delay();
		},
	},
};

export const translate = {
	xunchen: "OL荀谌",
	xunchen_prefix: "OL",
	fenglve: "锋略",
	fenglve2: "锋略",
	fenglve_info: "出牌阶段开始时，你可以与一名角色拼点，若你赢，该角色将其区域内的各一张牌交给你；若你没赢，你交给其一张牌。当你的单人拼点结算后，你可以令对方获得你拼点的牌。",
	mouzhi: "谋识",
	mouzhi2: "谋识",
	mouzhi_info: "出牌阶段限一次，你可以将一张手牌交给一名角色，若如此做，当其于其下回合的出牌阶段内对一名角色造成伤害后，若是此阶段其第一次对该角色造成伤害，你摸一张牌。",
	"#fenglve1": "汝能比得上我家主公吗？",
	"#fenglve2": "将军有让贤之名而身安于泰山也，实乃上策。",
	"#mouzhi1": "官渡决战，袁公必胜而曹氏必败。",
	"#mouzhi2": "吾既辅佐袁公，定不会使其覆巢。",
	"#xunchen:die": "吾欲赴死，断不做背主之事……",
};

export const characterTitle = {
	xunchen: "单锋谋孤城",
};

export const rank = "b";

export const rarity = "rare";
