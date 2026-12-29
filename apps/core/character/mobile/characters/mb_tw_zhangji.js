import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mb_tw_zhangji: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["mbdingzhen", "mbyouye"],
		dieAudios: ["tw_zhangji"],
	},
};

export const skill = {
	//手杀张既
	mbdingzhen: {
		audio: "twdingzhen",
		trigger: { global: "roundStart" },
		filter(event, player) {
			return game.hasPlayer(current => get.distance(current, player) <= player.getHp() && current != player);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					selectTarget() {
						return [1, get.player().getHp()];
					},
					filterTarget(card, player, target) {
						return get.distance(target, player) <= player.getHp() && target != player;
					},
					ai(target) {
						const player = get.player();
						if (target == player) {
							return 0;
						}
						return Math.max(-get.attitude(player, target), 1);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const { targets } = event;
			await game.doAsyncInOrder(targets, async target => {
				const result = await target
					.chooseToDiscard({
						position: "h",
						filterCard(card, player) {
							return get.name(card) == "sha";
						},
						prompt: "定镇：弃置一张【杀】，或本轮你于回合内使用的锦囊牌不能指定" + get.translation(player) + "为目标",
						ai(card) {
							if (_status.event.goon) {
								return 1;
							}
							return 0;
						},
					})
					.set("goon", get.attitude(target, player) < 0 && player.countCards("hs") <= 3 && target.countCards("hs", card => target.hasValueTarget(card)) > 1)
					.forResult();
				if (result?.bool) {
					target.addExpose(0.1);
				} else {
					target.addTempSkill(`${event.name}_target`, "roundStart");
					target.markAuto(`${event.name}_target`, [player]);
				}
			});
		},
		subSkill: {
			target: {
				charlotte: true,
				onremove: true,
				intro: {
					markcount: () => 0,
					content: "回合内使用的锦囊牌不能指定$为目标",
				},
				mod: {
					playerEnabled(card, player, target) {
						if (_status.currentPhase == player && get.type2(card) == "trick" && player.getStorage("mbdingzhen_target").includes(target)) {
							return false;
						}
					},
				},
			},
		},
	},
	mbyouye: {
		audio: "twyouye",
		trigger: { global: "phaseJieshuBegin" },
		filter(event, player) {
			return event.player != player && !event.player.hasHistory("sourceDamage", evt => evt.player == player) && player.getExpansions("mbyouye").length < 5;
		},
		forced: true,
		group: "mbyouye_give",
		async content(event, trigger, player) {
			await player.addToExpansion({
				cards: get.cards(1, true),
				animate: "gain2",
				gaintag: [event.name],
			});
		},
		marktext: "蓄",
		intro: {
			name: "蓄(攸业)",
			content: "expansion",
			markcount: "expansion",
		},
		onremove(player, skill) {
			const cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile(cards);
			}
		},
		subSkill: {
			give: {
				audio: "twyouye",
				trigger: { source: "damageSource", player: "damageEnd" },
				filter(event, player) {
					return player.getExpansions("mbyouye").length;
				},
				forced: true,
				async content(event, trigger, player) {
					const cards = player.getExpansions("mbyouye");
					if (_status.connectMode) {
						game.broadcastAll(function () {
							_status.noclearcountdown = true;
						});
					}
					const given_map = new Map();
					while (cards.length > 0) {
						const result =
							cards.length > 1
								? await player
										.chooseButtonTarget({
											createDialog: [`攸业：请选择要分配的牌`, cards],
											selectButton: [1, Infinity],
											forced: true,
											filterTarget: true,
											ai1(button) {
												return get.value(button.link);
											},
											canHidden: true,
											ai2(target) {
												const player = get.player();
												const card = ui.selected.buttons[0].link;
												if (card) {
													return get.value(card, target) * get.attitude(player, target);
												}
												return 1;
											},
										})
										.set("allowChooseAll", true)
										.forResult()
								: await player
										.chooseTarget(`攸业：令一名角色获得${get.translation(cards)}`, true)
										.set("ai", target => {
											const { player, enemy } = get.event();
											const att = get.attitude(player, target);
											if (enemy) {
												return -att;
											} else if (att > 0) {
												return att / (1 + target.countCards("h"));
											} else {
												return att / 100;
											}
										})
										.set("enemy", get.value(cards[0], player, "raw") < 0)
										.forResult();
						if (result?.bool) {
							let links;
							if (!result.links?.length) {
								links = cards.slice();
							} else {
								links = result.links;
							}
							cards.removeArray(links);
							const [target] = result.targets;
							if (!given_map.has(target)) {
								given_map.set(target, links);
							} else {
								given_map.get(target).addArray(links);
							}
						} else {
							break;
						}
					}
					if (_status.connectMode) {
						game.broadcastAll(() => {
							delete _status.noclearcountdown;
							game.stopCountChoose();
						});
					}
					if (given_map.size) {
						await game
							.loseAsync({
								gain_list: Array.from(given_map),
								player,
								cards: Object.values(given_map).slice().flat(),
								giver: player,
								animate: "gain2",
							})
							.setContent("gaincardMultiple");
					}
				},
			},
		},
	},
};

export const translate = {
	mb_tw_zhangji: "手杀张既",
	mb_tw_zhangji_prefix: "手杀",
	mbdingzhen: "定镇",
	mbdingzhen_info: "每轮开始时，你可令与你距离X以内的至多X名其他角色依次选择一项（X为你的体力值）：1.弃一张【杀】；2.本轮其于回合内不能指定你为锦囊牌的目标。",
	mbyouye: "攸业",
	mbyouye_info: "锁定技。①其他角色的结束阶段，若其本回合未对你造成过伤害且“蓄”数小于5，你将牌堆顶的牌置于武将牌上，称为“蓄”。②当你造成或受到伤害后，若你有“蓄”，你将所有“蓄”分配给任意角色。",
};

export const characterTitle = {
	//mb_xiahoumao: "",
	mb_tw_zhangji: "边安人宁",
};

export const rank = "bm";

export const rarity = "rare";
