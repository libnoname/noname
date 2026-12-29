import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ren_jiangwei: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["renhuoluan", "renguxing"],
	},
};

export const skill = {
	//忍邓艾&姜维
	renhuoluan: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return game.hasPlayer(current => player.canCompare(current));
		},
		intro: {
			mark(dialog, storage, player) {
				if (!storage || get.itemtype(storage) != "cards") {
					return "未记录";
				}
				dialog.addText("当前〖惑乱〗记录牌");
				dialog.addSmall(storage);
			},
		},
		onremove: true,
		chooseButton: {
			dialog(event, player) {
				return ui.create.dialog("惑乱", "是否修改你拼点牌的点数？", "hidden");
			},
			chooseControl(event, player) {
				const list = Array.from(Array(13)).map((p, i) => i + 1);
				return [...list, "不修改", "cancel2"];
			},
			check() {
				return 12;
			},
			backup(result, player) {
				return {
					audio: "renhuoluan",
					number: result.control,
					filterTarget(card, player, target) {
						return player.canCompare(target);
					},
					selectTarget: [1, 2],
					multitarget: true,
					multiline: true,
					async content(event, trigger, player) {
						const num = get.info(event.name)?.number;
						if (typeof num == "number") {
							player
								.when("compare", false)
								.filter((evt, player) => {
									if (!evt.getParent(event.name, true)) {
										return false;
									}
									return [event.player, event.target].includes(player);
								})
								.assign({
									firstDo: true,
								})
								.step(async (event, trigger, player) => {
									for (const [role, ind] of [
										["player", 1],
										["target", 2],
									]) {
										const current = trigger[role];
										if (current == player) {
											player.logSkill("renhuoluan");
											game.log(current, "拼点牌点数视为", `#y${get.strNumber(num, true)}`);
											trigger[`num${ind}`] = num;
										}
									}
								})
								.finish();
						}
						const next = player
							.chooseToCompare(event.targets, card => {
								return get.number(card);
							})
							.setContent("chooseToCompareMeanwhile");

						const { player: card, num2 } = await next.forResult();
						const { targets, num1 } = next;
						player.markAuto("renhuoluan", card);
						let max = 0,
							min = 14,
							maxPlayer,
							minPlayer,
							players = [player, ...targets],
							nums = [num1, ...num2];
						for (let i = 0; i < nums.length; i++) {
							const num = nums[i];
							if (num >= max) {
								if (num == max) {
									maxPlayer = null;
								} else {
									max = num;
									maxPlayer = players[i];
								}
							}
							if (num <= min) {
								if (num == min) {
									minPlayer = null;
								} else {
									min = num;
									minPlayer = players[i];
								}
							}
						}
						if (minPlayer) {
							for (let target of players) {
								if (target == minPlayer || !minPlayer.isIn() || !target.isIn()) {
									continue;
								}
								const sha = new lib.element.VCard({ name: "sha", isCard: true });
								if (target.canUse(sha, minPlayer, false)) {
									await target.useCard(sha, minPlayer, false);
								}
							}
						}
						if (maxPlayer) {
							if (maxPlayer.isIn() && maxPlayer.hp > 0) {
								await maxPlayer.draw(maxPlayer.hp);
							}
						}
						if (minPlayer != player && maxPlayer != player) {
							if (player.getStat("skill")["renhuoluan"]) {
								delete player.getStat("skill")["renhuoluan"];
								game.log(player, "重置了", "#g【惑乱】");
							}
						}
					},
					ai1(card) {
						return 1;
					},
					ai2(target) {
						return -get.attitude(get.player(), target);
					},
				};
			},
			prompt(result, player) {
				const num = result.control;
				let str = `###${get.prompt("renhuoluan")}###与至多两名其他角色共同拼点`;
				if (typeof num == "number") {
					str += `且你的拼点牌点数视为${get.strNumber(num, true)}`;
				}
				return str;
			},
		},
		ai: {
			order: 7,
			result: {
				player: 1,
			},
		},
		subSkill: {
			backup: {},
		},
	},
	renguxing: {
		audio: 2,
		trigger: {
			player: "phaseBegin",
		},
		filter(event, player) {
			const num = game.roundNumber,
				cards = player.getStorage("renhuoluan");
			if (typeof num != "number" || num <= 0) {
				return false;
			}
			return cards && get.itemtype(cards) == "cards";
		},
		prompt2(event, player) {
			const num = Math.min(3, game.roundNumber),
				cards = player.getStorage("renhuoluan");
			let str = "从牌堆或弃牌堆中获得：";
			if (num >= 1) {
				str += get.translation(cards);
			}
			if (num >= 2) {
				const list = cards.map(card => `${get.translation(get.suit(card))}${get.translation(get.number(card))}`).toUniqued();
				str += `；点数花色组合为${list.join("、")}的所有牌`;
			}
			if (num >= 3) {
				const list = cards.map(card => get.translation(get.name(card))).toUniqued();
				str += `；牌名为${list.join("、")}的所有牌`;
			}
			return `${str}（同名牌至多获得五张）`;
		},
		check(event, player) {
			return game.roundNumber >= 3 || player.hp <= 1;
		},
		limited: true,
		skillAnimation: true,
		animationColor: "fire",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const num = Math.min(3, game.roundNumber),
				cardsx = player.getStorage("renhuoluan"),
				filter = [
					(cardx, card, cards) => {
						if (cards.includes(cardx) || cards.filter(cardxx => get.name(cardxx) == get.name(cardx)).length >= 5) {
							return false;
						}
						return cardx == card;
					},
					(cardx, card, cards) => {
						if (cards.includes(cardx) || cards.filter(cardxx => get.name(cardxx) == get.name(cardx)).length >= 5) {
							return false;
						}
						return get.number(cardx) == get.number(card) && get.suit(cardx) == get.suit(card);
					},
					(cardx, card, cards) => {
						if (cards.includes(cardx) || cards.filter(cardxx => get.name(cardxx) == get.name(cardx)).length >= 5) {
							return false;
						}
						return get.name(cardx) == get.name(card);
					},
				];
			let count = 0;
			const cards = [];
			while (count < num) {
				for (let card of cardsx) {
					while (true) {
						const cardx = get.cardPile(cardx => filter[count](cardx, card, cards), null, "bottom");
						if (cardx) {
							cards.push(cardx);
						} else {
							break;
						}
					}
				}
				count++;
			}
			if (cards.length) {
				await player.gain(cards, "gain2");
			}
		},
		ai: {
			combo: "renhuoluan",
		},
	},
};

export const translate = {
	ren_jiangwei: "忍姜维",
	ren_jiangwei_prefix: "忍",
	renhuoluan: "惑乱",
	renhuoluan_info: `出牌阶段限一次，你可以与至多两名其他角色${get.poptip("rule_gongtongpindian")}并记录你的拼点牌，你可将拼点牌更改为任意点数。点数唯一最小的角色视为被参与拼点的其余角色各使用一张【杀】，点数唯一最大的角色摸体力值张牌，若均不为你，你重置${get.poptip("renhuoluan")}。`,
	renguxing: "孤星",
	renguxing_info: `限定技，回合开始时，你可以依次执行前X项，从牌堆或弃牌堆中：1.获得${get.poptip("renhuoluan")}记录的牌；2.获得与${get.poptip("renhuoluan")}记录牌点数花色均相同的所有牌；3.获得与${get.poptip("renhuoluan")}记录牌牌名相同的牌。（X为游戏轮数，相同牌名的牌至多获得五张）。`,
};

export const characterTitle = {
	ren_jiangwei: "剑隐麟心",
};

export const rank = "a";

export const rarity = "epic";
