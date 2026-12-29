import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yue_caozhi: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["dcfuyue", "dcwenlan"],
	},
};

export const skill = {
	//乐曹植
	dcfuyue: {
		mod: {
			ignoredHandcard(card, player) {
				if (get.info("dcfuyue").hasFuyueTag(card)) {
					return true;
				}
			},
			cardDiscardable(card, player, name) {
				if (name === "phaseDiscard" && get.info("dcfuyue").hasFuyueTag(card)) {
					return false;
				}
			},
		},
		audio: 2,
		hiddenCard(player, name) {
			return player.hasCards("hs", card => card.hasGaintag(`eternal_dcfuyue_${name}`));
		},
		enable: ["chooseToUse"],
		filter(event, player) {
			return player.hasCards("hs", card => {
				const name = get.info("dcfuyue").getFuyueName(card);
				if (!name) {
					return false;
				}
				const vcard = get.autoViewAs({ name }, "unsure");
				return event.filterCard(vcard, player, event);
			});
		},
		viewAs(cards, player) {
			if (cards.length) {
				var name = get.info("dcfuyue").getFuyueName(cards[0]),
					nature = null;
				//返回判断结果
				if (name) {
					return { name: name, nature: nature };
				}
			}
			return null;
		},
		prompt(event, player) {
			return `将“赋”牌当该牌所拥有的任意一种牌名使用`;
		},
		position: "hs",
		filterCard(card, player, event) {
			event = event || _status.event;
			const filter = event._backup.filterCard;
			const name = get.info("dcfuyue").getFuyueName(card);
			if (!name) {
				return false;
			}
			return filter(get.autoViewAs({ name }, "unsure"), player, event);
		},
		check(card) {
			const player = get.player(),
				name = get.info("dcfuyue").getFuyueName(card);
			if (!name) {
				return 0;
			}
			if (_status.event.type != "phase") {
				return 1;
			}
			return player.getUseValue({ name }) + 0.1;
		},
		getFuyueName(card) {
			const skill = `eternal_dcfuyue_`;
			let tag = card.gaintag?.find(tag => tag.startsWith(skill));
			if (tag) {
				return tag.slice(skill.length);
			}
			return null;
		},
		hasFuyueTag(card) {
			return card.gaintag?.some(tag => tag.startsWith(`eternal_dcfuyue_`));
		},
		markAsFu(card, player) {
			const name = lib.inpile.filter(name => get.type(name) != "equip" && card.name != name).randomGet();
			// 清标记
			const skill = `eternal_dcfuyue_`;
			let tag = card.gaintag?.find(tag => tag.startsWith(skill));
			if (tag) {
				player.removeGaintag(tag, card);
			}
			if (name) {
				// 加标记
				tag = `${skill}${name}`;
				// 添加临时标记翻译，着重用于重连显示
				game.addTempTag(`dcfuyue_${name}`, `赋(${get.translation(name)})`);
				player.addGaintag(card, tag);
			}
		},
		group: ["dcfuyue_start"],
		subSkill: {
			start: {
				audio: "dcfuyue",
				trigger: {
					global: "phaseBefore",
					player: "enterGame",
				},
				filter(event, player) {
					return event.name !== "phase" || game.phaseNumber === 0;
				},
				forced: true,
				locked: true,
				async content(event, trigger, player) {
					const { markAsFu, hasFuyueTag } = get.info("dcfuyue");
					const cards = player.getCards("h").filter(card => !hasFuyueTag(card));
					cards.forEach(card => {
						markAsFu(card, player);
					});
				},
			},
		},
		ai: {
			threaten: 1.5,
			order: 11,
			result: { player: 1 },
			respondSha: true,
			respondShan: true,
			skillTagFilter(player, tag) {
				const fuCards = player.getCards("hs", card => get.info("dcfuyue").hasFuyueTag(card));
				let name;
				if (tag === "respondSha") {
					name = "sha";
				} else if (tag === "respondShan") {
					name = "shan";
				} else {
					return false;
				}
				return fuCards.some(card => get.info("dcfuyue").getFuyueName(card) === name);
			},
		},
	},
	dcwenlan: {
		init(player, skill) {
			player.addSkill(skill + "_mark");
		},
		onremove(player, skill) {
			player.removeSkill(skill + "_mark");
		},
		audio: 2,
		trigger: { player: ["useCardAfter", "respondAfter"] },
		filter(event, player) {
			const evts = game.getAllGlobalHistory("everything", evt => ["useCard", "respond"].includes(evt.name) && evt.player == player && get.type(evt.card) != "delay", event);
			if (evts.length < 2) {
				return false;
			}
			if (evts.indexOf(event) % 2 !== 1) {
				return false;
			}
			const { isFuyueCard, getNames } = get.info("dcwenlan");
			const bool1 = isFuyueCard(event, player);
			const lastEvt = evts.at(-2);
			const bool2 = isFuyueCard(lastEvt, player);
			const names1 = getNames(event, player);
			const names2 = getNames(lastEvt, player);
			return (bool1 && bool2 && names1.containsSome(...names2)) || player.hasCards("h");
		},
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			const evts = game.getAllGlobalHistory("everything", evt => ["useCard", "respond"].includes(evt.name) && evt.player == player && get.type(evt.card) != "delay", trigger);
			const { markAsFu } = get.info("dcfuyue");
			const { isFuyueCard, getNames } = get.info(event.name);
			// 本次是否为“赋”
			const bool1 = isFuyueCard(trigger, player);
			const lastEvt = evts.at(-2);
			const bool2 = isFuyueCard(lastEvt, player);
			const names1 = getNames(trigger, player);
			const names2 = getNames(lastEvt, player);
			if (bool1 && bool2 && names1.containsSome(...names2)) {
				const num = names1.length + names2.length;
				const cards = [];
				const names = [];
				for (let i = 0; i < num; i++) {
					const card = get.cardPile2(cardx => {
						return !cards.includes(cardx) && !names.includes(cardx.name) && (names1.includes(cardx.name) || names2.includes(cardx.name));
					});
					if (card) {
						cards.push(card);
						names.push(card.name);
					} else {
						continue;
					}
				}
				if (cards.length > 0) {
					await player.gain({
						cards,
						animate: "draw",
					});
					player.getCards("h", card => cards.includes(card)).forEach(card => markAsFu(card, player));
				}
			} else if (player.hasCards("h")) {
				const result = await player
					.chooseCard({
						prompt: `文澜：选择任意张手牌标记为“赋”或替换“赋”牌名`,
						position: "h",
						selectCard: [1, Infinity],
						allowChooseAll: true,
						forced: true,
					})
					.set("ai", card => 5 - get.value(card))
					.forResult();
				if (result?.bool && result.cards?.length) {
					for (const card of result.cards) {
						markAsFu(card, player);
					}
				}
			}
		},
		ai: {
			combo: "dcfuyue",
			threaten: 1.2,
		},
		getNames(event, player) {
			const skill = `eternal_dcfuyue_`;
			const evtx = player.getAllHistory(
				"lose",
				evtx =>
					evtx.getParent() === event &&
					Object.keys(evtx.gaintag_map).some(i => {
						return evtx.gaintag_map[i].some(tag => tag.startsWith(skill));
					})
			)?.[0];
			if (!evtx) {
				return [];
			}
			const list = Object.keys(evtx.gaintag_map).reduce((sum, i) => {
				const tag = evtx.gaintag_map[i].find(tag => tag.startsWith(skill));
				if (tag) {
					// @ts-ignore
					sum.add(tag.slice(skill.length));
				}
				return sum;
			}, []);
			return list.addArray([event.card.name, event.cards[0].name]);
		},
		isFuyueCard(event, player) {
			const skill = `eternal_dcfuyue_`;
			return player.hasAllHistory(
				"lose",
				evtx =>
					evtx.getParent() === event &&
					event.cards.length == 1 &&
					Object.keys(evtx.gaintag_map).some(i => {
						return evtx.gaintag_map[i].some(tag => tag.startsWith(skill));
					})
			);
		},
		subSkill: {
			mark: {
				charlotte: true,
				init(player, skill) {
					const evts = game.getAllGlobalHistory("everything", evt => ["useCard", "respond"].includes(evt.name) && evt.player == player && get.type(evt.card) != "delay");
					if (evts.length) {
						const evt = evts.at(-1);
						const { isFuyueCard, getNames } = get.info("dcwenlan");
						const bool = isFuyueCard(evt, player);
						const names = getNames(evt, player);
						player.setStorage(skill, { bool, names }, true);
					}
				},
				onremove(player, skill) {
					delete player.storage[skill];
					player.removeTip(skill);
				},
				trigger: { player: ["useCard1", "respond"] },
				forced: true,
				popup: false,
				firstDo: true,
				filter(event, player) {
					return get.type(event.card) != "delay";
				},
				async content(event, trigger, player) {
					const { isFuyueCard, getNames } = get.info("dcwenlan");
					const bool = isFuyueCard(trigger, player);
					const names = getNames(trigger, player);
					player.setStorage(event.name, { bool, names }, true);
					if (bool) {
						player.addTip(
							event.name,
							`${get.translation(event.name)} ${player
								.getStorage(event.name, { bool: false, names: [] })
								.names.map(name => get.translation(name))
								.join("、")}`
						);
					} else {
						player.removeTip(event.name);
					}
				},
				intro: {
					content(storage = { bool: false, names: [] }, player) {
						if (storage?.bool) {
							return `<br><li>使用的上一张牌为“赋”<li>牌名：${storage.names.map(name => get.translation(name)).join("、")}`;
						}
						return "寥落纸上数言";
					},
				},
			},
		},
	},
};

