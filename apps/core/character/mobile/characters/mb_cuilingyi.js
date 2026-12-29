import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mb_cuilingyi: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["mbcaiqiu", "mbxishang"],
		names: "崔|null",
	},
};

export const skill = {
	//手杀崔令仪
	mbcaiqiu: {
		audio: 4,
		logAudio: () => 2,
		trigger: { global: "roundStart" },
		filter(event, player) {
			return game.countPlayer2(() => true, true) > 0;
		},
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			const cards = get.cards(
				game.countPlayer2(() => true, true),
				true
			);
			const result = await player
				.chooseButton(["裁裘：是否获得其中任意张牌？", cards], [1, Infinity], "allowChooseAll")
				.set("ai", button => {
					const player = get.player();
					//只要贪不死就往死里贪   孩子你还是不够贪
					return 1;
				})
				.forResult();
			if (result?.bool && result.links?.length) {
				await player.gain(result.links, "draw");
			}
		},
		group: "mbcaiqiu_effect",
		subSkill: {
			effect: {
				audio: "mbcaiqiu",
				logAudio: () => ["mbcaiqiu3.mp3", "mbcaiqiu4.mp3"],
				trigger: { global: "useCardAfter" },
				filter(event, player) {
					return (
						event.player != player &&
						player.hasRoundHistory("gain", evt => {
							if (evt.getParent().name != "mbcaiqiu") {
								return false;
							}
							return evt.cards?.length && evt.cards.some(card => card.name == event.card.name);
						})
					);
				},
				round: 1,
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					await player.loseHp();
				},
			},
		},
	},
	mbxishang: {
		audio: 8,
		logAudio(event, player) {
			if (!get.nameList(player).includes("mb_cuilingyi")) {
				return 6;
			}
			const skin = player.skin[player.name2 === "mb_cuilingyi" ? "name2" : "name"];
			if (skin?.indexOf("guidian") !== -1) {
				return 2;
			}
			if (skin?.indexOf("dongjiao") !== -1) {
				return ["mbxishang3.mp3", "mbxishang4.mp3"];
			}
			if (skin?.indexOf("xiuge") !== -1) {
				return ["mbxishang5.mp3", "mbxishang6.mp3"];
			}
			return 6;
		},
		derivation: ["mbweizhuang", "mbweizhuang_guidianx", "mbweizhuang_dongjiaox", "mbweizhuang_xiugex"],
		trigger: {
			player: "enterGame",
			global: "phaseBefore",
		},
		filter(event, player) {
			if (!get.nameList(player).includes("mb_cuilingyi")) {
				return false;
			}
			return event.name != "phase" || game.phaseNumber == 0;
		},
		locked: true,
		async cost(event, trigger, player) {
			const list = lib.characterSubstitute["mb_cuilingyi"];
			if (!list.length) {
				return;
			}
			const createButton = (item, type, position, noclick, node) => {
				const [name, info] = item,
					skill = `mbweizhuang_${name.slice(13, -1)}x`;
				let isTemp = false;
				if (!lib.character[name]) {
					isTemp = true;
					lib.character[name] = get.convertedCharacter(["female", "", 0, [], info || []]);
				}
				lib.translate[name] ??= lib.translate[skill];
				node = ui.create.buttonPresets.character(name, type, position, noclick);
				if (isTemp) {
					delete lib.character[name];
				}
				node._link = node.link = [null, null, name];
				node.skinSkill = skill;
				node._customintro = [node => `形象：${lib.translate[node.skinSkill]}`, node => get.skillInfoTranslation(node.skinSkill, null, false)];
				return node;
			};
			const result = await player.chooseButton(["袭裳：选择你本局的形象", [list.slice(0, 3), createButton], [list.slice(3, 6), createButton], [list.slice(6), createButton]], true).forResult();
			if (result?.bool && result.links?.length) {
				player.changeSkin(event.skill, result.links[0][2]);
				event.result = {
					bool: true,
				};
			}
		},
		async content(event, trigger, player) {
			await player.addSkills("mbweizhuang");
		},
		mark: true,
		marktext: "裳",
		intro: {
			markcount(storage, player) {
				return player.countCards("h", card => card.hasGaintag("faceup_tag"));
			},
			mark(dialog, content, player) {
				const cards = player.getCards("h", card => card.hasGaintag("faceup_tag"));
				if (cards.length) {
					dialog.addAuto(cards);
				} else {
					return "无明置牌";
				}
			},
		},
		group: "mbxishang_show",
		subSkill: {
			show: {
				audio: "mbxishang",
				logAudio() {
					return ["mbxishang7.mp3", "mbxishang8.mp3"];
				},
				trigger: {
					player: "gainAfter",
					global: "loseAsyncAfter",
				},
				filter(event, player) {
					if (event.getParent().name == "draw") {
						return false;
					}
					const cards = event.getg(player);
					return cards?.length && player.getCards("h").containsSome(...cards);
				},
				forced: true,
				async content(event, trigger, player) {
					const gains = trigger.getg(player);
					const cards = player.getCards("h", card => gains.includes(card));
					if (!cards.length) {
						return;
					}
					const next = game.createEvent("faceUpCard");
					next.player = player;
					next.cards = cards;
					next.skill = "mbxishang";
					next.setContent(async (event, trigger, player) => {
						const { cards } = event;
						game.log(player, "明置了", cards);
						game.addCardKnower(
							cards,
							game.filterPlayer(() => true)
						);
						game.broadcastAll(cards => {
							cards.forEach(card => card.addGaintag("faceup_tag"));
						}, cards);
					});
					player.markSkill("mbxishang");
				},
			},
		},
	},
	mbweizhuang: {
		// @ts-ignore audio的类型注释不够全
		audio: ["guidian", "dongjiao", "xiuge"].map(key => `mbweizhuang_${key}`),
		// 手杀：一名角色装备区和判定区的牌都是明置牌，但是一名角色的明置牌不包括其判定区的牌
		getFaceupCards(player, judge = false) {
			const cards = player.getCards("h", card => card.hasGaintag("faceup_tag"));
			if (player.countCards("e")) {
				cards.addArray(player.getCards("e"));
			}
			if (judge && player.countCards("j")) {
				cards.addArray(player.getCards("j"));
			}
			return cards;
		},
		derivation: ["mbweizhuang_guidianx", "mbweizhuang_dongjiaox", "mbweizhuang_xiugex"],
		group: ["mbweizhuang_guidian", "mbweizhuang_dongjiao", "mbweizhuang_xiuge"],
		subSkill: {
			guidianx: {
				audio: "mbweizhuang_guidian",
			},
			dongjiaox: {
				audio: "mbweizhuang_dongjiao",
			},
			xiugex: {
				audio: "mbweizhuang_xiuge",
			},
			guidian: {
				audio: 4,
				logAudio(event, player) {
					if (event.name == "faceUpCard") {
						return ["mbweizhuang_guidian1.mp3", "mbweizhuang_guidian4.mp3"];
					}
					return ["mbweizhuang_guidian2.mp3", "mbweizhuang_guidian3.mp3"];
				},
				trigger: {
					global: ["faceUpCardAfter", "phaseJieshuBegin", "equipAfter", "addJudgeAfter"],
					player: "phaseDrawBegin2",
				},
				filter(event, player) {
					if (!get.nameList(player).includes("mb_cuilingyi")) {
						return false;
					}
					const skin = player.skin[player.name2 === "mb_cuilingyi" ? "name2" : "name"];
					if (!skin || skin.indexOf("guidian") === -1) {
						return false;
					}
					if (event.name == "phaseDraw") {
						return !event.numFixed && player.getStorage("mbweizhuang_guidian", [0, 0, 0])[0] !== 0;
					}
					if (event.name == "phaseJieshu") {
						if (!get.info("mbweizhuang").getFaceupCards(event.player, true).length) {
							return false;
						}
						return true;
					}
					if (player.countMark("mbweizhuang_used") > game.countPlayer2(() => true, true)) {
						return false;
					}
					let num = 0,
						evts = game.getAllGlobalHistory("everything", evt => ["faceUpCard", "equip", "addJudge"].includes(evt.name));
					for (let i = evts.indexOf(event); i >= 0; i--) {
						const evt = evts[i];
						if (evt?.mbweizhuang_count) {
							break;
						}
						if (evt.name == "faceUpCard" && evt.cards?.length) {
							num += evt.cards.length;
						} else if (["equip", "addJudge"].includes(evt.name)) {
							num++;
						}
					}
					return num > game.countPlayer2(() => true, true);
				},
				intro: {
					nocount: true,
					content(storage, player, skill) {
						const list = player.getStorage("mbweizhuang_guidian", [0, 0, 0]);
						const getStr = num => {
							if (num >= 0) {
								return `+${num}`;
							}
							return num;
						};
						return `摸牌阶段摸牌数${getStr(list[0])}<br>出杀次数${getStr(list[1])}<br>手牌上限${getStr(list[2])}`;
					},
				},
				onremove: true,
				locked: false,
				mod: {
					cardUsable(card, player, num) {
						if (card.name == "sha") {
							const list = player.getStorage("mbweizhuang_guidian", [0, 0, 0]);
							return num + list[1];
						}
					},
					maxHandcard(player, num) {
						const list = player.getStorage("mbweizhuang_guidian", [0, 0, 0]);
						return num + list[2];
					},
				},
				async cost(event, trigger, player) {
					let record = player.getStorage(event.skill, [0, 0, 0]);
					if (trigger.name == "phaseDraw") {
						trigger.num = Math.max(0, trigger.num + record[0]);
						return;
					}
					// 无次数限制效果（诸葛连弩、咆哮等）不参与出杀次数的增减：改按基础次数与本技能累计修正计算
					const usableSha = player.getCardUsable("sha", true);
					const shaNum = usableSha === Infinity ? 1 + record[1] : usableSha;
					const list = [2 + record[0], shaNum, player.getHandcardLimit(), player.getHp()];
					const prompt = trigger.name == "phaseJieshu" ? `是否令一项数值-1并发动一次${get.poptip("mbcaiqiu")}？` : `令一项数值+1`;
					const choiceList = [
						["draw", `摸牌阶段摸牌数(${list[0]})`],
						["sha", `出杀次数(${list[1]})`],
						["limit", `手牌上限(${list[2]})`],
						["hp", `体力值(${list[3]})`],
					];
					const next = player
						.chooseButton([
							`褽装：${prompt}`,
							[choiceList.slice(0, 2), "tdnodes"],
							[choiceList.slice(2), "tdnodes"],
							[
								dialog => {
									dialog.buttons.forEach(i => {
										i.style.setProperty("width", "200px", "important");
										i.style.setProperty("text-align", "left", "important");
									});
								},
								"handle",
							],
						])
						.set("numList", list);
					if (trigger.name == "phaseJieshu") {
						next.set("filterButton", button => {
							const { player, numList } = get.event(),
								index = ["draw", "sha", "limit", "hp"].indexOf(button.link);
							return numList[index] > 0;
						});
						next.set("ai", button => {
							const { player, numList } = get.event();
							if (numList[1] > 1 && button.link == "sha") {
								return 3;
							}
							if (numList[2] > 2 && button.link == "limit") {
								return 2;
							}
							if (button.link == "draw") {
								return 1;
							}
							return 0;
						});
					} else {
						next.set("filterButton", button => {
							const { player, numList } = get.event();
							return button.link != "hp" || player.isDamaged();
						});
						next.set("ai", button => {
							const { player, numList } = get.event();
							if (button.link == "hp") {
								return 3;
							}
							if (numList[1] < 3 && button.link == "sha") {
								return 2;
							}
							return Math.random();
						});
						next.set("forced", true);
					}
					const result = await next.forResult();
					if (result?.bool && result.links?.length) {
						event.result = {
							bool: true,
							cost_data: result.links[0],
						};
					}
				},
				async content(event, trigger, player) {
					const choice = event.cost_data,
						index = ["draw", "sha", "limit", "hp"].indexOf(choice),
						list = player.getStorage(event.name, [0, 0, 0]);
					if (trigger.name != "phaseJieshu") {
						trigger.set("mbweizhuang_count", true);
						player.addSkill("mbweizhuang_used");
						player.addMark("mbweizhuang_used", 1, false);
					}
					if (index > 2) {
						if (trigger.name == "phaseJieshu") {
							await player.loseHp();
						} else {
							await player.recover();
						}
					} else {
						if (trigger.name == "phaseJieshu") {
							list[index]--;
						} else {
							list[index]++;
						}
						player.setStorage(event.name, list, true);
					}
					if (trigger.name == "phaseJieshu") {
						await player.useResult({ skill: "mbcaiqiu" }, event);
					}
				},
			},
			used: {
				charlotte: true,
				onremove: true,
			},
			dongjiao: {
				audio: 6,
				trigger: {
					player: ["useCard", "useCardToPlayered", "useCardAfter"],
					source: "damageBegin2",
				},
				logAudio(event, player, name) {
					if (name == "useCardAfter") {
						return ["mbweizhuang_dongjiao3.mp3", "mbweizhuang_dongjiao6.mp3"];
					}
					if (name == "useCardToPlayered") {
						return ["mbweizhuang_dongjiao4.mp3", "mbweizhuang_dongjiao5.mp3"];
					}
					return 2;
				},
				filter(event, player, name) {
					if (!get.nameList(player).includes("mb_cuilingyi")) {
						return false;
					}
					const skin = player.skin[player.name2 === "mb_cuilingyi" ? "name2" : "name"];
					if (!skin || skin.indexOf("dongjiao") === -1) {
						return false;
					}
					const num = get
						.info("mbweizhuang")
						.getFaceupCards(player)
						?.map(card => get.type2(card))
						?.toUniqued()?.length;
					const type = get.type2(event.card),
						list = player.getStorage("mbweizhuang_block");
					if (list.includes(type)) {
						return false;
					}
					if (name == "useCard" || event.name == "damage") {
						if (num < 1 || type !== "basic") {
							return false;
						}
						return event.card?.name != "sha" || event.name == "damage";
					}
					if (name == "useCardAfter") {
						return (
							num >= 3 &&
							type == "equip" &&
							game.hasPlayer(current => {
								return get.info("mbweizhuang").getFaceupCards(current).length;
							})
						);
					}
					return (
						event.isFirstTarget &&
						num >= 2 &&
						type == "trick" &&
						event.targets?.length &&
						event.targets.some(target => {
							const pos = target == player ? "e" : "he";
							return target.countGainableCards(player, pos);
						})
					);
				},
				async cost(event, trigger, player) {
					switch (event.triggername) {
						case "damageBegin2":
						case "useCard": {
							event.result = {
								bool: true,
							};
							return;
						}
						case "useCardAfter": {
							const targets = game.filterPlayer(current => {
								return get.info("mbweizhuang").getFaceupCards(current).length;
							});
							if (!targets?.length) {
								return;
							}
							event.result = await player
								.chooseTarget(`###是否发动【褽装】？###令一名有明置牌的角色摸两张牌`, (card, player, target) => {
									return get.event().targetx.includes(target);
								})
								.set("targetx", targets)
								.set("ai", target => {
									const player = get.player();
									return get.effect(target, { name: "draw" }, player, player);
								})
								.forResult();
							return;
						}
						default: {
							const targets = trigger.targets.filter(target => {
								const pos = target == player ? "e" : "he";
								return target.countGainableCards(player, pos);
							});
							if (!targets?.length) {
								return;
							}
							event.result = await player
								.chooseTarget(`###是否发动【褽装】？###获得一名目标角色一张牌`, (card, player, target) => {
									return get.event().targetx.includes(target);
								})
								.set("targetx", targets)
								.set("ai", target => {
									const player = get.player();
									return get.effect(target, { name: "shunshou_copy2" }, player, player);
								})
								.forResult();
							return;
						}
					}
				},
				async content(event, trigger, player) {
					const { targets, triggername: name } = event;
					player.addTempSkill("mbweizhuang_block");
					player.markAuto("mbweizhuang_block", get.type2(trigger.card));
					switch (name) {
						case "damageBegin2": {
							trigger.num++;
							break;
						}
						case "useCard": {
							trigger.baseDamage ??= 1;
							trigger.baseDamage++;
							break;
						}
						case "useCardAfter": {
							await game.doAsyncInOrder(targets, async target => await target.draw(2));
							break;
						}
						default: {
							await game.doAsyncInOrder(targets, async target => {
								const pos = target == player ? "e" : "he";
								if (target.countGainableCards(player, pos)) {
									await player.gainPlayerCard(target, pos, true);
								}
							});
						}
					}
				},
			},
			block: {
				charlotte: true,
				onremove: true,
			},
			xiuge: {
				audio: 6,
				logAudio(event) {
					if (typeof event == "number") {
						return `mbweizhuang_xiuge${event}.mp3`;
					}
					return 6;
				},
				enable: "chooseToUse",
				hiddenCard(player, name) {
					if (!get.nameList(player).includes("mb_cuilingyi")) {
						return false;
					}
					const skin = player.skin[player.name2 === "mb_cuilingyi" ? "name2" : "name"];
					if (!skin || skin.indexOf("xiuge") === -1) {
						return false;
					}
					const list = ["sha", "shan", "tao", "jiu"];
					if (!list.includes(name) || player.getStorage("mbweizhuang_blocker").includes(name)) {
						return false;
					}
					const subtype = `equip${list.indexOf(name) + 1}`,
						count = get
							.info("mbweizhuang")
							.getFaceupCards(player)
							?.map(card => get.suit(card))
							?.toUniqued()?.length;
					return (
						player.countCards("he", card => {
							if (get.subtype(card) != subtype) {
								return false;
							}
							return count >= 4 || lib.filter.cardDiscardable(card, player, "mbweizhuang");
						}) > 0
					);
				},
				filter(event, player) {
					if (!get.nameList(player).includes("mb_cuilingyi")) {
						return false;
					}
					const skin = player.skin[player.name2 === "mb_cuilingyi" ? "name2" : "name"];
					if (!skin || skin.indexOf("xiuge") === -1) {
						return false;
					}
					const list = ["sha", "shan", "tao", "jiu"],
						count = get
							.info("mbweizhuang")
							.getFaceupCards(player)
							?.map(card => get.suit(card))
							?.toUniqued()?.length;
					return list.some(name => {
						if (player.getStorage("mbweizhuang_blocker").includes(name)) {
							return false;
						}
						const vcard = new lib.element.VCard({ name: name, isCard: true, storage: { wzxiuge: true } });
						if (!event.filterCard(vcard, player, event)) {
							return false;
						}
						const subtype = `equip${list.indexOf(name) + 1}`;
						return (
							player.countCards("he", card => {
								if (get.subtype(card) != subtype) {
									return false;
								}
								return count >= 4 || lib.filter.cardDiscardable(card, player, "mbweizhuang");
							}) > 0
						);
					});
				},
				viewAs(cards, player) {
					if (cards.length) {
						let name;
						const subtype = get.subtype(cards[0], player);
						if (typeof subtype == "string") {
							name = ["sha", "shan", "tao", "jiu"][subtype.slice(5) - 1];
						}
						if (name) {
							return {
								name: name,
								isCard: true,
								suit: "none",
								number: null,
								storage: {
									wzxiuge: true,
								},
							};
						}
					}
					return null;
				},
				filterCard(card, player, event) {
					event ??= _status.event;
					const filter = event._backup.filterCard;
					const list = ["sha", "shan", "tao", "jiu"],
						count = get
							.info("mbweizhuang")
							.getFaceupCards(player)
							?.map(card => get.suit(card))
							?.toUniqued()?.length;
					if (count < 4 && !lib.filter.cardDiscardable(card, player, "mbweizhuang")) {
						return false;
					}
					for (const name of list) {
						if (player.getStorage("mbweizhuang_blocker").includes(name)) {
							continue;
						}
						const vcard = new lib.element.VCard({ name: name, isCard: true, storage: { wzxiuge: true } });
						if (!filter(vcard, player, event)) {
							continue;
						}
						const subtype = `equip${list.indexOf(name) + 1}`;
						if (subtype == get.subtype(card, player)) {
							return true;
						}
					}
					return false;
				},
				popname: true,
				ignoreMod: true,
				position: "he",
				log: false,
				check(card) {
					const player = get.player();
					if (_status.event.type === "phase") {
						const name = ["sha", "shan", "tao", "jiu"][get.subtype(card, player)?.slice(5) - 1];
						if (name) {
							const vcard = get.autoViewAs({ name: name, isCard: true, storage: { wzxiuge: true } });
							if (player.getUseValue(vcard) > 0) {
								return 14 - get.value(card);
							}
						}
						return 0;
					}
					return 1;
				},
				prompt(event, player) {
					return get.skillInfoTranslation("mbweizhuang_xiugex", player);
				},
				async precontent(event, trigger, player) {
					const name = event.result.card?.name;
					let nature = event.result.card?.nature;
					const cards = event.result.cards;
					const parent = event.getParent();
					if (parent == null) {
						return;
					}
					if (name === "sha" && get.subtype(cards[0], player) === "equip1") {
						const list = [null].concat(lib.inpile_nature).filter(nature => {
							const vcard = { name: "sha", isCard: true, storage: { wzxiuge: true } };
							if (nature) {
								vcard.nature = nature;
							}
							return parent.filterCard(get.autoViewAs(vcard), player, parent);
						});
						if (list.length > 1) {
							const result = await player
								.chooseControl({
									prompt: "绣阁：请选择视为使用的【杀】",
									controls: list.map(nature => nature || "普通杀"),
								})
								.forResult();
							nature = result.control === "普通杀" ? null : result.control;
						} else {
							nature = list[0];
						}
					}
					player.addTempSkill("mbweizhuang_blocker");
					player.markAuto("mbweizhuang_blocker", name);
					parent.addCount = false;
					const count = get
						.info("mbweizhuang")
						.getFaceupCards(player)
						?.map(card => get.suit(card))
						?.toUniqued()?.length;
					if (count >= 4) {
						player.logSkill("mbweizhuang_xiuge", null, null, null, [get.rand(1, 2)]);
						await player.showCards(cards, `${get.translation(player)}发动了【褽装】`);
					} else {
						const index = ["sha", "jiu", "tao", "shan"].indexOf(name) + 3;
						player.logSkill("mbweizhuang_xiuge", null, null, null, [index]);
						await player.modedDiscard({ cards });
					}
					const vcard = { name: name, isCard: true, storage: { wzxiuge: true } };
					if (nature) {
						vcard.nature = nature;
					}
					event.result.card = get.autoViewAs(vcard);
					event.result.cards = [];
					player
						.when("useCardAfter")
						.filter(evt => evt.getParent() === event.getParent())
						.step(async (event, trigger, player) => {
							const card = get.cardPile(card => get.suit(card) == get.suit(cards[0]));
							if (card) {
								await player.gain({
									cards: [card],
									animate: "gain2",
								});
							}
						});
				},
				locked: false,
				mod: {
					cardUsable(card, player) {
						if (card?.storage?.wzxiuge) {
							return Infinity;
						}
					},
				},
				ai: {
					order: 3,
					result: {
						player(player) {
							if (_status.event.dying) {
								return get.attitude(player, _status.event.dying);
							}
							return 1;
						},
					},
				},
			},
			blocker: {
				charlotte: true,
				onremove: true,
			},
		},
	},
};

