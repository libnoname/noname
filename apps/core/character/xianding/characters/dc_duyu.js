import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_duyu: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["dcjianguo", "dcdyqingshi"],
		groupBorder: "jin",
	},
};

export const skill = {
	//杜预
	dcjianguo: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return ["discard", "draw"].some(i => !player.getStorage("dcjianguo_used").includes(i));
		},
		chooseButton: {
			dialog(event, player) {
				const dialog = ui.create.dialog("谏国：请选择一项", "hidden");
				dialog.add([
					[
						["discard", "令一名角色摸一张牌，然后弃置一半手牌"],
						["draw", "令一名角色弃置一张牌，然后摸等同于手牌数一半的牌"],
					],
					"textbutton",
				]);
				return dialog;
			},
			filter(button, player) {
				return !player.getStorage("dcjianguo_used").includes(button.link);
			},
			check(button) {
				const player = _status.event.player;
				if (button.link === "discard") {
					const discard = Math.max(...game.filterPlayer(current => lib.skill.dcjianguo_discard.filterTarget(null, player, current)).map(current => get.effect(current, "dcjianguo_discard", player, player)));
					return discard;
				}
				if (button.link === "draw") {
					const draw = Math.max(...game.filterPlayer(current => lib.skill.dcjianguo_draw.filterTarget(null, player, current)).map(current => get.effect(current, "dcjianguo_draw", player, player)));
					return draw;
				}
				return 0;
			},
			backup(links) {
				return get.copy(lib.skill[`dcjianguo_${links[0]}`]);
			},
			prompt(links) {
				if (links[0] === "discard") {
					return "令一名角色摸一张牌，然后弃置一半手牌";
				}
				return "令一名角色弃置一张牌，然后摸等同于手牌数一半的牌";
			},
		},
		ai: {
			order: 10,
			threaten: 2.8,
			result: {
				//想让杜预两个技能自我联动写起来太累了，开摆
				player: 1,
			},
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
			},
			backup: { audio: "dcjianguo" },
			discard: {
				audio: "dcjianguo",
				filterTarget: () => true,
				filterCard: () => false,
				selectCard: -1,
				async content(event, trigger, player) {
					const { target } = event;
					player.addTempSkill("dcjianguo_used", "phaseUseAfter");
					player.markAuto("dcjianguo_used", ["discard"]);
					await target.draw();
					await game.delayex();
					const num = Math.ceil(target.countCards("h") / 2);
					if (num > 0) {
						await target.chooseToDiscard({
							selectCard: num,
							forced: true,
							prompt: `谏国：请弃置${get.cnNumber(num)}张手牌`,
						});
					}
				},
				ai: {
					result: {
						target(player, target) {
							return 1.1 - Math.floor(target.countCards("h") / 2);
						},
					},
					tag: {
						gain: 1,
						loseCard: 2,
					},
				},
			},
			draw: {
				audio: "dcjianguo",
				filterTarget(card, player, target) {
					return target.hasCards("he");
				},
				filterCard: () => false,
				selectCard: -1,
				async content(event, trigger, player) {
					const { target } = event;
					player.addTempSkill("dcjianguo_used", "phaseUseAfter");
					player.markAuto("dcjianguo_used", ["draw"]);
					await target.chooseToDiscard({
						position: "he",
						forced: true,
						prompt: "谏国：请弃置一张牌",
					});
					const num = Math.ceil(target.countCards("h") / 2);
					if (num > 0) {
						await target.draw(num);
					}
				},
				ai: {
					result: {
						target(player, target) {
							let fix = 0;
							const num = target.countCards("h");
							if (player === target && num % 2 === 1 && num >= 5) {
								fix += 1;
							}
							return Math.ceil(num / 2 - 0.5) + fix;
						},
					},
					tag: {
						loseCard: 1,
						gain: 2,
					},
				},
			},
		},
	},
	dcdyqingshi: {
		audio: 2,
		trigger: {
			player: "useCardToPlayered",
		},
		filter(event, player) {
			if (player !== _status.currentPhase) {
				return false;
			}
			if (!event.isFirstTarget) {
				return false;
			}
			if (event.card.name !== "sha" && get.type(event.card, null, false) !== "trick") {
				return false;
			}
			if (player.countCards("h") !== player.getHistory("useCard").indexOf(event.getParent()) + 1) {
				return false;
			}
			return event.targets.some(target => target !== player && target.isIn());
		},
		locked: false,
		async cost(event, trigger, player) {
			const targets = trigger.targets.filter(target => target !== player && target.isIn());
			const next = player.chooseTarget({
				prompt: get.prompt(event.skill),
				prompt2: "对一名不为你的目标角色造成1点伤害",
				filterTarget: (card, player, target) => _status.event.targets.includes(target),
				ai: target => {
					const player = _status.event.player;
					return get.damageEffect(target, player, player);
				},
			});
			next.set("targets", targets);
			event.result = await next.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			await target.damage();
		},
		mod: {
			aiOrder(player, card, num) {
				if (_status.currentPhase !== player) {
					return;
				}
				const cardsh = [];
				if (Array.isArray(card.cards)) {
					cardsh.addArray(card.cards.filter(card => get.position(card) === "h"));
				}
				const del = player.countCards("h") - cardsh.length - player.getHistory("useCard").length - 1;
				if (del < 0) {
					return;
				}
				if (del > 0) {
					if (card.name === "sha" || get.type(card, null, player) !== "trick") {
						return num / 3;
					}
					return num + 1;
				}
				return num + 15;
			},
		},
	},
};

export const translate = {
	dc_duyu: "杜预",
	dcjianguo: "谏国",
	dcjianguo_info: "出牌阶段各限一次。你可以选择一名角色并选择一项：1.令其摸一张牌，然后其弃置一半的手牌；2.令其弃置一张牌，然后其摸等同于手牌数一半的牌（均向上取整）。",
	dcdyqingshi: "倾势",
	dcdyqingshi_info: "当你于回合内使用【杀】或普通锦囊牌指定第一个目标后，若目标角色包括其他角色且此牌为你本回合使用的第X张牌，你可以对其中一名不为你的目标角色造成1点伤害（X为你的手牌数）。",
	"#dcjianguo1": "彭蠡雁惊，此诚平吴之时。",
	"#dcjianguo2": "奏三陈之诏，谏一国之弊。",
	"#dcdyqingshi1": "潮起万丈之仞，可阻江南春风。",
	"#dcdyqingshi2": "缮甲兵，耀威武，伐吴指日可待。",
	"#dc_duyu:die": "六合即归一统，奈何寿数已尽……",
};

export const characterTitle = {
	dc_duyu: "文成武德",
};

export const rank = "a";

export const rarity = "legend";
