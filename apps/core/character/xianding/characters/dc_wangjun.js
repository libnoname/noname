import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_wangjun: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["dctongye", "dcchangqu"],
		groupBorder: "jin",
	},
};

export const skill = {
	//新服灭霸
	dctongye: {
		audio: 2,
		trigger: {
			global: ["phaseBefore", "dieAfter"],
			player: "enterGame",
		},
		forced: true,
		filter(event, player) {
			if (game.countGroup() > 4) {
				return false;
			}
			if (event.name === "die") {
				return true;
			}
			return event.name !== "phase" || game.phaseNumber === 0;
		},
		async content(event, trigger, player) {
			player.removeSkill("dctongye_buff");
			player.addSkill("dctongye_buff");
			const num = game.countGroup();
			if (num <= 4) {
				player.addMark("dctongye_handcard", 3, false);
				game.log(player, "手牌上限", "#y+3");
				if (4 - num > 0) {
					player.addMark("dctongye_draw", 4 - num, false);
					game.log(player, "摸牌阶段额定摸牌数", `#y+${parseFloat(4 - num)}`);
				}
			}
			if (num <= 3) {
				player.addMark("dctongye_range", 3, false);
				game.log(player, "攻击范围", "#y+3");
			}
			if (num <= 2) {
				player.addMark("dctongye_sha", 3, false);
				game.log(player, "使用杀的次数上限", "#y+3");
			}
			if (num <= 1) {
				await player.recover(3);
			}
		},
		subSkill: {
			buff: {
				audio: "dctongye",
				trigger: { player: "phaseDrawBegin2" },
				forced: true,
				filter(event, player) {
					if (!player.hasMark("dctongye_draw")) {
						return false;
					}
					return !event.numFixed;
				},
				async content(event, trigger, player) {
					trigger.num += player.countMark("dctongye_draw");
				},
				charlotte: true,
				onremove: ["dctongye_handcard", "dctongye_range", "dctongye_sha", "dctongye_draw"],
				mark: true,
				marktext: "统",
				intro: {
					content(storage, player) {
						let str = "";
						const hand = player.countMark("dctongye_handcard");
						const range = player.countMark("dctongye_range");
						const sha = player.countMark("dctongye_sha");
						const draw = player.countMark("dctongye_draw");
						if (hand > 0) {
							str += `<li>手牌上限+${hand}；`;
						}
						if (range > 0) {
							str += `<li>攻击范围+${range}；`;
						}
						if (sha > 0) {
							str += `<li>使用【杀】的次数上限+${sha}；`;
						}
						if (draw > 0) {
							str += `<li>摸牌阶段额定摸牌数+${draw}。`;
						}
						str = `${str.slice(0, -1)}。`;
						return str;
					},
				},
				mod: {
					maxHandcard(player, num) {
						return num + player.countMark("dctongye_handcard");
					},
					attackRange(player, num) {
						return num + player.countMark("dctongye_range");
					},
					cardUsable(card, player, num) {
						if (card.name === "sha") {
							return num + player.countMark("dctongye_sha");
						}
					},
				},
				ai: {
					threaten: 2.6,
				},
			},
		},
	},
	dcmianyao: {
		audio: 2,
		trigger: {
			player: "phaseDrawEnd",
		},
		filter(event, player) {
			return player.hasCards("h");
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCard({
					position: "h",
					prompt: get.prompt(event.skill),
					prompt2: "展示点数最小的一张牌并随机插入牌堆中，然后于回合结束时摸此牌点数张牌。",
					filterCard: (card, player) => {
						const num = get.number(card, player);
						return !player.hasCard(card2 => card !== card2 && get.number(card2, player) < num);
					},
					ai: card => {
						const value = player.getUseValue(card, null, true);
						if (value > 5 && get.number(card) <= 2) {
							return 0;
						}
						return 1 + 1 / Math.max(0.1, value);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const card = event.cards[0];
			event.card = card;
			await player.showCards([card], `${get.translation(player)}发动了【免徭】`);
			player.$throw(1, 1000);
			const loseEvent = player.lose({
				cards: [card],
				position: ui.cardPile,
			});
			loseEvent.insert_index = () => ui.cardPile.childNodes[get.rand(0, ui.cardPile.childNodes.length - 1)];
			player.addTempSkill("dcmianyao_draw");
			const num = get.number(card);
			if (num > 0) {
				player.addMark("dcmianyao_draw", num, false);
			}
			await loseEvent;
		},
		subSkill: {
			draw: {
				audio: "dcmianyao",
				trigger: {
					player: "phaseEnd",
				},
				filter(event, player) {
					return player.hasMark("dcmianyao_draw");
				},
				forced: true,
				charlotte: true,
				onremove: true,
				async content(event, trigger, player) {
					await player.draw(player.countMark("dcmianyao_draw"));
				},
			},
		},
	},
	dcchangqu: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		selectTarget() {
			return [1, game.countPlayer() - 1];
		},
		complexSelect: true,
		complexTarget: true,
		multitarget: true,
		multiline: true,
		filterTarget(card, player, target) {
			if (player === target) {
				return false;
			}
			const next = player.getNext();
			const previous = player.getPrevious();
			const selected = ui.selected.targets;
			if (!selected.includes(next) && !selected.includes(previous)) {
				return target === next || target === previous;
			}
			for (const current of selected) {
				if (current.getNext() === target || current.getPrevious() === target) {
					return true;
				}
			}
			return false;
		},
		async contentBefore(event, trigger, player) {
			event.getParent()._dcchangqu_targets = event.targets.slice();
		},
		async content(event, trigger, player) {
			const targets = event.getParent()._dcchangqu_targets;
			const firstTarget = targets[0];
			firstTarget.addMark("dcchangqu_warship");
			firstTarget.addMark("dcchangqu_warshipx", 1, false);
			let count = 0;
			await game.delayx();
			while (targets.length) {
				const target = targets.shift();
				if (!target.hasMark("dcchangqu_warshipx")) {
					break;
				}
				const num = Math.max(1, count);
				const nextPlayer = targets.find(current => current.isIn());
				const prompt2 = `是否交给${get.translation(player)}${get.cnNumber(num)}张手牌？${nextPlayer ? `若如此做，将“战舰”移动给${get.translation(nextPlayer)}，` : "，"}否则你下次受到的属性伤害值+${num}`;
				const getEffect = (target, source, num) => {
					const natures = ["fire", "thunder", "ice"];
					return natures.map(nature => (get.damageEffect(target, target, source, nature) * Math.sqrt(num)) / Math.min(1.5, 1 + target.countCards("h"))).reduce((sum, effect) => sum + effect, 0) / natures.length;
				};
				const effect = getEffect(player, player, num);
				const take = targets.some((current, index) => getEffect(current, player, num + index + 1) < effect);
				const attitude = get.attitude(target, player);
				const result = await target
					.chooseCard({
						prompt: `${get.translation(player)}对你发动了【长驱】`,
						prompt2,
						selectCard: num,
						ai: card => {
							if (attitude > 0) {
								return 15 - get.value(card);
							}
							if (take) {
								return 0;
							}
							return 8.2 - 0.8 * Math.min(5, target.hp + target.hujia) - get.value(card);
						},
					})
					.forResult();
				if (!result.bool) {
					target.addSkill("dcchangqu_add");
					target.addMark("dcchangqu_add", num, false);
					await target.link(true);
					break;
				}

				await target.give(result.cards, player);
				count++;
				const nextTarget = targets.find(current => current.isIn());
				if (nextTarget) {
					target.line(nextTarget);
					nextTarget.addMark("dcchangqu_warship", target.countMark("dcchangqu_warship"));
					nextTarget.addMark("dcchangqu_warshipx", target.countMark("dcchangqu_warshipx"), false);
				}
				target.removeMark("dcchangqu_warship", target.countMark("dcchangqu_warship"));
				target.removeMark("dcchangqu_warshipx", target.countMark("dcchangqu_warshipx"), false);
				if (!nextTarget) {
					break;
				}
				await game.delayx();
			}

			for (const current of game.players.concat(game.dead)) {
				delete current.storage.dcchangqu_warshipx;
			}
		},
		ai: {
			order: 10,
			expose: 0.05,
			result: {
				target(player, target) {
					let targets = game.filterPlayer(current => current !== player);
					targets.sortBySeat(player);
					const reversedTargets = targets.slice().reverse();
					let sum = 0;
					let maxSum = -Infinity;
					let maxIndex = -1;
					let reversedMaxSum = -Infinity;
					let reversedMaxIndex = -1;
					for (const [index, current] of targets.entries()) {
						const attitude = -get.attitude(player, current) - 0.1;
						const value = (Math.sqrt(index + 1) * attitude) / (0.01 + Math.max(3, current.countCards("h") / 2));
						sum += value;
						if (sum > maxSum) {
							maxSum = sum;
							maxIndex = index;
						}
					}
					sum = 0;
					for (const [index] of reversedTargets.entries()) {
						const current = targets[index];
						const attitude = -get.attitude(player, current) - 0.1;
						const value = (Math.sqrt(index + 1) * attitude) / (0.01 + Math.max(3, current.countCards("h") / 2));
						sum += value;
						if (sum > reversedMaxSum) {
							reversedMaxSum = sum;
							reversedMaxIndex = index;
						}
					}
					if (maxSum < reversedMaxSum) {
						targets = reversedTargets;
						maxIndex = reversedMaxIndex;
					}
					if (ui.selected.targets.length > maxIndex) {
						return -100 * get.sgnAttitude(player, target);
					}
					if (target === targets[ui.selected.targets.length]) {
						return get.sgnAttitude(player, target);
					}
					return 0;
				},
			},
		},
		subSkill: {
			warship: {
				marktext: "舰",
				intro: {
					name: "战舰",
					name2: "战舰",
					content: "这里停了&艘战舰！不过啥用没有。",
				},
			},
			add: {
				trigger: {
					player: "damageBegin3",
				},
				filter(event, player) {
					return event.hasNature() && player.hasMark("dcchangqu_add");
				},
				forced: true,
				onremove: true,
				charlotte: true,
				async content(event, trigger, player) {
					trigger.num += player.countMark("dcchangqu_add");
					player.removeSkill("dcchangqu_add");
				},
				marktext: "驱",
				intro: {
					content: "下次受到的属性伤害+#",
				},
				ai: {
					effect: {
						target(card, player, target) {
							if (game.hasNature(card)) {
								return 1 + target.countMark("dcchangqu_add");
							}
						},
					},
				},
			},
		},
	},
};

export const translate = {
	dc_wangjun: "王濬",
	dcmianyao: "免徭",
	dcmianyao_info: "摸牌阶段结束时，你可以展示手牌中点数最小的一张牌并将此牌随机插入牌堆中。然后你于此回合结束时摸等同于此牌点数的牌。",
	dcchangqu: "长驱",
	dcchangqu_info: `出牌阶段限一次。你可以从你的上家或下家开始选择任意名座位连续的其他角色，且起点角色获得“战舰”标记。这些角色按照你选择的顺序依次执行：{若其有本次获得的“战舰”，其选择一项：1.交给你X张手牌，然后将“战舰”移动给你选择的下一名目标角色；2.令其下次受到的属性伤害值+X，然后横置（X为本次${get.poptip("dcchangqu")}中选项一被选择过的次数且至少为1）。}。`,
	dctongye: "统业",
	dctongye_info: `锁定技，游戏开始时或一名角色死亡后，若X≤4，则你重置因${get.poptip("dctongye")}获得的效果，然后根据X值获得对应效果：≤4，你的手牌上限+3；≤3，你的攻击范围+3，摸牌阶段额定摸牌数+4-X；≤2，你使用【杀】的次数上限+3；≤1，你回复3点体力。（X为场上势力数）`,
	"#dctongye1": "白首全金瓯，著风流于春秋。",
	"#dctongye2": "长戈斩王气，统大业于四海。",
	"#dcchangqu1": "布横江之铁索，徒自缚耳。",
	"#dcchangqu2": "艨艟击浪，可下千里江陵。",
	"#dc_wangjun:die": "未蹈曹刘覆辙，险遭士载之厄……",
};

export const characterTitle = {
	dc_wangjun: "遏浪飞艨",
};

export const rank = "b";

export const rarity = "rare";