export const translate = {
	mb_cuilingyi: "手杀崔令仪",
	mb_cuilingyi_ab: "手杀崔芙",
	mb_cuilingyi_prefix: "手杀",
	mbcaiqiu: "裁裘",
	mbcaiqiu_info: `①每轮开始时，你观看牌堆顶X张牌（X为游戏人数），然后可以获得其中任意张牌。②每轮限一次，其他角色使用牌结算结束后，若你本轮因此技能获得过同名牌，你失去1点体力。`,
	mbxishang: "袭裳",
	mbxishang_info: `锁定技，①游戏开始时，你选择本局形象并获得${get.poptip("mbweizhuang")}。②你不因摸牌而获得牌时，明置之。`,
	mbxishang_append: `<span style="font-family:yuanli">明置牌（移动服定义）：对所有玩家可见的牌。一名角色装备区和判定区的牌都是明置牌，但是一名角色的明置牌不包括其判定区的牌。</span>`,
	mbweizhuang: "褽装",
	mbweizhuang_info: `此技能效果根据你的形象发生变化：${get.poptip("mbweizhuang_guidianx")}${get.poptip("mbweizhuang_dongjiaox")}${get.poptip("mbweizhuang_xiugex")}。`,
	mbweizhuang_guidianx: "桂殿",
	mbweizhuang_guidianx_info: `①有明置牌的角色的结束阶段，你可令以下一个数值-1并发动${get.poptip("mbcaiqiu")}：1.摸牌阶段摸牌数；2.出【杀】次数；3.手牌上限；4.体力值。②每局游戏限X+1次，每X+1张牌被明置后，你令以上一项数值+1（X为游戏人数）。`,
	mbweizhuang_dongjiaox: "东郊",
	mbweizhuang_dongjiaox_info: `每回合每项各限一次，若你的明置牌包含类型数不小于：1，你使用基本牌数值+1；2，你使用锦囊牌指定目标后，可以获得其中一个目标一张牌；3，你使用装备牌结算结束后，可以令一名有明置牌的角色摸两张牌。`,
	mbweizhuang_xiugex: "绣阁",
	mbweizhuang_xiugex_info: `①每回合每项各限一次，你可以弃置一张指定副类别的牌并视为使用一张无次数限制的对应牌，此牌结算结束后获得一张与弃置牌花色相同的牌：1.武器牌，【杀】；2.防具牌，【闪】；3.防御坐骑牌，【桃】；4.进攻坐骑牌，【酒】。②若你的明置牌包含四种花色，将此技能的“弃置”改为“展示”。`,
	"#mbcaiqiu1": "衣为礼之大者，岂可草草而决？",
	"#mbcaiqiu2": "事关颜面，自是要百里挑一。",
	"#mbcaiqiu3": "贱婢好不知耻，竟敢效我衣着。",
	"#mbcaiqiu4": "想是夫君宠汝太甚，竟不知尊卑之礼。",
	"#mbxishang1": "此次观礼，我定可艳压群芳。",
	"#mbxishang2": "妾身天生丽质，岂可对镜独赏？",
	"#mbxishang3": "此等霓裳，方配此山野之趣。",
	"#mbxishang4": "既未逾礼，此衣何不可服？",
	"#mbxishang5": "虽身处闺阁，一不可自屈。",
	"#mbxishang6": "炫服靓妆，不过聊以自娱。",
	"#mbxishang7": "宝衣自当示人，然非等闲可观。",
	"#mbxishang8": "珠以蚌蔽之，衣以箧藏之。",
	"#mb_cuilingyi:die": "铅华难驻容千载，贵贱同归土一丘。",
	"#mbweizhuang_guidian1": "出门难得，唯以自妆为乐。",
	"#mbweizhuang_guidian2": "当择一华服，以尽显妾身之美。",
	"#mbweizhuang_guidian3": "嘉宴在即，自要盛装以待。",
	"#mbweizhuang_guidian4": "衣饰岂可复着，当更新衣以庆。",
	"#mbweizhuang_dongjiao1": "貌美非吾本意，奈何难拒天恩。",
	"#mbweizhuang_dongjiao2": "沉鱼落雁难参比，质本天然第一流。",
	"#mbweizhuang_dongjiao3": "固为妾之所得，何来赏赐直说？",
	"#mbweizhuang_dongjiao4": "此衣妃者所服，贱婢岂敢逾制。",
	"#mbweizhuang_dongjiao5": "此婢不尊主母，该当何罪？",
	"#mbweizhuang_dongjiao6": "妾身受屈良久，夫君何以为谢？",
	"#mbweizhuang_xiuge1": "妾身之美，可入夫君眸中？",
	"#mbweizhuang_xiuge2": "夫君所选，自是雍容非凡。",
	"#mbweizhuang_xiuge3": "哼，尔等婢妾，岂配与我相较。",
	"#mbweizhuang_xiuge4": "景好使人悦，该当小酌一杯。",
	"#mbweizhuang_xiuge5": "面若春桃，亦需华服来饰。",
	"#mbweizhuang_xiuge6": "纵我舍得，夫君可否舍得？",
};

export const dynamicTranslate = {
	mbweizhuang(player, skill) {
		if (!player) {
			return lib.translate[`${skill}_info`];
		}
		if (get.nameList(player).includes("mb_cuilingyi")) {
			const skin = player.skin[player.name2 === "mb_cuilingyi" ? "name2" : "name"],
				index = lib.characterSubstitute["mb_cuilingyi"].map(i => i[0]).indexOf(skin);
			if (index >= 0) {
				const trueSkill = `${skill}_${skin.slice(13, -1)}x`;
				return get.skillInfoTranslation(trueSkill, player, false);
			}
		}
		return "这衣服，岂是你配穿的？";
	},
};

export const characterTitle = {
	mb_cuilingyi: "戴冠金尾",
};

export const rank = "ap";

export const rarity = "legend";
