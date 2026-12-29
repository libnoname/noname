import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_sb_chenlin: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["dcsbyaozuo", "dcsbzhuanwen"],
	},
};

export const skill = {
	//谋陈琳
	dcsbyaozuo: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return game.hasPlayer(current => current !== player);
		},
		filterTarget: lib.filter.notMe,
		selectTarget: -1,
		multiline: true,
		multitarget: true,
		manualConfirm: true,
		chooseCard(current, boss) {
			const next = current.chooseCard("he");
			next.set("prompt", `是否交给${get.translation(boss)}一张牌？`);
			next.set("_global_waiting", true);
			next.set("ai", card => {
				if (get.event().att > 0) {
					return 6 - get.value(card);
				}
				return 1 - get.value(card);
			});
			next.set("att", get.attitude(current, boss));
			return next;
		},
		async content(event, trigger, player) {
			const targets = event.targets;
			const gains = [];
			const map = await game.chooseAnyOL(targets, get.info(event.name).chooseCard, [player]).forResult();
			for (const target of targets) {
				const result = map.get(target);
				if (result.bool) {
					target.popup("交给", "wood");
					gains.addArray(result.cards);
				} else {
					target.popup("拒绝", "fire");
					player.addTempSkill("dcsbyaozuo_effect");
					player.markAuto("dcsbyaozuo_effect", [target]);
				}
			}
			await game.delay();
			if (!gains.length) {
				return;
			} else {
				player.addSkill(`${event.name}_tag`);
				await player.gain({ cards: gains, animate: "give", gaintag: ["dcsbyaozuo_tag"] });
			}
			const first = Array.from(map.keys()).find(current => map.get(current)?.bool);
			if (first && first.isIn()) {
				game.log(first, "第一个写出了文章");
				await game.delay();
				if (!game.hasPlayer(current => ![first, player].includes(current))) {
					return;
				}
				const result = await first
					.chooseTarget(`令${get.translation(player)}对一名其他角色发动〖撰文〗`, true, (card, player, target) => {
						return !get.event().targets?.includes(target);
					})
					.set("targets", [first, player])
					.set("ai", target => {
						const player = get.player();
						const hs = target.countCards("h");
						if (get.attitude(player, target) <= 0 && target.hp <= Math.floor(target.maxHp)) {
							return hs * 2;
						}
						return hs;
					})
					.forResult();
				if (result?.bool) {
					first.line(result.targets, "green");
					await player.useSkill("dcsbzhuanwen", null, result.targets);
				}
			}
		},
		ai: {
			order: 9,
			result: { player: 1 },
		},
		derivation: "dcsbzhuanwen",
		subSkill: {
			tag: {
				charlotte: true,
				mod: {
					ignoredHandcard(card, player) {
						if (card.hasGaintag("dcsbyaozuo_tag")) {
							return true;
						}
					},
					cardDiscardable(card, player, name) {
						if (name === "phaseDiscard" && card.hasGaintag("dcsbyaozuo_tag")) {
							return false;
						}
					},
					aiOrder(player, card, num) {
						if (get.itemtype(card) === "card" && card.hasGaintag("dcsbyaozuo_tag")) {
							return num - 0.1;
						}
					},
				},
			},
			effect: {
				audio: "dcsbyaozuo",
				onremove: true,
				charlotte: true,
				mark: true,
				intro: { content: "本回合下次对$造成的伤害+1" },
				trigger: { source: "damageBegin1" },
				filter(event, player) {
					return player.getStorage("dcsbyaozuo_effect").includes(event.player);
				},
				logTarget: "player",
				forced: true,
				async content(event, trigger, player) {
					trigger.num++;
					player.unmarkAuto(event.name, [trigger.player]);
				},
			},
			ai: {
				effect: {
					player(card, player, target) {
						if (get.is.damageCard(card) && player.hasStorage("dcsbyaozuo_effect", target)) {
							return 1.5;
						}
					},
				},
			},
		},
	},
	dcsbzhuanwen: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			return player.hasCards("h");
		},
		async content(event, trigger, player) {
			const next = game.cardsGotoOrdering(get.cards(Math.min(5, player.countCards("h"))));
			await next;
			const cards = next.cards;
			await player.showCards(cards, `${get.translation(player)}发动了〖撰文〗`);
			let result;
			result = !event.targets?.length
				? await player
						.chooseTarget({
							prompt: get.prompt2(event.name),
							ai(target) {
								const { player, cards } = get.event();
								const damages = cards.filter(card => get.is.damageCard(card) && player.canUse(card, target, false));
								const nodamages = cards.filter(card => !get.is.damageCard(card));
								if (damages.length > 1) {
									return -get.attitude(player, target);
								}
								return get.attitude(player, target);
							},
						})
						.set("cards", cards)
						.forResult()
				: { bool: true, targets: event.targets };
			if (result?.bool && result.targets?.length) {
				const target = result.targets[0];
				let damages = cards.filter(card => get.is.damageCard(card) && player.canUse(card, target, false));
				const nodamages = cards.filter(card => !get.is.damageCard(card));
				const list = [`依次对${get.translation(target)}使用${damages.length ? get.translation(damages) : "空气"}`, `令${get.translation(target)}获得${nodamages.length ? get.translation(nodamages) : "空气"}`];
				result = await player
					.chooseControl("使用伤害牌", "获得非伤害牌")
					.set("choiceList", list)
					.set("prompt", "撰文：请选择一项")
					.set(
						"effect",
						(function () {
							let eff = 0;
							for (const card of damages) {
								eff += get.effect(target, card, player, player);
							}
							for (const card of nodamages) {
								eff -= get.value(card, target) * get.attitude(player, target);
							}
							return eff;
						})()
					)
					.set("ai", (event, player) => {
						if (get.event().effect > 0 || player.hasStorage("dcsbyaozuo_effect", get.event().target)) {
							return "使用伤害牌";
						}
						return "获得非伤害牌";
					})
					.set("target", target)
					.forResult();
				if (result?.control === "使用伤害牌") {
					while (damages.length) {
						const card = damages[0];
						if (player.canUse(card, target, false)) {
							await player.useCard(card, target, false);
						}
						cards.remove(card);
						damages = damages.filter(cardx => card !== cardx && player.canUse(cardx, target, false));
					}
				} else {
					cards.removeArray(nodamages);
					if (nodamages.length) {
						await target.gain({ cards: nodamages, animate: "gain2" });
					}
				}
			}
			await game.cardsGotoPile(cards.reverse(), "insert");
		},
	},
};

