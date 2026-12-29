import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	guotiying: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["dckanyu", "dczhee"],
	},
};

export const skill = {
	//郭缇萦
	dckanyu: {
		marktext: "舆",
		intro: {
			content: "雷公助我！",
			mark(dialog, storage, player) {
				const addNewRow = lib.element.dialog.addNewRow.bind(dialog);
				dialog.css({ width: "50%" });
				if (get.is.phoneLayout()) {
					dialog.classList.add("fullheight");
				}
				const records = player.getStorage("dckanyu_tiandu", new Map());
				const suits = lib.suit.slice();
				const numbers = Array.from(Array(13)).map((value, index) => index + 1);
				addNewRow(
					...[" "].concat(numbers.map(number => get.strNumber(number))).map(number => {
						return { item: number, ratio: number === " " ? 1 : 2 };
					})
				);
				for (const suit of suits) {
					const list = [{ item: get.translation(suit), ratio: 1 }];
					for (const number of numbers) {
						list.add({
							item: ((suit, number, records) => {
								if (suit === "spade" && number >= 2 && number <= 9) {
									return "⚡";
								}
								if (records.has(suit) && records.get(suit).includes(number)) {
									return "⚡";
								}
								return "<span class='greentext'>●</span>";
							})(suit, number, records),
							ratio: 2,
						});
					}
					addNewRow(...list);
				}
			},
		},
		audio: 2,
		trigger: {
			player: "damageBegin4",
			global: "judgeBegin",
		},
		frequent: true,
		async content(event, trigger, player) {
			const top = get.cards(1, true);
			const bottom = get.bottomCards(1, true);
			await game.cardsGotoOrdering([...top, ...bottom]);
			const next = player.chooseToMove_new(get.translation(event.name), true);
			next.set("list", [
				["获得", []],
				[
					["牌堆顶", top],
					["牌堆底", bottom],
				],
			]);
			next.set("top", top);
			next.set("filterMove", (from, to, moved) => {
				if (typeof to !== "number") {
					return false;
				}
				if (get.event().top?.includes(from.link) && to === 2) {
					return false;
				}
				return true;
			});
			next.set("processAI", list => {
				const player = get.player();
				const trigger = get.event().getTrigger();
				const cards = list[1].map(i => i[1]).flat();
				//只要贪不死就往死里贪
				if (!trigger?.judge || !trigger.player) {
					return [cards, [], []];
				}
				const att = get.sgnAttitude(player, trigger.player);
				cards.sort((a, b) => {
					return (trigger.judge(b) - trigger.judge(a)) * att;
				});
				if (trigger.judge(cards[0]) > 0) {
					return [cards.slice(1), cards.slice(0, 1), []];
				}
				return [cards, [], []];
			});
			const result = await next.forResult();
			if (!result?.bool) {
				return;
			}
			const [gains, tops, bottoms] = result.moved;
			if (gains.length) {
				await player.gain(gains, "gain2");
				const name = `${event.name}_tiandu`;
				const map = player.getStorage(name, new Map());
				gains.forEach(card => {
					const suit = get.suit(card, false);
					const number = get.number(card, false);
					const numbers = map.has(suit) ? map.get(suit) : [];
					map.set(suit, numbers.concat([number]));
				});
				player.setStorage(name, map, true);
				player.addSkill(name);
				player.localMarkSkill(event.name, player, event);
			}
			const remains = tops.concat(bottoms);
			remains.reverse();
			await game.cardsGotoPile(remains, ["top_cards", remains], (event, card) => {
				if (event.top_cards.includes(card)) {
					return ui.cardPile.firstChild;
				}
				return null;
			});
			await game.delay();
		},
		subSkill: {
			tiandu: {
				charlotte: true,
				onremove: true,
				trigger: {
					player: "judgeBefore",
				},
				filter(event, player) {
					return event.card?.name === "shandian";
				},
				firstDo: true,
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					trigger.judgeFromKanyu = trigger.judge;
					trigger.judge = function (card) {
						const { player, judgeFromKanyu } = this;
						const suit = get.suit(card, false);
						const number = get.number(card, false);
						const map = player.getStorage("dckanyu_tiandu", new Map());
						if (map.has(suit) && map.get(suit).includes(number)) {
							return -5;
						}
						return judgeFromKanyu(card);
					};
				},
			},
		},
	},
	dczhee: {
		audio: 2,
		trigger: {
			player: "enterGame",
			global: ["phaseBefore", "phaseEnd"],
		},
		filter(event, player, name) {
			if (name === "phaseBefore" && game.phaseNumber !== 0) {
				return false;
			}
			const pos = name === "phaseEnd" ? "discardPile" : "cardPile";
			return Array.from(ui[pos].childNodes).some(card => card.name === "shandian" && player.canAddJudge(card));
		},
		forced: true,
		async content(event, trigger, player) {
			const name = event.triggername;
			const card = get[name === "phaseEnd" ? "discardPile" : "cardPile2"](card => {
				return card.name === "shandian" && player.canAddJudge(card);
			});
			if (card) {
				await player.addJudge(card);
			}
		},
	},
};

export const translate = {
	guotiying: "郭缇萦",
	dckanyu: "堪舆",
	dckanyu_info: "一名角色进行判定或当你受到伤害时，你可观看牌堆顶与牌堆底各一张牌，然后可获得其中任意张牌，并将剩余牌以任意顺序放回牌堆顶。若你以此法获得牌，【闪电】对你的生效范围增加你所获得牌的花色点数组合。",
	dczhee: "谪厄",
	dczhee_info: "锁定技，游戏开始时/每回合结束时，你将牌堆/弃牌堆中的一张【闪电】置入你的判定区。",
	"#dckanyu1": "肉食者生居黎庶之上，死亦独据黃泉乎! ",
	"#dckanyu2": "王侯空拥灵宝而眠，我当取而告之。",
	"#dczhee1": "既行此道，何惧因果轮回。",
	"#dczhee2": "金也收，银也收，生也受，死也受! ",
	"#guotiying:die": "此身不必，栖青山。",
};

export const characterTitle = {
	guotiying: "逆运定势",
};

export const characterIntro = {
	guotiying: "郭缇萦，郭嘉之女，魏发丘中郎将。郭嘉多病，笑称古墓有神药可治，郭缇萦从此认定古墓中藏着能治好自己父亲的药。郭嘉死后，曹操将郭缇萦收为养女，对其疼爱有加。曹操常受头风困扰，每次疼起来很是难受，郭缇萦认为自己是不祥之人，有克父命。郭缇萦想起郭嘉曾说过的古墓中的神药，认为神药可以治好曹操的头风。她不愿看到第二位父亲再病死，便研读阴阳堪舆之学，试图通过挖掘古人墓穴来找到传说中的神药。郭缇萦天资聪颖，接连发掘数百座古墓，可始终没有找到神药。但其掘墓所得金银不可计数，以致曹操都减少了所辖郡县内赋税，还用盗墓所得财物反哺百姓。一次曹操戏问她盗墓名声不好，将来下地狱怎么办，郭缇萦回道她宁扰死人、不扰活人，百姓得人间之福，她不辞地狱之苦，曹操为之动容，以发丘金印赐缇萦，命其掌管发丘营。",
};

export const rank = "b";

export const rarity = "epic";
