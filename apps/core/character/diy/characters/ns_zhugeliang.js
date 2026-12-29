import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ns_zhugeliang: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["nsguanxing", "kongcheng", "nsyunxing"],
		names: "诸葛|亮",
		clans: ["琅琊诸葛氏"],
	},
};

export const skill = {
	nsyunxing: {
		trigger: { global: "dieAfter" },
		forced: true,
		check(event, player) {
			return event.player.group == "wei" || (event.player.group == "wu" && player.hp == 1);
		},
		filter(event, player) {
			return ["wei", "shu", "wu", "qun"].includes(event.player.group);
		},
		async content(event, trigger, player) {
			let result;

			switch (trigger.player.group) {
				case "wei": {
					await player.draw();
					break;
				}
				case "shu": {
					await player.loseHp();
					break;
				}
				case "wu": {
					await player.recover();
					break;
				}
				case "qun": {
					const phaseUseEvt = event.getParent("phaseUse");
					if (phaseUseEvt && phaseUseEvt.name == "phaseUse") {
						phaseUseEvt.skipped = true;
					}
					const phaseEvt = event.getParent("phase");
					if (phaseEvt && phaseEvt.name == "phase") {
						phaseEvt.finish();
					}
					break;
				}
			}

			if (
				trigger.player.group != "wei" ||
				!game.hasPlayer(function (current) {
					return current.countCards("h");
				})
			) {
				return;
			}

			result = await player
				.chooseTarget("弃置一名角色的一张手牌", true, function (card, player, target) {
					return target.countCards("h");
				})
				.set("ai", function (target) {
					if (target.hasSkillTag("noh")) {
						return 0;
					}
					return -get.attitude(_status.event.player, target);
				})
				.forResult();

			if (result.bool) {
				const target = result.targets[0];
				await player.discardPlayerCard(target, true, "h");
				player.line(target, "green");
			}
		},
		group: "nsyunxing_self",
		subSkill: {
			self: {
				trigger: { player: "dieBegin" },
				direct: true,
				async content(event, trigger, player) {
					let result;
					// step 0
					result = await player
						.chooseTarget(get.prompt("nsyunxing"), (card, _player, target) => {
							return target != player;
						})
						.set("prompt2", "令一名其他角色翻面")
						.set("ai", target => {
							const att = get.attitude(_status.event.player, target);
							if (target.isTurnedOver()) {
								if (att > 2) {
									return att * 2;
								} else {
									return att;
								}
							} else {
								return -att;
							}
						})
						.forResult();

					// step 1
					if (result.bool) {
						player.logSkill("nsyunxing", result.targets);
						await result.targets[0].turnOver();
					}
				},
			},
		},
	},
	nsguanxing: {
		trigger: { player: "phaseBegin" },
		forced: true,
		filter(event, player) {
			return player.hp > 0;
		},
		async content(event, trigger, player) {
			let result;

			const cards = get.cards(game.countPlayer());
			const chosen = [];
			let num = player.hp;

			while (num > 0) {
				const judgeCards = player.getCards("j");
				let pos = 0;
				let choiceIndex = -1;

				const getVal = (card, position) => {
					if (judgeCards[position]) {
						return get.judge(judgeCards[position])(card);
					}
					return get.value(card);
				};

				const limit = Math.min(cards.length, judgeCards.length + 2);
				for (const [posIndex] of cards.slice(0, limit).entries()) {
					pos = posIndex;
					let max = getVal(cards[posIndex], posIndex);
					choiceIndex = -1;

					for (const [jIndex, currentCard] of cards.entries()) {
						if (jIndex <= posIndex) {
							continue;
						}
						const current = getVal(currentCard, posIndex);
						if (current > max) {
							choiceIndex = jIndex;
							max = current;
						}
					}

					if (choiceIndex !== -1) {
						break;
					}
				}

				result = await player
					.chooseCardButton(`观星：选择要移动的牌（还能移动${num}张）`, cards)
					.set("filterButton", button => {
						return !_status.event.chosen.includes(button.link);
					})
					.set("chosen", chosen)
					.set("ai", button => {
						return button.link == _status.event.choice ? 1 : 0;
					})
					.set("choice", cards[choiceIndex])
					.forResult();

				if (!result.bool) {
					break;
				}

				const card = result.links[0];
				chosen.push(card);
				cards.remove(card);

				result = await player
					.chooseControl(() => {
						return _status.event.controlai;
					})
					.set("controlai", pos || 0)
					.set("sortcard", cards.slice())
					.set("tosort", card)
					.forResult();

				if (typeof result.index !== "number") {
					break;
				}

				if (result.index > cards.length) {
					ui.cardPile.appendChild(card);
				} else {
					cards.splice(result.index, 0, card);
				}
				num--;
			}

			while (cards.length) {
				ui.cardPile.insertBefore(cards.pop(), ui.cardPile.firstChild);
			}

			const judgeCards = player.getCards("j");
			if (judgeCards.length === 1) {
				if (get.judge(judgeCards[0])(ui.cardPile.firstChild) < 0) {
					player.addTempSkill("guanxing_fail");
				}
			}
		},
		ai: {
			guanxing: true,
		},
	},
};

export const translate = {
	ns_zhugeliang: "诸葛亮",
	nsyunxing: "陨星",
	nsyunxing_info: "锁定技，当场上一名角色死亡，若为蜀，你失去1点体力；若为吴，你回复1点体力；若为魏，你摸一张牌并弃置一名角色的手牌；若为群，你强制结束当前回合；若为你，你可以使一名角色翻面。",
	nsguanxing: "观星",
	nsguanxing_info: "锁定技，准备阶段，你观看牌堆的X张牌(X为场上存活人数)并且任意移动Y张牌(Y为你当前体力值)。",
};

export const characterTitle = {
	ns_zhugeliang: "#p死不死什么的",
};

export const rank = "bp";

export const rarity = "rare";
