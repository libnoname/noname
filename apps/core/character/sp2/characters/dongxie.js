import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dongxie: {
		sex: "female",
		group: "qun",
		hp: 4,
		skills: ["dcjiaoxia", "dchumei"],
	},
};

export const skill = {
	//董翓
	dcjiaoxia: {
		mod: {
			cardUsableTarget(card, player, target) {
				if (!player.isPhaseUsing()) {
					return;
				}
				if (card.name === "sha" && !player.getStorage("dcjiaoxia_mark").includes(target)) {
					return true;
				}
			},
			targetInRange(card, player, target) {
				if (!player.isPhaseUsing()) {
					return;
				}
				if (card.name === "sha" && !player.getStorage("dcjiaoxia_mark").includes(target)) {
					return true;
				}
			},
		},
		audio: 2,
		locked: false,
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			return player.hasCards("h");
		},
		check(event, player) {
			return player.hasCards("h", card => {
				return game.hasPlayer(target => {
					const cardx = get.autoViewAs({ name: "sha" }, [card]);
					return player.canUse(cardx, target) && get.effect(target, cardx, player, player) > 0 && (!player.hasUseTarget(card) || player.hasValueTarget(card));
				});
			});
		},
		async content(event, trigger, player) {
			const cards = player.getCards("h");
			player.addTempSkill("dcjiaoxia_viewas", "phaseUseAfter");
			player.addGaintag(cards, "dcjiaoxia_viewas");
		},
		group: "dcjiaoxia_load",
		subSkill: {
			load: {
				charlotte: true,
				trigger: { player: "useCard1" },
				filter(event, player) {
					if (!player.isPhaseUsing()) {
						return false;
					}
					return event.card.name === "sha" && event.targets && event.targets.some(target => !player.getStorage("dcjiaoxia_mark").includes(target));
				},
				forced: true,
				popup: false,
				firstDo: true,
				async content(event, trigger, player) {
					if (trigger.addCount !== false) {
						trigger.addCount = false;
						const stat = player.getStat().card;
						const name = trigger.card.name;
						if (typeof stat[name] === "number") {
							stat[name]--;
						}
					}
					player.addTempSkill("dcjiaoxia_mark", "phaseUseAfter");
					player.markAuto(
						"dcjiaoxia_mark",
						trigger.targets.filter(target => !player.getStorage("dcjiaoxia_mark").includes(target))
					);
				},
			},
			mark: {
				charlotte: true,
				onremove: true,
			},
			viewas: {
				mod: {
					aiOrder(player, card, num) {
						if (get.itemtype(card) === "card" && card.hasGaintag("dcjiaoxia_viewas")) {
							return num + 1;
						}
					},
					cardname(card, player) {
						if (get.itemtype(card) === "card" && card.hasGaintag("dcjiaoxia_viewas")) {
							return "sha";
						}
					},
				},
				charlotte: true,
				onremove(player) {
					player.removeGaintag("dcjiaoxia_viewas");
				},
				trigger: { player: "useCardAfter" },
				filter(event, player) {
					return (
						event.cards &&
						event.cards.length === 1 &&
						player.hasUseTarget(get.copy(event.cards[0])) &&
						player.getHistory("lose", evt => {
							if ((evt.relatedEvent || evt.getParent()) !== event) {
								return false;
							}
							for (const i in evt.gaintag_map) {
								if (evt.gaintag_map[i].includes("dcjiaoxia_viewas")) {
									return true;
								}
							}
							return false;
						}).length &&
						player.getHistory("sourceDamage", evt => evt.card === event.card).length &&
						player.hasUseTarget(event.cards[0])
					);
				},
				direct: true,
				async content(event, trigger, player) {
					const card = trigger.cards[0];
					await player.chooseUseTarget({
						card,
						prompt: get.prompt("dcjiaoxia"),
						prompt2: `使用${get.translation(card)}`,
						addCount: false,
						logSkill: "dcjiaoxia",
					});
				},
			},
		},
	},
	dchumei: {
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
			},
		},
		onChooseToUse(event) {
			if (!game.online && !event.dchumei_num) {
				const player = event.player;
				const evtx = event.getParent("phaseUse");
				event.set(
					"dchumei_num",
					player.getHistory("sourceDamage", evt => evt.getParent("phaseUse") === evtx).reduce((sum, evt) => sum + evt.num, 0)
				);
			}
		},
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			if (typeof event.dchumei_num !== "number") {
				return false;
			}
			return game.hasPlayer(target => lib.skill.dchumei.filterTarget(null, player, target));
		},
		filterTarget(card, player, target) {
			if (target.getHp() > _status.event.dchumei_num) {
				return false;
			}
			const list = player.getStorage("dchumei_used");
			if (!list.includes("draw")) {
				return true;
			}
			if (!list.includes("give") && target.countCards("he")) {
				return true;
			}
			if (!list.includes("recover") && target.isDamaged()) {
				return true;
			}
			return false;
		},
		async content(event, trigger, player) {
			const { target } = event;
			const str = get.translation(target);
			const result = await player
				.chooseButton({
					createDialog: [
						"狐魅：请选择一项",
						[
							[
								["draw", `令${str}摸一张牌`],
								["give", `令${str}交给你一张牌`],
								["recover", `令${str}回复1点体力`],
							].filter(list => {
								if (player.getStorage("dchumei_used").includes(list[0])) {
									return false;
								}
								if (list[0] === "give" && !target.countCards("he")) {
									return false;
								}
								if (list[0] === "recover" && target.isHealthy()) {
									return false;
								}
								return true;
							}),
							"textbutton",
						],
					],
					forced: true,
					filterButton: button => {
						const { player, target } = get.event();
						if (player.getStorage("dchumei_used").includes(button.link)) {
							return false;
						}
						if (button.link === "give" && !target.countCards("he")) {
							return false;
						}
						if (button.link === "recover" && target.isHealthy()) {
							return false;
						}
						return true;
					},
					ai: button => {
						const current = _status.event.player;
						const target = _status.event.target;
						switch (button.link) {
							case "draw": {
								return get.effect(target, { name: "draw" }, current, current);
							}
							case "give": {
								return get.effect(target, { name: "shunshou_copy2" }, current, current);
							}
							case "recover": {
								return get.recoverEffect(target, current, current);
							}
						}
						return 0;
					},
				})
				.set("target", target)
				.forResult();
			if (!result.bool) {
				return;
			}
			player.addTempSkill("dchumei_used", "phaseUseAfter");
			player.markAuto("dchumei_used", result.links);
			switch (result.links[0]) {
				case "draw": {
					await target.draw();
					return;
				}
				case "recover": {
					await target.recover();
					return;
				}
			}
			const giveResult = await target
				.chooseCard({
					prompt: `狐魅：交给${get.translation(player)}一张牌`,
					position: "he",
					forced: true,
				})
				.forResult();
			if (!giveResult.bool) {
				return;
			}
			await player.gain({ cards: giveResult.cards, source: target, animate: "giveAuto" });
		},
		ai: {
			order: 1,
			result: {
				target(player, target) {
					const list = player.getStorage("dchumei_used");
					if (!list.includes("draw")) {
						return 1;
					}
					if (!list.includes("give")) {
						return -1;
					}
					if (!list.includes("recover")) {
						return 1;
					}
				},
			},
		},
	},
};

