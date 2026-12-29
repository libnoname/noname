import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_xunchen: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["mjweipo", "mjchenshi", "mjmouzhi"],
		clans: ["颍川荀氏"],
	},
};

export const skill = {
	mjweipo: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			if (player.hasSkill("mjweipo_used")) {
				return false;
			}
			return game.hasPlayer(current => !current.hasSkill("mjweipo_effect"));
		},
		filterTarget(card, player, target) {
			return !target.hasSkill("mjweipo_effect");
		},
		async content(event, trigger, player) {
			player.addTempSkill("mjweipo_used");
			const list = ["binglinchengxiax"];
			list.addArray(get.zhinangs());
			const result = await player
				.chooseButton({
					createDialog: ["危迫：选择一个智囊", [list, "vcard"]],
					forced: true,
					ai(button) {
						return get.event().getParent()?.target.getUseValue({ name: button.link[2] }) ?? 0;
					},
				})
				.forResult();
			if (!result.bool || !result.links?.length) {
				return;
			}
			const name = result.links[0][2];
			const { target } = event;
			game.log(player, "选择了", `#y${get.translation(name)}`);
			target.storage.mjweipo_effect = name;
			target.storage.mjweipo_source = player;
			target.addSkill("mjweipo_effect");
			await game.delayx();
		},
		subSkill: {
			used: {
				charlotte: true,
			},
		},
		ai: {
			order: 7.1,
			result: {
				target(player, target) {
					if (target === player) {
						return player.hasCards("hs", "sha") ? 10 : 0.01;
					}
					return (target.countCards("hs", "sha") + 0.5) * Math.sqrt(Math.max(1, target.hp));
				},
			},
		},
	},
	mjweipo_effect: {
		audio: "mjweipo",
		enable: "phaseUse",
		sourceSkill: "mjweipo",
		filter(event, player) {
			return player.hasCards("h", "sha");
		},
		prompt() {
			return `弃置一张【杀】并获得一张${get.translation(_status.event.player.storage.mjweipo_effect)}`;
		},
		filterCard: { name: "sha" },
		check(card) {
			return 6 - get.value(card);
		},
		position: "h",
		popname: true,
		async content(event, trigger, player) {
			const name = player.storage.mjweipo_effect;
			let card = null;
			if (name === "binglinchengxiax") {
				if (!_status.binglinchengxiax) {
					_status.binglinchengxiax = [
						["spade", 7],
						["club", 7],
						["club", 13],
					];
					game.broadcastAll(() => {
						lib.inpile.add("binglinchengxiax");
					});
				}
				if (_status.binglinchengxiax.length) {
					let info = _status.binglinchengxiax.randomRemove();
					card = game.createCard2("binglinchengxiax", info[0], info[1]);
				}
			}
			if (!card) {
				card = get.cardPile2(name);
			}
			if (card) {
				await player.gain({
					cards: [card],
					animate: "gain2",
				});
			}
			player.removeSkill("mjweipo_effect");
		},
		ai: {
			order: 7,
			result: { player: 1 },
		},
		mark: true,
		marktext: "迫",
		intro: { content: "可弃置一张【杀】并获得【$】" },
		group: "mjweipo_remove",
	},
	mjweipo_remove: {
		trigger: { global: ["phaseBegin", "die"] },
		forced: true,
		firstDo: true,
		popup: false,
		sourceSkill: "mjweipo",
		filter(event, player) {
			return event.player === player.storage.mjweipo_source;
		},
		async content(event, trigger, player) {
			player.removeSkill("mjweipo_effect");
		},
	},
	mjchenshi: {
		audio: 2,
		global: ["mjchenshi_player", "mjchenshi_target"],
		ai: { combo: "mjweipo" },
	},
	mjchenshi_player: {
		trigger: { player: "useCardToPlayered" },
		sourceSkill: "mjchenshi",
		filter(event, player) {
			if (!event.card || event.card.name !== "binglinchengxiax" || !event.isFirstTarget) {
				return false;
			}
			return player.countCards("he") > 0 && game.hasPlayer(current => current !== player && current.hasSkill("mjchenshi"));
		},
		async cost(event, trigger, player) {
			const list = game.filterPlayer(current => current !== player && current.hasSkill("mjchenshi"));
			event.result = await player
				.chooseCardTarget({
					prompt: `是否交给${get.translation(list)}一张牌，将牌堆顶三张牌中不为【杀】的牌置于弃牌堆？`,
					filterCard: true,
					position: "he",
					filterTarget(card, player, target) {
						return _status.event.list.includes(target);
					},
					list: list,
					selectTarget: list.length > 1 ? 1 : -1,
					goon: (() => {
						for (const i of list) {
							if (get.attitude(player, i) > 0) {
								return 1;
							}
							return -1;
						}
					})(),
					ai1(card) {
						if (_status.event.goon > 0) {
							return 7 - get.value(card);
						}
						return 0.01 - get.value(card);
					},
					ai2(target) {
						let card = ui.selected.cards[0];
						return get.value(card, target) * get.attitude(_status.event.player, target);
					},
				})
				.forResult();
		},
		popup: false,
		async content(event, trigger, player) {
			const {
				cards,
				targets: [target],
			} = event;
			target.logSkill("mjchenshi");
			player.line(target, "green");
			trigger.getParent().mjchenshi_ai = true;
			await player.give(cards, target);
			const top = get.cards(3, true).filter(card => get.name(card) !== "sha");
			if (top.length) {
				game.log(top, "进入了弃牌堆");
				player.$throw(top, 1000);
				await game.cardsDiscard(top);
				await game.delayx();
			}
		},
	},
	mjchenshi_target: {
		trigger: { target: "useCardToTargeted" },
		sourceSkill: "mjchenshi",
		filter(event, player) {
			if (!event.card || event.card.name !== "binglinchengxiax") {
				return false;
			}
			return player.countCards("he") > 0 && game.hasPlayer(current => current !== player && current.hasSkill("mjchenshi"));
		},
		async cost(event, trigger, player) {
			const list = game.filterPlayer(current => current !== player && current.hasSkill("mjchenshi"));
			event.result = await player
				.chooseCardTarget({
					prompt: `是否交给${get.translation(list)}一张牌，将牌堆顶三张牌中的【杀】置于弃牌堆？`,
					filterCard: true,
					position: "he",
					filterTarget(card, player, target) {
						return _status.event.list.includes(target);
					},
					list: list,
					selectTarget: list.length > 1 ? 1 : -1,
					goon: (() => {
						if (trigger.getParent().chenshi_ai) {
							return 1;
						}
						for (const i of list) {
							if (get.attitude(player, i) > 0) {
								return 1;
							}
							return -1;
						}
					})(),
					ai1(card) {
						if (_status.event.goon > 0) {
							return 7 - get.value(card);
						}
						return 3 - get.value(card);
					},
					ai2(target) {
						let card = ui.selected.cards[0];
						return Math.max(0.1, get.value(card, target) * get.attitude(_status.event.player, target));
					},
				})
				.forResult();
		},
		popup: false,
		async content(event, trigger, player) {
			const {
				cards,
				targets: [target],
			} = event;
			target.logSkill("mjchenshi");
			player.line(target, "green");
			await player.give(cards, target);
			const top = get.cards(3, true).filter(card => get.name(card) === "sha");
			if (top.length) {
				game.log(top, "进入了弃牌堆");
				player.$throw(top, 1000);
				await game.cardsDiscard(top);
				await game.delayx();
			}
		},
	},
	mjmouzhi: {
		audio: 2,
		trigger: { player: "damageBegin2" },
		forced: true,
		filter(event, player) {
			if (!event.card || get.suit(event.card) === "none") {
				return false;
			}
			let all = player.getAllHistory("damage");
			if (!all.length) {
				return false;
			}
			return all[all.length - 1].card && get.suit(all[all.length - 1].card) === get.suit(event.card);
		},
		async content(event, trigger, player) {
			trigger.cancel();
		},
		group: "mjmouzhi_mark",
		intro: { content: "上次受到伤害的花色：$" },
		ai: {
			effect: {
				target: (card, player, target) => {
					if (typeof card === "object" && get.tag(card, "damage")) {
						let suit = get.suit(card);
						if (suit === "none") {
							return;
						}
						let all = target.getAllHistory("damage");
						if (!all.length || !all[all.length - 1].card) {
							return;
						}
						if (get.suit(all[all.length - 1].card) === suit) {
							return "zeroplayertarget";
						}
					}
				},
			},
		},
		subSkill: {
			mark: {
				trigger: { player: "damage" },
				silent: true,
				firstDo: true,
				async content(event, trigger, player) {
					if (!trigger.card || get.suit(trigger.card) === "none") {
						player.unmarkSkill("mjmouzhi");
					} else {
						player.markSkill("mjmouzhi");
						game.broadcastAll(
							(player, suit) => {
								if (player.marks.mjmouzhi) {
									player.marks.mjmouzhi.firstChild.innerHTML = get.translation(suit);
								}
								player.storage.mjmouzhi = suit;
							},
							player,
							get.suit(trigger.card)
						);
					}
				},
			},
		},
	},
};

