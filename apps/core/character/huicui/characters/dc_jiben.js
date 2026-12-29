import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_jiben: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["xunli", "zhishi", "lieyi"],
	},
};

export const skill = {
	//吉本
	xunli: {
		audio: 2,
		trigger: { global: ["loseAfter", "loseAsyncAfter"] },
		forced: true,
		filter(event, player) {
			if (event.getParent("lieyi", true)) {
				return false;
			}
			if (event.type != "discard" || event.getlx === false || player.getExpansions("xunli").length >= 9) {
				return false;
			}
			return event.cards.some(card => get.position(card, true) === "d" && get.color(card, event.cards2?.includes(card) ? event.player : false) === "black");
		},
		async content(event, trigger, player) {
			const num = 9 - player.getExpansions("xunli").length;
			if (num <= 0) {
				return;
			}
			const cards = trigger.cards.filter(card => get.position(card, true) == "d" && get.color(card, trigger.cards2?.includes(card) ? trigger.player : false) == "black").randomGets(num);
			const next = player.addToExpansion("gain2", cards);
			next.gaintag.add("xunli");
			await next;
		},
		marktext: "疠",
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
		group: "xunli_exchange",
		subSkill: {
			exchange: {
				audio: "xunli",
				trigger: { player: "phaseUseBegin" },
				filter(event, player) {
					return player.hasExpansions("xunli") && player.hasCards("h", card => get.color(card, player) == "black");
				},
				async cost(event, trigger, player) {
					const cards = player.getExpansions("xunli");
					if (!cards.length || !player.countCards("h")) {
						return;
					}
					const next = player.chooseToMove("寻疠：是否交换“疠”和黑色手牌？");
					next.set("list", [
						[get.translation(player) + "（你）的疠", cards],
						["手牌区", player.getCards("h", card => get.color(card, player) == "black")],
					]);
					next.set("filterMove", (from, to) => typeof to != "number");
					next.set("processAI", list => {
						const player = _status.event.player;
						const getv = card => {
							if (get.info(card).toself) {
								return 0;
							}
							return player.getUseValue(card, false);
						};
						const cards = list[0][1].concat(list[1][1]).sort((a, b) => getv(b) - getv(a));
						const cards2 = cards.splice(0, player.getExpansions("xunli").length);
						return [cards2, cards];
					});
					const result = await next.forResult();
					event.result = {
						bool: result?.moved?.length > 0,
						cost_data: result?.moved,
					};
				},
				async content(event, trigger, player) {
					const pushs = event.cost_data[0];
					const gains = event.cost_data[1];
					pushs.removeArray(player.getExpansions("xunli"));
					gains.removeArray(player.getCards("h"));
					if (!pushs.length || pushs.length != gains.length) {
						return;
					}
					const gain = player.addToExpansion(pushs, player, "giveAuto");
					gain.gaintag.add("xunli");
					await gain;
					game.log(player, "将", pushs, "作为“疠”置于武将牌上");
					await player.gain(gains, "gain2");
				},
			},
		},
		ai: { notemp: true },
	},
	zhishi: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill))
				.set("ai", target => {
					const player = get.player();
					let att = get.attitude(player, target);
					if (att <= 4) {
						return 0;
					}
					if (target.hasSkillTag("nogain")) {
						att /= 10;
					}
					return att;
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			player.addTempSkill("zhishi_mark", { player: "phaseBegin" });
			player.markAuto("zhishi_mark", [target]);
		},
		ai: {
			combo: "xunli",
			expose: 0.3,
		},
		subSkill: {
			mark: {
				charlotte: true,
				onremove: true,
				mark: "characters",
				intro: { content: "决定帮助$，具体帮不帮另说" },
				trigger: { global: ["dying", "useCardToTargeted"] },
				filter(event, player) {
					if (!player.hasExpansions("xunli")) {
						return false;
					}
					const storage = player.getStorage("zhishi_mark");
					if (event.name == "dying") {
						return storage.includes(event.player);
					}
					return event.card.name == "sha" && storage.includes(event.target);
				},
				async cost(event, trigger, player) {
					const target = get.info(event.skill).logTarget(trigger, player);
					const result = await player
						.chooseButton([get.prompt(event.skill, target), '<div class="text center">弃置任意张“疠”并令其摸等量的牌</div>', player.getExpansions("xunli")], [1, Infinity], "allowChooseAll")
						.set("ai", button => {
							const { player, target } = get.event();
							const att = get.attitude(player, target);
							const card = button.link;
							if (att <= 0) {
								return 0;
							}
							if (target.hp < 1 && target != get.zhu(player)) {
								return 0;
							}
							if (target.hasSkillTag("nogain")) {
								return 0;
							}
							return target.getUseValue(card, false);
						})
						.forResult();
					event.result = {
						bool: result.bool,
						cost_data: result.links,
					};
				},
				logTarget(event, player) {
					return event.name == "dying" ? event.player : event.target;
				},
				async content(event, trigger, player) {
					const target = event.targets[0];
					const links = event.cost_data;
					await player.loseToDiscardpile(links);
					await target.draw(links.length);
				},
			},
		},
	},
	lieyi: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.hasExpansions("xunli") && game.hasPlayer(current => current != player);
		},
		filterTarget: lib.filter.notMe,
		async content(event, trigger, player) {
			const { target } = event;
			const cards = player.getExpansions("xunli");
			await player.showCards(cards, `${get.translation(player)}对${get.translation(target)}发动了【烈医】`);
			let bool = false;
			while (true) {
				const cards = player.getExpansions("xunli");
				const cards2 = cards.filter(card => target.isIn() && player.canUse(card, target, false));
				if (cards2.length) {
					const result = await player
						.chooseButton([`请选择你要对${get.translation(target)}使用的一张牌`, cards2])
						.set("ai", button => {
							const { player, target } = get.event();
							return get.effect(target, button.link, player, player);
						})
						.set("target", target)
						.forResult();
					if (result?.bool) {
						const next = player.useCard(result.links[0], target, false);
						await next;
						if (!bool && target.hasHistory("damage", evt => evt.getParent("lieyi") == next.getParent() && evt._dyinged)) {
							bool = true;
						}
						continue;
					}
				}
				if (cards.length) {
					await player.loseToDiscardpile(cards);
				}
				if (!bool) {
					await player.loseHp();
				}
				return;
			}
		},
		ai: {
			order(item, player) {
				return Math.max(get.order({ name: "sha" }), 2) - 0.2;
			},
			result: {
				target(player, target) {
					var cards = player.getExpansions("xunli");
					var effect = 0,
						damage = 0;
					for (var i of cards) {
						if (player.canUse(i, target, false)) {
							effect += get.effect(target, i, player, target);
							damage += get.tag(i, "damage");
						}
					}
					if (damage >= target.hp) {
						return effect;
					}
					if (player.hp > 2 && cards.length > 3) {
						return effect / 3;
					}
					return 0;
				},
			},
			combo: "xunli",
		},
	},
};

