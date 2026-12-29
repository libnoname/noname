import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yadan: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["olqingya", "oltielun"],
		names: "null|null",
	},
};

export const skill = {
	//鸭蛋
	olqingya: {
		audio: 2,
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			const { target } = event;
			if (event.targets.length != 1 || target == player || [player, target].some(i => i.hasSkill("undist")) || !target.isIn()) {
				return false;
			}
			if (event.card.name != "sha") {
				return false;
			}
			const [left, right, left2, right2] = get.info("saodi").getTargets(player, target);
			return (target == left2 && left.some(i => i.countDiscardableCards(player, "h"))) || (target == right2 && right.some(i => i.countDiscardableCards(player, "h")));
		},
		aiJudge(player, target, bool) {
			let left3 = false,
				right3 = false;
			let eff_left = 0,
				eff_right = 0;
			const [left, right, left2, right2] = get.info("saodi").getTargets(player, target);
			const card = { name: "guohe_copy", position: "h" };
			if (target == left2) {
				for (const i of left) {
					if (i.countDiscardableCards(player, "h")) {
						left3 = true;
						eff_left += get.effect(i, card, player, player);
					}
				}
			}
			if (target == right2) {
				for (const i of right) {
					if (i.countDiscardableCards(player, "h")) {
						right3 = true;
						eff_right += get.effect(i, card, player, player);
					}
				}
			}
			if (left3 && right3) {
				if (!bool) {
					return Math.max(eff_left, eff_right);
				}
				if (eff_left > Math.max(0, eff_right)) {
					return "↖顺时针";
				}
				if (eff_right > Math.max(0, eff_left)) {
					return "逆时针↗";
				}
				return "cancel2";
			} else if (left3) {
				if (bool) {
					return eff_left > 0 ? "↖顺时针" : "cancel2";
				}
				return eff_left;
			} else if (right3) {
				if (bool) {
					return eff_right > 0 ? "逆时针↗" : "cancel2";
				}
				return eff_right;
			} else {
				return bool ? "cancel2" : 0;
			}
		},
		async cost(event, trigger, player) {
			const choices = [];
			const { skill } = event,
				{ target } = trigger;
			const [left, right, left2, right2] = get.info("saodi").getTargets(player, target);
			if (target == left2 && left.some(i => i.countDiscardableCards(player, "h"))) {
				choices.push("↖顺时针");
			}
			if (target == right2 && right.some(i => i.countDiscardableCards(player, "h"))) {
				choices.push("逆时针↗");
			}
			choices.push("cancel2");
			const { control } = await player
				.chooseControl(choices)
				.set("prompt", get.prompt(skill))
				.set("prompt2", `弃置自己和${get.translation(target)}某个方向之间的所有角色（不包括你与其）各一张手牌`)
				.set("choices", choices)
				.set("ai", () => {
					const evt = get.event().getTrigger();
					return lib.skill.olqingya.aiJudge(evt.player, evt.target, true);
				})
				.forResult();
			if (control === "cancel2") {
				return;
			}
			const targets = [];
			game.log(player, "选择了", "#g" + control);
			if (control == "↖顺时针") {
				let current = player.getPrevious();
				while (current != target) {
					if (current.countDiscardableCards(player, "h")) {
						targets.push(current);
					}
					current = current.getPrevious();
				}
			} else {
				let current = player.getNext();
				while (current != target) {
					if (current.countDiscardableCards(player, "h")) {
						targets.push(current);
					}
					current = current.getNext();
				}
			}
			event.result = {
				bool: true,
				targets: targets,
			};
		},
		async content(event, trigger, player) {
			for (const current of event.targets.sortBySeat()) {
				if (!current.countDiscardableCards(player, "h")) {
					continue;
				}
				player.line(current);
				await player.discardPlayerCard(current, true, "h");
			}
			await game.delayx();
			let evt = trigger;
			while (true) {
				if (!evt.name || lib.phaseName.includes(evt.name)) {
					break;
				}
				evt = evt.getParent();
			}
			if (player.getHistory("custom", evtx => evtx.olqingya === evt.name).length) {
				return;
			}
			player.getHistory("custom").push({ olqingya: evt.name });
			const curPhaseName = evt.name;
			player
				.when({
					global: ["phaseAnyEnd", "phaseAfter"],
				})
				.filter(evt => {
					if (evt.name === "phase") {
						return true;
					}
					let evt2 = trigger;
					while (true) {
						if (!evt2.name || lib.phaseName.includes(evt2.name)) {
							break;
						}
						evt2 = evt2.getParent();
					}
					return evt2.name !== evt.name;
				})
				.step(async (event, trigger, player) => {
					if (trigger.name === "phase") {
						return;
					}
					const history = player.getHistory("useSkill", evt => {
							if (evt.skill !== "olqingya") {
								return false;
							}
							const evtx = evt.event.getParent(curPhaseName);
							if (!evtx || evtx.name !== curPhaseName) {
								return false;
							}
							return true;
						}),
						cards = [];
					history.forEach(evt => {
						game.countPlayer2(current => {
							current.checkHistory("lose", evtx => {
								if (evtx.getParent(4) !== evt.event) {
									return;
								}
								cards.addArray(evtx.cards.filterInD("d"));
							});
						}, true);
					});
					if (!cards.length) {
						return;
					}
					event.cards = cards;
					const result = await player
						.chooseButton(["倾轧：是否使用其中的一张牌？", event.cards])
						.set("filterButton", button => {
							return get.player().hasUseTarget(button.link);
						})
						.set("ai", button => {
							return get.player().getUseValue(button.link);
						})
						.forResult();
					if (result.bool) {
						const card = result.links[0];
						player.$gain2(card, false);
						await game.delayx();
						await player.chooseUseTarget(card, true);
					}
				});
		},
		ai: {
			effect: {
				player_use(card, player, target) {
					if (!target || player._olqingya_judging || ui.selected.targets.length || player == target || target.hasSkill("undist")) {
						return;
					}
					if (typeof card != "object" || card.name != "sha") {
						return false;
					}
					player._olqingya_judging = true;
					var effect = lib.skill.olqingya.aiJudge(player, target);
					delete player._olqingya_judging;
					if (effect > 0) {
						return [1, effect / Math.max(0.01, get.attitude(player, player))];
					}
				},
			},
		},
	},
	oltielun: {
		init(player, skill) {
			player.addSkill(skill + "_mark");
		},
		mod: {
			globalFrom(from, to, distance) {
				return distance - from.countMark("oltielun_mark");
			},
		},
		subSkill: {
			mark: {
				trigger: {
					player: "useCard1",
					global: "roundStart",
				},
				filter(event, player) {
					return event.name == "useCard" || player.hasMark("oltielun_mark");
				},
				charlotte: true,
				firstDo: true,
				silent: true,
				async content(event, trigger, player) {
					if (trigger.name == "useCard") {
						player.addMark(event.name, 1, false);
					} else {
						player.clearMark(event.name, false);
					}
				},
				intro: { content: "本轮已使用#张牌" },
			},
		},
	},
};

export const translate = {
	yadan: "雅丹",
	olqingya: "倾轧",
	olqingya_info: "当你使用【杀】指定唯一目标后，你可从逆时针方向和顺时针方向中选择一个你与其之间角色最少的方向。你弃置该方向下你与其之间的角色各一张手牌，然后你可以于本回合下个阶段结束时使用其中一张牌。",
	oltielun: "铁轮",
	oltielun_info: "锁定技，你计算与其他角色的距离-X（X为你本轮使用的牌数）。",
	"#olqingya1": "罡风从虎，威震四方！",
	"#olqingya2": "铁车过处，寸草不生！",
	"#yadan:die": "多谢丞相不杀之恩……",
};

export const characterTitle = {
	yadan: "西羌相",
};

export const characterIntro = {
	yadan: "雅丹，《三国演义》虚构人物，西羌丞相。诸葛亮伐魏时，魏大都督曹真驰书赴羌，西羌国王彻里吉任命雅丹与元帅越吉起兵15万前去增援，中了诸葛亮之计，被伏兵所困。",
};

export const rank = "bm";

export const rarity = "rare";
