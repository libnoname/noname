import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_zhugezhan: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["rezuilun", "refuyin"],
		names: "诸葛|瞻",
		clans: ["琅琊诸葛氏"],
	},
};

export const skill = {
	//牢瞻
	rezuilun: {
		audio: 8,
		logAudio: index => (typeof index == "number" ? `rezuilun${index}.mp3` : 2),
		trigger: { player: "phaseZhunbeiBegin" },
		async cost(event, trigger, player) {
			const result = await player
				.chooseControl({
					prompt: "罪论：你可摸0-3张牌",
					controls: [0, 1, 2, 3, "cancel2"],
					ai: () => [2, 3].randomGet(),
				})
				.forResult();
			if (typeof result.index == "number" && result.index != 4) {
				event.result = {
					bool: true,
					cost_data: result.index,
				};
			}
		},
		async content(event, trigger, player) {
			const { cost_data: num } = event;
			if (num > 0) await player.draw(num);
			player.addTempSkill(event.name + "_jieshu");
			player.setStorage(event.name + "_jieshu", num, true);
		},
		subSkill: {
			jieshu: {
				audio: "rezuilun",
				logAudio: () => ["rezuilun3.mp3", "rezuilun4.mp3"],
				charlotte: true,
				forced: true,
				trigger: { player: "phaseJieshuBegin" },
				intro: { content: "本回合因罪论摸了#张牌" },
				async content(event, trigger, player) {
					const draw = player.storage[event.name];
					let num = 0;
					let result;
					const cards = get.cards(3);
					await game.cardsGotoOrdering(cards);
					if (player.hasHistory("lose", evt => evt.type == "discard")) {
						num++;
					}
					if (!player.isMinHandcard()) {
						num++;
					}
					if (!player.getStat("damage")) {
						num++;
					}
					const bool1 = 3 - num >= draw;
					const bool2 = 3 - num <= draw;
					if (bool1) {
						let prompt = "罪论：将至少" + get.cnNumber(num) + "张牌置于牌堆顶";
						if (num < 3) {
							prompt += "并获得其余的牌";
						}
						const chooseToMove = player.chooseToMove(prompt, true);
						if (num < 3) {
							chooseToMove.set("list", [["牌堆顶", cards], ["获得"]]);
							chooseToMove.set("filterMove", (from, to, moved) => {
								if (to == 1 && moved[0].length <= get.event().num) {
									return false;
								}
								return true;
							});
							chooseToMove.set("filterOk", moved => {
								return moved[0].length >= get.event().num;
							});
						} else {
							chooseToMove.set("list", [["牌堆顶", cards]]);
						}
						chooseToMove.set("num", num);
						chooseToMove.set("processAI", list => {
							const check = card => {
								const player = get.player();
								const next = player.next;
								const att = get.attitude(player, next);
								const judge = next.getCards("j")[tops.length];
								if (judge) {
									return get.judge(judge)(card) * att;
								}
								return next.getUseValue(card) * att;
							};
							const cards = list[0][1].slice(0),
								tops = [];
							while (tops.length < get.event().num) {
								list.sort((a, b) => check(b) - check(a));
								tops.push(cards.shift());
							}
							return [tops, cards];
						});
						result = await chooseToMove.forResult();
						if (result?.bool && result.moved?.[0]?.length) {
							const list = result.moved[0];
							cards.removeArray(list);
							await game.cardsGotoPile(list.reverse(), "insert");
						}
						if (cards.length) {
							await player.gain({ cards, animate: "draw" });
						}
					} else {
						await player.viewCards("牌堆顶的三张牌", cards);
						await game.cardsGotoPile(cards.reverse(), "insert");
					}
					game.updateRoundNumber();
					if (bool2 && game.countPlayer() > 1) {
						result = await player
							.chooseTarget({
								prompt: "罪论：与一名其他角色各失去1点体力",
								forced: true,
								filterTarget: lib.filter.notMe,
								ai(target) {
									return get.effect(target, { name: "losehp" }, player, player);
								},
							})
							.forResult();
						if (result?.bool && result.targets?.length) {
							const target = result.targets[0];
							player.logSkill("rezuilun", [target], null, null, [get.rand(5, 6)]);
							await player.loseHp();
							await target.loseHp();
						}
					}
					//保留我的乘势吧，万一正式上线保留乘势了呢
					/*if (bool1 && bool2 && player.hasCards("hs", card => player.hasUseTarget(card, false, false))) {
						player.popup("乘势");
						player.logSkill("rezuilun", [target], null, null, [get.rand(7, 8)]);
						await player.chooseToUse({
							prompt: "罪论：你可使用一张无距离限制且不可被响应的牌",
							filterCard: function (card) {
								if (get.itemtype(card) != "card" || !["h", "s"].includes(get.position(card))) {
									return false;
								}
								return lib.filter.filterCard.apply(this, arguments);
							},
							filterTarget: function (card, player, target) {
								return lib.filter.targetEnabled.apply(this, arguments);
							},
							oncard: () => {
								get.event().directHit.addArray(game.players);
							},
						});
					}*/
				},
			},
		},
	},
	refuyin: {
		audio: 2,
		forced: true,
		trigger: { target: "useCardToTargeted" },
		usable: 1,
		filter(event, player) {
			if (event.player.countCards("h") < player.countCards("h")) {
				return false;
			}
			if (event.card.name != "sha" && event.card.name != "juedou") {
				return false;
			}
			return true;
		},
		async content(event, trigger, player) {
			trigger.getParent().excluded.add(player);
		},
		ai: {
			effect: {
				target(card, player, target) {
					let hs = player.getCards("h", i => i !== card && (!card.cards || !card.cards.includes(i))),
						num = player.getCardUsable("sha");
					if ((card.name !== "sha" && card.name !== "juedou") || hs.length < target.countCards("h")) {
						return 1;
					}
					if (typeof target.storage?.counttrigger?.refuyin == "number" && target.storage.counttrigger.refuyin > 0) {
						return 1;
					}
					if (card.name === "sha") {
						num--;
					}
					hs = hs.filter(i2 => {
						if (!player.canUse(i2, target)) {
							return false;
						}
						if (i2.name === "juedou") {
							return true;
						}
						if (num && i2.name === "sha") {
							num--;
							return true;
						}
						return false;
					});
					if (!hs.length) {
						return "zeroplayertarget";
					}
					num = 1 - 2 / 3 / hs.length;
					return [num, 0, num, 0];
				},
			},
		},
	},
};

