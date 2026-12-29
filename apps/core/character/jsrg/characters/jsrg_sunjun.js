import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_sunjun: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["jsrgyaoyan", "jsrgbazheng"],
	},
};

export const skill = {
	//孙峻
	jsrgyaoyan: {
		trigger: { player: "phaseZhunbeiBegin" },
		multiline: true,
		multitarget: true,
		logTarget: () => game.filterPlayer().sortBySeat(),
		async content(event, trigger, player) {
			const { targets } = event;
			const toDebateList = [];
			while (targets.length) {
				const current = targets.shift();
				if (!current.isIn()) {
					continue;
				}
				const { bool } = await current
					.chooseBool(`是否响应${get.translation(player)}的【邀宴】，于回合结束参与议事？`)
					.set(
						"choice",
						(() => {
							if (current === player) {
								return true;
							}
							const att = get.attitude(current, player);
							if (att > 0) {
								if (!toDebateList.includes(player)) {
									return false;
								}
								return true;
							} else {
								if (!player.hasCards("h")) {
									return false;
								}
								if (Math.ceil([...toDebateList, current].length / 2) <= [...toDebateList, current].filter(currentx => get.attitude(currentx, player) < 0).length) {
									return true;
								}
								if (!player.hasCards("h", { color: "red" })) {
									return false;
								}
								const num1 = game.countPlayer(currentx => get.attitude(current, currentx) < 0 && currentx.hasCards("h") && toDebateList.includes(currentx));
								const num2 = game.countPlayer(currentx => get.attitude(currentx, player) > 0 && currentx.hasCards("h") && toDebateList.includes(currentx));
								if (num1 >= num2 + 2) {
									return true;
								}
								if (num1 >= num2) {
									return Math.random() < 0.5;
								}
								return Math.random() < 0.2;
							}
						})()
					)
					.forResult();
				if (bool) {
					toDebateList.add(current);
					if (current == player) {
						current.chat(["感谢诸位前来会盟！", "列位诸公！对酒！当歌！"].randomGet());
					} else {
						const list = ["我是不会客气的！", "来啊！换大盏", "是啊，吃什么"];
						if (toDebateList.length > 1) {
							list.add("那好啊！他参会我也参会！");
						}
						current.chat(list.randomGet());
					}
					game.log(current, "#g同意", "参加", player, "的议事");
					await game.delay();
				} else {
					if (!toDebateList.includes(player)) {
						if (current == player) {
							current.chat(["我和你们开玩笑呢？！", "容我告老还乡", "我就不能歇会儿吗？！"].randomGet());
						} else {
							current.chat(["你走了，我们吃什么？", "接着奏乐接着舞！"].randomGet());
						}
					} else {
						current.addExpose(0.3);
						current.chat(["孙什么？峻什么？没听说过", "他请我们了吗？"].randomGet());
					}
					game.log(current, "#r拒绝", "参加", player, "的议事");
					await game.delay();
				}
			}
			if (toDebateList.length) {
				player.addTempSkill("jsrgyaoyan_hold");
				player.markAuto("jsrgyaoyan_hold", toDebateList);
			}
		},
		subSkill: {
			hold: {
				charlotte: true,
				onremove: true,
				intro: { content: "已邀请$于回合结束时议事" },
				trigger: { player: "phaseEnd" },
				filter(event, player) {
					return player.getStorage("jsrgyaoyan_hold").some(current => current.isIn());
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const list = player.getStorage(event.name).filter(current => current.isIn());
					player.removeSkill(event.name);
					const others = game
						.filterPlayer()
						.removeArray(list)
						.filter(current => current != player && current.hasGainableCards(player, "h"));
					await player
						.chooseToDebate(list)
						.set("others", others)
						.set("ai", card => {
							const evt = get.event();
							const { player, source } = evt;
							const { targets, others } = evt.getParent(2);
							const att = get.attitude(player, source);
							if (!others.length) {
								const color = att > 0 ? "black" : "red";
								if (get.color(card) == color) {
									return 10;
								}
								return Math.random();
							} else {
								if (get.color(card) == "red") {
									return 10;
								}
								return Math.random();
							}
						})
						.set("aiCard", target => {
							const evt = get.event();
							const { player, source } = evt;
							const { targets, others } = evt.getParent(2);
							const att = get.attitude(target, source);
							if (!others.length) {
								const color = att > 0 ? "black" : "red";
								let hs = target.getCards("h", { color });
								if (!hs.length) {
									hs = target.getCards("h");
								}
								return { bool: true, cards: [hs.randomGet()] };
							} else {
								let hs = target.getCards("h", { color: "red" });
								if (!hs.length) {
									hs = target.getCards("h");
								}
								return { bool: true, cards: [hs.randomGet()] };
							}
						})
						.set("callback", async event => {
							const { bool, opinion, targets } = event.debateResult;
							if (bool && opinion && ["red", "black"].includes(opinion)) {
								if (opinion == "red") {
									const notDebated = game
										.filterPlayer()
										.removeArray(targets)
										.filter(current => current != player && current.hasGainableCards(player, "h"));
									if (notDebated.length) {
										const result = await player
											.chooseTarget("邀宴：获得任意名未议事的角色的各一张手牌", [1, Infinity], true, (card, player, target) => {
												return get.event().targets?.includes(target);
											})
											.set("targets", notDebated)
											.set("ai", target => {
												const player = get.player();
												const att = get.attitude(player, target);
												return -att;
											})
											.forResult();
										if (result?.bool) {
											const targets = result.targets.sortBySeat();
											player.line(targets, "green");
											await player.gainMultiple(targets);
										}
									}
								} else {
									const result = await player
										.chooseTarget("邀宴：你可以对本次参与议事的一名角色造成2点伤害", (card, player, target) => {
											return get.event().targets.includes(target);
										})
										.set("targets", targets)
										.set("ai", target => {
											const player = get.player();
											return get.damageEffect(target, player, player);
										})
										.forResult();
									if (result?.bool) {
										player.line(result.targets[0]);
										await result.targets[0].damage(2);
									}
								}
							}
						});
				},
			},
		},
	},
	jsrgbazheng: {
		trigger: { global: "debateShowOpinion" },
		filter(event, player) {
			if (!event.targets.includes(player)) {
				return false;
			}
			const damagedPlayers = player
				.getHistory("sourceDamage")
				.map(evt => evt.player)
				.toUniqued();
			let dissent;
			const colors = ["red", "black"];
			for (const color of colors) {
				if (event[color].some(i => i[0] == player)) {
					dissent = colors.find(i => i != color);
					break;
				}
			}
			return event[dissent].some(i => damagedPlayers.includes(i[0]));
		},
		forced: true,
		locked: false,
		direct: true,
		async content(event, trigger, player) {
			let myOpinion, dissent;
			const colors = ["red", "black"];
			for (const color of colors) {
				if (trigger[color].some(i => i[0] == player)) {
					myOpinion = color;
					dissent = colors.find(i => i != color);
					break;
				}
			}
			const damagedPlayers = player
				.getHistory("sourceDamage")
				.map(evt => evt.player)
				.toUniqued();
			let dissident = [];
			for (let i = 0; i < trigger[dissent].length; i++) {
				const pair = trigger[dissent][i];
				if (damagedPlayers.includes(pair[0])) {
					dissident.push(pair[0]);
					trigger[myOpinion].push(pair);
					trigger[dissent].splice(i--, 1);
				}
			}
			player.logSkill("jsrgbazheng", dissident);
		},
		ai: {
			combo: "jsrgyaoyan",
		},
	},
};

export const translate = {
	jsrg_sunjun: "合孙峻",
	jsrg_sunjun_prefix: "合",
	jsrgyaoyan: "邀宴",
	jsrgyaoyan_info: "准备阶段，你可以令所有角色依次选择是否于回合结束时议事，若议事结果为：红色，你获得任意名未议事的角色各一张手牌；黑色，你可以对一名议事的角色造成2点伤害。",
	jsrgbazheng: "霸政",
	jsrgbazheng_info: "当你参与的议事展示意见时，本回合受到过你伤害的角色意见视为与你相同。",
};

export const characterTitle = {
	jsrg_sunjun: "朋党执虎",
};

export const rank = "d";

export const rarity = "rare";
