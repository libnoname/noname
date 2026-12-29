import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sxrm_jiahua: {
		sex: "male",
		group: "wu",
		hp: 5,
		skills: ["sxrmfubei", "sxrmdancui"],
	},
};

export const skill = {
	//嗔贾华
	sxrmfubei: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.countCards("h") < player.maxHp;
		},
		manualConfirm: true,
		prompt(event, player) {
			const num = player.maxHp - player.countCards("h");
			return `摸${get.cnNumber(num)}张牌，然后将两张牌正面朝上置于牌堆顶前十张的任意位置`;
		},
		async content(event, trigger, player) {
			await player.drawTo(player.maxHp);
			if (player.countCards("h") < 2) {
				return;
			}
			let result = await player
				.chooseCard({
					prompt: "选择置入牌堆的两张牌",
					forced: true,
					selectCard: 2,
					position: "he",
					ai(card) {
						return 10 - get.value(card);
					},
				})
				.forResult();
			if (!result?.cards?.length) {
				return;
			}
			let { cards } = result;
			const [card1, card2] = cards;
			const insertRange = Math.min(ui.cardPile.childElementCount + 2, 10);
			result = await player
				.chooseNumbers({
					prompt: "请依次选择两张牌插入的位置",
					forced: true,
					list: [
						{
							prompt: `将${get.translation(card1)}置于牌堆顶的第（）张`,
							min: 1,
							max: insertRange,
						},
						{
							prompt: `将${get.translation(card2)}置于牌堆顶的第（）张`,
							min: 1,
							max: insertRange,
						},
					],
					filterOk(event) {
						return event.numbers.toUniqued().length == 2;
					},
					processAI() {
						const list = Array.from({ length: get.event().range0 }).map((val, idx) => idx + 1);
						if (list.length >= 2) {
							list.remove(1);
						}
						return [list.randomRemove(), list.randomRemove()];
					},
				})
				.set("range0", insertRange)
				.forResult();
			if (!result?.numbers?.length) {
				return;
			}
			const [num1, num2] = result.numbers;
			if (num1 > num2) {
				cards = [card2, card1];
			}
			player.setStorage("sxrmfubei_effect", player.getStorage("sxrmfubei_effect").concat(cards));
			game.broadcastAll(function () {
				lib.skill.sxrmfubei.createObserver();
			});
			await player
				.lose(cards, ui.cardPile)
				.set("insert_index", (event, card) => {
					const nums = get.event().nums,
						cardsx = get.event().cardsx;
					return ui.cardPile.childNodes[nums[cardsx.indexOf(card)] - 1];
				})
				.set("nums", [num1, num2])
				.set("cardsx", [card1, card2]);
			game.log(player, "将", card1, "与", card2, `分别置于牌堆顶的第${num1}张与第${num2}张`);
		},
		mark: true,
		marktext: "牌",
		intro: {
			markcount: () => 10,
			mark(dialog, storage, player, event, skill) {
				const intronode = ui.create.div(".menubutton.pointerdiv", "点击观看", function () {
					if (!this.classList.contains("disabled")) {
						this.classList.add("disabled");
						this.style.opacity = 0.5;
						lib.skill[skill].clickable(player);
					}
				});
				if (!_status.gameStarted) {
					intronode.classList.add("disabled");
					intronode.style.opacity = 0.5;
				}
				dialog.add(intronode);
			},
		},
		// 【知天】看牌
		clickable(player) {
			const cards = lib.skill.sxrmfubei.getCards(player);
			function createDialogWithControl(result) {
				const dialog = ui.create.dialog("伏备", "peaceDialog");
				if (result.length > 0) {
					dialog.addSmall([
						result,
						(item, type, position, noclick, node) => {
							// 处理下可见与否的情况
							if (get.is.shownCard(item)) {
								node = ui.create.buttonPresets.card(item, type, position, noclick);
							} else {
								node = ui.create.buttonPresets.blank(item, type, position, noclick);
							}
							return node;
						},
					]);
				} else {
					dialog.addText("牌堆顶无牌");
				}
				const control = ui.create.control("确定", () => dialog.close());
				dialog._close = dialog.close;
				dialog.hide = dialog.close = function (...args) {
					control.close();
					return dialog._close(...args);
				};
				if (_status.sxrmfubei_clickable) {
					_status.sxrmfubei_clickable.close();
				}
				_status.sxrmfubei_clickable = dialog;
				dialog.open();
			}
			if (cards instanceof Promise) {
				cards.then(([ok, result]) => createDialogWithControl(result));
			} else {
				createDialogWithControl(cards);
			}
		},
		getCards(player) {
			let cards = [];
			if (game.online) {
				return game.requestSkillData("sxrmfubei", "getTopCards", 10000);
			} else {
				if (ui.cardPile.hasChildNodes !== false) {
					cards = Array.from(ui.cardPile.childNodes).slice(0, 10);
				}
			}
			return cards;
		},
		sync: {
			getTopCards(client) {
				if (ui.cardPile.hasChildNodes !== false) {
					const cards = Array.from(ui.cardPile.childNodes).slice(0, 10);
					// 重连手动添加刀斧手标记
					cards.forEach(card => {
						if (game.hasPlayer(current => current.getStorage("sxrmfubei_effect").includes(card))) {
							game.broadcastAll(card => {
								card.addGaintag("visible_sxrmfubei");
							}, card);
						}
					});
					return cards;
				}
				return [];
			},
		},
		createObserver() {
			// 重连
			if (!_status.postReconnect.sxrmfubei) {
				_status.postReconnect.sxrmfubei = [
					function (list) {
						lib.skill.sxrmfubei.createObserver();
					},
					[],
				];
			}
			// 监听牌堆
			ui[`sxrmfubeiUpdate`] = new MutationObserver(mutationsList => {
				for (const mutation of mutationsList) {
					if (mutation.type === "childList") {
						// 新增节点，有场上角色【伏备】插入卡牌至牌堆，添加刀斧手标记
						mutation.addedNodes.forEach(card => {
							if (game.hasPlayer(current => current.getStorage("sxrmfubei_effect").includes(card))) {
								game.broadcastAll(card => {
									card.addGaintag("visible_sxrmfubei");
								}, card);
							}
						});
						// 移除节点，移除标记和清除记录
						mutation.removedNodes.forEach(card => {
							game.filterPlayer(current => current.getStorage("sxrmfubei_effect").includes(card)).forEach(current => current.unmarkAuto("sxrmfubei_effect", [card]));
							game.broadcastAll(card => {
								if (card?.gaintag?.length) {
									card.removeGaintag("visible_sxrmfubei");
								}
							}, card);
						});
					}
				}
			});
			const config = { childList: true, subtree: false };
			ui[`sxrmfubeiUpdate`].observe(ui.cardPile, config);
		},
		ai: {
			order: 2,
			result: {
				player(player) {
					if (player.maxHp - player.countCards("h") >= 2) return 1;
					return -1;
				},
			},
		},
		group: "sxrmfubei_damage",
		subSkill: {
			damage: {
				audio: "sxrmfubei",
				trigger: { global: "phaseEnd" },
				filter(event, player) {
					return get.is.shownCard(ui.cardPile.childNodes[0]);
				},
				forced: true,
				locked: false,
				logTarget: "player",
				async content(event, trigger, player) {
					await event.targets[0].damage();
				},
			},
		},
	},
	sxrmdancui: {
		audio: 2,
		locked(skill, player) {
			if (!player?.storage?.sxrmdancui) {
				return false;
			}
			return true;
		},
		qidingSkill(skill, player) {
			if (!player?.storage?.sxrmdancui) {
				return true;
			}
			return false;
		},
		trigger: { source: "damageBegin1" },
		async cost(event, trigger, player) {
			const qiding = player.storage["sxrmdancui"],
				target = trigger.player;
			if (player.countDiscardableCards(player, "he") < 2) {
				const cards = player.getDiscardableCards(player, "he");
				if (qiding) {
					event.result = {
						bool: true,
						cards,
					};
				} else {
					const result = await player
						.chooseBool({
							prompt: get.prompt(event.skill, target),
							prompt2: `${cards.length ? `弃置${get.translation(cards)}，` : ""}使${get.translation(target)}受到的伤害值+1？`,
							ai() {
								const { player, target } = get.event();
								return get.attitude(player, target) < 0;
							},
						})
						.set("target", target)
						.forResult();
					event.result = {
						bool: result.bool,
						cards,
					};
				}
			} else {
				const next = player
					.chooseToDiscard({
						position: "he",
						selectCard: 2,
						ai(card) {
							const { player, target } = get.event();
							if (get.attitude(player, target) >= 0) {
								return -1;
							}
							return 5 - get.value(card);
						},
						chooseonly: true,
					})
					.set("target", target);
				if (!qiding) {
					next.set("prompt", get.prompt(event.skill, target));
					next.set("prompt2", `弃置两张牌，使${get.translation(target)}受到的伤害值+1`);
				} else {
					next.set("prompt", "殚瘁");
					next.set("prompt2", `请弃置两张牌，使${get.translation(target)}受到的伤害值+1`);
					next.set("forced", true);
				}
				event.result = await next.forResult();
			}
		},
		async content(event, trigger, player) {
			player.awakenQidingSkill(event.name);
			const { cards } = event;
			if (cards?.length) {
				await player.discard(cards);
			}
			trigger.num++;
		},
		mark: true,
		intro: { content: "qidingSkill" },
	},
};

