import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	shen_dengai: {
		sex: "male",
		group: "shen",
		hp: 4,
		skills: ["dctuoyu", "dcxianjin", "dcqijing"],
		groupInGuozhan: "wei",
	},
};

export const skill = {
	//神邓艾
	dctuoyu: {
		audio: 2,
		trigger: { player: ["phaseUseBegin", "phaseUseEnd"] },
		filter(event, player) {
			return player.countCards("h") > 0 && player.getStorage("dctuoyu").length > 0;
		},
		forced: true,
		async content(event, trigger, player) {
			const hs = player.getCards("h");
			const tags = ["dctuoyu_fengtian", "dctuoyu_qingqu", "dctuoyu_junshan"];
			const storage = player.getStorage("dctuoyu");
			let list = [
				["未分配手牌", []],
				[`${get.translation(`${tags[0]}_tag`)}<div class="text center">伤害/回复值+1</div>`, []],
				[`${get.translation(`${tags[1]}_tag`)}<div class="text center">无次数和距离限制</div>`, []],
				[`${get.translation(`${tags[2]}_tag`)}<div class="text center">不可被响应</div>`, []],
			];
			for (const card of hs) {
				let added = false;
				for (let i = 0; i < tags.length; i++) {
					if (card.hasGaintag(`${tags[i]}_tag`)) {
						added = true;
						list[i + 1][1].push(card);
						break;
					}
				}
				if (!added) {
					list[0][1].push(card);
				}
			}
			for (let i = 0; i < tags.length; i++) {
				if (!storage.includes(tags[i])) {
					list[i + 1][0] = `${get.translation(`${tags[i]}_tag`)}<div class="text center">尚未激活</div>`;
				}
			}
			list = [list[0], list.slice(1)];
			const next = player.chooseToMove_new("拓域：请分配你的手牌", true);
			next.set("list", list);
			next.set("filterMove", (from, to, moved) => {
				const player = _status.event.player;
				const storage = player.getStorage("dctuoyu");
				const tags = ["dctuoyu_fengtian", "dctuoyu_qingqu", "dctuoyu_junshan"];
				if (typeof to === "number") {
					if (to === 0) {
						return true;
					}
					return storage.includes(tags[to - 1]) && moved[to].length < 5;
				}
				return true;
			});
			next.set("processAI", () => {
				const player = _status.event.player;
				const storage = player.getStorage("dctuoyu");
				const tags = ["dctuoyu_fengtian", "dctuoyu_qingqu", "dctuoyu_junshan"];
				const moved = [[], [], [], []];
				const isEmpty = function (to) {
					return storage.includes(tags[to - 1]) && moved[to].length < 5;
				};
				const hs = player.getCards("h");
				const hs2 = hs.slice(0);
				let usable = player.getCardUsable("sha");
				const addTo = function (card, to) {
					if (isEmpty(to)) {
						hs2.remove(card);
						moved[to].push(card);
						if (get.name(card) === "sha" && to !== 2) {
							usable--;
						}
					}
				};
				const hasRuanshizi = game.hasPlayer(target => {
					return target !== player && player.canUse("sha", target, null, true) && !target.mayHaveShan(player, "use") && get.attitude(player, target) < 0 && get.effect(target, { name: "sha" }, player, player) > 0;
				});
				for (const card of hs) {
					const name = get.name(card);
					if (name === "tao" || name === "jiu") {
						addTo(card, 1);
					} else if (name === "sha") {
						if (hasRuanshizi && isEmpty(1) && usable > 0) {
							addTo(card, 1);
						} else if (isEmpty(3) && usable > 0) {
							addTo(card, 3);
						} else {
							addTo(card, 2);
						}
					} else if (get.type(name) === "trick") {
						if (isEmpty(1) && get.tag(card, "damage") > 0 && player.hasUseTarget(card)) {
							addTo(card, 1);
						} else {
							addTo(card, 3);
						}
					}
				}
				moved[0].addArray(hs2);
				return moved;
			});
			const result = await next.forResult();
			if (result.bool) {
				game.broadcastAll(
					(moved, player) => {
						if (player === game.me) {
							const cards = moved.flat(1).reverse();
							game.addVideo("lose", game.me, [get.cardsInfo(cards), [], [], []]);
							for (let i = 0; i < cards.length; i++) {
								cards[i].goto(ui.special);
							}
							game.me.directgain(cards, false);
						}
						const tags = ["dctuoyu_fengtian", "dctuoyu_qingqu", "dctuoyu_junshan"];
						const map = {};
						for (let i = 0; i < moved.length; i++) {
							for (const card of moved[i]) {
								for (let j = 0; j < tags.length; j++) {
									const tag = `${tags[j]}_tag`;
									const glowClass = `dctuoyu-${tags[j].replace("dctuoyu_", "")}-glow`;
									if (!map[tag]) {
										map[tag] = [[], []];
									}
									if (i === j + 1) {
										map[tag][0].add(card);
										if (!card.hasGaintag(tag)) {
											card.addGaintag(tag);
											card.classList.add(glowClass);
										}
									} else {
										if (card.hasGaintag(tag)) {
											map[tag][1].add(card);
											card.removeGaintag(tag);
											card.classList.remove(glowClass);
										}
									}
								}
							}
						}
						for (const tag in map) {
							if (map[tag][0].length) {
								game.addVideo("addGaintag", player, [get.cardsInfo(map[tag][0]), tag]);
								for (const card of map[tag][0]) {
									const glowClass = `dctuoyu-${tag.replace("_tag", "").replace("dctuoyu_", "")}-glow`;
									card.classList.add(glowClass);
								}
								game.addVideo("skill", player, ["dctuoyu", [true, get.cardsInfo(map[tag][0]), tag]]);
							}
							if (map[tag][1].length) {
								game.addVideo("removeGaintag", player, [tag, get.cardsInfo(map[tag][1])]);
								for (const card of map[tag][1]) {
									const glowClass = `dctuoyu-${tag.replace("_tag", "").replace("dctuoyu_", "")}-glow`;
									card.classList.remove(glowClass);
								}
								game.addVideo("skill", player, ["dctuoyu", [false, get.cardsInfo(map[tag][1]), tag]]);
							}
						}
						game.addVideo("delay", null, 1);
					},
					result.moved,
					player
				);
			}
		},
		video(player, info) {
			const glowClass = `dctuoyu-${info[2].replace("_tag", "").replace("dctuoyu_", "")}-glow`;
			for (const cardid of info[1]) {
				for (const card of player.getCards("h")) {
					if (card.cardid === cardid[4]) {
						card.classList[info[0] ? "add" : "remove"](glowClass);
					}
				}
			}
		},
		init(player) {
			game.broadcastAll(player => {
				const observer = new MutationObserver(mutationsList => {
					const tags = ["dctuoyu_fengtian", "dctuoyu_qingqu", "dctuoyu_junshan"];
					for (const mutation of mutationsList) {
						if (mutation.type === "childList") {
							for (const card of mutation.addedNodes) {
								if (card.nodeType === Node.ELEMENT_NODE && get.itemtype(card) === "card") {
									for (let i = 0; i < tags.length; i++) {
										const glowClass = `dctuoyu-${tags[i].replace("dctuoyu_", "")}-glow`;
										if (card.hasGaintag(`${tags[i]}_tag`) && !card.classList.contains(glowClass)) {
											//添加样式+录像
											game.broadcastAll(
												(player, card, glowClass, tag) => {
													card.classList.add(glowClass);
													game.addVideo("skill", player, ["dctuoyu", [true, [get.cardInfo(card)], tag]]);
												},
												player,
												card,
												glowClass,
												tags[i]
											);
										}
									}
								}
							}
							for (const card of mutation.removedNodes) {
								if (card.nodeType === Node.ELEMENT_NODE && get.itemtype(card) === "card") {
									for (let i = 0; i < tags.length; i++) {
										const glowClass = `dctuoyu-${tags[i].replace("dctuoyu_", "")}-glow`;
										if (card.classList.contains(glowClass)) {
											//移除样式+录像
											game.broadcastAll(
												(player, card, glowClass, tag) => {
													card.classList.remove(glowClass);
													game.addVideo("skill", player, ["dctuoyu", [false, [get.cardInfo(card)], tag]]);
												},
												player,
												card,
												glowClass,
												tags[i]
											);
										}
									}
								}
							}
						}
					}
				});
				const config = { childList: true };
				observer.observe(player.node.handcards1, config);
				observer.observe(player.node.handcards2, config);
				player._dctuoyu_observer = observer;
			}, player);
		},
		onremove(player) {
			game.broadcastAll(player => {
				if (player._dctuoyu_observer) {
					player._dctuoyu_observer.disconnect();
					delete player._dctuoyu_observer;
				}
				const tags = ["dctuoyu_fengtian", "dctuoyu_qingqu", "dctuoyu_junshan"];
				for (const card of player.getCards("h")) {
					for (let i = 0; i < tags.length; i++) {
						const tag = `${tags[i]}_tag`;
						if (card.hasGaintag(tag)) {
							//移除标记+录像
							card.removeGaintag(tag);
							game.addVideo("removeGaintag", player, [tag, [get.cardInfo(card)]]);
							const glowClass = `dctuoyu-${tags[i].replace("dctuoyu_", "")}-glow`;
							//移除样式+录像
							card.classList.add(glowClass);
							game.addVideo("skill", player, ["dctuoyu", [true, [get.cardInfo(card)], tags[i]]]);
						}
					}
				}
			}, player);
		},
		intro: { content: "已激活的副区域：$" },
		group: "dctuoyu_effect",
		subSkill: {
			effect: {
				mod: {
					targetInRange(card, player, target) {
						if (get.suit(card) === "unsure") {
							return true;
						}
						if (!card.cards) {
							return;
						}
						for (const i of card.cards) {
							if (i.hasGaintag("dctuoyu_qingqu_tag")) {
								return true;
							}
						}
					},
					cardUsable(card, player, num) {
						if (get.suit(card) === "unsure") {
							return Infinity;
						}
						if (!card.cards) {
							return;
						}
						for (const i of card.cards) {
							if (i.hasGaintag("dctuoyu_qingqu_tag")) {
								return Infinity;
							}
						}
					},
				},
				audio: "dctuoyu",
				trigger: { player: "useCard" },
				forced: true,
				filter(event, player) {
					return player.hasHistory("lose", evt => {
						const evtx = evt.relatedEvent || evt.getParent();
						if (evtx !== event) {
							return false;
						}
						return Object.values(evt.gaintag_map).flat().containsSome("dctuoyu_fengtian_tag", "dctuoyu_qingqu_tag", "dctuoyu_junshan_tag");
					});
				},
				async content(event, trigger, player) {
					const tags = ["dctuoyu_fengtian_tag", "dctuoyu_qingqu_tag", "dctuoyu_junshan_tag"];
					player.hasHistory("lose", evt => {
						const evtx = evt.relatedEvent || evt.getParent();
						if (evtx !== trigger) {
							return false;
						}
						for (const i in evt.gaintag_map) {
							tags.removeArray(evt.gaintag_map[i]);
						}
						return tags.length === 0;
					});
					const card = trigger.card;
					if (!tags.includes("dctuoyu_fengtian_tag")) {
						if (get.tag(card, "damage") > 0 || get.tag(card, "recover") > 0) {
							trigger.baseDamage++;
							game.log(card, "的伤害值/回复值+1");
						}
					}
					if (!tags.includes("dctuoyu_qingqu_tag")) {
						if (trigger.addCount !== false) {
							trigger.addCount = false;
							const stat = player.getStat("card");
							if (stat[card.name] && stat[card.name] > 0) {
								stat[card.name]--;
							}
							game.log(card, "不计入次数限制");
						}
					}
					if (!tags.includes("dctuoyu_junshan_tag")) {
						game.log(card, "不可被响应");
						trigger.directHit.addArray(game.filterPlayer());
					}
				},
			},
		},
		ai: { combo: "dcxianjin" },
	},
	dcxianjin: {
		audio: 2,
		trigger: {
			player: "damageEnd",
			source: "damageSource",
		},
		filter(event, player, name) {
			let history = game.getAllGlobalHistory("everything", evt => {
				if (evt.name !== "damage" || !evt.player.getAllHistory("damage").includes(evt)) {
					//这里是为了筛选掉被防止和取消的伤害事件
					return false;
				}
				return evt.player === player || evt.source === player;
			});
			history = history
				.map(evt => {
					const list = [];
					if (evt.source === player) {
						list.push([evt, "damageSource"]);
					}
					if (evt.player === player) {
						list.push([evt, "damageEnd"]);
					}
					return list;
				})
				.flat();
			const list = history.find(lit => lit[0] === event && lit[1] === name);
			return list && history.indexOf(list) % 2 === 1;
		},
		forced: true,
		async content(event, trigger, player) {
			const tags = ["dctuoyu_fengtian", "dctuoyu_qingqu", "dctuoyu_junshan"];
			tags.removeArray(player.getStorage("dctuoyu"));
			if (tags.length > 0) {
				const control =
					tags.length === 1
						? tags[0]
						: (
								await player
									.chooseControl(tags)
									.set(
										"choiceList",
										tags.map(tag => {
											return `${get.translation(`${tag}_tag`)}：${
												{
													dctuoyu_fengtian: "伤害/回复值+1",
													dctuoyu_qingqu: "无次数和距离限制",
													dctuoyu_junshan: "不可被响应",
												}[tag]
											}`;
										})
									)
									.set("displayIndex", false)
									.set("prompt", "险峻：选择激活一个副区域标签")
									.forResult()
							).control;
				game.log(player, "激活了副区域", `#y${get.translation(control)}`);
				player.markAuto("dctuoyu", [control]);
				player.popup(get.translation(`${control}_tag`));
			}
			await player.draw(player.isMaxHandcard() ? 1 : player.getStorage("dctuoyu").length);
		},
		ai: {
			effect: {
				player(card, player, target) {
					if (!get.tag(card, "damage") || player.hasSkillTag("jueqing", false, target)) {
						return;
					}
					const history = game.getAllGlobalHistory("everything", evt => {
						if (evt.name !== "damage" || !evt.player.getAllHistory("damage").includes(evt)) {
							//这里是为了筛选掉被防止和取消的伤害事件
							return false;
						}
						return evt.player === player || evt.source === player;
					});
					if (
						history.reduce((sum, evt) => {
							if (evt.source === player) {
								sum++;
							}
							if (evt.player === player) {
								sum++;
							}
							return sum;
						}, 0) %
							2 ===
						0
					) {
						return;
					}
					if (player.isMaxHandcard()) {
						return [1, 1];
					}
					return [1, Math.min(3, 1 + player.getStorage("dctuoyu").length)];
				},
			},
		},
	},
	dcqijing: {
		derivation: "dccuixin",
		audio: 2,
		trigger: { global: "phaseEnd" },
		filter(event, player) {
			return player.getStorage("dctuoyu").length === 3;
		},
		forced: true,
		juexingji: true,
		skillAnimation: true,
		animationColor: "orange",
		seatRelated: "changeSeat",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			player.loseMaxHp();
			player.addSkills("dccuixin");
			if (game.countPlayer() > 2) {
				if (player === trigger.player && !trigger.skill) {
					const evt = trigger.getParent();
					if (evt.name === "phaseLoop" && evt._isStandardLoop) {
						evt.player = player.previous;
						_status.lastPhasedPlayer = player.next;
					}
				}
				const result = await player
					.chooseTarget(
						"请选择一名要更换座次的角色，将自己移动到该角色的上家位置",
						(card, player, target) => {
							return target !== player && target !== player.next;
						},
						true
					)
					.set("ai", target => {
						const player = _status.event.player;
						let current = _status.currentPhase?.next;
						let max = 20;
						let att = 0;
						while (max > 0) {
							max--;
							if (current === target) {
								return att;
							}
							att -= get.attitude(player, current);
							current = current.next;
						}
						return att;
					})
					.forResult();
				if (result.bool) {
					const target = result.targets[0];
					game.broadcastAll(
						(target1, target2) => {
							game.swapSeat(target1, target2, null, true);
						},
						player,
						target
					);
				}
			}
			player.insertPhase();
		},
		ai: {
			combo: "dctuoyu",
		},
	},
	dccuixin: {
		audio: 2,
		trigger: { player: "useCardAfter" },
		filter(event, player) {
			if (!event._dccuixin || get.type(event.card, null, false) === "delay" || get.type(event.card, null, false) === "equip") {
				return false;
			}
			const card = {
				name: event.card.name,
				nature: event.card.nature,
				isCard: true,
			};
			const list = event._dccuixin;
			for (const target of list) {
				const targetx = player[target]();
				if (lib.filter.targetEnabled2(card, targetx, player)) {
					return true;
				}
			}
			return false;
		},
		direct: true,
		async content(event, trigger, player) {
			const card = {
				name: trigger.card.name,
				nature: trigger.card.nature,
				isCard: true,
			};
			event.card = card;

			const targets = trigger._dccuixin.map(target => player[target]()).filter(target => lib.filter.targetEnabled2(card, target, player));
			let result;
			if (targets.length === 1) {
				event.target = targets[0];
				result = await player
					.chooseBool(`摧心：是否视为对${get.translation(event.target)}使用${get.translation(card)}？`)
					.set("goon", get.effect(event.target, card, player, player) > 0)
					.set("ai", () => get.event().goon)
					.forResult();
			} else {
				result = await player
					.chooseTarget(`摧心：是否视为对上家或下家使用${get.translation(card)}？`, "操作提示：从上家或下家中选择一名角色作为使用目标", (card, player, target) => {
						return (target === player.getNext() || target === player.getPrevious()) && lib.filter.targetEnabled2(event.card, target, player);
					})
					.set("ai", target => {
						const player = get.player();
						return get.effect(target, event.card, player, player);
					})
					.forResult();
			}
			if (result.bool) {
				const target = event.target || result.targets;
				player.useCard(card, target, false, "dccuixin");
			}
		},
		group: "dccuixin_silent",
		subSkill: {
			silent: {
				trigger: { player: "useCardToPlayered" },
				silent: true,
				forced: true,
				popup: false,
				firstDo: true,
				charlotte: true,
				filter(event, player) {
					if (!event.isFirstTarget || event.getParent().skill === "dccuixin") {
						return false;
					}
					if (event.targets.length === 0) {
						return false;
					}
					return event.targets.includes(player.getNext()) || event.targets.includes(player.getPrevious());
				},
				async content(event, trigger, player) {
					const list = [];
					if (trigger.targets.includes(player.getNext())) {
						list.push("getPrevious");
					}
					if (trigger.targets.includes(player.getPrevious())) {
						list.push("getNext");
					}
					trigger.getParent()._dccuixin = list;
				},
			},
		},
	},
};