export const translate = {
	yue_caozhi: "乐曹植",
	yue_caozhi_prefix: "乐",
	dcfuyue: "赋乐",
	dcfuyue_info: "锁定技。①游戏开始时，你将手牌标记为“赋”。②你的“赋”牌不计入手牌上限。③当你标记手牌为“赋”时，你令其随机获得另一种非装备牌牌名。④你使用“赋”牌时可选择使用该牌所拥有的任意一种牌名。",
	dcwenlan: "文澜",
	dcwenlan_info: "当你每使用或打出两张牌结算结束后，若这两张牌均为“赋”且包含相同牌名，则你从牌堆中获得这两张“赋”包含牌名的牌各一张并标记为“赋”；否则你选择任意张手牌，随机变更其中的“赋”获得的牌名并将其余牌标记为“赋”。",
	"#dcfuyue1": "曲终人不见，邺下风冷，落梅如坟。",
	"#dcfuyue2": "人言江南丝竹好，偏我来时不逢春。",
	"#dcwenlan1": "胸中万仞，寥落纸上数言。",
	"#dcwenlan2": "欲写当年白马篇，笺已破，笔已残。",
	"#yue_caozhi:die": "志较天高，命犹纸薄。",
};

export const characterTitle = {
	yue_caozhi: "漱律缀章",
};

export const rank = "s";

export const rarity = "legend";
