import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_zhuling: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["dczhanyi"],
	},
};

export const skill = {
	//朱灵
	dczhanyi: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			const types = ["basic", "trick", "equip"];
			const cards = player.getCards("he");
			return types.some(type => {
				const ofType = cards.filter(card => get.type2(card, player) === type);
				return ofType.length > 0 && ofType.every(card => lib.filter.cardDiscardable(card, player, "dczhanyi"));
			});
		},
		async cost(event, trigger, player) {
			const allTypes = ["basic", "trick", "equip"];
			const cards = player.getCards("he");
			const types = allTypes.filter(type => {
				const ofType = cards.filter(card => get.type2(card, player) === type);
				return ofType.length > 0 && ofType.every(card => lib.filter.cardDiscardable(card, player, "dczhanyi"));
			});
			const result = await player
				.chooseControl({
					controls: [...types, "cancel2"],
					prompt: get.prompt("dczhanyi"),
					prompt2: "弃置一种类型的所有牌",
					ai: () => {
						const player = _status.event.player;
						const getval = control => {
							if (control === "cancel2") {
								return 0;
							}
							const hs = player.getCards("h");
							let eff = 0;
							const es = player.getCards("e");
							const ss = player.getCards("s");
							let sha = player.getCardUsable({ name: "sha" });
							for (const card of hs) {
								const type = get.type2(card);
								if (type === control) {
									eff -= get.value(card, player);
								} else {
									switch (type) {
										case "basic":
											if (sha > 0 && get.name(card) === "sha") {
												sha--;
												let add = 3;
												if (!player.hasValueTarget(card) && player.hasValueTarget(card, false)) {
													add += player.getUseValue(card, false);
												}
												eff += add;
											}
											break;
										case "trick":
											if (player.hasValueTarget(card)) {
												eff += 6;
											}
											break;
										case "equip":
											if (player.hasValueTarget({ name: "guohe_copy2" })) {
												eff += player.getUseValue({ name: "guohe_copy2" });
											}
											break;
									}
								}
							}
							if (control === "equip") {
								for (const card of es) {
									eff -= get.value(card, player);
								}
							} else {
								for (const card of ss) {
									const type = get.type2(card);
									if (type === control) {
										continue;
									}
									switch (type) {
										case "basic":
											if (sha > 0 && get.name(card) === "sha") {
												sha--;
												let add = 3;
												if (!player.hasValueTarget(card) && player.hasValueTarget(card, false)) {
													add += player.getUseValue(card, false);
												}
												eff += add;
											}
											break;
										case "trick":
											if (player.hasValueTarget(card)) {
												eff += 6;
											}
											break;
										case "equip":
											if (player.hasValueTarget({ name: "guohe_copy2" })) {
												eff += player.getUseValue({ name: "guohe_copy2" });
											}
											break;
									}
								}
							}
							return eff;
						};
						const controls = _status.event.controls.slice(0);
						let eff = 0;
						let current = "cancel2";
						for (const control of controls) {
							const effx = getval(control);
							if (effx > eff) {
								eff = effx;
								current = control;
							}
						}
						return current;
					},
				})
				.forResult();
			if (result.control === "cancel2") {
				return;
			}
			const cards2 = player.getCards("he", card => get.type2(card, player) === result.control);
			if (!cards2.length) {
				return;
			}
			event.result = {
				bool: true,
				cards: cards2,
				cost_data: {
					type: result.control,
				},
			};
		},
		async content(event, trigger, player) {
			const cards = event.cards;
			const { type } = event.cost_data;
			await player.discard({ cards });
			for (const currentType of ["basic", "trick", "equip"]) {
				if (currentType !== type) {
					player.addTempSkill(`dczhanyi_${currentType}`, { player: "phaseBegin" });
				}
			}
		},
		subSkill: {
			basic: {
				audio: "dczhanyi",
				charlotte: true,
				marktext: "基",
				mark: true,
				intro: {
					content: "使用基本牌无距离限制，且伤害值和回复值基数+1",
				},
				trigger: { source: ["damageBegin1", "recoverBegin"] },
				filter(event, player) {
					const evt = event.getParent();
					return evt != null && evt.type === "card" && get.type(evt.card, null, false) === "basic";
				},
				forced: true,
				logTarget: "player",
				async content(event, trigger, player) {
					++trigger.num;
				},
				mod: {
					targetInRange(card) {
						if (get.type(card) === "basic") {
							return true;
						}
					},
				},
				ai: {
					damageBonus: true,
				},
			},
			trick: {
				audio: "dczhanyi",
				charlotte: true,
				marktext: "锦",
				mark: true,
				intro: {
					content: "使用锦囊牌时摸一张牌，且锦囊牌不计入本回合的手牌上限",
				},
				trigger: { player: "useCard" },
				filter(event, player) {
					return get.type2(event.card) === "trick";
				},
				forced: true,
				async content(event, trigger, player) {
					await player.draw();
				},
				mod: {
					ignoredHandcard(card, player) {
						if (get.type2(card, player) === "trick") {
							return true;
						}
					},
					cardDiscardable(card, player, name) {
						if (name === "phaseDiscard" && get.type2(card, player) === "trick") {
							return false;
						}
					},
				},
			},
			equip: {
				audio: "dczhanyi",
				charlotte: true,
				marktext: "装",
				mark: true,
				intro: {
					content: "有装备牌进入你的装备区时，可弃置一名其他角色的一张牌",
				},
				trigger: { player: "equipAfter" },
				filter(event, player) {
					return game.hasPlayer(target => target !== player && target.hasDiscardableCards(player, "he"));
				},
				async cost(event, trigger, player) {
					event.result = await player
						.chooseTarget({
							prompt: "战意：是否弃置一名其他角色的一张牌？",
							filterTarget: (_card, player, target) => target !== player && target.hasDiscardableCards(player, "he"),
							ai: target => {
								const player = _status.event.player;
								return get.effect(target, { name: "guohe_copy2" }, player, player);
							},
						})
						.forResult();
				},
				async content(event, trigger, player) {
					const target = event.targets[0];
					await player.discardPlayerCard({ target, position: "he", forced: true });
				},
			},
		},
	},
};

export const translate = {
	dc_zhuling: "新杀朱灵",
	dc_zhuling_prefix: "新杀",
	dczhanyi: "战意",
	dczhanyi_info: "出牌阶段开始时，你可以弃置所有基本牌/锦囊牌/装备牌，然后获得另外两种类型的牌对应的效果直到你的下个回合开始：基本牌、你使用基本牌无距离限制，且伤害值和回复值基数+1；锦囊牌、你使用锦囊牌时摸一张牌，且锦囊牌不计入手牌上限；装备牌，当装备牌进入你的装备区时，你可弃置一名其他角色的一张牌。",
	"#dczhanyi1": "以役兴国，战意磅礴！",
	"#dczhanyi2": "此命不已，此战不休！",
	"#dc_zhuling:die": "吾，错付曹公……",
};

export const characterTitle = {
	dc_zhuling: "良将之亚",
};

export const rank = "bm";

export const rarity = "rare";
