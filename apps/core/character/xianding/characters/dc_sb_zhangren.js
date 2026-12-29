import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_sb_zhangren: {
		sex: "male",
		group: "qun",
		hp: 5,
		skills: ["dcsbshedao", "dcsbxunshi", "dcsbzhengong"],
	},
};

export const skill = {
	//谋张任
	dcsbshedao: {
		audio: 2,
		trigger: {
			global: ["loseAfter", "loseAsyncAfter", "cardsDiscardAfter", "equipAfter"],
		},
		getCards(event, player) {
			const cards = [];
			game.filterPlayer2(target => target !== player, void 0, true).forEach(target => {
				const discard = event.getd(target, "cards2");
				cards.addArray(discard);
			});
			return cards;
		},
		filter(event, player) {
			if (_status.currentPhase !== player) {
				return false;
			}
			const cards = get.info("dcsbshedao").getCards(event, player);
			return cards.some(card => get.color(card) === "red" || get.name(card) === "sha");
		},
		async cost(event, trigger, player) {
			const cards = get.info(event.skill).getCards(trigger, player);
			const red = cards.filter(card => get.color(card) === "red");
			const sha = cards.filter(card => get.name(card) === "sha");
			const choiceList = [`获得${get.translation(red)}中的任意张并弃置一张黑牌`, `获得${get.translation(sha)}并永久视为雷【杀】`];
			const controls = ["选项一", "选项二", "cancel2"];
			if (!red.length) {
				choiceList[0] = `<span style="text-decoration: line-through;">没有红色牌可以获得</span>`;
				controls.remove("选项一");
			}
			if (!sha.length) {
				choiceList[1] = `<span style="text-decoration: line-through;">没有杀可以获得</span>`;
				controls.remove("选项二");
			}
			const result = await player
				.chooseControl({
					controls,
					choiceList,
					choice: (() => {
						return red.length > sha.length ? 0 : 1;
					})(),
					prompt: get.prompt2(event.skill),
				})
				.forResult();
			if (result.control !== "cancel2") {
				const index = ["选项一", "选项二"].indexOf(result.control);
				event.result = {
					bool: true,
					cost_data: index,
					cards: index === 0 ? red : sha,
				};
			}
		},
		async content(event, trigger, player) {
			const { cards, cost_data: index } = event;
			if (index === 0) {
				const result = await player
					.chooseButton({
						createDialog: [`慑道：请选择要获得的牌`, cards],
						selectButton: [1, cards.length],
						forced: true,
						ai(button) {
							return get.value(button.link);
						},
					})
					.forResult();
				if (!result?.links?.length) {
					return;
				}
				player.addTempSkill(`${event.name}_effect`);
				await player.gain({ cards: result.links, animate: "gain2", gaintag: [`${event.name}_effect`] });
				await player.chooseToDiscard({
					prompt: `慑道：弃置一张黑色牌`,
					forced: true,
					position: "he",
					filterCard(card, player) {
						return get.color(card) === "black";
					},
				});
			} else {
				game.addGlobalSkill(`${event.name}_global`);
				await player.gain({ cards, animate: "gain2", gaintag: [`eternal_${event.name}_global`] });
			}
		},
		subSkill: {
			global: {
				charlotte: true,
				mod: {
					cardname(card, player) {
						if (get.itemtype(card) === "card" && card.hasGaintag("eternal_dcsbshedao_global")) {
							return "sha";
						}
					},
					cardnature(card, player) {
						if (get.itemtype(card) === "card" && card.hasGaintag("eternal_dcsbshedao_global")) {
							return "thunder";
						}
					},
				},
			},
			effect: {
				charlotte: true,
				onremove(player, skill) {
					player.removeGaintag(skill);
				},
				mod: {
					ignoredHandcard(card) {
						if (card.hasGaintag("dcsbshedao_effect")) {
							return true;
						}
					},
					cardDiscardable(card, player, name) {
						if (card.hasGaintag("dcsbshedao_effect") && name === "phaseDiscard") {
							return false;
						}
					},
				},
			},
		},
	},
	dcsbxunshi: {
		audio: 2,
		mod: {
			cardUsable(card, player) {
				if (get.name(card) === "sha" && get.nature(card) === "thunder") {
					return Infinity;
				}
			},
			targetInRange(card, player) {
				if (get.name(card) === "sha" && get.nature(card) === "thunder") {
					return true;
				}
			},
		},
		trigger: {
			source: "damageSource",
		},
		filter(event, player) {
			return event.card && get.name(event.card) === "sha" && get.nature(event.card) === "thunder";
		},
		forced: true,
		async content(event, trigger, player) {
			await trigger.player.randomDiscard({ position: "he" });
			await player.draw(2);
		},
		group: ["dcsbxunshi_nocount"],
		subSkill: {
			nocount: {
				inherit: "nocount",
				filter(event, player) {
					return event.addCount !== false && get.name(event.card) === "sha" && get.nature(event.card) === "thunder";
				},
			},
		},
	},
	dcsbzhengong: {
		audio: 2,
		limited: true,
		skillAnimation: true,
		animationColor: "gray",
		enable: "phaseUse",
		filter(event, player) {
			return game.hasPlayer(target => target !== player);
		},
		position: "he",
		complexCard: true,
		filterCard(card, player) {
			const { cards } = ui.selected;
			if (cards.length && get.name(card) !== get.name(cards[0])) {
				return false;
			}
			return lib.filter.cardDiscardable(card, player, "dcsbzhengong");
		},
		check(card) {
			return 6 - get.value(card);
		},
		selectCard: [1, Infinity],
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const { cards } = event;
			const num = cards.length;
			const result = await player
				.chooseTarget({
					prompt: `震弓：请分配${num}点伤害给其他角色`,
					selectTarget: [num, num],
					forced: true,
					filterTarget(card, player, target) {
						return target !== player;
					},
					complexTarget: true,
					ai(target) {
						if (!_status.event.extraAIed) {
							_status.event.extraAIed = true;
							const { player, num, extraAI, check } = get.event();
							extraAI(check, player, num);
						}
						return 0;
					},
					check(target, targets) {
						let damage = get.damageEffect(target, player, player);
						if (damage <= 0) {
							return 0;
						}
						if (ui.selected.targets.includes(target)) {
							damage *= 1 - get.numOf(ui.selected.targets, target) / get.event().num;
						}
						return damage;
					},
					extraAI(check, player, num) {
						const event = get.event();
						const range = [num, num];
						const forced = event.forced;
						let ok = false;
						let iwhile = 100;
						const targets = game.filterPlayer(current => current !== player);
						let i;
						let j;
						let targets2;
						let effect;
						while (iwhile--) {
							if (ui.selected.targets.length >= range[0]) {
								ok = true;
							}
							targets2 = targets.slice(0);
							let ix = 0;
							CacheContext.setCacheContext(new CacheContext({ lib, game, get }));
							CacheContext.setInCacheEnvironment(true);
							let checkix = check(targets[0], targets2);
							for (i = 1; i < targets.length; i++) {
								const checkixtmp = check(targets[i], targets2);
								if (checkixtmp > checkix) {
									ix = i;
									checkix = checkixtmp;
								}
							}
							if (check(targets[ix]) <= 0) {
								if (!forced || ok) {
									CacheContext.setInCacheEnvironment(false);
									CacheContext.removeCacheContext();
									return;
								}
							}
							CacheContext.setInCacheEnvironment(false);
							CacheContext.removeCacheContext();
							targets[ix].classList.add("selected");
							ui.selected.targets.push(targets[ix]);
							game.check();
							if (ui.selected.targets.length >= range[0]) {
								ok = true;
							}
							if (ui.selected.targets.length >= range[1]) {
								return;
							}
						}
					},
					num,
				})
				.set("promptbar", "none")
				.set("custom", {
					add: {},
					replace: {
						target(target, e) {
							const event = get.event();
							if (!event.isMine() || !event.filterTarget(void 0, event.player, target)) {
								return;
							}
							if (!target.classList.contains("selectable")) {
								return;
							}
							if (ui.selected.targets.length >= event.selectTarget[1]) {
								return;
							}
							target.unprompt();
							target.classList.add("selected");
							ui.selected.targets.push(target);
							const count = get.numOf(ui.selected.targets, target);
							target.prompt(`伤害×${count}`);
							game.check();
						},
					},
				})
				.forResult();
			const { targets } = result;
			if (targets?.length) {
				const list = targets.slice();
				targets.unique();
				player.line(targets);
				await game.doAsyncInOrder(targets, async target => {
					target
						.when({
							player: "damageEnd",
							global: ["phaseBeforeStart", "phaseAfter"],
						})
						.filter(evt => {
							if (evt.name === "phase") {
								return true;
							}
							return evt.getParent() === event || evt.getTrigger().getParent() === event;
						})
						.then(async (event, trigger, player) => {
							if (trigger.name === "phase") {
								return;
							}
							player.addTempSkill("fengyin");
						});
					return target.damage({ num: get.numOf(list, target) });
				});
			}
		},
		ai: {
			order: 8,
			result: {
				player(player, target) {
					if (game.hasPlayer(target => target !== player && get.damageEffect(target, player, player) > 0)) {
						return 1;
					}
				},
			},
		},
	},
};