export const translate = {
	re_zhugezhan: "界诸葛瞻",
	re_zhugezhan_prefix: "界",
	rezuilun: "罪论",
	rezuilun_info: `①准备阶段，你可摸0-3张牌。②本回合的结束阶段，你观看牌堆顶三张牌，若你达成条件数（1.手牌数为全场最少；2.本回合造成过伤害；3.本回合未弃置过牌）：不小于你本回合〖罪论①〗的摸牌数，你可获得至多达成条件数张牌并将剩余牌以任意顺序置于牌堆顶；不大于你本回合〖罪论①〗的摸牌数，你须与一名其他角色各失去1点体力。`,
	//${get.poptip("rule_chengshi")}：你可使用一张无距离限制且不可被响应的牌。
	refuyin: "父荫",
	refuyin_info: "锁定技，每回合限一次，你成为【杀】或【决斗】的目标后，若你的手牌数不大于该角色，此牌对你无效。",
	"#rezuilun1": "未历则遇事不达，早成恐难为重器。",
	"#rezuilun2": "恨吾智勇不足，美名徒取之于国。",
	"#rezuilun3": "幸能为国尽死，愚父子敢有荣焉。",
	"#rezuilun4": "如今力虽未逮，报国之心诚也！",
	"#rezuilun5": "回天无路，方知吾罪深也！",
	"#rezuilun6": "吾犹有一命，可赎戴罪之身！",
	"#rezuilun7": "今存亡系我，虽百险难折！",
	"#rezuilun8": "吾若死义尽忠，或可及父相所期。",
	"#refuyin1": "吾自知才不及父相，唯志不负国尔。",
	"#refuyin2": "百姓犹颂葛侯，吾更当竭力而为。",
	"#re_zhugezhan:die": "司政无才，司战无力，今，唯死义于国！",
};

export const rank = "b";

export const rarity = "rare";
