import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	hm_shen_yl_luzhi: {
		sex: "male",
		group: "shen",
		hp: 4,
		skills: ["hm_jigan", "hm_weizhu", "hm_guiquan"],
	},
};

export const skill = {
	//神卢植
	hm_jigan: {
		trigger: { global: "phaseAfter" },
		setDistanceObj(player) {
			const obj = {};
			for (const i of game.players) {
				if (!obj[i.playerid]) {
					obj[i.playerid] = {};
				}
				for (const j of game.players) {
					//i到j的距离
					obj[i.playerid][j.playerid] = get.distance(i, j);
				}
			}
			player.storage["hm_jigan"] = obj;
		},
		filter(event, player) {
			let storage = player.storage["hm_jigan"];
			if (!storage) {
				lib.skill["hm_jigan"].setDistanceObj(player);
				storage = player.storage["hm_jigan"];
			}
			let bool = false;
			if (
				game.getGlobalHistory("everything", event => {
					if (event.name !== "gain") {
						return false;
					}
					return event.giver;
				}).length
			) {
				bool = true;
			}
			for (const i of game.players) {
				for (const j of game.players) {
					if (storage[i.playerid]?.[j.playerid] !== get.distance(i, j)) {
						bool = true;
					}
				}
			}
			return bool;
		},
		async cost(event, trigger, player) {
			const giver = [];
			game.getGlobalHistory("everything", event => {
				if (event.name !== "gain") {
					return false;
				}
				return event.giver;
			}).forEach(evt => {
				giver.add(evt.giver);
			});
			const storage = player.storage["hm_jigan"];
			const distanceChanged = [];
			for (const i of game.players) {
				for (const j of game.players) {
					if (storage[i.playerid]?.[j.playerid] !== get.distance(i, j)) {
						distanceChanged.add(i);
					}
				}
			}
			const targetsx = [].concat(giver).concat(distanceChanged);
			const next = player.chooseTarget("令其中两名角色分别视为使用一张基本牌");
			next.set("ai", target => {
				const player = get.player();
				const list = get.inpileVCardList(info => {
					if (info[0] !== "basic") {
						return false;
					}
					return target.hasValueTarget({ name: info[2], nature: info[3], isCard: true });
				});
				if (!list.length) {
					return 0;
				}
				return get.attitude(player, target);
			});
			next.set("selectTarget", [2, 2]);
			next.set("targetsx", targetsx);
			next.set("filterTarget", (card, player, target) => {
				const evt = get.event();
				return evt.targetsx.includes(target);
			});
			const result = await next.forResult();
			lib.skill["hm_jigan"].setDistanceObj(player);
			event.result = result;
		},
		async content(event, trigger, player) {
			const { targets } = event;
			for (const target of targets.sortBySeat()) {
				const list = get.inpileVCardList(info => {
					if (info[0] !== "basic") {
						return false;
					}
					return target.hasUseTarget({ name: info[2], nature: info[3], isCard: true });
				});
				if (list.length) {
					const next = target.chooseButton(["是否视为使用一张基本牌？", [list, "vcard"]]);
					next.set("ai", button => {
						const player = get.player();
						const card = {
							name: button.link[2],
							nature: button.link[3],
							isCard: true,
						};
						return player.getUseValue(card);
					});
					const { links } = await next.forResult();
					if (!links?.length) {
						return;
					}
					const card = { name: links[0][2], nature: links[0][3], isCard: true };
					await target.chooseUseTarget(card, true);
				}
			}
		},
		group: "hm_jigan_gameStart",
		subSkill: {
			gameStart: {
				charlotte: true,
				trigger: {
					global: "phaseBefore",
					player: "enterGame",
				},
				silent: true,
				filter(event, player) {
					return event.name !== "phase" || game.phaseNumber === 0;
				},
				async content(event, trigger, player) {
					lib.skill["hm_jigan"].setDistanceObj(player);
				},
			},
		},
	},
	hm_weizhu: {
		enable: "phaseUse",
		usable: 1,
		filterCard: lib.filter.cardRecastable,
		selectCard: [1, Infinity],
		discard: false,
		lose: false,
		allowChooseAll: true,
		async content(event, trigger, player) {
			const { cards } = event;
			await player.recast(cards);
			const equip = Array.from(ui.discardPile.childNodes).filter(c => get.type(c) === "equip");
			if (cards.length >= equip.length) {
				await player.gain(equip);
			} else {
				const next = player.chooseCardButton(equip, true);
				next.set("selectButton", cards.length);
				const result = await next.forResult();
				if (result.bool) {
					await player.gain(result.links);
				}
			}
			if (_status.connectMode) {
				game.broadcastAll(() => (_status.noclearcountdown = true));
			}
			const map = new Map();
			while (player.countCards("he")) {
				const result = await player
					.chooseCardTarget({
						forced: true,
						map: map,
						position: "he",
						prompt: "围铸：请选择要分配的卡牌和目标",
						filterTarget(card, player, target) {
							return player !== target && !get.event().map.has(target);
						},
						filterCard(card) {
							return !card.hasGaintag("hm_weizhu_tag");
						},
						ai1(card) {
							const { player, map } = get.event();
							return Math.max(...game.filterPlayer().map(target => [...ui.selected.cards, card, ...(map.get(target) || [])].reduce((sum, cardx) => sum + get.value(cardx, target) * get.attitude(player, target), 0)));
						},
						ai2(target) {
							const player = get.player();
							const card = ui.selected.cards[0];
							if (card) {
								return get.value(card, target) * get.attitude(player, target);
							}
							return 0;
						},
					})
					.forResult();
				if (result?.bool && result.targets?.length && result.cards?.length) {
					const target = result.targets[0];
					player.addGaintag(result.cards, "hm_weizhu_tag");
					map.set(target, result.cards);
					if (map.size >= cards.length || map.size >= game.countPlayer(target => target !== player)) {
						break;
					}
				} else {
					break;
				}
			}
			if (_status.connectMode) {
				game.broadcastAll(() => {
					delete _status.noclearcountdown;
					game.stopCountChoose();
				});
			}
			if (map.size) {
				const gain_list = [];
				map.forEach((cards, source) => {
					player.line(source, "green");
					gain_list.push([source, cards]);
					source.addTempSkill("hm_weizhu_buff", "roundStart");
				});
				await game
					.loseAsync({
						gain_list: gain_list,
						player: player,
						giver: player,
						animate: "giveAuto",
					})
					.setContent("gaincardMultiple");
			}
		},
		subSkill: {
			tag: {},
			buff: {
				charlotte: true,
				mod: {
					globalFrom(from, to, distance) {
						return distance - 1;
					},
				},
			},
		},
	},
	hm_guiquan: {
		enable: "chooseToUse",
		init(player, skill) {
			player.storage[skill] = [];
		},
		filter(event, player) {
			const cards = player.getCards("hes", { type: "equip" });
			if (!cards.length) {
				return false;
			}
			return lib.inpile.some(name => {
				if (player.getStorage("hm_guiquan").includes(name)) {
					return false;
				}
				if (get.type(name) !== "trick") {
					return false;
				}
				let bool = false;
				for (const card of cards) {
					const vcard = get.autoViewAs({ name }, card);
					if (event.filterCard(vcard, player, event)) {
						bool = true;
					}
				}
				return bool;
			});
		},
		chooseButton: {
			dialog(event, player) {
				const list = [];
				for (const name of lib.inpile) {
					if (player.getStorage("hm_guiquan").includes(name)) {
						continue;
					}
					if (get.type(name) === "trick") {
						list.push(["锦囊", "", name]);
					}
				}
				return ui.create.dialog(get.translation("hm_guiquan"), [list, "vcard"]);
			},
			filter(button, player) {
				const event = _status.event.getParent();
				const card = get.autoViewAs({
					name: button.link[2],
				});
				return event.filterCard(card, player, event);
			},
			backup(links, player) {
				return {
					filterCard(card) {
						return get.type(card) === "equip";
					},
					filterTarget(card, player, target) {
						if (target.hp > player.hp) {
							return false;
						}
						return lib.filter.filterTarget.apply(this, arguments);
					},
					selectCard: 1,
					position: "hes",
					popname: true,
					viewAs: { name: links[0][2] },
					onuse(result, player) {
						const { card } = result;
						player.getStorage("hm_guiquan").add(card.name);
					},
				};
			},
			prompt(links, player) {
				return `将一张装备牌当作${get.translation(links[0][2])}使用`;
			},
		},
		ai: {
			order: 1,
			result: {
				//Waiting For 157
				player(player) {
					const num = 0;
					return 12 - num;
				},
			},
			threaten: 1.6,
		},
	},
};

export const translate = {
	hm_shen_yl_luzhi: "汉末神卢植",
	hm_shen_yl_luzhi_prefix: "汉末神",
	hm_jigan: "积干",
	hm_jigan_info: "每个回合结束后，若有角色交给过其他角色手牌/计算距离发生变化，你可以令其中两名角色分别视为使用一张基本牌。",
	hm_weizhu: "围铸",
	hm_weizhu_info: "出牌阶段限一次，你可以重铸任意张手牌并获得弃牌堆中等量张装备牌，然后你交给等量名其他角色各一张牌，依此法获得牌的角色本轮计算距离-1。",
	hm_guiquan: "贵权",
	hm_guiquan_info: "你可以将一张装备牌当未以此法使用过的锦囊牌对体力不小于你的其他角色使用。",
};

export const characterTitle = {
	hm_shen_yl_luzhi: "鏖战广宗",
};

export const rank = "a";

export const rarity = "legend";
