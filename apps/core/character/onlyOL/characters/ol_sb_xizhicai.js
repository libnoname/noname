import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_sb_xizhicai: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["olsbxinchuan", "olsbjinjin"],
	},
};

export const skill = {
	//谋戏子
	olsbxinchuan: {
		audio: 2,
		trigger: {
			global: "cardsDiscardAfter",
		},
		getSuits() {
			const suits = [];
			game.getGlobalHistory("cardMove", evt => {
				if (suits.length >= 4) {
					return;
				}
				if (evt.name == "lose") {
					if (evt.position == ui.discardPile) {
						for (let i of evt.cards) {
							if (get.position(i) == "d") {
								const suit = get.suit(i, false);
								if (suit && lib.suit.includes(suit)) {
									suits.add(suit);
								}
							}
						}
					}
				} else {
					if (evt.name == "cardsDiscard") {
						for (let i of evt.cards) {
							if (get.position(i) == "d") {
								const suit = get.suit(i, false);
								if (suit && lib.suit.includes(suit)) {
									suits.add(suit);
								}
							}
						}
					}
				}
			});
			return suits;
		},
		filter(event, player) {
			const evt = event.getParent();
			if (evt.name != "orderingDiscard") {
				return false;
			}
			const suits = get.info("olsbxinchuan").getSuits();
			if (suits.length >= 4) {
				return false;
			}
			const evtx = evt.relatedEvent || evt.getParent();
			return player.hasHistory("useCard", evtxx => {
				if (get.type2(evtxx.card) != "trick") {
					return false;
				}
				return evtx.getParent() == (evtxx.relatedEvent || evtxx.getParent());
			});
		},
		async cost(event, trigger, player) {
			const suits = get.info(event.skill).getSuits(),
				num = 4 - suits.length;
			let prompt = get.prompt2(event.skill).replaceAll("为本回合弃牌堆缺少的花色数", `目前为${num}`);
			/*let prompt = get.prompt2(event.skill).replaceAll("X次", `${get.cnNumber(num)}次`);
			prompt = `${prompt.slice(0, prompt.indexOf("（"))}${prompt.slice(prompt.indexOf("）") + 1)}`;*/
			event.result = await player
				.chooseTarget(prompt)
				.set("numx", num)
				.set("ai", target => {
					const { player, numx: num } = get.event();
					let list = [1, -1].map(key => Array.from(Array(num)).map(i => key)).flat(),
						current = target,
						map = new Map(),
						att = get.sgnAttitude(player, current),
						val = 0.4 * att;
					while (list.length) {
						let count = list.shift();
						map.set(current, (map.has(current) ? map.get(current) : 0) + count);
						val += att * count;
						if (current.countCards("h") + map.get(current) == current.getHp()) {
							current = current.getNext();
							att = get.sgnAttitude(player, current);
						}
					}
					return val;
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const draw = async current => await current.draw(),
				discard = async current => {
					if (current.countDiscardableCards(current, "he")) {
						await current.chooseToDiscard("he", true);
					}
				};
			let num = 4 - get.info(event.name).getSuits().length,
				count = 0,
				current = event.targets[0];
			while (count < num) {
				if (!current) {
					break;
				}
				count++;
				await draw(current);
				if (current.countCards("h") == current.getHp()) {
					current = current.getNext();
					while (!current?.isIn()) {
						current = current.getNext();
					}
				}
				num = 4 - get.info(event.name).getSuits().length;
			}
			count = 0;
			while (count < num) {
				if (!current) {
					break;
				}
				count++;
				await discard(current);
				if (current.countCards("h") == current.getHp()) {
					current = current.getNext();
					while (!current?.isIn()) {
						current = current.getNext();
					}
				}
				num = 4 - get.info(event.name).getSuits().length;
			}
		},
	},
	olsbjinjin: {
		audio: 2,
		enable: "chooseToUse",
		onChooseToUse(event) {
			if (game.online) {
				return;
			}
			event.set("olsbjinjin", get.discarded().filterInD("d"));
		},
		filter(event, player) {
			if (!event.olsbjinjin?.length) {
				return false;
			}
			return get.inpileVCardList(info => {
				if (info[0] !== "trick") {
					return false;
				}
				const card = new lib.element.VCard({ name: info[2], isCard: true });
				return event.filterCard(card, player, event);
			}).length;
		},
		chooseButton: {
			dialog(event, player) {
				const cards = get.inpileVCardList(info => {
					if (info[0] !== "trick") {
						return false;
					}
					const card = new lib.element.VCard({ name: info[2], isCard: true });
					return event.filterCard(card, player, event);
				});
				return ui.create.dialog("金烬", [cards, "vcard"]);
			},
			check(button) {
				const player = get.player(),
					link = button.link;
				const card = new lib.element.VCard({ name: link[2], isCard: true });
				return player.getUseValue(card);
			},
			backup(links, player) {
				return {
					audio: "olsbjinjin",
					filterCard: () => false,
					selectCard: -1,
					popname: true,
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
						isCard: true,
					},
					log: false,
					async precontent(event, trigger, player) {
						const skill = "olsbjinjin";
						player.logSkill(skill);
						const cards = get.discarded().filterInD("d");
						if (cards.length) {
							const num = cards.reduce((list, card) => list.add(get.suit(card, false)), []).length;
							const result =
								cards.length == 1
									? { bool: true, links: cards }
									: await player
											.chooseButton(["金烬：移出任意张花色各不相同的牌", cards], [1, num], true)
											.set("filterButton", button => {
												const suit = get.suit(button.link, false);
												return ui.selected.buttons?.every(buttonx => get.suit(buttonx.link, false) !== suit);
											})
											.set("complexSelect", true)
											.forResult();
							if (result?.bool && result.links?.length) {
								const next = player.addToExpansion(result.links, "draw2");
								next.gaintag.add(skill);
								await next;
								game.log(player, "将", result.links, "移出了游戏");
							}
						}
						await player.removeSkills(skill);
						player.markSkill(skill);
						player
							.when({
								global: "phaseEnd",
							})
							.filter(evt => player.hasHistory("damage"))
							.step(async (event, trigger, player) => {
								const result = await player
									.chooseTarget(`###金烬###令一名角色获得〖金烬〗${player.countExpansions(skill) ? `和${get.translation(player.getExpansions(skill))}` : ""}`, true)
									.set("ai", target => {
										return get.attitude(get.player(), target);
									})
									.forResult();
								if (result?.bool && result.targets?.length) {
									const target = result.targets[0];
									player.line(target, "green");
									const cards = player.getExpansions(skill);
									if (cards?.length) {
										await target.gain(cards, "give", player);
									}
									await target.addSkills(skill);
								}
							})
							.assign({ audio: "olsbjinjin", popup: true })
							.translation("金烬");
					},
				};
			},
			prompt(links, player) {
				return `###金烬###选择${get.translation(links[0][2])}的目标`;
			},
		},
		marktext: "烬",
		intro: {
			mark(dialog, storage, player) {
				const cards = player.getExpansions("olsbjinjin");
				if (player.isUnderControl(true)) {
					dialog.addAuto(cards);
				} else {
					return "共有" + get.cnNumber(cards.length) + "张牌";
				}
			},
			markcount: "expansion",
		},
		hiddenCard(player, name) {
			if (get.type(name) != "trick") {
				return false;
			}
			return get.discarded().filterInD("d").length;
		},
		ai: {
			order: 1,
			result: {
				player(player) {
					if (_status.event.dying) {
						return get.attitude(player, _status.event.dying);
					}
					return 1;
				},
			},
		},
		subSkill: { backup: {} },
	},
};

export const translate = {
	ol_sb_xizhicai: "OL谋戏志才",
	ol_sb_xizhicai_prefix: "OL谋",
	olsbxinchuan: "薪传",
	olsbxinchuan_info: "你使用的锦囊牌进入弃牌堆后，你可以令一名角色依次执行X次摸一张牌和X次弃置一张牌（X为本回合弃牌堆缺少的花色数），然后若其手牌数变为体力值，令其下家执行剩余流程。",
	olsbjinjin: "金烬",
	olsbjinjin_info: "你需要使用普通锦囊牌时，可以将本回合进入弃牌堆的任意张花色各不相同的牌移出游戏并失去〖金烬〗，视为使用之；然后你于下个受到过伤害的回合结束时令一名角色获得移出游戏的牌和〖金烬〗。",
	"#olsbxinchuan1": "火光虽微，但火种不灭。",
	"#olsbxinchuan2": "此身虽朽，未竟之谋当付来人。",
	"#olsbjinjin1": "当燃至最后一刻，照亮前路。",
	"#olsbjinjin2": "余下的，便交给你了。",
	"#ol_sb_xizhicai:die": "望主公寻得那继我薪火之人……",
};

export const characterTitle = {
	ol_sb_xizhicai: "薪火相传",
};

export const rank = "am";

export const rarity = "epic";
