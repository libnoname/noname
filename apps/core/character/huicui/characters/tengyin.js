import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tengyin: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["chenjian", "xixiu"],
	},
};

export const skill = {
	//滕胤
	chenjian: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		prompt2(event, player) {
			return "亮出牌堆顶的" + get.cnNumber(3 + player.countMark("chenjian")) + "张牌，然后执行以下一至两项：⒈弃置一张牌，然后令一名角色获得与你弃置牌花色相同的牌。⒉使用其中剩余的一张牌。若你执行了所有选项，则你获得一枚“陈见”并重铸所有手牌";
		},
		async content(event, trigger, player) {
			const cards = get.cards(3 + player.countMark("chenjian"));
			event.cards = cards;
			await player.showCards(cards, get.translation(player) + "发动了【陈见】");

			const list = [];
			if (
				player.countCards("he", i => {
					return lib.filter.cardDiscardable(i, player, "chenjian");
				})
			) {
				list.push("选项一");
			}
			if (
				event.cards.some(i => {
					return player.hasUseTarget(i);
				})
			) {
				list.push("选项二");
			}

			let control;
			if (list.length === 1) {
				control = list[0];
			} else if (list.length > 1) {
				const result = await player
					.chooseControl(list)
					.set("choiceList", ["弃置一张牌，然后令一名角色获得与你弃置牌花色相同的牌", "使用" + get.translation(event.cards) + "中的一张牌"])
					.set("prompt", "陈见：请选择一项")
					.set("ai", () => {
						let player = _status.event.player,
							cards = _status.event.getParent().cards;
						if (
							cards.some(i => {
								return player.getUseValue(i) > 0;
							})
						) {
							return "选项二";
						}
						return "选项一";
					})
					.forResult();
				control = result.control;
			} else {
				return;
			}

			let goon = 0;
			const choosed = control;
			if (choosed === "cancel2") {
				return;
			}

			let step = choosed === "选项二" ? 6 : 3;
			let shouldEnd = false;
			while (true) {
				if (step === 3) {
					if (
						player.countCards("he", i => {
							return lib.filter.cardDiscardable(i, player, "chenjian");
						})
					) {
						const result = await player
							.chooseToDiscard("he", !goon)
							.set("ai", function (card) {
								let evt = _status.event.getParent(),
									val = goon && evt.player.countMark("chenjian") < 2 ? 0 : -get.value(card),
									suit = get.suit(card);
								for (let i of evt.cards) {
									if (get.suit(i, false) == suit) {
										val += get.value(i, "raw");
									}
								}
								return val;
							})
							.set("prompt", "陈见：" + (goon ? "是否" : "请") + "弃置一张牌，然后令一名角色获得" + get.translation(event.cards) + "中花色与之相同的牌" + (goon ? "？" : ""))
							.forResult();
						if (!result.bool) {
							return;
						}

						goon++;
						const suit = get.suit(result.cards[0], player);
						const cards2 = event.cards.filter(function (i) {
							return get.suit(i, false) == suit;
						});
						if (cards2.length) {
							const targetResult = await player
								.chooseTarget(true, "选择一名角色获得" + get.translation(cards2))
								.set("ai", function (target) {
									let att = get.attitude(_status.event.player, target);
									if (att > 0) {
										return att + Math.max(0, 5 - target.countCards("h"));
									}
									return att;
								})
								.forResult();
							if (targetResult.bool) {
								const target = targetResult.targets[0];
								player.line(target, "green");
								await target.gain(cards2, "gain2");
								event.cards.removeArray(cards2);
							}
							if (choosed === "选项二") {
								shouldEnd = true;
								break;
							}
							step = 6;
							continue;
						}
						if (choosed === "选项一") {
							step = 6;
							continue;
						}
						shouldEnd = true;
						break;
					}
					if (choosed === "选项一") {
						step = 6;
						continue;
					}
					return;
				}

				const cards2 = cards.filter(function (i) {
					return player.hasUseTarget(i);
				});
				if (cards2.length) {
					const result = await player
						.chooseButton(["陈见：" + (goon ? "是否" : "请") + "使用其中一张牌" + (goon ? "？" : ""), cards2], !goon)
						.set("ai", function (button) {
							return player.getUseValue(button.link);
						})
						.forResult();
					if (!result.bool) {
						return;
					}

					await player.chooseUseTarget(true, result.links[0], false);
					event.cards.removeArray(result.links);
					goon += 2;
					if (choosed === "选项二") {
						step = 3;
						continue;
					}
					shouldEnd = true;
					break;
				}

				if (choosed === "选项二") {
					step = 3;
					continue;
				}
				return;
			}

			if (shouldEnd && goon > 2) {
				if (player.countMark("chenjian") < 2) {
					player.addMark("chenjian", 1, false);
				}
				await player.recast(player.getCards("h", lib.filter.cardRecastable));
			}
		},
		marktext: "见",
		intro: { content: "展示牌数量+#" },
	},
	xixiu: {
		mod: {
			canBeDiscarded(card, player, target) {
				if (player != target && get.position(card) == "e" && target.countCards("e") == 1) {
					return false;
				}
			},
		},
		audio: 2,
		trigger: { target: "useCardToTargeted" },
		forced: true,
		filter(event, player) {
			if (player == event.player || !player.countCards("e")) {
				return false;
			}
			var suit = get.suit(event.card, false);
			if (suit == "none") {
				return false;
			}
			return player.hasCard(function (card) {
				return get.suit(card, player) == suit;
			}, "e");
		},
		async content(event, trigger, player) {
			player.draw();
		},
		ai: {
			effect: {
				target_use(card, player, target) {
					if (typeof card == "object" && player != target) {
						var suit = get.suit(card);
						if (suit == "none") {
							return;
						}
						if (
							player.hasCard(function (card) {
								return get.suit(card, player) == suit;
							}, "e")
						) {
							return [1, 0.08];
						}
					}
				},
			},
		},
	},
};

