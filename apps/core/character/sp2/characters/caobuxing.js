import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	caobuxing: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["moying", "juanhui"],
	},
};

export const skill = {
	moying: {
		audio: 2,
		trigger: {
			player: "loseAfter",
			global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		filter(event, player) {
			if (player == _status.currentPhase || (event.relatedEvent || event.getParent())?.name == "useCard") {
				return false;
			}
			if (event.name == "gain" && event.player == player) {
				return false;
			}
			const evt = event.getl(player);
			return evt && evt.cards2 && evt.cards2.length == 1 && ["equip", "trick"].includes(get.type2(evt.cards2[0], evt.type == "discard" && evt.hs.includes(evt.cards2[0]) ? player : false));
		},
		usable: 1,
		async cost(event, trigger, player) {
			const number = trigger.getl(player).cards2[0].number;
			const numbers = [number - 2, number - 1, number, number + 1, number + 2].filter(function (number) {
				return number >= 1 && number <= 13;
			});
			const suits = lib.suit.slice();
			const result = await player
				.chooseButton([get.prompt2("moying"), `<div class="text center">花色</div>`, [suits.map(suit => [suit, get.translation(suit)]), "tdnodes"], `<div class="text center">点数</div>`, [numbers, "tdnodes"]], 2)
				.set("filterButton", button => {
					const selected = ui.selected.buttons;
					if (!selected.length) {
						return true;
					}
					return typeof button.link != typeof selected[0].link;
				})
				.set("ai", button => {
					return Math.random();
				})
				.forResult();
			if (result?.links?.length) {
				const links = result.links;
				if (!suits.includes(links[0])) {
					links.reverse();
				}
				event.result = {
					bool: true,
					cost_data: [links[0], links[1]],
				};
			}
		},
		async content(event, trigger, player) {
			const {
				cost_data: [suit, number],
			} = event;
			const cards = [];
			for (let i = 0; i < ui.cardPile.childNodes.length; i++) {
				const card = ui.cardPile.childNodes[i];
				if (get.suit(card) == suit && get.number(card) == number) {
					cards.push(card);
				}
			}
			if (cards.length) {
				await player.gain(cards, "gain2");
			}
		},
	},
	//moying2: {},
	juanhui: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt("juanhui"), lib.filter.notMe, "选择记录一名其他角色使用过的牌")
				.set("ai", function (target) {
					if (target.isTurnedOver() || target.hasJudge("lebu")) {
						return Math.random();
					}
					return (1 + target.countCards("h")) * 2 + Math.random();
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const [target] = event.targets;
			player.storage.juanhui2 = target;
			player.storage.juanhui3 = [];
			player.addSkill("juanhui2");
		},
	},
	juanhui2: {
		charlotte: true,
		mark: true,
		mod: {
			cardUsable(card) {
				if (card.name === "sha" && _status.event.skill === "juanhui2_backup") {
					return Infinity;
				}
			},
		},
		intro: {
			markcount(storage, player) {
				return player.getStorage("juanhui3").length;
			},
			mark(dialog, storage, player) {
				dialog.addText("记录目标");
				dialog.addSmall([storage]);
				const vcard = player.getStorage("juanhui3");
				if (vcard.length) {
					dialog.addText("记录卡牌");
					dialog.addSmall([vcard, "vcard"]);
				}
			},
			content(storage, player) {
				let str = `记录目标：${get.translation(storage)}`;
				const vcard = player.getStorage("juanhui3");
				if (vcard.length) {
					str += "<br>记录卡牌：";
					for (const i of vcard) {
						if (i[2] === "sha" && i[3]) {
							str += get.translation(i[3]);
						}
						str += `${get.translation(i[2])}、`;
					}
					str = str.slice(0, -1);
				}
				return str;
			},
		},
		onremove(player) {
			delete player.storage.juanhui2;
			delete player.storage.juanhui3;
		},
		group: "juanhui3",
		enable: "phaseUse",
		sourceSkill: "juanhui",
		filter(event, player) {
			return player.getStorage("juanhui3").length > 0 && player.hasCards("hs");
		},
		chooseButton: {
			dialog(event, player) {
				return ui.create.dialog("绢绘", [player.getStorage("juanhui3"), "vcard"], "hidden");
			},
			filter(button, player) {
				return lib.filter.cardEnabled(
					{
						name: button.link[2],
						nature: button.link[3],
					},
					player,
					_status.event.getParent()
				);
			},
			check(button) {
				const player = _status.event.player;
				const card = {
					name: button.link[2],
					nature: button.link[3],
				};
				return player.getUseValue(card) > 0 ? get.order(card) : -1;
			},
			backup(links, player) {
				return {
					audio: "juanhui",
					popname: true,
					filterCard: true,
					position: "hs",
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
					},
					check(card) {
						return 6 - get.value(card);
					},
					async precontent(event, trigger, player) {
						const card = event.result.card;
						if (card.name === "sha") {
							event.getParent().addCount = false;
						}
						const vcard = player.storage.juanhui3;
						for (let i = vcard.length - 1; i >= 0; i--) {
							if (vcard[i][2] === card.name) {
								vcard.splice(i, 1);
							}
						}
						if (vcard.length) {
							player.markSkill("juanhui2");
						} else {
							player.unmarkSkill("juanhui2");
							event.getParent().juanhui = true;
						}
					},
				};
			},
			prompt(links, player) {
				return `将一张手牌当做${links[0][2] === "sha" && links[0][3] ? get.translation(links[0][3]) : ""}${get.translation(links[0][2])}使用`;
			},
		},
		ai: {
			order(item, player) {
				const muniu = player.getStorage("juanhui3");
				let order = 0;
				for (const info of muniu) {
					const card = { name: info[2], nature: info[3] };
					if (player.getUseValue(card) > 0) {
						order = Math.max(order, get.order(card));
					}
				}
				return order + 0.1;
			},
			result: {
				player: 1,
			},
		},
	},
	juanhui3: {
		charlotte: true,
		firstDo: true,
		trigger: {
			global: "useCard2",
			player: ["phaseUseEnd", "phaseUseSkipped", "useCardAfter"],
		},
		silent: true,
		sourceSkill: "juanhui",
		filter(event, player, name) {
			if (event.name == "phaseUse") {
				return true;
			} else if (name == "useCardAfter") {
				return event.getParent().juanhui;
			}
			return (
				event.player == player.storage.juanhui2 &&
				event.player.isPhaseUsing() &&
				["basic", "trick"].includes(get.type(event.card)) &&
				player.getStorage("juanhui3").filter(function (vcard) {
					return vcard[2] == event.card.name;
				}).length == 0
			);
		},
		async content(event, trigger, player) {
			if (trigger.name == "phaseUse") {
				player.removeSkill("juanhui2");
			} else if (event.triggername == "useCardAfter") {
				await player.recover();
				await player.drawTo(3);
			} else {
				var vcard = [get.type(trigger.card), "", trigger.card.name];
				if (game.hasNature(trigger.card)) {
					vcard.push(get.nature(trigger.card));
				}
				player.storage.juanhui3.push(vcard);
				player.markSkill("juanhui2");
			}
		},
	},
	mubing: {
		audio: 2,
		audioname: ["sp_key_yuri"],
		trigger: { player: "phaseUseBegin" },
		//direct:true,
		frequent: true,
		filter(event, player) {
			return player.hasCards("he");
		},
		async content(event, trigger, player) {
			const num = player.storage.mubing2 ? 4 : 3;
			const cards = get.cards(num);
			const orderingEvent = game.cardsGotoOrdering(cards);
			game.log(player, "展示了", cards);
			const videoId = lib.status.videoId++;
			game.broadcastAll(
				(player, id, cards) => {
					const prompt = `${get.translation(player)}发动了【募兵】`;
					const dialog = ui.create.dialog(prompt, cards);
					dialog.videoId = id;
				},
				player,
				videoId,
				cards
			);
			game.addVideo("showCards", player, [`${get.translation(player)}发动了【募兵】`, get.cardsInfo(cards)]);
			await orderingEvent;
			await game.delay(2);
			cards.sort((a, b) => a.number - b.number);
			const numa = cards.reduce((sum, card) => (get.value(card, player) > 0 ? sum + get.number(card) : sum), 0);
			const updateDialogPrompt = (id, prompt) => {
				const dialog = get.idDialog(id);
				if (dialog) {
					dialog.content.firstChild.innerHTML = prompt;
				}
			};
			const discardEvent = player
				.chooseToDiscard({
					selectCard: [1, Infinity],
					position: "h",
					ai: card => {
						const player = _status.event.player;
						const numa = _status.event.numa;
						//if(card.name!='tengjia'&&get.position(card)=='e'&&get.equipValue(card,player)<=0) return 14;
						const selectedNumber = ui.selected.cards.reduce((sum, selectedCard) => sum + selectedCard.number, 0);
						if (selectedNumber >= numa) {
							return 0;
						}
						if (card.number + selectedNumber >= numa) {
							return 15 - get.value(card);
						}
						if (!ui.selected.cards.length) {
							const min = _status.event.min;
							if (card.number < min && !player.countCards("h", xcard => xcard !== card && card.number + xcard.number > min)) {
								return 0;
							}
							return card.number;
						}
						return Math.max(5 - get.value(card), card.number);
					},
				})
				.set("prompt", false)
				.set("numa", numa)
				.set("min", cards[0].number);
			if (player === game.me) {
				updateDialogPrompt(videoId, "请选择要弃置的牌");
			} else if (player.isOnline()) {
				player.send(updateDialogPrompt, videoId, "请选择要弃置的牌");
			}
			const discardResult = await discardEvent.forResult();
			let selectedCards = [];
			if (discardResult.bool) {
				const maxNum = discardResult.cards.reduce((sum, card) => sum + get.number(card), 0);
				const buttonEvent = player
					.chooseButton({
						selectButton: [0, num],
						filterButton: button => {
							const selectedNumber = ui.selected.buttons.reduce((sum, selectedButton) => sum + get.number(selectedButton.link), 0);
							return selectedNumber + get.number(button.link) <= _status.event.maxNum;
						},
						ai: button => get.value(button.link, _status.event.player),
					})
					.set("dialog", videoId)
					.set("maxNum", maxNum);
				if (player === game.me) {
					updateDialogPrompt(videoId, "请选择要获得的牌");
				} else if (player.isOnline()) {
					player.send(updateDialogPrompt, videoId, "请选择要获得的牌");
				}
				const buttonResult = await buttonEvent.forResult();
				if (buttonResult.bool) {
					selectedCards = buttonResult.links;
				}
			}
			game.broadcastAll("closeDialog", videoId);
			game.addVideo("cardDialog", null, videoId);
			if (!selectedCards.length) {
				return;
			}
			await player.gain({ cards: selectedCards, log: true, animate: "gain2" });
			if (!player.storage.mubing2) {
				return;
			}
			const given = [];
			let remainingCards = [...selectedCards];
			for (let i = 1; i < game.countPlayer(); i++) {
				const handCards = player.getCards("h");
				remainingCards = remainingCards.filter(card => handCards.includes(card));
				if (!remainingCards.length || !game.hasPlayer(current => current !== player && !given.includes(current))) {
					break;
				}
				const giveResult = await player
					.chooseCardTarget({
						prompt: "是否将得到的牌中的任意张交给其他角色？",
						selectCard: [1, remainingCards.length],
						filterCard: card => _status.event.cards.includes(card),
						filterTarget: (_card, player, target) => target !== player && !_status.event.given.includes(target),
						cards: remainingCards,
						given,
						ai1: () => -1,
					})
					.forResult();
				if (!giveResult.bool) {
					break;
				}
				const target = giveResult.targets[0];
				const cardsToGive = giveResult.cards;
				given.push(target);
				remainingCards.removeArray(cardsToGive);
				player.line(target, "green");
				await player.give(cardsToGive, target);
			}
		},
	},
	ziqu: {
		audio: 2,
		audioname: ["sp_key_yuri"],
		trigger: { source: "damageBegin2" },
		filter(event, player) {
			return event.player !== player && !player.getStorage("ziqu").includes(event.player);
		},
		check(event, player) {
			const target = event.player;
			const eff = get.damageEffect(target, player, player);
			if (get.attitude(player, target) > 0) {
				if (eff >= 0) {
					return false;
				}
				return true;
			}
			if (eff <= 0) {
				return true;
			}
			if (target.hp === 1) {
				return false;
			}
			if (event.num > 1) {
				return false;
			}
			const cards = target.getCards("he");
			for (const card of cards) {
				if (get.number(card) > 10) {
					return true;
				}
			}
			return false;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			trigger.cancel();
			if (!player.storage.ziqu) {
				player.storage.ziqu = [];
			}
			player.storage.ziqu.push(trigger.player);
			player.markSkill("ziqu");
			const result = await trigger.player
				.chooseCard({
					forced: true,
					position: "he",
					filterCard: (card, player) => !player.hasCards("he", cardx => cardx.number > card.number),
				})
				.forResult();
			if (!result.bool || !result.cards?.length) {
				return;
			}
			await trigger.player.give(result.cards, player);
		},
		intro: { content: "已对$发动过" },
	},
	mubing_rewrite: {
		mark: true,
		intro: {
			content: "出牌阶段开始时，你可以亮出牌堆顶的四张牌。你可弃置任意张手牌，并可获得任意张点数之和不大于你弃置的牌点数之和的牌。然后你可将以此法得到的牌以任意方式交给其他角色。",
		},
		ai: {
			combo: "mubing",
		},
	},
	diaoling: {
		audio: 2,
		audioname: ["sp_key_yuri"],
		trigger: { player: "phaseZhunbeiBegin" },
		forced: true,
		juexingji: true,
		skillAnimation: true,
		animationColor: "metal",
		filter(event, player) {
			let num = 0;
			player.getAllHistory("gain", evt => {
				const evt2 = evt.getParent();
				if (evt2.name === "mubing" && evt2.player === player) {
					num += evt.cards.filter(card => card.name === "sha" || get.subtype(card, false) === "equip1" || (get.type2(card, false) === "trick" && get.tag({ name: card.name }, "damage"))).length;
				}
			});
			return num >= 6;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			player.storage.mubing2 = true;
			player.markSkill("mubing_rewrite");
			await player.chooseDrawRecover(2, true);
		},
		ai: {
			combo: "mubing",
		},
		derivation: "mubing_rewrite",
	},
	refenyin_wufan: { audio: 2 },
};