export const translate = {
	dongxie: "董翓",
	dcjiaoxia: "狡黠",
	dcjiaoxia_info: "①出牌阶段开始时，你可以令自己的所有手牌于此阶段均视为【杀】。若如此做，你使用以此法转化的【杀】造成伤害后，你可以使用此牌对应的原卡牌。②出牌阶段，你对你本阶段未使用过【杀】的角色使用【杀】无距离和次数限制。",
	dchumei: "狐魅",
	dchumei_info: "出牌阶段各限一次，你可以选择一名体力值不大于X的角色，令其：①摸一张牌。②交给你一张牌。③回复1点体力。（X为你本阶段造成的伤害数）",
	"#dcjiaoxia1": "暗剑匿踪，现时必捣黄龙。",
	"#dcjiaoxia2": "袖中藏刃，欲取诸君之头。",
	"#dchumei1": "尔为靴下之臣，当行顺我之事。",
	"#dchumei2": "妾身一笑，可倾将军之城否？",
	"#dongxie:die": "覆巢之下，断无完卵余生。",
};

export const characterTitle = {
	dongxie: "暗夜豺狐",
};

export const characterIntro = {
	dongxie: "董卓之女，牛辅之妻。在《三国群英传》中名为董宜，在电视剧《三国群英会之吕布与貂蝉》中名为董媛。",
};

export const rank = "b";

export const rarity = "rare";