export const translate = {
	tengyin: "滕胤",
	chenjian: "陈见",
	chenjian_info: "准备阶段，你可亮出牌堆顶的3+X张牌（X为你“陈见”标记的数量且至多为2），然后执行以下一至两项：⒈弃置一张牌，然后令一名角色获得与你弃置牌花色相同的牌。⒉使用其中剩余的一张牌。若你执行了所有选项，则你获得一枚“陈见”并重铸所有手牌。",
	xixiu: "皙秀",
	xixiu_info: "锁定技。①当你成为其他角色使用牌的目标时，若你的装备区内有和此牌花色相同的牌，则你摸一张牌。②若你装备区内的牌数为1，则其他角色不能弃置你装备区内的牌。",
	"#chenjian1": "国有其弊，上书当陈。",
	"#chenjian2": "食君之禄，怎可默言。",
	"#xixiu1": "君子如玉，德形皓白。",
	"#xixiu2": "木秀于身，芬芳自如。",
	"#tengyin:die": "臣好洁，不堪与之合污！",
};

export const characterTitle = {
	tengyin: "厉操遵蹈",
};

export const characterIntro = {
	tengyin: "滕胤（？－256年），字承嗣，三国时期吴国重臣，北海郡剧县（今山东省昌乐县）人。滕胤仪表堂堂，少时有节操，后娶公主为妻。孙权称王后，滕胤被封都亭侯。其后历任丹杨太守、吴郡太守、会稽太守。孙亮继位后，出任太常、卫将军。诸葛恪被杀后，群臣推举滕胤为司徒，但遭权臣孙峻党羽所阻挠，滕胤也有意避嫌，最终只晋爵高密侯。孙峻死后，由其堂弟孙綝执政。滕胤的连襟、骠骑将军吕据联系北伐前线诸将推举滕胤为相，希望分割孙綝权力，但并未成功，滕胤被改任大司马，镇守武昌。不久，滕胤与吕据密谋推翻孙綝，因计划泄露而被杀，惨遭灭族。孙綝被杀后，景帝孙休为滕胤平反。",
};

export const rank = "bp";

export const rarity = "epic";
