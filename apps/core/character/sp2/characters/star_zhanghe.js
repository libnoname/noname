import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	star_zhanghe: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["starjunxi", "starjixian"],
	},
};

export const skill = {
	//星张郃
	starjunxi: {
		audio: 2,
		trigger: {
			player: ["phaseUseBegin", "phaseUseEnd"],
		},
		filter(event, player, name, list) {
			if (name == "phaseUseEnd") {
				return list[0]?.isIn();
			}
			return game.hasPlayer(current => current != player);
		},
		getIndex(event, player, name) {
			if (name == "phaseUseEnd") {
				return player.getStorage("starjunxi");
			}
			return 1;
		},
		async cost(event, trigger, player) {
			if (event.triggername == "phaseUseEnd") {
				event.result = {
					bool: true,
					targets: [event.indexedData[0]],
				};
				return;
			}
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), lib.filter.notMe)
				.set("ai", target => {
					return -get.attitude(get.player(), target);
				})
				.forResult();
		},
		intro: {
			content(storage) {
				return storage.map(info => `${get.translation(info[0])}：${info[1]}`).join("<br>");
			},
		},
		onremove: true,
		async content(event, trigger, player) {
			const target = event.targets[0],
				num = player.countCards("h");
			if (event.triggername == "phaseUseBegin") {
				player.markAuto(event.name, [[target, num]]);
				return;
			}
			const list = player.getStorage(event.name),
				index = list.findIndex(info => info[0] == target);
			if (index < 0) {
				return;
			}
			const num2 = list.splice(index, 1)[0][1];
			player.setStorage(event.name, list, true);
			const numx = Math.abs(num - num2);
			if (numx == 0) {
				await player.chooseToDiscard("he", true, 2);
				return;
			}
			const result =
				target.countDiscardableCards(target, "he") > 0
					? await target
							.chooseToDiscard(`弃置${get.cnNumber(numx)}张牌，每少弃置一张牌便失去1点体力`, [1, numx], "he")
							.set("ai", card => {
								const { eff, maxNum: num, player } = get.event();
								if (eff > 0) {
									const numx = num - ui.selected.cards.length;
									if (numx < player.hp) {
										return 0;
									}
								}
								return 10 - get.value(card);
							})
							.set("complexCard", true)
							.set("maxNum", numx)
							.set("eff", get.effect(target, { name: "losehp" }, target, target))
							.forResult()
					: {
							bool: false,
						};
			if (result?.bool && result.cards?.length) {
				const numx2 = numx - result.cards.length;
				if (numx2 > 0) {
					await target.loseHp(numx2);
				}
			} else {
				await target.loseHp(numx);
			}
		},
	},
	starjixian: {
		audio: 2,
		trigger: {
			player: "phaseDiscardAfter",
		},
		filter(event, player) {
			const evt = game.getGlobalHistory("everything", evt => evt.name == "phaseUse" && evt.player == player)[0];
			if (!evt || _status.currentPhase != player) {
				return false;
			}
			return !player.hasHistory("useCard", evtx => evtx.getParent("phaseUse") == evt && ["basic", "trick"].includes(get.type2(evtx.card)));
		},
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			const evt = trigger.getParent("phase", true);
			if (evt) {
				evt.phaseList.splice(evt.num + 1, 0, `phaseUse|${event.name}`);
				player
					.when("phaseUseBegin")
					.filter(evt => evt._extraPhaseReason == event.name)
					.step(async (event, trigger, player) => {
						player.addTempSkill(`starjixian_limit`, "phaseChange");
					});
			}
		},
		subSkill: {
			limit: {
				charlotte: true,
				mod: {
					cardEnabled(card, player) {
						if (get.type(card) == "equip") {
							return false;
						}
					},
				},
			},
		},
	},
	old_starjixian: {
		audio: 2,
		trigger: {
			player: "phaseBegin",
		},
		forced: true,
		filter(event, player) {
			return event.phaseList?.length > 1;
		},
		async content(event, trigger, player) {
			const evts = game.getAllGlobalHistory("everything", evt => {
					if (evt.name != "phase" || evt.player != player) {
						return false;
					}
					return !evt._finished && evt.phaseList?.length;
				}),
				filter = phase => lib.phaseName.includes(phase);
			let lastPhaseList = [];
			if (evts?.length > 1) {
				lastPhaseList = evts.at(-2).phaseList.filter(filter);
			}
			const list = trigger.phaseList.map((name, index) => [index + 1, "", name]).filter(info => filter(info[2]));
			const result = await player
				.chooseToMove("机先：调整本回合额定阶段顺序", true)
				.set("list", [
					[
						"额定阶段",
						[
							list,
							(item, type, position, noclick, node) => {
								let showCard = [item[0], item[1], `lusu_${item[2]}`];
								node = ui.create.buttonPresets.vcard(showCard, type, position, noclick);
								node.node.info.innerHTML = `<span style = "color:#ffffff">${item[0]}</span>`;
								node.node.info.style["font-size"] = "20px";
								node._link = node.link = item;
								node._customintro = uiintro => {
									uiintro.add(get.translation(node._link[2]));
									uiintro.addText(`此阶段为本回合第${get.cnNumber(node._link[0], true)}个阶段`);
									return uiintro;
								};
								return node;
							},
						],
					],
				])
				.set("filterOk", moved => {
					const { lastPhaseList: preList } = get.event(),
						list = moved[0];
					if (preList.length != list.length) {
						return true;
					}
					return list.some((info, index) => preList[index] != info[2]);
				})
				.set("lastPhaseList", lastPhaseList)
				.set("filterMove", (from, to, moved) => {
					return typeof to != "number";
				})
				.set("processAI", list => {
					const { lastPhaseList: preList, player, filterOk } = get.event();
					let moved = list[0][1][0].slice(0),
						newList = [];
					const addPhase = (name, pre) => {
						const index = moved.findIndex(info => info[2] == name);
						if (index < 0) {
							return newList;
						}
						const tempList = [newList, moved.splice(index, 1)];
						if (pre === true) {
							tempList.reverse();
						}
						newList = tempList.flat();
						return newList;
					};
					addPhase("phaseUse");
					const bool = player.countCards("hs", card => player.hasValueTarget(card)) <= 1;
					addPhase("phaseDraw", bool);
					const bool2 = player.needsToDiscard() <= 0;
					addPhase("phaseDiscard", bool2);
					addPhase("phaseJudge");
					while (moved.length) {
						addPhase(moved.randomGet()[2], Math.random() > 0.5);
					}
					if (!filterOk([newList])) {
						newList = [...newList.slice(0, -2), ...newList.slice(-2).reverse()];
					}
					return [newList];
				})
				.forResult();
			if (!result?.bool || !result.moved?.length) {
				return;
			}
			result.moved[0].forEach((info, index) => {
				const name = info[2];
				const newIndex = list[index][0] - 1;
				trigger.phaseList[newIndex] = name;
			});
		},
	},
};