export const translate = {
	sp_xunchen_prefix: "手杀",
	sp_xunchen: "手杀荀谌",
	mjweipo: "危迫",
	mjweipo_effect: "危迫",
	mjweipo_remove: "危迫",
	mjweipo_info: `每回合限一次，出牌阶段，你可以选择一个${get.poptip("rule_zhinang")}或${get.poptip("binglinchengxiax")}，令一名没有${get.poptip("mjweipo")}效果的角色获得如下一次性效果直到你下回合开始：其可于出牌阶段弃置一张【杀】，并获得一张你选择的牌。`,
	mjchenshi: "陈势",
	mjchenshi_player: "陈势",
	mjchenshi_target: "陈势",
	mjchenshi_info: `一名其他角色使用${get.poptip("binglinchengxiax")}指定第一个目标后，其可交给你一张牌，并将牌堆顶三张牌中所有不为【杀】的牌置入弃牌堆；一名其他角色成为${get.poptip("binglinchengxiax")}的目标后，其可交给你一张牌，然后将牌堆顶三张牌中所有的【杀】置入弃牌堆。`,
	mjmouzhi: "谋识",
	mjmouzhi_info: "锁定技，当你受到伤害时，若伤害渠道对应的牌和你上次受到的伤害花色相同，则你防止此伤害。",
	"#mjweipo1": "想必……将军心中已有所计较。",
	"#mjweipo2": "谌言尽于此，采纳与否还凭将军。",
	"#mjchenshi1": "将军已为此二者所围，形势实不容乐观。",
	"#mjchenshi2": "此二人若合力攻之，则将军危矣。",
	"#mjmouzhi1": "潜谋于无形，胜于不争不费。",
	"#mjmouzhi2": "欲思其成，必虑其败也。",
	"#sp_xunchen:die": "袁公不济，吾自当以死继之……",
};

export const characterTitle = {
	sp_xunchen: "谋刃略锋",
};

export const rank = "b";

export const rarity = "rare";
