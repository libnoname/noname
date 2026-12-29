import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ym_luoguanzhong: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["ymzhuhun", "ymjingshi", "ymranhan"],
	},
};

export const skill = {
	//罗贯中
	ymzhuhun: {
		audio: 2,
		trigger: {
			player: "enterGame",
			global: "phaseBefore",
		},
		filter(event, player) {
			return event.name != "phase" || game.phaseNumber == 0;
		},
		locked: false,
		forced: true,
		async content(event, trigger, player) {
			if (!_status.characterlist) {
				game.initCharacterList();
			}
			_status.characterlist.randomSort();
			const list = _status.characterlist.randomGets(4);
			if (!list.length) {
				player.popup("没有武将牌？");
				return;
			}
			let num = list.length;
			await player.draw({ num });
			num = Math.min(num, player.countCards("h"));
			get.info(event.name).addVisitors(list, player);
			const huns = list.map(name => game.createCard(`huashen_card_${name}`, " ", " "));
			await player.showCards(huns, `${get.translation(player)}发动了〖${get.translation(event.name)}〗`);
			const result = await player
				.chooseToMove_new({
					prompt: "著魂",
					forced: true,
					list: [
						["你的手牌", player.getCards("h")],
						["魂对应的卡牌", []],
						["魂", huns],
					],
					huns: huns,
					num: num,
					filterMove(from, to, moved) {
						const { huns, player } = get.event();
						if (from?.link && huns.includes(from.link) && typeof to == "number") {
							return false;
						}
						if (from?.link && huns.includes(from.link) && to?.link && player.getCards("h").includes(to.link)) {
							return false;
						}
						return true;
					},
					filterOk(moved) {
						const { num, huns } = get.event();
						if ([moved[1], moved[0]].some(move => move.containsSome(...huns))) {
							return false;
						}
						return moved?.[1]?.length == num;
					},
					processAI(list) {
						const { player, huns, num } = get.event();
						const cards = player.getCards("h");
						cards.sort((a, b) => get.value(a) - get.value(b));
						const cardx = cards.slice(num);
						return [cards.removeArray(cardx), cardx, huns];
					},
				})
				.forResult();
			if (result?.bool && result.moved?.length) {
				const moved = result.moved;
				const cards = moved?.[1],
					huns = moved?.[2];
				if (huns?.length) {
					player.setStorage(event.name, [huns, []], true);
				}
				if (cards?.length) {
					await player.addToExpansion({ cards: cards.reverse(), source: player, animate: "give", gaintag: [event.name] });
				}
			}
		},
		addVisitors(characters, player) {
			_status.characterlist.removeArray(characters);
			game.log(player, "将", "#y" + get.translation(characters), "加入了", "#g“著魂”");
			game.broadcastAll(
				(player, characters) => {
					player.tempname.addArray(characters);
					player.$draw(
						characters.map(name => {
							const cardname = "huashen_card_" + name;
							const skills = get.character(name, 3) ?? [];
							const translates = skills.map(skill => `${lib.translate[skill]}：${lib.translate[skill + "_info"]}`).join("<br>");
							lib.card[cardname] = {
								fullimage: true,
								image: "character:" + name,
								skills: [],
							};
							lib.translate[cardname] = get.slimName(name);
							lib.translate[`${cardname}_info`] = translates;
							return game.createCard(cardname, " ", " ");
						}),
						"nobroadcast"
					);
				},
				player,
				characters
			);
		},
		removeVisitors(characters, player) {
			if (Array.isArray(player.tempname)) {
				game.broadcastAll((player, characters) => player.tempname.removeArray(characters), player, characters);
			}
			const storage = player.getStorage("ymzhuhun");
			player.setStorage("ymzhuhun", [storage[0].slice(0).removeArray(characters), storage[1]], true);
			_status.characterlist.addArray(characters);
			game.log(player, "移去了", "#y" + get.translation(characters));
		},
		marktext: "魂",
		onremove(player, skill) {
			const cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile({ cards });
			}
			const characters = player.storage[skill]?.[0]?.map(card => card.name.replace("huashen_card_", ""));
			if (characters?.length) {
				get.info(skill).removeVisitors(characters, player);
			}
			const characterx = player.storage[skill]?.[1]?.map(card => card.name.replace("huashen_card_", ""));
			if (characterx?.length) {
				get.info(skill).removeVisitors(characterx, player);
			}
			delete player.storage[skill];
		},
		intro: {
			markcount(storage, player) {
				return storage?.[0]?.length;
			},
			mark(dialog, [anhun, minghun], player) {
				if (anhun?.length) {
					dialog.add(`暗魂数：${anhun.length}`);
					if (player.isUnderControl(true)) {
						dialog.addSmall([anhun, "card"]);
					}
				}
				if (minghun?.length) {
					dialog.add(`明魂数：${minghun.length}`);
					dialog.addSmall([minghun, "card"]);
				}
				const cards = player.getExpansions("ymzhuhun");
				if (cards.length) {
					dialog.add("剩余提示牌");
					dialog.addAuto(cards);
				} else {
					dialog.add("无提示牌");
				}
			},
		},
	},
	ymjingshi: {
		audio: 2,
		trigger: { global: "phaseBegin" },
		filter(event, player) {
			return player !== event.player && player.storage.ymzhuhun?.[0]?.length;
		},
		popup: false,
		async cost(event, trigger, player) {
			const target = trigger.player;
			const storage = player.storage.ymzhuhun,
				cards = player.getExpansions("ymzhuhun");
			if (!storage?.[0]?.length) {
				return;
			}
			const createDialog = ["经世：你可以根据卡牌提示选择一张武将牌", [[storage[0], "card"]]];
			if (cards.length) {
				createDialog[1].push(cards.slice(0).randomSort());
			}
			if (cards.length < storage[0].length) {
				createDialog[1].push([[["nocard", "此武将牌上没有放牌"]], "tdnodes"]);
			}
			//加一个小巧思
			const numx = Math.max(1, storage[0].length - cards.length);
			const result = await target
				.chooseButton({
					createDialog,
					filterButton(button) {
						const { cards } = get.event();
						if (!ui.selected.buttons?.length) {
							return cards.includes(button.link) || button.link === "nocard";
						}
						return !cards.includes(button.link) && button.link !== "nocard";
					},
					selectButton: 2,
					ai(button) {
						const { player, target, storage } = get.event();
						if (get.attitude(player, target) > 0 || storage?.[0].length > 1) {
							return 1 + Math.random();
						}
						return 0;
					},
				})
				.set("storage", storage)
				.set("target", player)
				.set("cards", cards)
				.forResult();
			if (result?.bool && result.links?.length) {
				event.result = {
					bool: true,
					cost_data: [result.links, numx],
				};
			}
		},
		async content(event, trigger, player) {
			const target = trigger.player;
			target.logSkill(event.name, player);
			const {
				cost_data: [[link, hun], numx],
			} = event;
			const storage = player.storage.ymzhuhun,
				cards = player.getExpansions("ymzhuhun");
			const num = cards.indexOf(link),
				card = cards[num],
				anhun = storage[0][num];
			if (card) {
				await player.loseToDiscardpile({ cards: [card] });
			}
			get.info("ymzhuhun").removeVisitors([anhun], player);
			storage[0].remove(anhun);
			storage[1].push(anhun);
			player.setStorage("ymzhuhun", storage, true);
			let bool = false;
			if (hun == anhun) {
				//如果是没牌的情况则根据numx进行一次随机判定
				if ((num == -1 && link == "nocard" && Math.random() <= 1 / numx) || card == link) {
					bool = true;
				}
			}
			if (bool) {
				player.popup("洗具");
				await player.draw(2);
				if (player.countCards("he") > 1 && target?.isIn()) {
					await player
						.chooseToGive({
							prompt: `你可以交给${get.translation(target)}两张牌`,
							position: "he",
							target,
							selectCard: 2,
							ai(card) {
								const { player, target } = get.event();
								if (get.attitude(player, target) > 0) {
									return 8 - get.value(card);
								}
								return 0;
							},
						})
						.set("target", target)
						.forResult();
				}
			} else {
				player.popup("杯具");
			}
			if (!player.storage.ymzhuhun?.[0]?.length) {
				get.info("ymzhuhun").removeVisitors(player.storage.ymzhuhun[1], player);
				player.setStorage("ymzhuhun", [[], []], true);
				await player.useSkill("ymzhuhun");
			}
		},
		ai: { combo: "ymzhuhun" },
	},
	ymranhan: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return !get.cardPile("huhaibi", "field") && game.hasPlayer(current => current.hasDiscardableCards(player, "ej"));
		},
		chooseButton: {
			dialog(event, player) {
				const dialog = [get.prompt("ymranhan")];
				for (const target of game.players.sortBySeat()) {
					if (target.hasDiscardableCards(player, "e")) {
						dialog.push(`<div class="text center">${get.translation(target)}的装备区</div>`);
						dialog.push(target.getDiscardableCards(player, "e"));
					}
					if (target.hasDiscardableCards(player, "j")) {
						dialog.push(`<div class="text center">${get.translation(target)}的判定区</div>`);
						dialog.push(target.getDiscardableCards(player, "j"));
					}
				}
				return dialog;
			},
			select: [1, Infinity],
			filter(button) {
				const link = button.link;
				if (!ui.selected.buttons?.length) {
					return true;
				}
				return !ui.selected.buttons?.map(b => b.link).some(card => get.suit(card) === get.suit(button.link));
			},
			check(button) {
				const owner = get.owner(button.link);
				const player = get.player();
				if (get.attitude(player, owner) > 0) {
					return get.position(button.link) == "j";
				} else {
					return get.position(button.link) == "e" && get.value(button.link) > 0;
				}
			},
			backup(links, player) {
				return {
					audio: "ymranhan",
					cards: links,
					log: false,
					delay: false,
					async content(event, trigger, player) {
						const skill = "ymranhan";
						const cards = get.info(event.name).cards;
						const targets = cards
							.map(card => get.owner(card))
							.unique()
							.sortBySeat();
						player.logSkill(skill, targets);
						for (const target of targets) {
							const cardx = cards.filter(card => target.getCards("ej").includes(card));
							if (cardx.length) {
								await target.modedDiscard({ cards: cardx, discarder: player });
							}
						}
						if (!lib.inpile.includes("huhaibi")) {
							lib.inpile.push("huhaibi");
						}
						const card = game.createCard2("huhaibi", "spade", 5);
						if (card) {
							player.$gain2(card);
							await player.equip(card);
						}
					},
				};
			},
		},
		ai: {
			order: 10,
			result: {
				player: 1,
			},
		},
	},
	//湖海笔
	huhaibi_skill: {
		equipSkill: true,
		trigger: {
			player: ["equipAfter", "phaseJieshuBegin"],
			global: "damageBegin1",
		},
		init(player, skill) {
			player.setStorage(skill, ["wei", "shu", "wu", "qun"], true);
		},
		onremove(player, skill) {
			delete player.storage[skill];
		},
		filter(event, player) {
			if (event.name == "damage") {
				if (!event.source?.isIn() || !event.player?.isIn()) {
					return false;
				}
				const storage = player.storage.huhaibi_skill ?? ["wei", "shu", "wu", "qun"];
				const index1 = storage.indexOf(event.source.group),
					index2 = storage.indexOf(event.player.group);
				if (index1 === -1 || index2 === -1) {
					return false;
				}
				return Math.abs(index1 - index2) === 1;
			}
			return event.name == "phaseJieshu" || event.card.name == "huhaibi";
		},
		async cost(event, trigger, player) {
			if (trigger.name == "damage") {
				event.result = {
					bool: true,
				};
			} else {
				if (!player.storage[event.skill]) {
					player.setStorage(event.skill, ["wei", "shu", "wu", "qun"], true);
				}
				const storage = player.storage[event.skill];
				const choices = storage.map((group, index) => [index + 1, "", group]);
				const result = await player
					.chooseToMove({
						list: [
							[
								"你可以调整湖海笔上势力的顺序",
								[
									choices,
									(item, type, position, noclick, node) => {
										let showCard = [item[0], item[1], `${get.translation(item[2])}`];
										node = ui.create.buttonPresets.vcard(showCard, type, position, noclick);
										node.node.info.innerHTML = `<span style = "color:#ffffff">${item[0]}</span>`;
										node.node.info.style["font-size"] = "20px";
										node._link = node.link = item;
										node._customintro = uiintro => {
											uiintro.add(get.translation(node._link[2]));
											uiintro.addText(`相邻势力互相造成伤害+1`);
											return uiintro;
										};
										return node;
									},
								],
							],
						],
						//插眼等
						//processAI(list) {},
					})
					.set("choices", choices)
					.set("storage", storage)
					.forResult();
				if (result?.bool && result.moved?.length) {
					event.result = {
						bool: true,
						cost_data: result.moved[0].map(i => i[2]),
					};
				}
			}
		},
		async content(event, trigger, player) {
			if (trigger.name == "damage") {
				trigger.num++;
			} else {
				const { cost_data: groups } = event;
				player.setStorage(event.name, groups, true);
			}
		},
		intro: { content: "$" },
	},
};

