import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_iriya: {
		sex: "female",
		group: "key",
		hp: 3,
		skills: ["iriya_yinji", "iriya_haozhi"],
		names: "罗杰斯特|文斯卡娅",
	},
};

export const skill = {
	//伊莉雅
	iriya_yinji: {
		trigger: { player: "phaseUseBegin" },
		forced: true,
		filter(event, player) {
			return player.countCards("h") < 17;
		},
		async content(event, trigger, player) {
			await player.drawTo(17).set("gaintag", ["iriya_yinji_tag"]);
			player.addSkill("iriya_yinji_tag");
		},
		subSkill: {
			tag: {
				charlotte: true,
				mod: {
					cardEnabled(card) {
						if (get.itemtype(card) == "card") {
							if (card.hasGaintag("iriya_yinji_tag")) {
								return false;
							}
						} else if (card.isCard && card.cards) {
							if (card.cards.some(card => card.hasGaintag("iriya_yinji_tag"))) {
								return false;
							}
						}
					},
					aiValue(player, card, num) {
						if (get.itemtype(card) == "card" && card.hasGaintag("iriya_yinji_tag")) {
							return num / 10000;
						}
					},
					aiUseful(player, card, num) {
						if (get.itemtype(card) == "card" && card.hasGaintag("iriya_yinji_tag")) {
							return num / 10000;
						}
					},
				},
			},
		},
	},
	iriya_haozhi: {
		enable: "phaseUse",
		filterCard: true,
		selectCard: [2, Infinity],
		promptfunc: () => "出牌阶段，你可以按照斗地主牌型弃置至少两张牌，且其他角色可以依次对其进行一轮响应。最后一名进行响应的角色可以根据对应牌型执行对应效果。",
		position: "he",
		getType(cards, player) {
			let nums = cards
					.map(card => {
						let num = get.number(card, player);
						if (num <= 2) {
							return num + 13;
						}
						return num;
					})
					.sort((a, b) => a - b),
				len = nums.length;
			if (len == 1) {
				return ["单张", nums[0], 1];
			}
			if (len == 2) {
				return nums[1] == nums[0] ? ["对子", nums[0], 1] : null;
			}
			let map = {};
			for (let i = 0; i < len; i++) {
				let count = get.numOf(nums, nums[i]);
				if (!map[count]) {
					map[count] = [];
				}
				map[count].push(nums[i]);
				i += count - 1;
			}
			if (len == 3) {
				if (map[3]) {
					return ["三张", nums[0], 1];
				}
				return null;
			}
			if (map[len]) {
				return ["炸弹", nums[0], length];
			}
			if (map[1]) {
				if (map[1].length == len && len > 4) {
					for (let i = 0; i < map[1].length - 1; i++) {
						if (map[1][i + 1] - map[1][i] != 1) {
							return null;
						}
						if (map[1][i + 1] == 15) {
							return null;
						}
					}
					return ["单顺", nums[0], len];
				} else if (map[1].length == 2 && map[4] && len == 6) {
					return ["四带二", map[4][0], 1];
				} else if (map[3] && map[1].length == map[3].length && len == map[1].length * 4) {
					if (map[3].length == 1) {
						return ["三带一", map[3][0], 1];
					}
					for (let i = 0; i < map[3].length - 1; i++) {
						if (map[3][i + 1] - map[3][i] != 1) {
							return null;
						}
					}
					return ["单带飞机", map[3][0], map[3].length];
				}
				return null;
			}
			if (map[2]) {
				if (map[2].length * 2 == len && len > 5) {
					for (let i = 0; i < map[2].length - 1; i++) {
						if (map[2][i + 1] - map[2][i] != 1) {
							return null;
						}
						if (map[2][i + 1] == 15) {
							return null;
						}
					}
					return ["双顺", nums[0], len];
				} else if (map[4] && len == 6) {
					return ["四带二", map[4][0], 1];
				} else if (map[3] && map[2].length == map[3].length && len == map[2].length * 5) {
					if (map[3].length == 1) {
						return ["三带二", map[3][0], 1];
					}
					for (let i = 0; i < map[3].length - 1; i++) {
						if (map[3][i + 1] - map[3][i] != 1) {
							return null;
						}
						if (map[3][i + 1] == 15) {
							return null;
						}
					}
					return ["双带飞机", map[3][0], map[3].length];
				}
				return null;
			}
			if (map[3]) {
				if (map[3].length * 3 == len && len > 5) {
					for (let i = 0; i < map[3].length - 1; i++) {
						if (map[3][i + 1] - map[3][i] != 1) {
							return null;
						}
						if (map[3][i + 1] == 15) {
							return null;
						}
					}
					return ["三顺", nums[0], len];
				}
				return null;
			}
			return null;
		},
		filterOk() {
			return Array.isArray(lib.skill.iriya_haozhi.getType(ui.selected.cards, _status.event.player));
		},
		check(card) {
			let player = _status.event.player;
			//收益都一样 多一牌不如少一牌
			let types = ["炸弹", "三顺", "单顺", "双顺", "三张", "对子"];
			let getNum = function (card, player) {
					let num = get.number(card, player);
					if (num <= 2) {
						return num + 13;
					}
					return num;
				},
				hasEnemy = game.hasPlayer(current => get.attitude(player, current) < 0);
			//所有手牌
			let nums = player
				.getCards("he", function (card) {
					return lib.filter.cardDiscardable(card, player);
				})
				.map(card => getNum(card, player));
			let numu = ui.selected.cards.map(card => getNum(card, player));
			let num = getNum(card, player);
			if (!_status.event._iriya_haozhi_type) {
				for (const type of types) {
					switch (type) {
						case "炸弹":
							if (!hasEnemy) {
								break;
							}
							for (const i of nums) {
								if (get.numOf(nums, i) >= 4) {
									_status.event._iriya_haozhi_type = "炸弹";
									break;
								}
							}
							break;
						case "三顺":
							if (!hasEnemy) {
								break;
							}
							for (const i of nums) {
								if (i < 14 && get.numOf(nums, i) >= 3 && get.numOf(nums, i + 1) >= 3) {
									_status.event._iriya_haozhi_type = "三顺";
									break;
								}
							}
							break;
						case "双顺":
							if (!hasEnemy) {
								break;
							}
							for (const i of nums) {
								if (i < 13 && get.numOf(nums, i) >= 2) {
									for (let j = 1; j < 3; j++) {
										if (get.numOf(nums, i + j) < 2) {
											break;
										}
										if (j == 2) {
											_status.event._iriya_haozhi_type = "双顺";
										}
									}
								}
							}
							break;
						case "单顺":
							if (!hasEnemy) {
								break;
							}
							for (const i of nums) {
								if (i < 11) {
									for (let j = 1; j < 5; j++) {
										if (!nums.includes(i + j)) {
											break;
										}
										if (j == 4) {
											_status.event._iriya_haozhi_type = "单顺";
										}
									}
								}
							}
							break;
						case "三张":
							if (!hasEnemy) {
								break;
							}
							for (const i of nums) {
								if (get.numOf(nums, i) >= 3) {
									_status.event._iriya_haozhi_type = "三张";
									break;
								}
							}
							break;
						case "对子":
							for (const i of nums) {
								if (get.numOf(nums, i) >= 2) {
									_status.event._iriya_haozhi_type = "对子";
									break;
								}
							}
							break;
					}
					if (_status.event._iriya_haozhi_type) {
						break;
					}
				}
				if (!_status.event._iriya_haozhi_type) {
					_status.event._iriya_haozhi_type = "要不起";
				}
			}
			if (_status.event._iriya_haozhi_type == "要不起") {
				return 0;
			}
			//复用响应AI
			if (!ui.selected.cards.length) {
				let count = get.numOf(nums, num);
				switch (_status.event._iriya_haozhi_type) {
					case "炸弹":
						if (count >= 4) {
							return 15;
						}
						break;
					case "对子":
						if (
							count > 1 &&
							player.hasCard(cardx => {
								return cardx != card && getNum(cardx, player) == num && cardx.hasGaintag("iriya_yinji_tag");
							}, "he")
						) {
							return 4 - get.value(card);
						}
						break;
					case "三张":
						if (count > 2) {
							return 8 - get.value(card);
						}
						break;
					case "单顺":
						if (num > 10) {
							return 0;
						}
						for (let i = 1; i < 5; i++) {
							if (get.numOf(nums, num + i) < 1) {
								return 0;
							}
						}
						return 9 - get.value(card);
					case "双顺":
						if (count < 2 || num > 12) {
							return 0;
						}
						for (let i = 1; i < 3; i++) {
							if (get.numOf(nums, num + i) < 2) {
								return 0;
							}
						}
						return 9 - get.value(card);
					case "三顺":
						if (count < 3 || num > 13) {
							return 0;
						}
						for (let i = 1; i < 2; i++) {
							if (get.numOf(nums, num + i) < 2) {
								return 0;
							}
						}
						return 12 - get.value(card);
				}
				return 0;
			} else {
				switch (_status.event._iriya_haozhi_type) {
					case "炸弹":
						if (numu.length >= 4) {
							return 0;
						}
						if (num == numu[0]) {
							return 15;
						}
						return 0;
					case "对子":
						if (numu.length >= 2) {
							return 0;
						}
						if (num == numu[0]) {
							return 3 - get.value(card);
						}
						return 0;
					case "三张":
						if (numu.length >= 3) {
							return 0;
						}
						if (num == numu[0]) {
							return 9 - get.value(card);
						}
						return 0;
					case "单顺":
					case "双顺":
					case "三顺":
						let map = {
								单顺: [5, 0],
								双顺: [3, 1],
								三顺: [2, 2],
							},
							len = map[_status.event._iriya_haozhi_type][0],
							addNum = map[_status.event._iriya_haozhi_type][1];
						if (numu.length >= len) {
							return 0;
						}
						let numt = numu[numu.length - 1] + (numu.length % (1 + addNum) == 0 ? 1 : 0);
						if (num == numt) {
							return 10 + addNum - get.value(card);
						}
						return 0;
				}
			}
		},
		//响应AI
		respondAI(card) {
			if (!_status.event.goon) {
				return 0;
			}
			let type = _status.event.type,
				player = _status.event.player;
			let getNum = function (card, player) {
					let num = get.number(card, player);
					if (num <= 2) {
						return num + 13;
					}
					return num;
				},
				nums = player
					.getCards("he", function (card) {
						return lib.filter.cardDiscardable(card, player, "iriya_haozhi");
					})
					.map(card => getNum(card, player));
			let num = getNum(card, player);
			if (!ui.selected.cards.length) {
				let count = get.numOf(nums, num);
				if (count >= 4 && (type[0] != "炸弹" || num > type[1] || count > type[2])) {
					return 15;
				}
				switch (type[0]) {
					case "对子":
						if (count > 1 && num > type[1]) {
							return 8 - get.value(card);
						}
						break;
					case "三张":
					case "三带一":
					case "三带二":
						if (count > 2 && num > type[1]) {
							return 9 - get.value(card);
						}
						break;
					case "单顺":
						if (num <= type[1] || num > 15 - type[2]) {
							return 0;
						}
						for (let i = 1; i < type[2]; i++) {
							if (get.numOf(nums, num + i) < 1) {
								return 0;
							}
						}
						return 10 - get.value(card);
					case "双顺":
						if (num <= type[1] || count < 2 || num > 15 - type[2] / 2) {
							return 0;
						}
						for (let i = 1; i < type[2] / 2; i++) {
							if (get.numOf(nums, num + i) < 2) {
								return 0;
							}
						}
						return 11 - get.value(card);
					case "三顺":
					case "单带飞机":
					case "双带飞机":
						let size = 3 + ["三顺", "单带飞机", "双带飞机"].indexOf(type[0]);
						if (num <= type[1] || count < 3 || num > 15 - type[2] / size) {
							return 0;
						}
						for (let i = 1; i < type[2] / size; i++) {
							if (get.numOf(nums, num + i) < 2) {
								return 0;
							}
						}
						return 12 - get.value(card);
				}
				return 0;
			} else {
				let numu = ui.selected.cards.map(card => getNum(card, player));
				let numx = numu[0];
				if (num == numx) {
					let count = get.numOf(nums, numx);
					if (count >= 4 && (type[0] != "炸弹" || num > type[1] || count > type[2]) && numu.length < (type[0] == "炸弹" ? type[2] : 4)) {
						return 15;
					}
				}
				switch (type[0]) {
					case "对子":
						if (numu.length >= 2) {
							return 0;
						}
						if (num == numu[0]) {
							return 8 - get.value(card);
						}
						return 0;
					case "三张":
						if (numu.length >= 3) {
							return 0;
						}
						if (num == numu[0]) {
							return 9 - get.value(card);
						}
						return 0;
					case "三带一":
						if (numu.length == 3 || num == numu[0]) {
							return 9 - get.value(card);
						}
						return 0;
					case "三带二":
						if (numu.length >= 5) {
							return false;
						}
						if (numu.length == 3) {
							if (num == numu[0] || get.numOf(nums, num) < 2) {
								return 0;
							}
						} else if (numu.length == 4) {
							return num == numu[3] ? 9 - get.value(card) : 0;
						}
						if (num == numu[0]) {
							return 9 - get.value(card);
						}
						return 0;
					case "单顺":
					case "双顺":
					case "三顺":
						if (numu.length >= type[2]) {
							return 0;
						}
						let addNum = ["单顺", "双顺", "三顺"].indexOf(type[0]);
						let numt = numu[numu.length - 1] + (numu.length % (1 + addNum) == 0 ? 1 : 0);
						if (num == numt) {
							return 10 + addNum - get.value(card);
						}
						return 0;
					case "单带飞机":
						if (numu.length >= type[2]) {
							return 0;
						}
						let len = (type[2] / 4) * 3;
						if (numu.length < len) {
							let numt = numu[numu.length - 1] + (numu.length % 3 == 0 ? 1 : 0);
							if (num == numt) {
								return 12 - get.value(card);
							}
						} else {
							if (num >= numu[0] || num <= numu[len - 1]) {
								return 0;
							}
							return 12 - get.value(card);
						}
						return 0;
					case "双带飞机": {
						if (numu.length >= type[2]) {
							return 0;
						}
						let len = (type[2] / 5) * 3;
						if (numu.length < len) {
							let numt = numu[numu.length - 1] + (numu.length % 3 == 0 ? 1 : 0);
							if (num == numt) {
								return 12 - get.value(card);
							}
						} else {
							if ((numu.length - len) % 2 == 0) {
								if (numu.includes(num) || get.numOf(nums, num) < 2) {
									return 0;
								}
								return 12 - get.value(card);
							} else {
								return num == numu[numu.length - 1] ? 12 - get.value(card) : 0;
							}
						}
						return 0;
					}
				}
			}
		},
		async content(event, trigger, player) {
			const { cards } = event;
			const players = game.filterPlayer().sortBySeat(player.getNext());
			let current = player;
			let current_type = lib.skill.iriya_haozhi.getType(cards, player);
			let current_cards = cards.slice(0);
			let result;
			if (!current_type) {
				event.finish();
				return;
			}
			for (const target of players) {
				if ((target != player || current != player) && target.isIn() && target.countCards("h") >= Math.min(cards.length, 4)) {
					target.addTempSkill("iriya_haozhi_temp", {
						global: ["discardBefore", "chooseToDiscardEnd", "phaseAfter"],
					});
					const trans = get.translation(current);
					const getn = (card, player) => {
						const num = get.number(card, player);
						return num <= 2 ? num + 13 : num;
					};
					const sortedCards = [...current_cards].sort((a, b) => {
						const numa = getn(a, current);
						const numb = getn(b, current);
						if (numa != numb) return numa - numb;
						return lib.suit.indexOf(get.suit(a, current) - get.suit(b, current));
					});
					let cardsn = "";
					for (const i of sortedCards) {
						cardsn += "," + get.strNumber(get.number(i, current)) + get.translation(get.suit(i, current));
					}
					cardsn = cardsn.slice(1);
					const next = target.chooseToDiscard("是否响应" + trans + "的" + get.translation(current_type[0]) + "？", trans + "的牌组为" + cardsn + "。您此时可以点击“整理手牌”，将手牌按点数排序。", [2, Infinity], "he");
					next.set("type", current_type);
					next.set("filterOk", () => {
						const type = lib.skill.iriya_haozhi.getType(ui.selected.cards, _status.event.player);
						if (!type) return false;
						const ptype = _status.event.type;
						if (type[0] == "炸弹") {
							if (ptype[0] == "炸弹") {
								if (type[2] > ptype[2]) return true;
								return type[1] > ptype[1] && type[2] == ptype[2];
							}
							return true;
						}
						return type[0] == ptype[0] && type[2] == ptype[2] && type[1] > ptype[1];
					});
					next.set("goon", get.attitude(target, current) < 0);
					next.set("ai", lib.skill.iriya_haozhi.respondAI);
					result = await next.forResult();
					if (result.bool) {
						current = target;
						current_type = lib.skill.iriya_haozhi.getType(result.cards.slice(0), target);
						current_cards = result.cards.slice(0);
						if (!current_type) {
							event.finish();
							return;
						}
						current.addExpose(0.5);
					}
				}
			}
			if (!current.isIn()) return;
			const typeMap = {
				对子: 1,
				三张: 2,
				三带一: 2,
				三带二: 2,
				单顺: 3,
				双顺: 4,
				三顺: 5,
				单带飞机: 5,
				双带飞机: 5,
				炸弹: 6,
				四带二: 6,
			};
			const type = typeMap[current_type[0]] || 0;
			/*if(type==2){
				current.addSkill('iriya_haozhi_extra');
				current.addMark('iriya_haozhi_extra',1,false);
			}
			else */
			if (type > 0) {
				const next = game.createEvent("iriya_haozhi_effect", false);
				next.player = current;
				next.setContent(lib.skill.iriya_haozhi["content" + type]);
			}
		},
		async content1(event, trigger, player) {
			const result = await player
				.chooseTarget([1, 2], "是否令至多两名角色各摸一张牌？")
				.set("ai", target => {
					let att = get.attitude(_status.event.player, target);
					if (target.hasSkillTag("nogain")) att /= 10;
					return att;
				})
				.forResult();
			if (result.bool) {
				const targets = result.targets.sortBySeat();
				player.line(targets);
				game.asyncDraw(targets);
				game.delayex();
			}
		},
		async content2(event, trigger, player) {
			const result = await player
				.chooseTarget([1, 3], "是否弃置至多三名角色的各一张牌？", (card, player, target) => {
					return target != player && target.hasCard(card => lib.filter.canBeDiscarded(card, player, target), "he");
				})
				.set("ai", target => {
					return get.effect(target, { name: "guohe_copy2" }, _status.event.player, _status.event.player);
				})
				.forResult();
			if (result.bool) {
				const targets = result.targets.sortBySeat();
				player.line(targets, "green");
				for (const target of targets) {
					player.discardPlayerCard(target, true, "he");
				}
			}
			player.draw();
		},
		async content3(event, trigger, player) {
			let count = 0;
			let color = null;
			for (;;) {
				const next = player
					.chooseTarget("是否弃置一名其他角色的一张牌？", (card, player, target) => {
						return target != player && target.hasCard(card => lib.filter.canBeDiscarded(card, player, target), "he");
					})
					.set("ai", target => {
						return get.effect(target, { name: "guohe_copy2" }, _status.event.player, _status.event.player);
					});
				if (color) next.set("prompt2", "若你弃置的牌为" + get.translation(color) + "，则你可以重复此流程");
				const chooseResult = await next.forResult();
				if (!chooseResult.bool) break;
				const target = chooseResult.targets[0];
				player.line(target, "fire");
				const discardResult = await player.discardPlayerCard(target, true, "he").forResult();
				if (!discardResult.bool) break;
				count++;
				const cardColor = get.color(discardResult.cards[0], false);
				if (!color) {
					color = cardColor;
				} else if (cardColor !== color) {
					break;
				}
			}
			if (count > 0) player.draw(count);
		},
		async content4(event, trigger, player) {
			let count = 0;
			let color = null;
			for (;;) {
				const next = player
					.chooseTarget("是否获得一名其他角色的一张牌？", (card, player, target) => {
						return target != player && target.hasCard(card => lib.filter.canBeGained(card, player, target), "he");
					})
					.set("ai", target => {
						return get.effect(target, { name: "shunshou_copy2" }, _status.event.player, _status.event.player);
					});
				if (color) next.set("prompt2", "若你得到的牌为" + get.translation(color) + "，则你可以重复此流程");
				const chooseResult = await next.forResult();
				if (!chooseResult.bool) break;
				const target = chooseResult.targets[0];
				player.line(target, "fire");
				const gainResult = await player.gainPlayerCard(target, true, "he").forResult();
				if (!gainResult.bool) break;
				count++;
				const cardColor = get.color(gainResult.cards[0], false);
				if (!color) {
					color = cardColor;
				} else if (cardColor !== color) {
					break;
				}
			}
			if (count > 0) await player.recover(count);
		},
		async content5(event, trigger, player) {
			const result = await player
				.chooseTarget([1, 3], "是否令至多三名其他角色翻面？", lib.filter.notMe)
				.set("ai", target => {
					const att = get.attitude(_status.event.player, target);
					return target.isTurnedOver() ? 10 * att : -6 * att;
				})
				.forResult();
			if (!result.bool) return;
			const targets = result.targets.sortBySeat();
			player.line(targets, "thunder");
			for (const target of targets) {
				target.turnOver();
			}
			const result2 = await player
				.chooseTarget("是否对一名目标角色造成1点火属性伤害？", (card, player, target) => {
					return targets.includes(target);
				})
				.set("ai", target => {
					return get.damageEffect(target, _status.event.player, _status.event.player, "fire");
				})
				.forResult();
			if (result2.bool) {
				const target = result2.targets[0];
				player.line(target, "fire");
				target.damage("fire");
			}
		},
		async content6(event, trigger, player) {
			const result = await player
				.chooseTarget("是否对一名其他角色进行核打击？", "你对该角色造成2点雷属性伤害，然后该角色翻面，弃置装备区内的所有牌和四张手牌。", lib.filter.notMe)
				.set("ai", target => {
					const att = get.attitude(_status.event.player, target);
					return target.isTurnedOver() ? -6 * att * Math.sqrt(2 + target.countCards("he")) : -att * Math.sqrt(2 + target.countCards("he"));
				})
				.forResult();
			if (!result.bool) {
				event.finish();
				return;
			}
			const target = result.targets[0];
			player.line(target, "thunder");
			target.damage("thunder", 2);
			target.turnOver();
			const eNum = target.countCards("e");
			if (eNum > 0) {
				await target.chooseToDiscard("e", true, eNum);
			}
			const hNum = target.countCards("h");
			if (hNum > 0) {
				await target.chooseToDiscard("h", true, Math.min(4, hNum));
			}
		},
		ai: {
			sortCardByNum: true,
			order: 13,
			result: {
				player: 1,
			},
		},
		subSkill: {
			extra: {
				charlotte: true,
				mod: {
					targetInRange: () => true,
					cardUsable: () => Infinity,
				},
				trigger: { player: "useCard2" },
				forced: true,
				onremove: true,
				async content(event, trigger, player) {
					const num = player.countMark("iriya_haozhi_extra");
					player.removeSkill("iriya_haozhi_extra");
					const card = trigger.card;
					if (trigger.addCount !== false) {
						trigger.addCount = false;
						const stat = player.getStat().card;
						if (stat[card.name] && stat[card.name] > 0) {
							stat[card.name]--;
						}
					}
					const info = get.info(card);
					if (info.allowMultiple == false) {
						event.finish();
						return;
					}
					if (!trigger.targets || info.multitarget) {
						return;
					}
					if (!game.hasPlayer(current => !trigger.targets.includes(current) && lib.filter.targetEnabled2(card, player, current))) {
						return;
					}
					const prompt2 = "为" + get.translation(card) + "增加" + (num > 1 ? "至多" : "") + get.cnNumber(num) + "个目标";
					const result = await player
						.chooseTarget(get.prompt("iriya_haozhi_extra"), [1, num], (card, player, target) => {
							return !_status.event.targets.includes(target) && lib.filter.targetEnabled2(_status.event.card, player, target);
						})
						.set("prompt2", prompt2)
						.set("ai", target => {
							return get.effect(target, trigger.card, _status.event.player, _status.event.player);
						})
						.set("card", trigger.card)
						.set("targets", trigger.targets)
						.forResult();
					if (result.bool) {
						if (!event.isMine() && !event.isOnline()) {
							game.delayx();
						}
						player.logSkill("iriya_haozhi_extra", result.targets);
						trigger.targets.addArray(result.targets);
					}
				},
				intro: {
					content: "使用下一张牌无距离和次数限制，且可以增加#个目标",
				},
			},
			temp: {
				ai: { sortCardByNum: true },
				charlotte: true,
			},
		},
	},
};