export const translate = {
	sxrm_jiahua: "嗔贾华",
	sxrm_jiahua_prefix: "嗔",
	sxrmfubei: "伏备",
	sxrmfubei_info: "出牌阶段限一次，你可以将手牌摸至体力上限，然后将两张牌正面朝上置于牌堆顶前十张的任意位置（对其他角色可见）；每名角色回合结束时，若牌堆顶的牌正面朝上，你须对其造成1点伤害。",
	sxrmdancui: "殚瘁",
	sxrmdancui_info: `${get.poptip("sxrm_qidingSkill")}。当你造成伤害时，你可以弃置两张牌（无牌则不弃，不足则全弃），令此伤害+1。`,
};

export const dynamicTranslate = {
	sxrmdancui(player, skill) {
		const bool = player.getStorage(skill, false);
		let type = !bool ? get.poptip("sxrm_qidingSkill") : "锁定技";
		let forced = !bool ? "可以" : "须";
		return `${type}。当你造成伤害时，你${forced}弃置两张牌（无牌则不弃，不足则全弃），令此伤害+1。`;
	},
};

export const characterTitle = {
	sxrm_jiahua: "拔剑四顾",
};

export const characterIntro = {
	sxrm_jiahua: "贾华，小说《三国演义》中的虚构人物，吴国大帝孙权部将，在京剧《甘露寺》中写作贾化。该角色初次登场于小说第五十三回，持方天画戟与宋谦共同护卫孙权攻打合肥，交战中兵器被乐进斩断；后奉命率三百刀斧手埋伏于甘露寺长廊，欲在吴国太不满刘备时擒杀之，后此计被识破，在民间衍生出“甘露寺的伏兵——假话（贾华）”的谚语。",
};

export const rank = "bp";

export const rarity = "junk";
