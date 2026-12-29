import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_sb_zhugeliang: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["dcsbjingmou", "dcsbguyi"],
		names: "诸葛|亮",
		clans: ["琅琊诸葛氏"],
	},
};

export const skill = {
	//谋诸葛亮
	dcsbjingmou: {
		audio: 2,
		audioname: ["dc_sb_zhugeliang_shadow"],
		derivation: "dcsbdingnan",
		zhuanhuanji(player, skill) {
			player.storage[skill] = !player.storage[skill];
			player.changeSkin({ characterName: "dc_sb_zhugeliang" }, `dc_sb_zhugeliang${player.storage[skill] ? "_shadow" : ""}`);
		},
		marktext: "☯",
		mark: true,
		intro: {
			content(storage, player) {
				return `任意角色出牌阶段开始时，若你未有记录的花色或牌类型，你可弃置任意张牌并秘密记录其中包含的至多三种花色与牌类型。有角色使用与你记录的花色或类型相同的牌时，移除该记录。${storage ? "此牌结算后将其交给任意一名角色" : "你可令此牌无效并弃置牌堆顶一张牌，若与此牌花色一致对其造成1点火焰伤害"}。`;
			},
		},
		trigger: { global: "phaseUseBegin" },
		filter(event, player) {
			return player.hasDiscardableCards(player, "he") && !player.getStorage("dcsbjingmou_mark").length;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseToDiscard({
					prompt: get.prompt(event.skill),
					prompt2: "弃置任意张牌并记录其中包含的至多三种花色与类型",
					selectCard: [1, Infinity],
					complexCard: true,
					position: "he",
					chooseonly: true,
					ai(card) {
						if (card.hasGaintag("dcsbguyi_tag")) {
							return 10 - get.value(card);
						}
						if (ui.selected.cards?.length < 2) {
							return 7 - get.value(card);
						}
						return 0;
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const { cards } = event;
			const types = cards.map(card => get.type2(card)).unique();
			const suits = cards.map(card => get.suit(card)).unique();
			await player.discard({ cards, discarder: player });
			const typeMap = {};
			types.forEach(type => {
				typeMap[get.translation(type)] = type;
			});
			const suitMap = {};
			suits.forEach(suit => {
				suitMap[get.translation(suit)] = suit;
			});
			const result = await player
				.chooseButton({
					createDialog: [
						"靖谋：记录至多三种花色与类型",
						[
							[types.slice(0).map(type => get.translation(type)), "tdnodes"],
							[suits.slice(0).map(suit => get.translation(suit)), "tdnodes"],
						],
					],
					selectButton: [1, 3],
					complexButton: true,
					filterButton(button) {
						let { types, suits } = get.event();
						types = types.slice(0).map(type => get.translation(type));
						suits = suits.slice(0).map(suit => get.translation(suit));
						if (!ui.selected.buttons?.length) {
							return true;
						}
						const selectedTypes = ui.selected.buttons.filter(b => types.includes(b.link)).length;
						const selectedSuits = ui.selected.buttons.filter(b => suits.includes(b.link)).length;
						if (types.includes(button.link)) {
							return selectedTypes < Math.min(3, types.length);
						} else if (suits.includes(button.link)) {
							return selectedSuits < Math.min(3, suits.length);
						}
						return true;
					},
					ai(button) {
						return 1 + Math.random();
					},
				})
				.set("types", types)
				.set("suits", suits)
				.forResult();
			if (result?.bool && result.links?.length) {
				const { links } = result;
				const list = [];
				for (const link of links) {
					if (typeMap[link]) {
						list.push(typeMap[link]);
					}
					if (suitMap[link]) {
						list.push(suitMap[link]);
					}
				}
				player.markAuto(`${event.name}_mark`, list);
			}
		},
		group: ["dcsbjingmou_change", "dcsbjingmou_mark"],
		subSkill: {
			mark2: { charlotte: true, onremove: true },
			mark: {
				audio: "dcsbjingmou",
				forced: true,
				onremove: true,
				audioname: ["dc_sb_zhugeliang_shadow"],
				intro: {
					content(storage, player) {
						let str = `<li>已移除过：${get.translation(player.getStorage("dcsbjingmou_mark2"))}`;
						if (player.isUnderControl(true)) {
							str += `<li>已记录：${get.translation(storage)}`;
						} else {
							str += `<li>已记录${storage?.length || 0}个花色或类型数`;
						}
						return str;
					},
				},
				trigger: { global: "useCard" },
				logTarget: "player",
				filter(event, player) {
					return [get.type2(event.card), get.suit(event.card)].some(link => player.getStorage("dcsbjingmou_mark").includes(link));
				},
				async content(event, trigger, player) {
					const links = [get.type2(trigger.card), get.suit(trigger.card)].filter(link => player.getStorage(event.name).includes(link));
					player.unmarkAuto(event.name, links);
					player.markSkill(event.name);
					player.addSkill("dcsbjingmou_mark2");
					player.markAuto("dcsbjingmou_mark2", links);
					if (player.getStorage("dcsbjingmou_mark2").length >= 7) {
						await player.addSkills("dcsbdingnan");
					}
					const {
						targets: [target],
					} = event;
					if (!player.storage.dcsbjingmou) {
						const result = await player
							.chooseBool({
								prompt: get.prompt(event.name, target),
								prompt2: `令${get.translation(trigger.card)}无效并弃置牌堆顶的一张牌。若与此牌花色相同则对其造成1点火焰伤害`,
								ai() {
									const { player, target, card, targets } = get.event();
									let effect = 0;
									if (card.name === "wuxie" || card.name === "shan") {
										if (get.attitude(player, target) < -1) {
											effect = -1;
										}
									} else if (targets?.length) {
										for (let i = 0; i < targets.length; i++) {
											effect += get.effect(targets[i], card, target, player);
										}
									}
									if (effect < 0) {
										if (card.name === "sha") {
											const targetx = targets[0];
											if (targetx === player) {
												return !player.countCards("h", "shan");
											} else {
												return targetx.hp === 1 || (targetx.countCards("h") <= 2 && targetx.hp <= 2);
											}
										} else {
											return true;
										}
									}
									return false;
								},
							})
							.set("target", target)
							.set("targets", trigger.targets)
							.set("card", trigger.card)
							.forResult();
						if (result?.bool) {
							trigger.targets.length = 0;
							trigger.all_excluded = true;
							const cards = get.cards(1);
							const str = `<div class="text center">${get.translation(player)}发动了〖${get.translation(event.name)}〗</div>`;
							const videoId = lib.status.videoId++;
							game.addVideo("cardDialog", null, [str, get.cardsInfo(cards), videoId]);
							game.broadcastAll("createDialog", videoId, str, cards);
							await game.cardsDiscard(cards);
							game.log(player, "弃置了", cards, "#g（源自牌堆）");
							await game.delay(2);
							game.addVideo("cardDialog", null, videoId);
							game.broadcastAll("closeDialog", videoId);
							if (get.suit(trigger.card) === get.suit(cards[0])) {
								await trigger.player.damage("fire");
							}
						}
					} else {
						player
							.when({ global: "useCardAfter" })
							.filter(evt => evt === trigger && evt.cards?.filterInD("od")?.length)
							.step(async (event, trigger, player) => {
								const cards = trigger.cards.filterInD("od");
								const result = await player
									.chooseTarget({
										prompt: `靖谋：将${get.translation(cards)}交给一名角色`,
										ai(target) {
											return get.attitude(get.player(), target);
										},
									})
									.forResult();
								if (result?.bool && result.targets?.length) {
									const target = result.targets[0];
									player.line(target);
									await target.gain({ cards, animate: "gain2", giver: player });
								}
							});
					}
					player.changeZhuanhuanji("dcsbjingmou");
				},
			},
			change: {
				audio: "dcsbjingmou",
				audioname: ["dc_sb_zhugeliang_shadow"],
				trigger: {
					global: "phaseBefore",
					player: "enterGame",
				},
				filter(event, player) {
					return event.name !== "phase" || game.phaseNumber === 0;
				},
				prompt2(event, player) {
					return `切换【靖谋】为状态${player.storage.dcsbjingmou ? "阳" : "阴"}`;
				},
				check: () => Math.random() > 0.5,
				async content(event, trigger, player) {
					player.changeZhuanhuanji("dcsbjingmou");
				},
			},
		},
	},
	dcsbdingnan: {
		audio: 2,
		audioname: ["dc_sb_zhugeliang_shadow"],
		enable: "phaseUse",
		usable: 1,
		filterTarget: true,
		selectTarget: [1, Infinity],
		multitarget: true,
		multiline: true,
		async content(event, trigger, player) {
			const { targets } = event;
			for (const target of targets.sortBySeat()) {
				const result = await target
					.chooseToRespond({
						filterCard(card, player, event) {
							if (get.name(card) !== "sha") {
								return false;
							}
							return lib.filter.cardRespondable(card, player, event);
						},
						prompt: `定南：打出一张【杀】，否则受到${get.translation(player)}的1点伤害`,
						ai(card) {
							return 1 + Math.random();
						},
					})
					.forResult();
				if (!result?.bool) {
					await target.damage();
				}
			}
		},
		ai: {
			order: 5,
			result: {
				player: 1,
				target: -1,
			},
		},
	},
	dcsbguyi: {
		audio: 2,
		audioname: ["dc_sb_zhugeliang_shadow"],
		forced: true,
		trigger: {
			player: "loseAfter",
			global: ["phaseBegin", "equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		onremove(player, skill) {
			player.removeGaintag(`${skill}_tag`);
		},
		filter(event, player) {
			if (event.name === "phase") {
				return !player.hasCards("h", card => card.hasGaintag("dcsbguyi_tag"));
			}
			if (player.countMark("dcsbguyi_used") > 2) {
				return false;
			}
			const evt = event.getl?.(player);
			return evt?.cards2?.length;
		},
		getIndex(event, player) {
			if (event.name === "phase") {
				return 1;
			}
			let num = 0;
			const evt = event.getl?.(player);
			for (const i in evt.gaintag_map) {
				if (evt.gaintag_map[i].includes("dcsbguyi_tag")) {
					num++;
				}
			}
			return num;
		},
		async content(event, trigger, player) {
			if (trigger.name === "phase") {
				await player.draw(1);
				if (!player.hasCards("h")) {
					return;
				}
				const result = await player
					.chooseCard({
						prompt: "孤熠：选择一张手牌标记为“熠”",
						forced: true,
						position: "h",
						ai(card) {
							return get.player().getUseValue(card);
						},
					})
					.forResult();
				if (result?.bool && result.cards?.length) {
					player.addGaintag(result.cards, `${event.name}_tag`);
				}
			} else {
				const num = Math.min(7, player.countMark("dcsbguyi_round") + 1);
				const cards = get.cards(num, true);
				await game.cardsGotoOrdering(cards);
				const result = await player
					.chooseToMove_new({
						prompt: "孤熠：获得一张牌标记为“熠”并将其余牌以任意顺序放回牌堆顶（靠左的在上）",
						forced: true,
						list: [["牌堆顶", cards], ["获得"]],
						filterMove(from, to, moved) {
							if (to === 1 && moved[1].length >= 1) {
								return false;
							}
							return true;
						},
						filterOk(moved) {
							return moved[1].length === 1;
						},
						processAI(list) {
							const cards = list[0][1].slice(0).sort((a, b) => {
								return get.value(b) - get.value(a);
							});
							return [cards.splice(1), cards];
						},
					})
					.forResult();
				if (result?.bool && result.moved?.length) {
					player.addTempSkill(`${event.name}_used`);
					player.addMark(`${event.name}_used`, 1, false);
					player.addTempSkill(`${event.name}_round`, "roundStart");
					player.addMark(`${event.name}_round`, 1, false);
					const { moved } = result;
					const top = moved[0];
					const gains = moved[1];
					if (gains.length) {
						await player.gain({
							cards: gains,
							animate: "gain2",
							gaintag: ["dcsbguyi_tag"],
						});
					}
					await game.cardsGotoPile(top.reverse(), "insert");
				}
			}
		},
		mod: {
			aiOrder(player, card, num) {
				if (get.itemtype(card) === "card" && card.hasGaintag("dcsbguyi_tag")) {
					return num + 0.1;
				}
			},
			aiValue(player, card, num) {
				if (get.itemtype(card) === "card" && card.hasGaintag("dcsbguyi_tag")) {
					return num / 10;
				}
			},
			aiUseful() {
				return lib.skill.dcsbguyi.mod.aiValue.apply(this, arguments);
			},
		},
		subSkill: {
			tag: {},
			used: { charlotte: true, onremove: true },
			round: { charlotte: true, onremove: true },
		},
	},
};

export const translate = {
	dc_sb_zhugeliang: "新杀谋诸葛亮",
	dc_sb_zhugeliang_prefix: "新杀谋",
	dcsbjingmou: "靖谋",
	dcsbjingmou_info: `转换技，①游戏开始时你可自选阴阳状态；②任意角色出牌阶段开始时，若你未有记录的花色或牌类型，你可弃置任意张牌并秘密记录其中包含的至多三种花色与牌类型。有角色使用与你记录的花色或类型相同的牌时，移除该记录。阳：你可令此牌无效并弃置牌堆顶一张牌，若与此牌花色一致对其造成1点火焰伤害；阴：此牌结算后将其交给任意一名角色。若你移除过所有花色与类型，你获得${get.poptip("dcsbdingnan")}。`,
	dcsbdingnan: "定南",
	dcsbdingnan_info: "出牌阶段限一次，你可令任意名角色依次打出一张【杀】，否则受到1点伤害。",
	dcsbguyi: "孤熠",
	dcsbguyi_info: "锁定技，每回合限三次，“熠”牌离开手牌区后，观看牌堆顶X张牌选择其中一张牌获得并标记为“熠”，然后以任意顺序放回牌堆顶（X为本轮触发此效果的次数且至多为7）；每回合开始时，若你手牌中没有“熠”牌，你摸一张牌并选择一张手牌标记为“熠”。",
	"#dcsbjingmou1": "不服王化者，当死此谷中！",
	"#dcsbjingmou2": "盘蛇一炬，万骨成焦，顺天者昌，逆天者亡。",
	"#dcsbguyi1": "孤影照寒旌，忽见旧甲悬东壁，欲唤始觉非故人。",
	"#dcsbguyi2": "雨中持炬唤天晴，莫谓星火微，终照山河醒。",
	"#dcsbdingnan1": "七擒七纵南疆定，三顾三分天下平。",
	"#dcsbdingnan2": "自此南中归汉，汉亦不负南中。",
	"#dc_sb_zhugeliang:die": "吾虽功于社稷，必损寿矣。",
	"#dcsbjingmou_dc_sb_zhugeliang_shadow1": "尔若再叛，王师所至，人与林俱焚。",
	"#dcsbjingmou_dc_sb_zhugeliang_shadow2": "江山在德不在险，民心在帛不在戈。",
	"#dcsbguyi_dc_sb_zhugeliang_shadow1": "二十八宿悬孤灯，独照我衣霜浓。",
	"#dcsbguyi_dc_sb_zhugeliang_shadow2": "欲举杯，无人共，满堂新将，谁与话隆中？",
	"#dcsbdingnan_dc_sb_zhugeliang_shadow1": "南中未定，何谈北复中原？",
	"#dcsbdingnan_dc_sb_zhugeliang_shadow2": "杀人易，服人难，平南易，定南艰。",
	"#dc_sb_zhugeliang_shadow:die": "天地不平，我心何甘？",
};

export const dynamicTranslate = {
	dcsbjingmou(player) {
		const bool = player.storage.dcsbjingmou;
		let yang = "你可令此牌无效并弃置牌堆顶一张牌，若与此牌花色一致对其造成1点火焰伤害",
			yin = "此牌结算后将其交给任意一名角色";
		if (bool) {
			yin = `<span class="bluetext">${yin}</span>`;
		} else {
			yang = `<span class="firetext">${yang}</span>`;
		}
		const start = `转换技。①游戏开始时，你可以转换此技能状态；②任意角色出牌阶段开始时，若你未有记录的花色或牌类型，你可弃置任意张牌并秘密记录其中包含的至多三种花色与牌类型。有角色使用与你记录的花色或类型相同的牌时，移除该记录。`,
			end = `。若你移除过所有花色与类型，你获得${get.poptip("dcsbdingnan")}。`;
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
};

export const characterTitle = {
	dc_sb_zhugeliang: "威谋定疆",
};

export const rank = "am";

export const rarity = "epic";
