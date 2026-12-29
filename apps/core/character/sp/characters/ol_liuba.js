import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_liuba: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["oltongduo", "olzhubi"],
	},
};

export const skill = {
	//刘巴
	oltongduo: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), function (card, player, target) {
					return target != player && target.countCards("h") > 0;
				})
				.set("ai", function (target) {
					var att = get.attitude(_status.event.player, target);
					if (att > 0) {
						return Math.sqrt(att) / 10;
					}
					return 5 - att;
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			const result = await target.chooseCard("h", true, "统度：将一张手牌交给" + get.translation(player) + "，然后其于此阶段结束时将此牌置于牌堆顶").forResult();
			if (result.cards?.length) {
				player.addTempSkill("oltongduo_put");
				const next = target.give(result.cards, player);
				next.gaintag.add(event.name);
				await next;
			}
		},
		subSkill: {
			put: {
				audio: "oltongduo",
				trigger: { player: "phaseUseEnd" },
				charlotte: true,
				forced: true,
				filter(event, player) {
					return player.hasCard(card => card.hasGaintag("oltongduo"), "h");
				},
				async content(event, trigger, player) {
					const cards = player.getCards("h", card => card.hasGaintag("oltongduo"));
					game.log(player, "将", get.cnNumber(cards.length) + "张牌", "置于牌堆顶");
					game.broadcastAll(function (player) {
						const cardx = ui.create.card();
						cardx.classList.add("infohidden");
						cardx.classList.add("infoflip");
						player.$throw(cardx, 1000, "nobroadcast");
					}, player);
					await player.lose(cards, ui.cardPile, "insert");
				},
				onremove(player) {
					player.removeGaintag("oltongduo");
				},
			},
		},
	},
	olzhubi: {
		audio: 2,
		enable: "phaseUse",
		usable(skill, player) {
			return player.maxHp;
		},
		filter(event, player) {
			return game.hasPlayer(target => lib.skill.olzhubi.filterTarget(null, player, target));
		},
		group: "olzhubi_replace",
		filterTarget(card, player, target) {
			return target.countCards("he") > 0;
		},
		async content(event, trigger, player) {
			const { target } = event;
			const result = await target.chooseCard("he", true, "铸币：请重铸一张牌", lib.filter.cardRecastable).forResult();
			if (result.cards?.length) {
				await target.recast(result.cards, void 0, player => (player.draw().set("log", false).gaintag = ["olzhubi_tag"]));
			}
		},
		ai: {
			order: 6,
			result: {
				target(player, target) {
					if (target.hasCard(card => card.hasGaintag("olzhubi_tag"), "h")) {
						return 0.5;
					}
					if (target == player) {
						return target.countCards("he", card => 4 - get.value(card)) ? 1 : -1;
					}
					return (target.countCards("he") - 2) / 3;
				},
			},
		},
		subSkill: {
			replace: {
				trigger: { global: "phaseJieshuBegin" },
				filter(event, player) {
					return event.player.hasCard(card => card.hasGaintag("olzhubi_tag"), "h");
				},
				forced: true,
				locked: false,
				logTarget: "player",
				async content(event, trigger, player) {
					const cards = get.bottomCards(5, true);
					await game.cardsGotoOrdering(cards);
					const {
						targets: [target],
					} = event;
					const hs = target.getCards("h", card => card.hasGaintag("olzhubi_tag"));
					const result = await target
						.chooseToMove("铸币：用任意“币”交换牌堆底等量张牌")
						.set("filterMove", function (from, to) {
							return typeof to != "number";
						})
						.set("list", [
							["牌堆底", cards],
							["你的手牌", hs, "olzhubi_tag"],
						])
						.set("processAI", function (list) {
							var all = list[0][1].concat(list[1][1]),
								cards = all.slice(0);
							var num = _status.event.num;
							cards.sort(function (a, b) {
								return get.value(b) - get.value(a);
							});
							return [cards.slice(num), cards.slice(0, num)];
						})
						.set("num", hs.length)
						.forResult();
					if (result.bool) {
						event.forceDie = true;
						const cards2 = result.moved[0];
						const lose = [],
							gain = cards.slice();
						for (const i of cards2) {
							if (hs.includes(i)) {
								lose.push(i);
							} else {
								gain.remove(i);
							}
						}
						if (lose.length) {
							await player.lose(lose, ui.cardPile);
						}
						if (gain.length) {
							await player.gain(gain, "draw");
						}
						await game.cardsGotoPile(cards2.filter(i => !"hejsdx".includes(get.position(i, true))));
					}
				},
			},
		},
	},
};

export const translate = {
	ol_liuba: "OL刘巴",
	ol_liuba_prefix: "OL",
	oltongduo: "统度",
	oltongduo_info: "准备阶段，你可以令一名角色交给你一张手牌，然后出牌阶段结束时，你将此牌置于牌堆顶。",
	olzhubi: "铸币",
	olzhubi_tag: "币",
	olzhubi_info: "①出牌阶段限X次（X为你的体力上限）。你可以令一名角色重铸一张牌，以此法获得的牌称为“币”。②一名角色的结束阶段，若其有“币”，其观看牌堆底的五张牌，然后可以用任意“币”交换其中等量张牌。",
	"#oltongduo1": "上下调度，臣工皆有所为。",
	"#oltongduo2": "统筹部划，不糜国利分毫。",
	"#olzhubi1": "钱货之通者，在乎币。",
	"#olzhubi2": "融金为料，可铸五铢。",
	"#ol_liuba:die": "恨未见，铸兵为币之日……",
};

export const characterTitle = {
	ol_liuba: "清尚之节",
};

export const rank = "c";

export const rarity = "epic";