export const translate = {
	dc_jiben: "吉本",
	xunli: "询疠",
	xunli_info: `锁定技。①当有黑色牌不于${get.poptip("lieyi")}的结算中因弃置而进入弃牌堆后，若X大于0，则你将其中的随机X张牌置于武将牌上作为“疠”（X=min(这些牌的数量，9-Y)，Y=你的“疠”数）。②出牌阶段开始时，你可以用任意张黑色手牌交换等量的“疠”。`,
	zhishi: "指誓",
	zhishi_info: "结束阶段，你可选择一名角色。当该角色于你的下回合开始前{成为【杀】的目标后或进入濒死状态时}，你可移去任意张“疠”，然后其摸等量的牌。",
	lieyi: "烈医",
	lieyi_info: "出牌阶段限一次。你可以展示所有“疠”并选择一名其他角色，对其使用其中的一张可对其使用的牌（无距离和次数限制）并重复此流程，并将其余的牌置于弃牌堆。然后若其未于此流程中因受到伤害而进入过濒死状态，则你失去1点体力。",
	"#xunli1": "病情扑朔，容某思量。",
	"#xunli2": "此疾难辨，容某细察。",
	"#zhishi1": "嚼指为誓，誓杀国贼！",
	"#zhishi2": "心怀汉恩，断指相随。",
	"#lieyi1": "君有疾在身，不治将恐深。",
	"#lieyi2": "汝身患重疾，当以虎狼之药去之。",
	"#dc_jiben:die": "今事不成，惟死而已！",
};

export const characterTitle = {
	dc_jiben: "白虹贯日",
};

export const rank = "a";

export const rarity = "epic";
