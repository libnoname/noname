import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ruanyu: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["xingzuo", "miaoxian"],
	},
};

export const skill = {
	//阮瑀
	xingzuo: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		frequent: true,
		async content(event, trigger, player) {
			player.addTempSkill("xingzuo2");
			const cards = get.bottomCards(3, true);
			await game.cardsGotoOrdering(cards);
			const next = player.chooseToMove("兴作：将三张牌置于牌堆底");
			const list = [["牌堆底", cards]];
			const hs = player.getCards("h");
			if (hs.length) {
				list.push(["手牌", hs]);
				next.set("filterMove", (from, to) => {
					return typeof to !== "number";
				});
			}
			next.set("list", list);
			next.set("processAI", list => {
				let allcards = list[0][1].slice(0);
				const cards = [];
				if (list.length > 1) {
					allcards = allcards.concat(list[1][1]);
				}
				const canchoose = allcards.slice(0);
				const player = _status.event.player;
				const getv = function (button) {
					if (
						button.name === "sha" &&
						allcards.filter(card => {
							return (
								card.name === "sha" &&
								!cards.filter(() => {
									return button === card;
								}).length
							);
						}).length > player.getCardUsable({ name: "sha" })
					) {
						return 10;
					}
					return -player.getUseValue(button, player);
				};
				while (cards.length < 3) {
					canchoose.sort((a, b) => {
						return getv(b) - getv(a);
					});
					cards.push(canchoose.shift());
				}
				return [cards, canchoose];
			});
			const result = await next.forResult();
			if (result.bool) {
				event.forceDie = true;
				const bottom = result.moved[0];
				game.addCardKnower(bottom, player);
				player.storage.xingzuo2 = bottom;
				const lose = [];
				const gain = cards;
				for (const i of bottom) {
					if (hs.includes(i)) {
						lose.push(i);
					} else {
						gain.remove(i);
					}
				}
				if (lose.length) {
					player.$throw(lose.length, 1000);
					await player.lose(lose, ui.cardPile);
				}
				if (gain.length) {
					await player.gain(gain, "draw");
				}
				const other = bottom.filter(i => !"hejsdx".includes(get.position(i, true)));
				if (other.length) {
					await game.cardsGotoPile(other);
				}
			}
		},
	},
	xingzuo2: {
		trigger: { player: "phaseJieshuBegin" },
		charlotte: true,
		onremove: true,
		sourceSkill: "xingzuo",
		filter(event, player) {
			return game.hasPlayer(target => {
				return target.countCards("h") > 0;
			});
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget((card, player, target) => {
					return target.countCards("h") > 0;
				}, "兴作：是否令一名角色将其手牌与牌堆底的三张牌替换？")
				.set("ai", target => {
					const player = _status.event.player;
					const att = get.attitude(player, target);
					const hs = target.getCards("h");
					const num = hs.length;
					const getv = function (list, target) {
						let num = 0;
						for (const i of list) {
							num += get.value(i, target);
						}
						return num;
					};
					const val = getv(hs, target) - getv(player.storage.xingzuo2, target);
					if (num < 3) {
						return att * Math.sqrt(Math.max(0, -val)) * 1.5;
					}
					if (num === 3) {
						return -att * Math.sqrt(Math.max(0, val));
					}
					if (player.hp < (num > 4 ? 3 : 2)) {
						return 0;
					}
					return -att * Math.sqrt(Math.max(0, val));
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			const cards = get.bottomCards(3, true);
			await game.cardsGotoOrdering(cards);
			const hs = target.getCards("h");
			await target.lose(hs, ui.cardPile);
			await target.gain(cards, "draw");
			if (hs.length > 3) {
				await player.loseHp();
			}
		},
	},
	miaoxian: {
		hiddenCard(player, name) {
			return get.type(name) === "trick" && !player.hasSkill("miaoxian_used") && player.countCards("h", { color: "black" }) === 1;
		},
		audio: 2,
		enable: "chooseToUse",
		filter(event, player) {
			if (player.hasSkill("miaoxian_used")) {
				return false;
			}
			const cards = player.getCards("h", { color: "black" });
			if (cards.length !== 1) {
				return false;
			}
			const mod2 = game.checkMod(cards[0], player, "unchanged", "cardEnabled2", player);
			if (mod2 === false) {
				return false;
			}
			for (const i of lib.inpile) {
				if (
					get.type(i) === "trick" &&
					event.filterCard(
						{
							name: i,
							cards: cards,
						},
						player,
						event
					)
				) {
					return true;
				}
			}
			return false;
		},
		chooseButton: {
			dialog(event, player) {
				const cards = player.getCards("h", { color: "black" });
				const list = [];
				for (const i of lib.inpile) {
					if (
						get.type(i) === "trick" &&
						event.filterCard(
							{
								name: i,
								cards: cards,
							},
							player,
							event
						)
					) {
						list.push(["锦囊", "", i]);
					}
				}
				return ui.create.dialog("妙弦", [list, "vcard"], "hidden");
			},
			check(button) {
				const player = _status.event.player;
				return player.getUseValue({ name: button.link[2] }) + 1;
			},
			backup(links, player) {
				return {
					audio: "miaoxian",
					popname: true,
					filterCard: { color: "black" },
					selectCard: -1,
					position: "h",
					viewAs: {
						name: links[0][2],
					},
					onuse(links, player) {
						player.addTempSkill("miaoxian_used");
					},
				};
			},
			prompt(links, player) {
				return `将${get.translation(player.getCards("h", { color: "black" })[0])}当做${get.translation(links[0][2])}使用`;
			},
		},
		group: "miaoxian_use",
		subfrequent: ["use"],
		subSkill: {
			use: {
				audio: "miaoxian",
				trigger: { player: "loseAfter" },
				frequent: true,
				prompt: "是否发动【妙弦】摸一张牌？",
				filter(event, player) {
					const evt = event.getParent();
					if (evt.name !== "useCard") {
						return false;
					}
					return event.hs && event.hs.length === 1 && event.cards && event.cards.length === 1 && get.color(event.hs[0], player) === "red" && !player.countCards("h", { color: "red" });
				},
				async content(event, trigger, player) {
					await player.draw();
				},
			},
			backup: { audio: "miaoxian" },
			used: { charlotte: true },
		},
		ai: {
			order: 12,
			result: { player: 1 },
		},
	},
};

export const translate = {
	ruanyu: "阮瑀",
	xingzuo: "兴作",
	xingzuo2: "兴作",
	xingzuo_info: "出牌阶段开始时，你可观看牌堆底的三张牌并用任意张手牌替换其中等量的牌。若如此做，结束阶段，你可令一名有手牌的角色用所有手牌替换牌堆底的三张牌。若其因此法失去的牌多于三张，则你失去1点体力。",
	miaoxian: "妙弦",
	miaoxian_info: "若你的手牌中仅有一张黑色牌，你可将此牌当作任意一张普通锦囊牌使用（每回合限一次）；若你的手牌中仅有一张红色牌，你使用此牌时摸一张牌。",
	"#xingzuo1": "顺人之情，时之势，兴作可成。",
	"#xingzuo2": "兴作从心，相继不绝。",
	"#miaoxian1": "女为悦者容，士为知己死。",
	"#miaoxian2": "与君高歌，请君侧耳。",
	"#ruanyu:die": "良时忽过，身为土灰……",
};

export const characterTitle = {
	ruanyu: "斐章雅律",
};

export const characterIntro = {
	ruanyu: "阮瑀（约165—212年），字元瑜，陈留尉氏（今河南开封市尉氏县）人，是东汉末年文学家，建安七子之一。阮瑀所作章表书记很出色，当时军国书檄文字，多为阮瑀与陈琳所拟。名作有《为曹公作书与孙权》。诗有《驾出北郭门行》，描写孤儿受后母虐待的苦难遭遇，比较生动形象。年轻时曾受学于蔡邕，蔡邕称他为“奇才”。后徙为丞相仓曹掾属。诗歌语言朴素，往往能反映出一般的社会问题。阮瑀的音乐修养颇高，他的儿子阮籍，孙子阮咸皆当时名人，位列“竹林七贤”，妙于音律。明人辑有《阮元瑜集》。",
};

export const rank = "b";

export const rarity = "rare";
