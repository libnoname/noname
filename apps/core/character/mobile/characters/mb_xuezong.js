import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mb_xuezong: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["mbfunan", "mbjiexun"],
		dieAudios: ["xuezong"],
	},
};

export const skill = {
	//手杀薛综
	mbfunan: {
		audio: "funan",
		trigger: { global: ["respond", "useCard"] },
		filter(event, player) {
			if (!event.respondTo) {
				return false;
			}
			if (event.player == player) {
				return false;
			}
			if (player != event.respondTo[0]) {
				return false;
			}
			return event.cards.filterInD("od").length > 0;
		},
		prompt2(event, player) {
			return `获得${get.translation(event.cards.filterInD("od"))}`;
		},
		check(event, player) {
			return get.value(event.cards.filterInD("od")) > 0;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const cards = trigger.cards.filterInD("od");
			const next = player.gain(cards, "log", "gain2");
			next.gaintag.add(event.name);
			await next;
		},
		group: "mbfunan_draw",
		global: "mbfunan_globalAI",
		subSkill: {
			rewrite: {
				charlotte: true,
				init: (player, skill) => (player.storage[skill] = true),
			},
			draw: {
				mod: {
					aiValue(player, card, num) {
						if (get.itemtype(card) == "card" && card.hasGaintag("mbfunan")) {
							return num + 2;
						}
					},
					aiUseful() {
						return lib.skill.mbfunan_draw.mod.aiValue.apply(this, arguments);
					},
				},
				audio: "funan",
				trigger: { player: "useCardAfter" },
				filter(event, player) {
					if (!player.storage.mbfunan_rewrite) {
						return false;
					}
					if (
						!player.hasHistory("lose", evt => {
							const evtx = evt.relatedEvent || evt.getParent();
							return evtx == event && Object.values(evt.gaintag_map).flat().includes("mbfunan");
						})
					) {
						return false;
					}
					return !game.hasPlayer2(current => {
						if (current == player) {
							return false;
						}
						return ["useCard", "respond"].some(key => {
							return current.hasHistory(key, evt => evt.respondTo?.[1] == event.card);
						});
					});
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					await player.draw();
				},
			},
			globalAI: {
				charlotte: true,
				ai: {
					effect: {
						player(card, player, target) {
							if (card.name === "juedou" && target.hasSkill("mbfunan") && target.hasCards("h")) {
								return 0.5;
							}
						},
						target(card, player, target, result2) {
							const event = get.event();
							//无懈部分
							if (event.name === "chooseToUse" && event.type === "wuxie") {
								const { respondTo } = event;
								if (!respondTo || !respondTo[0]) {
									return;
								}
								//若被响应者有〖复难〗且响应者对被响应者态度值为负，则改收益为0，不用【无懈】
								if (respondTo[0].hasSkill("mbfunan") && get.attitude(event.player, respondTo[0]) < 0) {
									return 0;
								}
							}
							//决斗部分，修改决斗拼杀的受伤收益判断(toRespond)
							else if (event.name === "juedou") {
								if (card.name !== "damage") {
									return;
								}
								//若对方有〖复难〗，且伤害收益为负，则改收益为正。不拼【杀】
								if (player.hasSkill("mbfunan") && result2 < 0) {
									return -1;
								}
							}
						},
					},
				},
			},
		},
	},
	mbjiexun: {
		getSuitsMap() {
			const suits = {};
			game.countPlayer(current => {
				for (const card of current.getCards("ej")) {
					if (typeof suits[get.suit(card)] != "number") {
						suits[get.suit(card)] = 0;
					}
					suits[get.suit(card)]++;
				}
			});
			return suits;
		},
		audio: "jiexun",
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			return game.hasPlayer(current => current != player);
		},
		async cost(event, trigger, player) {
			const suits = get.info(event.skill).getSuitsMap();
			const num = player.countMark("mbjiexun_used") + 1;
			const str = lib.suit
				.toReversed()
				.map(suit => {
					return `${get.translation(suit)}：${get.cnNumber(suits[suit] || 0)}张`;
				})
				.join("；");
			const result = await player
				.chooseButtonTarget({
					createDialog: [
						`###${get.prompt(event.skill)}###<div class="text center">选择一个花色并令一名其他角色摸等同于场上此花色牌数张牌（至多为5），然后其弃置${get.cnNumber(num)}张牌<br>当前花色情况：${str}</div>`,
						[
							lib.suit
								.slice()
								.reverse()
								.map(i => [i, get.translation(i)]),
							"tdnodes",
						],
					],
					filterButton: true,
					filterTarget: lib.filter.notMe,
					ai1(button) {
						const { player, numx } = get.event();
						const map = get.info("mbjiexun").getSuitsMap();
						const bool = game.hasPlayer(current => get.attitude(player, current) > 0 && player != current);
						const list = lib.suit.slice().sort((a, b) => (bool ? 1 : -1) * (Math.min(5, map[b] || 0) - Math.min(5, map[a] || 0)));
						if ((bool && map[list[0]] > 0) || !bool) {
							return list[0];
						}
						return 0;
					},
					ai2(target) {
						const { player, numx } = get.event();
						const suit = ui.selected.buttons[0].link;
						const map = get.info("mbjiexun").getSuitsMap();
						const num = Math.min(5, map[suit] || 0);
						const eff = num >= numx && num > 0 ? 1 : -1;
						const att = get.attitude(player, target);
						return eff * get.sgn(att) + att / 114514;
					},
				})
				.set("numx", num)
				.forResult();
			event.result = {
				bool: result?.bool,
				cost_data: result?.links,
				targets: result?.targets,
			};
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const suit = event.cost_data[0];
			player.addSkill(event.name + "_used");
			player.addMark(event.name + "_used", 1, false);
			player.chat(get.translation(suit + 2));
			game.log(player, "选择了", "#y" + get.translation(suit + 2));
			const drawNum = Math.min(5, get.info(event.name).getSuitsMap()[suit] || 0);
			const discardNum = player.countMark(event.name + "_used");
			await target.draw(drawNum);
			const handCardsBefore = target.countCards("h");
			const result = await target
				.chooseToDiscard({
					selectCard: discardNum,
					position: "he",
					forced: true,
				})
				.forResult();
			if (handCardsBefore > 0 && !target.hasCards("h")) {
				game.log(player, "修改了", "#g【复难】");
				player.addSkill("mbfunan_rewrite");
			}
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
				intro: { content: "已发动#次【诫训】" },
			},
		},
	},
};

export const translate = {
	mb_xuezong: "手杀薛综",
	mb_xuezong_prefix: "手杀",
	mbfunan: "复难",
	mbfunan_info: "其他角色使用或打出牌响应你使用的牌时，你可以获得其使用或打出的牌。",
	mbfunan_rewrite: "复难·改",
	mbfunan_rewrite_info: "其他角色使用或打出牌响应你使用的牌时，你可以获得其使用或打出的牌，且你使用以此法获得的牌结算结束后，若没有其他角色响应此牌，你摸一张牌。",
	mbjiexun: "诫训",
	mbjiexun_info: `结束阶段，你可以选择一种花色，令一名其他角色摸等同于场上此花色数量的牌（至多为5），然后弃置X张牌（X为此技能发动次数）。若其以此法弃置了所有手牌，你修改${get.poptip("mbfunan")}。`,
};

export const dynamicTranslate = {
	mbfunan(player) {
		if (player.storage.mbfunan_rewrite) {
			return lib.translate[`mbfunan_rewrite_info`];
		}
		return lib.translate[`mbfunan_info`];
	},
};

export const characterTitle = {
	mb_xuezong: "彬彬名儒",
};

export const rank = "bp";

export const rarity = "rare";
