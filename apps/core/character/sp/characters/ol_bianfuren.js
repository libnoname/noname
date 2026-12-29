import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_bianfuren: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["fuwei", "yuejian"],
		names: "卞|null",
	},
};

export const skill = {
	//卞夫人
	fuwei: {
		audio: "wanwei",
		trigger: {
			player: "loseAfter",
			global: ["gainAfter", "loseAsyncAfter"],
		},
		filter(event, player) {
			const evt = event.getl(player);
			if (!(evt?.cards2 ?? []).length) {
				return false;
			}
			if (event.name === "gain" || event.type === "gain") {
				if (
					evt.cards2.some(card => {
						return game.hasPlayer(target => {
							if (target === player) {
								return false;
							}
							return event.getg?.(target)?.includes(card);
						});
					})
				) {
					return true;
				}
			}
			if (event.type === "discard" && event.getlx !== false) {
				const discarder = event.discarder || event.getParent(2).player;
				if (discarder && discarder !== player) {
					return true;
				}
			}
			return false;
		},
		prompt2(event, player) {
			const evt = event.getl(player);
			let origins = evt.cards2;
			if (event.name === "gain" || event.type === "gain") {
				origins = origins.filter(card => {
					return game.hasPlayer(target => {
						if (target === player) {
							return false;
						}
						return event.getg?.(target)?.includes(card);
					});
				});
			}
			origins = origins.map(card => card.name).unique();
			return "从牌堆中获得" + get.translation(origins) + (origins.length > 1 ? "中的一张牌" : "") + "；若没有则改为摸一张牌";
		},
		usable: 1,
		async content(event, trigger, player) {
			const evt = trigger.getl(player);
			let origins = evt.cards2;
			if (trigger.name === "gain" || trigger.type === "gain") {
				origins = origins.filter(card => {
					return game.hasPlayer(target => {
						if (target === player) {
							return false;
						}
						return trigger.getg?.(target)?.includes(card);
					});
				});
			}
			origins = origins.map(card => card.name).unique();
			let cards = [];
			for (const name of origins) {
				const card2 = get.cardPile2(card2 => card2.name === name);
				if (card2) {
					cards.push(card2);
				}
			}
			if (cards.length) {
				const result =
					cards.length > 1
						? await player
								.chooseButton({
									createDialog: ["扶危：选择获得一张牌", [cards, "vcard"]],
									forced: true,
									ai(button) {
										return get.value(button.link);
									},
								})
								.forResult()
						: { bool: true, links: cards };
				if (result?.bool && result.links?.length) {
					await player.gain({ cards: result.links, animate: "draw" });
				}
			} else {
				await player.draw();
			}
		},
	},
	yuejian: {
		audio: 2,
		usable: 2,
		trigger: { global: "useCardAfter" },
		filter(event, player) {
			return player != event.player && event.targets?.includes(player) && player.hasCards("h");
		},
		prompt2(event, player) {
			const hssuits = player.getCards("h").map(card => get.suit(card));
			const cards = event.cards.filterInD().filter(card => !hssuits.includes(get.suit(card)));
			if (!cards.length) {
				return "展示所有手牌，然后无事发生";
			}
			return '展示所有手牌，然后<span class="yellowtext">获得' + get.translation(cards) + "</span>";
		},
		check(event, player) {
			const hssuits = player.getCards("h").map(card => get.suit(card));
			const cards = event.cards.filterInD().filter(card => !hssuits.includes(get.suit(card)));
			if (!cards.length) {
				return false;
			}
			return true;
		},
		async content(event, trigger, player) {
			await player.showHandcards(get.translation(player) + "发动了【约俭】");
			const hssuits = player.getCards("h").map(card => get.suit(card));
			const cards = trigger.cards.filterInD().filter(card => !hssuits.includes(get.suit(card)));
			if (cards.length) {
				await player.gain({ cards, animate: "gain2" });
			}
		},
	},
	//变权移植
	wanwei: {
		trigger: { target: ["rewriteGainResult", "rewriteDiscardResult"] },
		direct: true,
		preHidden: true,
		filter(event, player) {
			return event.player != player;
		},
		audio: 2,
		async content(event, trigger, player) {
			const prompt = "即将失去" + get.translation(trigger.result.cards) + "，是否发动【挽危】？";
			const next = player.choosePlayerCard(player, prompt, trigger.position);
			next.set("ai", function (button) {
				return 20 - get.value(button.link);
			});
			next.filterButton = trigger.filterButton;
			next.selectButton = trigger.result.cards.length;
			next.setHiddenSkill("wanwei");
			const result = await next.forResult();
			if (result.bool) {
				player.logSkill("wanwei");
				trigger.result.cards = result.links.slice(0);
				trigger.result.links = result.links.slice(0);
				trigger.cards = result.links.slice(0);
				trigger.untrigger();
			}
		},
	},
};

export const translate = {
	ol_bianfuren: "卞夫人",
	wanwei: "挽危",
	wanwei_info: "当你因被其他角色获得或弃置而失去牌时，你可以改为自己选择失去的牌。",
	fuwei: "扶危",
	fuwei_info: "每回合限一次。当你的牌被其他角色弃置或获得后，你可从牌堆中获得一张与这些牌名称相同的牌（若没有则改为摸一张牌）。",
	yuejian: "约俭",
	yuejian_info: "每回合限两次。当其他角色对你使用的牌A结算结束后，你可展示所有手牌。若牌A对应的实体牌中有你的手牌中没有花色的牌，则你获得牌A对应的所有实体牌中所有花色与你的所有手牌均不同的牌。",
	"#wanwei1": "梁、沛之间，非子廉无有今日。",
	"#wanwei2": "正使祸至，共死何苦！",
	"#yuejian1": "无文绣珠玉，器皆黑漆。",
	"#yuejian2": "性情约俭，不尚华丽。",
	"#ol_bianfuren:die": "心肝涂地，惊愕断绝……",
};

export const characterTitle = {
	ol_bianfuren: "奕世之雍容",
};

export const rank = "bm";

export const rarity = "rare";
