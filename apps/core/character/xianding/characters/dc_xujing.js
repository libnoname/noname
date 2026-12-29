import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_xujing: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["dcshangyu", "dccaixia"],
	},
};

export const skill = {
	//新杀许靖
	dcshangyu: {
		audio: 2,
		init: () => game.addGlobalSkill("dcshangyu_ai"),
		onremove: () => {
			if (!game.hasPlayer(i => i.hasSkill("dcshangyu", null, null, false), true)) {
				game.removeGlobalSkill("dcshangyu_ai");
			}
		},
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		filter(event, player) {
			return event.name !== "phase" || game.phaseNumber === 0;
		},
		forced: true,
		async content(event, trigger, player) {
			const card = get.cardPile(card => get.name(card, false) === "sha");
			if (!card) {
				player.chat("不是，连杀都没有？");
				return;
			}
			event.card = card;
			const gainEvent = player.gain({
				cards: [card],
				animate: "gain2",
				gaintag: ["dcshangyu_tag"],
			});
			player.markAuto("dcshangyu", card);
			await gainEvent;
			if (get.owner(card) !== player || get.position(card) !== "h" || !game.hasPlayer(current => current !== player)) {
				return;
			}
			let targets = game.filterPlayer(current => get.attitude(player, current) > 0, null, true).sortBySeat(get.zhu(player) || game.findPlayer(current => current.getSeatNum() === 1));
			if (targets.includes(player)) {
				targets = targets.slice(0, targets.indexOf(player));
			}
			const result = await player
				.chooseTarget({
					prompt: `是否将${get.translation(card)}交给一名其他角色？`,
					filterTarget: lib.filter.notMe,
					ai: target => {
						const index = targets.indexOf(target);
						return index < 0 ? -1 : 1 / (index + 1);
					},
				})
				.set("targets", targets)
				.forResult();
			if (result.bool) {
				const target = result.targets[0];
				player.line(target);
				if (get.mode() !== "identity" || player.identity !== "nei") {
					player.addExpose(0.2);
				}
				const giveEvent = player.give(card, target);
				giveEvent.gaintag.add("dcshangyu_tag");
				await giveEvent;
			}
			player.addSkill("dcshangyu_effect");
		},
		subSkill: {
			ai: {
				mod: {
					aiOrder(player, card, num) {
						if (get.itemtype(card) === "card" && card.hasGaintag("dcshangyu_tag") && game.hasPlayer(current => current.hasSkill("dcshangyu") && get.attitude(player, current) >= 0)) {
							return num + 0.1;
						}
					},
					aiValue(player, card, num) {
						if (get.itemtype(card) === "card" && card.hasGaintag("dcshangyu_tag") && game.hasPlayer(current => current.hasSkill("dcshangyu") && get.attitude(player, current) >= 0)) {
							return num / 10;
						}
					},
					aiUseful() {
						return lib.skill.dcshangyu_ai.mod.aiValue.apply(this, arguments);
					},
				},
				trigger: {
					player: "dieAfter",
				},
				filter: () => !game.hasPlayer(current => current.hasSkill("dcshangyu", null, null, false), true),
				silent: true,
				forceDie: true,
				forced: true,
				popup: false,
				content: async () => game.removeGlobalSkill("dcshangyu_ai"),
			},
			effect: {
				audio: "dcshangyu",
				trigger: {
					global: "damageSource",
				},
				filter(event, player) {
					return event.cards && event.cards.some(card => player.getStorage("dcshangyu").includes(card));
				},
				forced: true,
				charlotte: true,
				direct: true,
				group: ["dcshangyu_transfer", "dcshangyu_addTag"],
				async content(event, trigger, player) {
					const list = [player];
					if (trigger.source && trigger.source.isIn()) {
						player.logSkill("dcshangyu_effect", trigger.source);
						list.push(trigger.source);
					} else {
						player.logSkill("dcshangyu_effect");
					}
					list.sortBySeat();
					await game.asyncDraw(list);
				},
			},
			transfer: {
				audio: "dcshangyu",
				trigger: {
					global: ["loseAfter", "loseAsyncAfter", "cardsDiscardAfter", "equipAfter"],
				},
				forced: true,
				direct: true,
				filter(event, player) {
					if (!game.hasPlayer(current => !player.getStorage("dcshangyu_transfer").includes(current))) {
						return false;
					}
					return event.getd().some(card => get.position(card) === "d" && player.getStorage("dcshangyu").includes(card));
				},
				async content(event, trigger, player) {
					const cards = trigger.getd().filter(card => get.position(card) === "d" && player.getStorage("dcshangyu").includes(card));
					const targets = game.filterPlayer(current => !player.getStorage("dcshangyu_transfer").includes(current)).sortBySeat(_status.currentPhase);
					if (targets.length && targets[0] === _status.currentPhase && !_status.currentPhase?.getCardUsable("sha")) {
						targets.push(targets.shift());
					}
					const result = await player
						.chooseTarget({
							prompt: `赏誉：将${get.translation(cards)}交给一名可选角色`,
							filterTarget: (_card, player, target) => !player.getStorage("dcshangyu_transfer").includes(target),
							forced: true,
							ai: target => {
								const att = get.sgnAttitude(player, target);
								const index = 1 + targets.indexOf(target);
								if (att < 0) {
									return -index;
								}
								return att + 1 / index;
							},
						})
						.set("targets", targets)
						.forResult();
					if (!result.bool) {
						return;
					}
					const target = result.targets[0];
					player.logSkill("dcshangyu_transfer", target);
					if (!player.storage.dcshangyu_transfer) {
						player.when({ global: "phaseAfter" }).step(async () => {
							player.unmarkSkill("dcshangyu_transfer");
							delete player.storage.dcshangyu_transfer;
						});
					}
					player.markAuto("dcshangyu_transfer", target);
					await target
						.gain({
							cards,
							animate: "gain2",
							gaintag: ["dcshangyu_tag"],
						})
						.set("giver", player);
				},
				intro: {
					content: "本回合已交给过$",
				},
			},
			addTag: {
				trigger: {
					global: ["gainAfter", "loseAsyncAfter"],
				},
				charlotte: true,
				popup: false,
				silent: true,
				lastDo: true,
				filter(event, player) {
					return game.hasPlayer(current => {
						const cards = event.getg(current);
						return cards.some(card => player.getStorage("dcshangyu").includes(card));
					});
				},
				async content(event, trigger, player) {
					game.countPlayer(current => {
						const cards = trigger.getg(current);
						if (cards.length) {
							const taggedCards = cards.filter(card => player.getStorage("dcshangyu").includes(card));
							current.addGaintag(taggedCards, "dcshangyu_tag");
						}
					});
				},
			},
		},
	},
	dccaixia: {
		audio: 2,
		trigger: {
			player: "damageEnd",
			source: "damageSource",
		},
		filter(event, player) {
			return !player.hasMark("dccaixia_clear");
		},
		locked: false,
		async cost(event, trigger, player) {
			const choices = Array.from({
				length: Math.min(5, game.players.length + game.dead.length),
			}).map((_, i) => get.cnNumber(i + 1, true));
			const cards = player.getCards("hs", card => get.name(card, player) !== "sha" && player.hasValueTarget(card));
			const damage = Math.min(player.getCardUsable({ name: "sha" }), player.countCards("hs", "sha")) + cards.filter(card => get.tag(card, "damage")).length;
			let choice;
			if (player.isPhaseUsing() || player.hp + player.hujia + player.countCards("hs", card => get.tag(card, "recover")) > 2) {
				choice = damage ? Math.min(choices.length - 1, cards.length - damage) : Math.min(choices.length - 1, cards.length - 1);
			} else {
				choice = choices.length - 1;
			}
			const result = await player
				.chooseControl({
					controls: [...choices, "cancel2"],
					prompt: get.prompt(event.skill),
					prompt2: `你可以摸至多${get.cnNumber(choices.length)}张牌，但是你此后需要再使用等量的牌才可再发动本技能。`,
					ai: () => choice,
				})
				.forResult();
			event.result = {
				bool: result.control !== "cancel2",
				cost_data: result.index + 1,
			};
		},
		async content(event, trigger, player) {
			const num = event.cost_data;
			await player.draw(num);
			player.addMark("dccaixia_clear", num, false);
			player.addSkill("dccaixia_clear");
		},
		mod: {
			aiOrder(player, card, num) {
				if (!get.tag(card, "damage")) {
					return;
				}
				if (player.countMark("dccaixia_clear") > 1) {
					return num / 3;
				}
				return num + 6;
			},
		},
		subSkill: {
			clear: {
				trigger: { player: "useCard1" },
				filter(event, player) {
					return player.hasMark("dccaixia_clear");
				},
				forced: true,
				popup: false,
				charlotte: true,
				async content(event, trigger, player) {
					player.removeMark("dccaixia_clear", 1, false);
				},
				intro: {
					name: "才瑕",
					name2: "瑕",
					content: "距离刷新技能还需使用&张牌",
				},
			},
		},
	},
};

export const translate = {
	dc_xujing: "许靖",
	dcshangyu: "赏誉",
	dcshangyu_tag: "赏誉",
	dcshangyu_info: "锁定技，游戏开始时，你获得一张【杀】并记录之，并可以将此牌交给一名角色。然后你获得如下效果：1.当一名角色使用此牌造成伤害后，你与其各摸一张牌；2.当此牌进入弃牌堆后，你将此牌交给一名本回合未以此法得到过此牌的角色。",
	dccaixia: "才瑕",
	dccaixia_info: `当你造成或受到伤害后，你可以摸至多X张牌，然后你不能发动此技能直到你使用等量张牌（X为本局游戏人数且至多为5）。`,
	"#dcshangyu1": "君满腹才学，当为国之大器。",
	"#dcshangyu2": "一腔青云之志，正待梦日之时。",
	"#dccaixia1": "玉有十色五光，微瑕难掩其瑜。",
	"#dccaixia2": "吾习扫天下之术，不善净一屋之秽。",
	"#dc_xujing:die": "时人如江鲫，所逐者功利尔……",
};

export const characterTitle = {
	dc_xujing: "璞玉有瑕",
};

export const rank = "s";

export const rarity = "legend";
