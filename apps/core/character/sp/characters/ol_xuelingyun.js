import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_xuelingyun: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["olsiqi", "olqiaozhi"],
	},
};

export const skill = {
	//OL薛灵芸
	olsiqi: {
		audio: 2,
		trigger: { player: "damageEnd" },
		filter(event, player) {
			const cardPile = Array.from(ui.cardPile.childNodes).reverse();
			return cardPile[0] && get.color(cardPile[0]) === "red";
		},
		frequent: true,
		/*
		async cost(event, trigger, player) {
			const cardPile = Array.from(ui.cardPile.childNodes).reverse();
			const redCards = [];
			for (const card of cardPile) {
				if (get.color(card) == "red") {
					redCards.push(card);
					if (redCards.length >= 3) break;
				} else break;
			}
			const result = await player
				.chooseNumbers(get.prompt2("olsiqi"), [{ prompt: "请选择你要亮出的牌数", min: 1, max: redCards.length }])
				.set("processAI", () => {
					return [get.event().maxNum];
				})
				.set("maxNum", redCards.length)
				.forResult();
			if (result.bool) {
				const number = result.numbers[0];
				event.result = {
					bool: result.bool,
					cost_data: number,
				};
			}
		},
		*/
		async content(event, trigger, player) {
			let cards = [];
			const cardPile = Array.from(ui.cardPile.childNodes).reverse();
			for (const card of cardPile) {
				if (get.color(card) == "red") {
					cards.push(card);
					if (cards.length >= 3 /*event.cost_data*/) {
						break;
					}
				} else {
					break;
				}
			}
			if (!cards.length) {
				return;
			}
			const next = game.cardsGotoOrdering(cards);
			await next;
			cards = next.cards.slice();
			if (!cards.length) {
				return;
			}
			await player.showCards(cards, get.translation(player) + "发动了【思泣】");
			while (cards.length) {
				if (
					cards.every(card => {
						if (!lib.filter.cardEnabled(card, player)) {
							return true;
						}
						const name = ["tao", "wuzhong"];
						if (name.includes(card.name) || get.type(card) == "equip") {
							return !game.hasPlayer(target => lib.filter.targetEnabled2(card, player, target));
						}
						return true;
					})
				) {
					break;
				}
				const result2 = await player
					.chooseCardButton({
						cards,
						prompt: "思泣：请选择要使用的牌",
						filter(button) {
							const card = button.link;
							if (!lib.filter.cardEnabled(card, get.player())) {
								return false;
							}
							if (["tao", "wuzhong"].includes(card.name) || get.type(card) == "equip") {
								return game.hasPlayer(target => lib.filter.targetEnabled2(card, get.player(), target));
							}
							return false;
						},
						ai(button) {
							return get.player().getUseValue(button.link);
						},
					})
					.forResult();
				if (result2.bool) {
					const card = result2.links[0];
					game.broadcastAll(card => {
						lib.skill.olsiqi_backup.viewAs = card;
						lib.skill.olsiqi_backup.card = card;
					}, card);
					player.addTempSkill("olsiqi_target");
					const next = player.chooseToUse();
					next.set("openskilldialog", `思泣：请选择${get.translation(card)}的目标`);
					next.set("forced", true);
					next.set("norestore", true);
					next.set("_backupevent", "olsiqi_backup");
					next.set("custom", {
						add: {},
						replace: { window() {} },
					});
					next.backup("olsiqi_backup");
					next.set("addCount", false);
					player
						.when("chooseToUseBegin")
						.filter(evt => evt === next)
						.step(async (event, trigger, player) => (trigger.filterCard = () => false));
					const result3 = await next.forResult();
					player.removeSkill("olsiqi_target");
					if (result3.bool) {
						cards.remove(card);
						continue;
					}
				}
				break;
			}
			if (cards.length) {
				await player.draw({
					num: cards.filter(card => {
						if (!lib.filter.cardEnabled(card, player)) {
							return true;
						}
						const name = ["tao", "wuzhong"];
						if (name.includes(card.name) || get.type(card) == "equip") {
							return !game.hasPlayer(target => lib.filter.targetEnabled2(card, player, target));
						}
						return true;
					}).length,
				});
			}
		},
		group: "olsiqi_lose",
		subSkill: {
			backup: {
				filterCard: () => false,
				selectCard: -1,
				filterTarget: lib.filter.targetEnabled2,
				log: false,
				async precontent(event, trigger, player) {
					const { card } = get.info("olsiqi_backup");
					event.result.cards = [card];
					event.result.card = get.autoViewAs(card, [card]);
				},
			},
			lose: {
				audio: "olsiqi",
				trigger: {
					player: "loseAfter",
					global: ["loseAsyncAfter", "cardsDiscardAfter", "equipAfter", "addJudgeAfter", "addToExpansionAfter"],
				},
				filter(event, player) {
					return event.getd?.(player, "cards2").some(i => get.color(i, player) === "red");
				},
				forced: true,
				locked: true,
				async content(event, trigger, player) {
					const list = trigger.getd(player).filter(i => get.color(i, player) === "red");
					const cards = list.slice().randomSort();
					await game.cardsGotoPile(cards);
					game.log(player, "将", cards, "置入了牌堆底");
				},
			},
			target: {
				mod: {
					selectTarget(card, player, range) {
						if (_status._olsiqi_check) {
							return;
						}
						const event = get.event();
						if (!event || event.name !== "chooseToUse" || event.getParent().name !== "olsiqi") {
							return;
						}
						_status._olsiqi_check = true;
						const bool = game.countPlayer(target => lib.filter.targetEnabled2(card, player, target)) > 1;
						delete _status._olsiqi_check;
						if (bool) {
							if (range[0] !== 1) {
								range[0] = 1;
							}
							if (range[1] !== 1) {
								range[1] = 1;
							}
						}
					},
					cardEnabled2(card, player) {
						if (_status._olsiqi_check) {
							return;
						}
						const event = get.event();
						if (!event || event.name !== "chooseToUse" || event.getParent().name !== "olsiqi") {
							return;
						}
						_status._olsiqi_check = true;
						const bool = game.hasPlayer(target => lib.filter.targetEnabled2(card, player, target));
						delete _status._olsiqi_check;
						if (bool) {
							return true;
						}
					},
					cardEnabled(card, player) {
						if (_status._olsiqi_check) {
							return;
						}
						const event = get.event();
						if (!event || event.name !== "chooseToUse" || event.getParent().name !== "olsiqi") {
							return;
						}
						_status._olsiqi_check = true;
						const bool = game.hasPlayer(target => lib.filter.targetEnabled2(card, player, target));
						delete _status._olsiqi_check;
						if (bool) {
							return true;
						}
					},
					playerEnabled(card, player, target) {
						if (_status._olsiqi_check) {
							return;
						}
						const event = get.event();
						if (!event || event.name !== "chooseToUse" || event.getParent().name !== "olsiqi") {
							return;
						}
						_status._olsiqi_check = true;
						const bool = lib.filter.targetEnabled2(card, player, target);
						delete _status._olsiqi_check;
						if (bool) {
							return true;
						}
					},
				},
				charlotte: false,
			},
		},
	},
	olqiaozhi: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			if (!player.hasCard(card => lib.filter.cardDiscardable(card, player), "he")) {
				return false;
			}
			return !player.hasCard(card => card.hasGaintag("olqiaozhi"), "h");
		},
		filterCard: lib.filter.cardDiscardable,
		position: "he",
		check(card) {
			const player = get.player();
			return 7 - get.value(card) + (player.hasSkill("olshqi") && get.color(card) === "red" ? 3 : 0);
		},
		async content(event, trigger, player) {
			const next = game.cardsGotoOrdering(get.cards(2));
			await next;
			const cards = next.cards;
			const videoId = lib.status.videoId++;
			game.broadcastAll(
				(player, id, cards) => {
					const dialog = ui.create.dialog(get.translation(player) + "发动了【巧织】", cards);
					dialog.videoId = id;
				},
				player,
				videoId,
				cards
			);
			const time = get.utc();
			game.addVideo("showCards", player, [get.translation(player) + "发动了【巧织】", get.cardsInfo(cards)]);
			await game.delay(2.5);
			game.broadcastAll(
				(player, id) => {
					const dialog = get.idDialog(id);
					if (player === game.me && !_status.auto) {
						dialog.content.childNodes[0].textContent = "巧织：选择获得其中一张牌";
					}
				},
				player,
				videoId
			);
			const { links } = await player
				.chooseButton([1, 1], true)
				.set("ai", button => {
					return Math.max(get.value(button.link), get.useful(button.link));
				})
				.set("dialog", videoId)
				.forResult();
			const time2 = 1000 - (get.utc() - time);
			if (time2 > 0) {
				await game.delay(0, time2);
			}
			game.broadcastAll("closeDialog", videoId);
			if (!links?.length) {
				return;
			}
			const next2 = player.gain(links, "gain2");
			next2.gaintag.add("olqiaozhi");
			await next2;
		},
		ai: {
			order: 1,
			result: { player: 1 },
		},
	},
};

export const translate = {
	ol_xuelingyun: "OL薛灵芸",
	ol_xuelingyun_prefix: "OL",
	olsiqi: "思泣",
	olsiqi_info: "你的红色牌进入弃牌堆时，将之置于牌堆底。当你受到伤害后，你可以亮出牌堆底至多三张连续的红色牌，使用其中【桃】、【无中生有】与装备牌（可指定其他角色为目标），然后你摸剩余不可使用的牌数张牌。",
	olqiaozhi: "巧织",
	olqiaozhi_info: "出牌阶段，你可以弃置一张牌并亮出牌堆顶的两张牌，然后获得其中一张，此技能失效直到你失去以此法获得的牌。",
	"#olsiqi1": "红泪落双鬓，自此无处归乡。",
	"#olsiqi2": "挥泪别古道，唯见瘦马曳西风。",
	"#olqiaozhi1": "皓齿断银丝，轻吻公子身上雪。",
	"#olqiaozhi2": "玉指拈锦线，今日织君身上衣。",
	"#ol_xuelingyun:die": "宫墙阻春柳，此心藏玉壶。",
};

export const characterTitle = {
	ol_xuelingyun: "红烛垂泪",
};

export const rank = "a";

export const rarity = "legend";