export const translate = {
	shen_dengai: "神邓艾",
	shen_dengai_prefix: "神",
	dctuoyu: "拓域",
	dctuoyu_fengtian: "丰田",
	dctuoyu_qingqu: "清渠",
	dctuoyu_junshan: "峻山",
	dctuoyu_fengtian_tag: '<span data-nature="woodmm">丰田</span>',
	dctuoyu_qingqu_tag: '<span data-nature="watermm">清渠</span>',
	dctuoyu_junshan_tag: '<span data-nature="thundermm">峻山</span>',
	dctuoyu_info: "锁定技。①当你使用拥有对应副区域标签的牌时，你令此牌获得对应效果。<br>丰田：伤害值或回复值+1；清渠：无次数和距离限制；峻山：不可被响应。②出牌阶段开始时和结束时，你给你的手牌分配对应的已激活副区域标签（每个区域至多五张）。",
	dcxianjin: "险进",
	dcxianjin_info: "锁定技，当你每造成或受到两次伤害后，你激活一个副区域标签并摸X张牌（X为你已激活的副区域数，若你的手牌数为全场最多则改为摸一张牌）。",
	dcqijing: "奇径",
	dcqijing_info: `觉醒技，一名角色的回合结束后，若你的三个副区域标签均被激活，则你减1点体力上限，获得${get.poptip("dccuixin")}，将座位移动至两名相邻的其他角色之间并执行一个额外回合。`,
	dccuixin: "摧心",
	dccuixin_info: "当你不因此技能使用的基本牌或普通锦囊牌结算结束后，若此牌的目标于你使用此牌指定第一个目标时包含你的上家或下家，则你可以视为对下家或上家再使用一张牌名和元素相同的牌。",
	"#dctuoyu1": "本尊目之所及，皆为麾下王土。",
	"#dctuoyu2": "擎五丁之神力，碎万仞之高山。",
	"#dcxianjin1": "大风！大雨！大景！！",
	"#dcxianjin2": "行役沙场，不战胜，则战死！",
	"#dcqijing1": "今神兵于天降，贯奕世之长虹！",
	"#dcqijing2": "辟罗浮之险径，捣伪汉之黄龙！",
	"#dccuixin1": "今兵临城下，其王庭可摧。",
	"#dccuixin2": "四面皆奏楚歌，问汝降是不降？",
	"#shen_dengai:die": "灭蜀者，邓氏士载也！",
};

export const characterTitle = {
	shen_dengai: "带砺山河",
};

export const characterFilter = {
	shen_dengai(mode) {
		if (["boss", "chess", "tafang", "stone"].includes(mode)) {
			return false;
		}
		if (mode == "versus") {
			return _status.mode != "three";
		}
		return true;
	},
};

export const rank = "a";

export const rarity = "legend";