export const translate = {
	ym_luoguanzhong: "春秋罗贯中",
	ym_luoguanzhong_prefix: "春秋",
	ymzhuhun: "著魂",
	ymzhuhun_info: "游戏开始时，你随机亮出四张未加入游戏的武将牌，确认后洗混扣置（仅对你可见），然后你摸等量的牌并在每张扣置的武将牌上正面朝上放置一张手牌，称为“魂”。",
	ymjingshi: "经世",
	ymjingshi_info: `其他角色回合开始时，其可以根据“魂”的提示猜测并翻开一张扣置的武将牌，若猜对，你摸两张牌并可以交给其两张牌。当所有武将牌被翻开后，你移去这些牌并发动${get.poptip("ymzhuhun")}。`,
	ymranhan: "染瀚",
	ymranhan_info: `出牌阶段限一次，你可以弃置场上任意张花色各不同的牌，将游戏外的${get.poptip("huhaibi")}置入装备区。`,
	huhaibi_skill: "湖海笔",
	huhaibi_skill_info: "结束阶段或当此牌置入你的装备区后，你可以调整笔上势力的顺序；笔上相邻势力的角色互相造成的伤害+1；此牌离开你的装备区时销毁。",
};

export const characterTitle = {
	ym_luoguanzhong: "湖海散人",
};
