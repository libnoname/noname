import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_hejin: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["twmouzhu", "twyanhuo"],
		dieAudios: ["hejin"],
	},
};

export const skill = {
	twmouzhu: {
		audio: "mouzhu",
		enable: "phaseUse",
		usable: 1,
		filterTarget: lib.filter.notMe,
		async contentBefore(event, trigger, player) {
			const target = event.targets[0],
				evt = event.getParent();
			evt._target = target;
			evt.given_map = new Map();
			const list = game.filterPlayer(function (current) {
				return current != player && current != target && current.hp <= player.hp;
			});
			if (!list.length) {
				await player.loseHp();
				evt.finish();
			} else {
				evt.targets = list.sortBySeat();
				player.line(list);
			}
		},
		async content(event, trigger, player) {
			const target = event.target;
			if (!player.isIn() || !target.countGainableCards(player, "h")) {
				return;
			}
			const result = await target
				.chooseToGive(player, "h")
				.set("ai", card => {
					const { player, target } = get.event();
					const att = get.attitude(player, target);
					if (att > 0) {
						return 7 - get.value(card);
					}
					return 0;
				})
				.forResult();
			if (!result?.bool || !result.cards?.length) {
				game.log(target, "拒绝给牌");
			} else {
				target.addExpose(0.1);
				event.getParent().given_map ??= new Map();
				event.getParent().given_map.set(target, result.cards);
			}
		},
		async contentAfter(event, trigger, player) {
			event.getParent().given_map ??= new Map();
			let num = Array.from(event.getParent().given_map.values()).flat().length;
			if (!num) {
				await player.loseHp();
				await game.doAsyncInOrder(event.targets, async target => {
					await target.loseHp();
				});
			} else {
				const target = event.getParent()._target;
				let list = ["sha", "juedou"].filter(name => player.canUse(get.autoViewAs({ name }, []), target, false)),
					result;
				if (!list.length) {
					return;
				} else if (list.length == 1) {
					result = { control: list[0] };
				} else {
					result = await target
						.chooseControl(list)
						.set("prompt", "谋诛：视为被" + get.translation(player) + "使用一张…")
						.set("prompt2", "（伤害值基数：" + num + "）")
						.set("ai", function (event, target) {
							const player = event.player;
							if (target.hasShan() || get.effect(target, { name: "sha" }, player, target) > 0) {
								return "sha";
							}
							if (get.effect(target, { name: "juedou" }, player, target) > 0) {
								return "juedou";
							}
							return "sha";
						})
						.forResult();
				}
				if (result?.control && lib.card[result.control]) {
					await player
						.useCard(
							{
								name: result.control,
								isCard: true,
							},
							false,
							target
						)
						.set("baseDamage", num);
				}
			}
		},
		ai: {
			order: 9,
			result: {
				target(player, target) {
					if (get.attitude(player, target) >= 0) {
						return 0;
					}
					var list = game.filterPlayer(function (current) {
						return current != player && current != target && current.hp <= player.hp;
					});
					if (!list.length) {
						return 0;
					}
					return (
						-Math.min(-get.effect(target, { name: "sha" }, player, target), -get.effect(target, { name: "juedou" }, player, target)) *
						list.reduce(function (num, current) {
							return num + (2 + get.sgn(get.attitude(current, player)));
						}, 0)
					);
				},
			},
		},
	},
	twyanhuo: {
		audio: "yanhuo",
		trigger: { player: "die" },
		forceDie: true,
		skillAnimation: true,
		animationColor: "thunder",
		filter(event, player) {
			return player.hasCards("he") && game.hasPlayer(current => current !== player && current.hasCards("h"));
		},
		async cost(event, trigger, player) {
			const num = player.countCards("he");
			const str = get.cnNumber(num);
			const choiceList = [`令一名其他角色弃置${str}张牌`];
			if (num > 1) {
				choiceList.push(`令至多${str}名其他角色各弃置一张牌`);
			}
			const controlResult = await player
				.chooseControl({
					controls: ["cancel2"],
					choiceList,
					prompt: get.prompt("twyanhuo"),
				})
				.set("forceDie", true)
				.forResult();
			if (controlResult.control === "cancel2") {
				event.result = { bool: false };
				return;
			}
			const selectTarget = controlResult.index === 0 ? 1 : num;
			const discardNum = controlResult.index === 0 ? num : 1;
			const targetResult = await player
				.chooseTarget({
					selectTarget: [1, selectTarget],
					forced: true,
					prompt: "请选择【延祸】的目标",
					filterTarget: (_card, player, target) => target !== player && target.hasCards("he"),
					ai: target => -get.attitude(_status.event.player, target),
				})
				.set("forceDie", true)
				.forResult();
			event.result = {
				bool: targetResult.bool,
				targets: targetResult.targets,
				cost_data: discardNum,
			};
		},
		async content(event, trigger, player) {
			const targets = event.targets.sortBySeat();
			for (const target of targets) {
				await target.chooseToDiscard({ forced: true, position: "he", selectCard: event.cost_data });
			}
		},
	},
};

export const translate = {
	tw_hejin: "TW何进",
	tw_hejin_prefix: "TW",
	twmouzhu: "谋诛",
	twmouzhu_info: "出牌阶段限一次，你可以选择一名其他角色A。你令除A外所有体力值小于等于你的其他角色依次选择是否交给你一张牌。若你以此法得到的牌数X：等于0，你和所有进行选择的角色依次失去1点体力。大于0，你令A选择由你视为对其使用一张伤害值基数为X的【杀】或【决斗】。",
	twyanhuo: "延祸",
	twyanhuo_info: "当你死亡时，你可以选择一项：①令一名其他角色弃置X张牌。②令X名其他角色依次弃置一张牌。（X为你的牌数）",
};

export const characterTitle = {
	tw_hejin: "谋诛宦官",
};

export const rank = "am";

export const rarity = "legend";
