import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jin_simayi: {
		sex: "male",
		group: "jin",
		hp: 3,
		skills: ["buchen", "smyyingshi", "xiongzhi", "xinquanbian"],
		hasHiddenSkill: true,
		names: "司马|懿",
	},
};

export const skill = {
	buchen: {
		audio: 2,
		trigger: { player: "showCharacterAfter" },
		hiddenSkill: true,
		filter(event, player) {
			var target = _status.currentPhase;
			return event.toShow?.some(i => get.character(i).skills?.includes("buchen")) && target?.isIn() && target != player && target.countGainableCards(player, "he") > 0;
		},
		direct: true,
		async content(event, trigger, player) {
			const target = _status.currentPhase;
			player.gainPlayerCard(target, "he", get.prompt("buchen", target)).set("logSkill", ["buchen", target]);
		},
	},
	smyyingshi: {
		audio: 2,
		locked: true,
		clickableFilter(player) {
			//return player.isPhaseUsing();
			return player.hasSkill("smyyingshi") && player.hasSkill("smyyingshi_viewTop");
		},
		init(player, skill) {
			if (player.isPhaseUsing()) {
				player.addTempSkill(`${skill}_viewTop`, { global: ["phaseChange", "phaseAfter", "phaseBeforeStart"] });
			}
		},
		forced: true,
		trigger: { player: "phaseUseBegin" },
		async content(event, trigger, player) {
			player.addTempSkill(`${event.name}_viewTop`, { global: ["phaseChange", "phaseAfter", "phaseBeforeStart"] });
		},
		clickable(player) {
			if (player.isUnderControl(true)) {
				const cards = lib.skill.smyyingshi.getCards(player);
				function createDialogWithControl(result) {
					const dialog = ui.create.dialog("鹰视", "peaceDialog");
					result.length > 0 ? dialog.add(result, true) : dialog.addText("牌堆顶无牌");
					const control = ui.create.control("确定", () => dialog.close());
					dialog._close = dialog.close;
					dialog.hide = dialog.close = function (...args) {
						control.close();
						return dialog._close(...args);
					};
					if (_status.smyyingshi_clickable) {
						_status.smyyingshi_clickable.close();
					}
					_status.smyyingshi_clickable = dialog;
					dialog.open();
				}
				if (cards instanceof Promise) {
					cards.then(([ok, result]) => createDialogWithControl(result));
				} else {
					createDialogWithControl(cards);
				}
			}
		},
		getCards(player) {
			const num = player.maxHp;
			if (num > 0) {
				if (game.online) {
					return game.requestSkillData("smyyingshi", "getTopCards", 10000);
				} else {
					if (ui.cardPile.hasChildNodes !== false) {
						return Array.from(ui.cardPile.childNodes).slice(0, num);
					}
				}
			}
			return [];
		},
		sync: {
			getTopCards(client) {
				if (ui.cardPile.hasChildNodes !== false) {
					return Array.from(ui.cardPile.childNodes).slice(0, client.maxHp);
				}
				return [];
			},
		},
		mark: true,
		marktext: "牌",
		intro: {
			mark(dialog, content, player, event, skill) {
				const intronode = ui.create.div(".menubutton.pointerdiv", "点击发动", function () {
					if (!this.classList.contains("disabled")) {
						this.classList.add("disabled");
						this.style.opacity = 0.5;
						lib.skill[skill].clickable(player);
					}
				});
				if (!_status.gameStarted || !player.isUnderControl(true) || !lib.skill[skill].clickableFilter(player)) {
					intronode.classList.add("disabled");
					intronode.style.opacity = 0.5;
				}
				dialog.add(intronode);
			},
		},
		subSkill: {
			viewTop: {
				charlotte: true,
			},
		},
	},
	xiongzhi: {
		audio: 2,
		enable: "phaseUse",
		limited: true,
		skillAnimation: true,
		animationColor: "thunder",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			while (true) {
				const card = get.cards()[0];
				const content = ["牌堆顶", [card]];
				game.log(player, "观看了牌堆顶的一张牌");
				await player.chooseControl("ok").set("dialog", content);
				if (player.hasUseTarget(card, null, card.name === "sha") || (get.info(card).notarget && lib.filter.cardEnabled(card, player))) {
					const result = await player.chooseUseTarget(card, true).forResult();
					if (result?.bool) {
						continue;
					}
				}
				break;
			}
		},
		ai: {
			order: 1,
			result: {
				player(player) {
					if (!player.hasSkill("smyyingshi")) {
						return 1;
					}
					for (var i = 0; i < Math.min(2, player.maxHp); i++) {
						var card = ui.cardPile.childNodes[i];
						if (card) {
							if (!player.hasValueTarget(card)) {
								return 0;
							}
						} else {
							break;
						}
					}
					return 1;
				},
			},
		},
	},
	quanbian: {
		audio: 2,
		trigger: { player: ["useCard", "respond"] },
		hasHand(event) {
			const evts = event.player.getHistory("lose", evt => (evt.relatedEvent || evt.getParent()) === event);
			return evts && evts.length === 1 && evts[0].hs.length > 0;
		},
		filter(event, player) {
			const phase = event.getParent("phaseUse");
			if (phase == null || phase.player !== player) {
				return false;
			}
			const suit = get.suit(event.card);
			if (suit == null || !lib.suit.includes(suit) || !lib.skill.quanbian.hasHand(event)) {
				return false;
			}
			return player.getHistory("useCard", evt => evt !== event && get.suit(evt.card) === suit && lib.skill.quanbian.hasHand(evt) && evt.getParent("phaseUse") === phase).length + player.getHistory("respond", evt => evt !== event && get.suit(evt.card) === suit && lib.skill.quanbian.hasHand(evt) && evt.getParent("phaseUse") === phase).length === 0;
		},
		async cost(event, trigger, player) {
			const result = await player
				.chooseControl({
					prompt: get.prompt("quanbian"),
					controls: ["cancel2"],
					choiceList: [`摸一张牌`, `观看牌堆顶的${get.cnNumber(player.maxHp)}张牌并将其中一张置于牌堆底`],
					ai() {
						const event = get.event();
						const player = event.player;
						const trigger = event.getTrigger();
						const suit = get.suit(trigger.card);
						if (player.hasCards("h", card => get.suit(card) === suit && player.hasValueTarget(card, null, true))) {
							return "cancel2";
						}
						return 0;
					},
				})
				.forResult();

			event.result = {
				bool: result.control !== "cancel2",
				cost_data: {
					index: result.index,
				},
			};
		},
		async content(event, trigger, player) {
			const { index } = event.cost_data;
			player.addTempSkill("quanbian2");
			player.storage.quanbian2.add(get.suit(trigger.card));
			player.markSkill("quanbian2");
			if (index === 0) {
				await player.draw();
				return;
			}
			const cards = get.cards(player.maxHp);
			const result = await player
				.chooseButton({
					createDialog: ["将一张牌置于牌堆底", cards],
					forced: true,
				})
				.forResult();
			if (!result.bool || !result.links?.length) {
				return;
			}
			const [bottomCard] = result.links;
			for (const card of cards.slice().reverse()) {
				card.fix();
				if (card === bottomCard) {
					ui.cardPile.appendChild(card);
				} else {
					ui.cardPile.insertBefore(card, ui.cardPile.firstChild);
				}
			}
			game.updateRoundNumber();
		},
	},
	quanbian2: {
		init(player, skill) {
			if (!player.storage[skill]) {
				player.storage[skill] = [];
			}
		},
		onremove: true,
		mod: {
			cardEnabled2(card, player) {
				if (get.position(card) === "h" && player.storage.quanbian2.includes(get.suit(card))) {
					return false;
				}
			},
		},
		intro: {
			content: "本回合内不能使用$花色的手牌",
		},
	},
	xinquanbian: {
		audio: "quanbian",
		preHidden: true,
		trigger: { player: ["useCard", "respond"] },
		filter(event, player) {
			var phase = event.getParent("phaseUse");
			if (!phase || phase.player != player) {
				return false;
			}
			var suit = get.suit(event.card);
			if (!lib.suit.includes(suit) || !lib.skill.quanbian.hasHand(event)) {
				return false;
			}
			return (
				player.getHistory("useCard", function (evt) {
					return evt != event && get.suit(evt.card) == suit && lib.skill.quanbian.hasHand(evt) && evt.getParent("phaseUse") == phase;
				}).length +
					player.getHistory("respond", function (evt) {
						return evt != event && get.suit(evt.card) == suit && lib.skill.quanbian.hasHand(evt) && evt.getParent("phaseUse") == phase;
					}).length ==
				0
			);
		},
		async content(event, trigger, player) {
			const cards = get.cards(Math.min(5, player.maxHp), true);
			await game.cardsGotoOrdering(cards);
			const suit = get.suit(trigger.card);
			const result = await player
				.chooseToMove("权变：获得一张不为" + get.translation(suit) + "花色的牌并排列其他牌")
				.set("suit", suit)
				.set("list", [["牌堆顶", cards], ["获得"]])
				.set("filterMove", function (from, to, moved) {
					var suit = _status.event.suit;
					if (moved[0].includes(from.link)) {
						if (typeof to == "number") {
							if (to == 1) {
								if (moved[1].length) {
									return false;
								}
								return get.suit(from.link, false) != suit;
							}
							return true;
						}
						if (moved[1].includes(to.link)) {
							return get.suit(from.link, false) != suit;
						}
						return true;
					} else {
						if (typeof to == "number") {
							return true;
						}
						return get.suit(to.link, false) != suit;
					}
				})
				.set("processAI", function (list) {
					var cards = list[0][1].slice(0).sort(function (a, b) {
							return get.value(b) - get.value(a);
						}),
						gains = [];
					for (var i of cards) {
						if (get.suit(i, false) != _status.event.suit) {
							cards.remove(i);
							gains.push(i);
							break;
						}
					}
					return [cards, gains];
				})
				.forResult();
			if (result.bool) {
				const list = result.moved;
				if (list[1].length) {
					await player.gain(list[1], "gain2");
				}
				if (list[0].length) {
					await game.cardsGotoPile(list[0].reverse(), "insert");
				}
			}
		},
		//group:'xinquanbian_count',
		init: (player, skill) => player.addSkill("xinquanbian_count"),
		onremove: (player, skill) => player.removeSkill("xinquanbian_count"),
	},
	xinquanbian_count: {
		trigger: {
			player: ["useCard0", "phaseUseBefore", "phaseUseAfter"],
		},
		silent: true,
		firstDo: true,
		charlotte: true,
		sourceSkill: "xinquanbian",
		filter(event, player) {
			if (event.name === "phaseUse") {
				return true;
			}
			return player.isPhaseUsing() && lib.skill.quanbian.hasHand(event) && get.type(event.card) != "equip";
		},
		async content(event, trigger, player) {
			const stat = player.getStat("skill");
			if (trigger.name === "phaseUse") {
				delete stat.xinquanbian;
			} else {
				if (!stat.xinquanbian) {
					stat.xinquanbian = 0;
				}
				stat.xinquanbian++;
			}
		},
		mod: {
			cardEnabled2(card, player) {
				var stat = player.getStat("skill");
				if (stat.xinquanbian && stat.xinquanbian >= player.maxHp && get.position(card) == "h" && get.type(card, null, player) != "equip") {
					return false;
				}
			},
		},
	},
};

export const translate = {
	jin_simayi: "晋司马懿",
	jin_simayi_prefix: "晋",
	xinquanbian: "权变",
	xinquanbian_info: "出牌阶段，每当你首次使用/打出一种花色的手牌时，你可以从牌堆顶的X张牌中获得一张与此牌花色不同的牌，并将其余牌以任意顺序置于牌堆顶。出牌阶段，你至多可使用X张非装备手牌（X为你的体力上限）。",
	"#buchen1": "螟蛉之光，安敢同日月争辉？",
	"#buchen2": "巍巍隐帝，岂可为臣？",
	"#smyyingshi1": "鹰扬千里，明察秋毫。",
	"#smyyingshi2": "鸢飞戾天，目入百川。",
	"#xiongzhi1": "烈士雄心，志存高远。",
	"#xiongzhi2": "乱世之中，唯我司马！",
	"#quanbian1": "筹权谋变，步步为营。",
	"#quanbian2": "随机应变，谋国窃权。",
	"#jin_simayi:die": "虎入骷冢，司马难兴……",
};

export const characterTitle = {
	jin_simayi: "通达权变",
};

export const rank = "bp";

export const rarity = "epic";