export const translate = {
	dc_sb_chenlin: "新杀谋陈琳",
	dc_sb_chenlin_prefix: "新杀谋",
	dcsbyaozuo: "邀作",
	dcsbyaozuo_info: `出牌阶段限一次，你令所有其他角色同时选择是否交给你一张牌，你以此法获得的牌不计入手牌上限，未交给你牌的角色，本回合你对其下次造成伤害+1；然后你令最快交给你牌的角色选择另一名其他角色，你对该角色发动一次${get.poptip("dcsbzhuanwen")}。`,
	dcsbzhuanwen: "撰文",
	dcsbzhuanwen_info: "结束阶段，你可展示牌堆顶X张牌并选择一项对一名角色执行：1.对其使用其中的伤害牌；2.令其获得其中的非伤害牌。然后将剩余牌置于牌堆顶（X为你的手牌数且至多为5）。",
	"#dcsbyaozuo1": "明公馈墨，琳当还以锦绣。",
	"#dcsbyaozuo2": "识时务者，应势而为，当为俊杰。",
	"#dcsbzhuanwen1": "夺人妻子，掘人祖陵，彼与桀纣何异。",
	"#dcsbzhuanwen2": "奸宦之后，权佞之子，安敢居南而大！",
	"#dc_sb_chenlin:die": "矢在弦上，不得不发，请曹公恕罪。",
};

export const characterTitle = {
	dc_sb_chenlin: "文翻云海",
};

export const rank = "bp";

export const rarity = "epic";
