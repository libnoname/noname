import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jianggan: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["weicheng", "daoshu"],
	},
};

export const skill = {
	//蒋干
	weicheng: {
		audio: 2,
		trigger: {
			global: "gainAfter",
			player: "loseAsyncAfter",
		},
		//forced:true,
		frequent: true,
		filter(event, player) {
			if (player.getHp() <= player.countCards("h")) {
				return false;
			}
			if (event.name == "loseAsync") {
				if (event.type != "gain") {
					return false;
				}
				var cards = event.getl(player).hs;
				return game.hasPlayer(function (current) {
					if (current == player) {
						return false;
					}
					var cardsx = event.getg(current);
					for (var i of cardsx) {
						if (cards.includes(i)) {
							return true;
						}
					}
					return false;
				});
			}
			if (event.player == player) {
				return false;
			}
			var evt = event.getl(player);
			return evt && evt.hs && evt.hs.length > 0;
		},
		preHidden: true,
		async content(event, trigger, player) {
			player.draw();
		},
	},
	daoshu: {
		audio: 2,
		enable: "phaseUse",
		filterTarget(c, p, t) {
			return t != p && t.countGainableCards(p, "h") > 0;
		},
		filter(e, p) {
			return !p.hasSkill("daoshu_used");
		},
		async content(event, trigger, player) {
			const { target } = event;
			const result = await player
				.chooseControl(lib.suit)
				.set("prompt", "请选择一个花色")
				.set("ai", () => get.event().chosen)
				.set(
					"chosen",
					(function () {
						let suits = {},
							msuit,
							mcount = 0;
						target.getKnownCards(player).forEach(i => {
							let suit = get.suit(i);
							if (suits[suit]) {
								suits[suit]++;
							} else {
								suits[suit] = 1;
							}
						});
						for (let i in suits) {
							if (suits[i] > mcount && lib.suit.includes(i)) {
								msuit = i;
								mcount = suits[i];
							}
						}
						if (msuit) {
							return msuit;
						}
						return lib.suit.randomGet();
					})()
				)
				.forResult();
			event.suit = result.control;
			player.popup(event.suit + 2);
			game.log(player, "选择了", event.suit + 2);
			const result2 = await player.gainPlayerCard(target, true, "h", "visibleMove").forResult();
			if (result2.bool) {
				const suit2 = get.suit(result2.cards[0]);
				if (suit2 == event.suit) {
					await target.damage();
					event.finish();
					return;
				} else {
					player.addTempSkill("daoshu_used", "phaseUseEnd");
					if (
						player.countCards("h", function (card) {
							return get.suit(card) != suit2;
						}) == 0
					) {
						await player.showHandcards();
						event.finish();
						return;
					} else {
						const result3 = await player
							.chooseCard(
								"h",
								true,
								function (card) {
									return get.suit(card) != _status.event.suit2;
								},
								"交给" + get.translation(target) + "一张不为" + get.translation(suit2) + "花色的牌"
							)
							.set("suit2", suit2)
							.forResult();
						await player.give(result3.cards, target, true);
					}
				}
			} else {
				event.finish();
				return;
			}
		},
		ai: {
			order: 1,
			result: {
				target: -1,
			},
		},
		subSkill: {
			used: { charlotte: true },
		},
	},
	//统率三军诸葛瑾和文聘
	zhenwei_three: {
		locked: true,
		global: "zhenwei_three_others",
		subSkill: {
			others: {
				mod: {
					globalTo(from, to, distance) {
						if (
							from.side != to.side &&
							game.hasPlayer(function (current) {
								return current != to && current.side == to.side && current.hasSkill("zhenwei_three");
							})
						) {
							return distance + 1;
						}
					},
				},
				sub: true,
			},
		},
	},
	huanshi_three: {
		audio: "huanshi",
		trigger: { global: "judge" },
		filter(event, player) {
			return player.countCards("hes") > 0 && player.side == event.player.side;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCard(`${get.translation(trigger.player)}的${trigger.judgestr || ""}判定为${get.translation(trigger.player.judging[0])}，${get.prompt(event.skill)}`, "hes", card => {
					const player = get.player();
					const mod2 = game.checkMod(card, player, "unchanged", "cardEnabled2", player);
					if (mod2 != "unchanged") {
						return mod2;
					}
					const mod = game.checkMod(card, player, "unchanged", "cardRespondable", player);
					if (mod != "unchanged") {
						return mod;
					}
					return true;
				})
				.set("ai", card => {
					const trigger = get.event().getTrigger();
					const { player, judging } = get.event();
					const result = trigger.judge(card) - trigger.judge(judging);
					const attitude = get.attitude(player, trigger.player);
					if (attitude == 0 || result == 0) {
						return 0;
					}
					if (attitude > 0) {
						return result - get.value(card) / 2;
					} else {
						return -result - get.value(card) / 2;
					}
				})
				.set("judging", trigger.player.judging[0])
				.forResult();
		},
		popup: false,
		async content(event, trigger, player) {
			const next = player.respond(event.cards, event.name, "highlight", "noOrdering");
			await next;
			const { cards } = next;
			if (cards?.length) {
				if (trigger.player.judging[0].clone) {
					trigger.player.judging[0].clone.classList.remove("thrownhighlight");
					game.broadcast(function (card) {
						if (card.clone) {
							card.clone.classList.remove("thrownhighlight");
						}
					}, trigger.player.judging[0]);
					game.addVideo("deletenode", player, get.cardsInfo([trigger.player.judging[0].clone]));
				}
				await game.cardsDiscard(trigger.player.judging[0]);
				trigger.player.judging[0] = cards[0];
				trigger.orderingCards.addArray(cards);
				game.log(trigger.player, "的判定牌改为", cards);
				await game.delay(2);
			}
		},
		ai: {
			rejudge: true,
			tag: { rejudge: 1 },
		},
	},
};

export const translate = {
	jianggan: "蒋干",
	weicheng: "伪诚",
	weicheng_info: "当牌从你的手牌区移动至其他角色的手牌区后，若你的手牌数小于体力值，你可以摸一张牌。",
	daoshu: "盗书",
	daoshu_info: `出牌阶段限一次。你可以选择一个花色并获得一名其他角色的一张手牌。若此牌花色与你选择的相同，则你对其造成1点伤害且你此技能于此阶段内可使用的次数上限+1。否则你须交给其一张与此牌花色不同的手牌（没有则展示手牌）。`,
	zhenwei_three: "镇卫",
	zhenwei_three_info: "锁定技，敌方角色至己方其他角色的距离+1。",
	huanshi_three: "缓释",
	huanshi_three_info: "一名友方角色的判定牌生效前，你可打出一张牌代替之。",
	"#weicheng1": "略施谋略，敌军便信以为真。",
	"#weicheng2": "吾只观雅规，而非说客。",
	"#daoshu1": "得此文书，丞相定可高枕无忧。",
	"#daoshu2": "让我看看，这是什么机密。",
	"#jianggan:die": "丞相，再给我一次机会啊！",
};

export const characterTitle = {
	jianggan: "锋镝悬信",
};

export const characterIntro = {
	jianggan: "蒋干，字子翼，汉末三国时期的人物，九江（治今安徽寿县）人。历史上的蒋干是当时的名士、辩论家。而罗贯中在历史小说《三国演义》中则将蒋干刻画成了被周瑜所愚弄的小丑形象。",
};

export const rank = "b";

export const rarity = "epic";