export const translate = {
	star_zhanghe: "星张郃",
	star_zhanghe_prefix: "星",
	starjunxi: "峻袭",
	starjunxi_info: "出牌阶段开始时，你可选择一名其他角色并记录你的手牌数；此阶段结束时，该角色须弃置任意张牌并失去任意点体力（弃置牌数与体力值之和为X），若X等于0，你弃置两张牌（X为你当前手牌数与记录值的差值）。",
	starjixian: "机先",
	starjixian_info: "若你回合的第一个出牌阶段没有使用基本和锦囊牌，则弃牌阶段结束后你可以执行一个额外的出牌阶段，此阶段你不能使用装备牌。",
	old_starjixian: "机先",
	old_starjixian_info: "锁定技，回合开始时，你须调整本回合额定阶段的顺序（不可与上回合相同）。",
	"#starjunxi1": "进亦死，退亦死，向死而生可乎！",
	"#starjunxi2": "与其坐以待毙，何不放手一搏！",
	"#starjixian1": "卸甲疾行，敌虽远亦一夕可至。",
	"#starjixian2": "用兵如水，无常势亦无常形。",
	"#star_zhanghe:die": "佞臣之言，猛于蛇虎。",
};

export const characterTitle = {
	star_zhanghe: "河北之庭柱",
};

export const rank = "b";

export const rarity = "epic";