export const translate = {
	key_iriya: "喵呜·喵呼",
	key_iriya_ab: "喵呜喵呼",
	iriya_yinji: "殷极",
	iriya_yinji_info: "锁定技，出牌阶段开始时，你将手牌摸至十七张。你不能直接使用以此法得到的牌。",
	iriya_haozhi: "豪掷",
	iriya_haozhi_info: "出牌阶段，你可以按照斗地主牌型弃置至少两张牌，且其他角色可以依次对其进行一轮响应。最后一名进行响应的角色可以根据对应牌型执行对应效果。" + "对子：其可以令至多两名角色各摸一张牌。" + "三带：其可以弃置至多三名其他角色的各一张牌，然后摸一张牌。" + "单顺：其可以弃置一名其他角色的一张牌。若其未以此法弃置过颜色相同的牌，则其可以重复此流程。然后其摸等量的牌。" + "双顺：其可以获得一名其他角色的一张牌。若其未以此法获得过颜色相同的牌，则其可以重复此流程。然后其回复等量的体力。" + "三顺/飞机：其可以令至多3名其他角色翻面，然后对其中一名角色造成1点火属性伤害。" + "炸弹/四带二：其可以对一名角色造成2点雷属性伤害，然后目标角色翻面，弃置装备区的所有牌和四张手牌。",
};

export const rank = "s";

export const rarity = "epic";