export const translate = {
	//这仨技能给SP仲村由理毫无违和感好吗！！！
	mubing: "募兵",
	mubing_info: "出牌阶段开始时，你可以亮出牌堆顶的三张牌。你可弃置任意张手牌，并可获得任意张点数之和不大于你弃置的牌点数之和的牌。",
	ziqu: "资取",
	ziqu_info: "每名角色限一次，当你对其他角色造成伤害后，你可以防止此伤害。然后其将其点数最大的牌交给你。",
	diaoling: "调令",
	diaoling_info: `觉醒技，准备阶段，若你已因${get.poptip("mubing")}获得了六张或更多的【杀】或武器牌或伤害锦囊牌，则你回复1点体力或摸两张牌，然后修改${get.poptip("mubing")}。`,
	mubing_rewrite: "募兵·改",
	mubing_rewrite_info: "出牌阶段开始时，你可以亮出牌堆顶的四张牌。你可弃置任意张手牌，并可获得任意张点数之和不大于你弃置的牌点数之和的牌。然后你可将以此法得到的牌以任意方式交给其他角色。",
	caobuxing: "曹不兴",
	moying: "墨影",
	moying_info: "每回合限一次，当你于回合外不因使用而失去单一一张锦囊牌或装备牌后，你可以选择一个花色和与此牌点数差绝对值不超过2的点数，然后获得牌堆中所有与此牌花色点数相同的牌。",
	juanhui: "绢绘",
	juanhui2: "绢绘",
	juanhui2_backup: "绢绘",
	juanhui_info: '结束阶段，你可以选择一名其他角色。记录该角色下回合的出牌阶段里使用的基本牌和普通锦囊牌（每种牌名限记一次），你的下回合出牌阶段，可将一张手牌当这些牌里的任意一张牌使用（每张限使用一次，且【杀】不计次数）。当"绢绘"的牌全部用完时，你回复1点体力并将手牌摸至三张。',
};

export const dynamicTranslate = {
	mubing(player) {
		if (player.storage.mubing2) {
			return "出牌阶段开始时，你可以亮出牌堆顶的四张牌。你可弃置任意张手牌，并可获得任意张点数之和不大于你弃置的牌点数之和的牌。然后你可将以此法得到的牌以任意方式交给其他角色。";
		}
		return "出牌阶段开始时，你可以亮出牌堆顶的三张牌。你可弃置任意张手牌，并可获得任意张点数之和不大于你弃置的牌点数之和的牌。";
	},
};

export const characterTitle = {
	caobuxing: "一点须弥",
};

export const rank = "bp";

export const rarity = "rare";