export const translate = {
	dc_sb_zhangren: "新杀谋张任",
	dc_sb_zhangren_prefix: "新杀谋",
	dcsbshedao: "慑道",
	dcsbshedao_info: "你的回合内，其他角色的牌进入弃牌堆后，你可以选择一项：1.获得其中任意张红色牌并弃置一张黑色牌，然后本回合这些牌不计入手牌上限；2.获得其中的【杀】并永久视为雷【杀】。",
	dcsbxunshi: "迅矢",
	dcsbxunshi_info: "锁定技，你使用的雷【杀】无距离和次数限制，且造成伤害后受伤角色随机弃置一张牌，然后你摸两张牌。",
	dcsbzhengong: "震弓",
	dcsbzhengong_info: "限定技，出牌阶段，你可以弃置任意张同名牌，然后对任意名其他角色造成共计与弃牌数等量的伤害，因此受到伤害的角色本回合非锁定技失效。",
	"#dcsbshedao1": "刘备急战，必经此路而过。",
	"#dcsbshedao2": "张网待敌，纵凤雏也难遁！",
	"#dcsbxunshi1": "红缨缚的卢，飞矢毙雏凤！",
	"#dcsbxunshi2": "今日，当效马陵旧事，毙敌于秘径！",
	"#dcsbzhengong1": "苍龙饮涧，孤鸿断翅！",
	"#dcsbzhengong2": "弓满血月隐，放箭残阳裂！",
	"#dc_sb_zhangren:die": "忠臣不侍二主，可速杀我！",
};

export const characterTitle = {
	dc_sb_zhangren: "尖锋致溃",
};

export const rank = "bm";

export const rarity = "rare";
