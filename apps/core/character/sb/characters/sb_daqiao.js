import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sb_daqiao: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["sbguose", "sbliuli"],
		names: "桥|null",
	},
};

export const skill = {
	//大乔
	sbguose: {
		audio: 2,
		enable: "phaseUse",
		usable: 4,
		discard: false,
		lose: false,
		delay: false,
		filter(event, player) {
			return player.hasCard(card => get.suit(card) === "diamond", "hes") || game.hasPlayer(current => current.hasJudge("lebu"));
		},
		position: "hes",
		filterCard(card, player) {
			if (get.suit(card) !== "diamond") {
				return false;
			}
			if (game.checkMod(card, player, "unchanged", "cardEnabled2", player) === false) {
				return false;
			}
			return true;
		},
		selectCard: [0, 1],
		filterTarget(card, player, target) {
			if (!ui.selected.cards.length) {
				if (target.hasJudge("lebu")) {
					return true;
				}
				return false;
			}
			if (player === target) {
				return false;
			}
			return player.canUse(get.autoViewAs({ name: "lebu" }, ui.selected.cards), target);
		},
		complexSelect: true,
		check(card) {
			return 7 - get.value(card);
		},
		async content(event, trigger, player) {
			const [target] = event.targets;
			if (target.hasJudge("lebu")) {
				await target.discard({ cards: [target.getJudge("lebu")] });
			} else {
				const next = player.useCard({ card: { name: "lebu" }, targets: [target], cards: event.cards });
				next.audio = false;
				await next;
			}
			await player.draw();
		},
		ai: {
			result: {
				target(player, target) {
					if (target.hasJudge("lebu")) {
						return -get.effect(target, { name: "lebu" }, player, target);
					}
					return get.effect(target, { name: "lebu" }, player, target);
				},
			},
			order: 9,
		},
	},
	sbliuli: {
		audio: 2,
		inherit: "liuli",
		group: "sbliuli_heart",
		subSkill: {
			heart: {
				trigger: { player: "discardAfter" },
				filter(event, player) {
					const evt = event.getParent("sbliuli", true);
					if (!evt?.cards?.length) {
						return false;
					}
					return get.suit(evt.cards[0]) === "heart";
				},
				usable: 1,
				popup: false,
				async cost(event, trigger, player) {
					const sourcex = trigger.getParent("sbliuli", true).getTrigger().player;
					event.result = await player
						.chooseTarget({
							prompt: `流离：是否令一名不为${get.translation(sourcex)}的其他角色获得“流离”标记？`,
							filterTarget: (card, player, target) => target !== player && target !== get.event().sourcex,
						})
						.set("ai", target => {
							return get.attitude(get.player(), target);
						})
						.set("sourcex", sourcex)
						.forResult();
				},
				async content(event, trigger, player) {
					const target = event.targets[0];
					player.line(target, "green");
					game.countPlayer(current => current.removeSkill("sbliuli_dangxian"));
					target.addSkill("sbliuli_dangxian");
				},
			},
			dangxian: {
				audio: "sbliuli",
				trigger: { player: "phaseBegin" },
				forced: true,
				charlotte: true,
				mark: true,
				marktext: "流",
				intro: { content: "回合开始时，执行一个额外的出牌阶段" },
				async content(event, trigger, player) {
					player.removeSkill(event.name);
					trigger.phaseList.splice(trigger.num, 0, `phaseUse|${event.name}`);
				},
			},
		},
	},
};

export const translate = {
	sb_daqiao_prefix: "谋",
	sb_daqiao: "谋大乔",
	sbguose: "国色",
	sbguose_info: "出牌阶段限四次，你可以将一张♦牌当【乐不思蜀】使用或弃置场上一张【乐不思蜀】，然后你摸一张牌。",
	sbliuli: "流离",
	sbliuli_info: "当你成为【杀】的目标时，你可以弃置一张牌并选择你攻击范围内的一名不为此【杀】使用者的角色，将此【杀】转移给该角色。若你以此法弃置了♥牌，则你可以令一名不为此【杀】使用者的其他角色获得“流离”标记，且移去场上所有其他的“流离”（每回合限一次）。有“流离”的角色回合开始时，其移去其“流离”并执行一个额外的出牌阶段。",
	"#sbguose1": "还望将军，稍等片刻。",
	"#sbguose2": "将军，请留步。",
	"#sbliuli1": "无论何时何地，我都在你身边。",
	"#sbliuli2": "辗转流离，只为此刻与君相遇。",
	"#sb_daqiao:die": "此心无可依，惟有泣别离……",
};

export const characterTitle = {
	sb_daqiao: "国色芳华",
};

export const rank = "b";

export const rarity = "rare";
