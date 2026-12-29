import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_huanjie: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["dcjianli", "dcqingzheng"],
	},
};

export const skill = {
	//桓阶
	dcjianli: {
		audio: 2,
		enable: "phaseUse",
		usable: 2,
		filterCard: true,
		selectCard: [1, 2],
		position: "he",
		filterTarget: lib.filter.notMe,
		check(card) {
			if (get.tag(card, "damage")) {
				return 10 - get.value(card);
			}
			return 5 - get.value(card);
		},
		lose: false,
		discard: false,
		async content(event, trigger, player) {
			const { cards, target } = event;
			await player.give(cards, target);
			const result = await target
				.chooseToUse({
					filterCard(card) {
						if (get.itemtype(card) !== "card" || (get.position(card) !== "h" && get.position(card) !== "s")) {
							return false;
						}
						return lib.filter.filterCard.apply(this, arguments);
					},
					prompt: "谏立：是否使用一张手牌？",
					addCount: false,
					ai1(card) {
						const player = get.player();
						if (get.tag(card, "damage") && player.hasValueTarget(card)) {
							return 10 + get.cacheOrder(card);
						}
						return get.cacheOrder(card);
					},
				})
				.forResult();
			if (!result?.bool || !target.hasHistory("sourceDamage", evt => evt.getParent(4) === event)) {
				target.line(player);
				await player.damage(target, "nocard");
			}
		},
		ai: {
			order: 7,
			result: {
				target(player, target) {
					if (
						player.countCards("he", card => {
							return get.tag(card, "damage") && target.hasValueTarget(card);
						})
					) {
						return 2;
					}
					return get.damageEffect(player, target, target);
				},
				player(player, target) {
					if (
						player.countCards("he", card => {
							return get.tag(card, "damage") && target.hasValueTarget(card);
						})
					) {
						return 3;
					}
					if (player.hp <= 1) {
						return 1;
					}
					return 2;
				},
			},
		},
	},
	dcqingzheng: {
		audio: 2,
		trigger: {
			player: ["changeHpAfter", "loseAfter"],
			global: ["gainAfter", "equipAfter", "loseAsyncAfter", "addToExpansionAfter", "addJudgeAfter"],
		},
		getIndex(event, player) {
			const result = [];
			const evt = event.getl?.(player);
			if (event.name === "changeHp") {
				result.add("hp");
			}
			if (evt?.hs?.length || event.getg?.(player)?.length) {
				result.add("hs");
			}
			if (evt?.es?.length || (event.name === "equip" && event.player === player)) {
				result.add("es");
			}
			return result;
		},
		filter(event, player, name, type) {
			if (player.getStorage("dcqingzheng_used").length > 2) {
				return false;
			}
			if (type === "hp") {
				return event.changedHp !== 0 && player.getHp() === 1;
			}
			return player.countCards(type[0]) === 1;
		},
		async cost(event, trigger, player) {
			let num = 0;
			if (player.getHp() === 1) {
				num++;
			}
			["e", "h"].forEach(pos => {
				if (player.countCards(pos) === 1) {
					num++;
				}
			});
			const result = await player
				.chooseButton([
					get.prompt(event.skill),
					[
						[
							["draw", `摸${get.cnNumber(num)}张牌`],
							["recover", `回复${num}点体力`],
							["equip", `将牌堆中${get.cnNumber(num)}张装备牌置入装备区`],
						],
						"textbutton",
					],
				])
				.set("filterButton", button => {
					const { player, chosenList: list } = get.event();
					if (list.includes(button.link)) {
						return false;
					}
					return button.link !== "recover" || player.isDamaged();
				})
				.set("chosenList", player.getStorage(`${event.skill}_used`))
				.set("ai", button => {
					const { player } = get.event();
					switch (button.link) {
						case "draw": {
							return get.effect(player, { name: "draw" }, player, player);
						}
						case "recover": {
							return get.recoverEffect(player);
						}
						default: {
							return 3 - player.countCards("e");
						}
					}
				})
				.forResult();
			if (result?.bool && result.links?.length) {
				event.result = {
					bool: true,
					cost_data: result.links[0],
				};
			}
		},
		async content(event, trigger, player) {
			let num = 0;
			if (player.getHp() === 1) {
				num++;
			}
			["e", "h"].forEach(pos => {
				if (player.countCards(pos) === 1) {
					num++;
				}
			});
			const { cost_data } = event;
			const name = `${event.name}_used`;
			player.addTempSkill(name);
			player.markAuto(name, cost_data);
			if (num <= 0) {
				return;
			}
			switch (cost_data) {
				case "draw": {
					await player.draw(num);
					break;
				}
				case "recover": {
					await player.recover(num);
					break;
				}
				default: {
					const cards = [];
					while (cards.length < num) {
						let card = get.cardPile2(card => !cards.includes(card) && get.type(card) === "equip" && player.canEquip(card));
						if (!card) {
							card = get.cardPile2(card => !cards.includes(card) && get.type(card) === "equip" && player.canEquip(card, true));
						}
						if (card) {
							cards.add(card);
							player.$gain2(card);
							await player.equip(card);
						} else {
							break;
						}
					}
					break;
				}
			}
			if (num > 2) {
				player.removeSkill(name);
				game.log(player, "重置了", "#g【清政】");
				player.addGaintag(player.getCards("h"), event.name);
				player.addSkill("dcqingzheng_effect");
			}
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
			},
			effect: {
				charlotte: true,
				onremove(player, skill) {
					player.removeGaintag("dcqingzheng");
				},
				trigger: {
					player: "useCard1",
				},
				filter(event, player) {
					if (event.addCount === false) {
						return false;
					}
					return player.hasHistory("lose", evt => {
						const evtx = evt.relatedEvent || evt.getParent();
						if (evtx !== event || !evt.hs.length) {
							return false;
						}
						return Object.values(evt.gaintag_map).flat().includes("dcqingzheng");
					});
				},
				async cost(event, trigger, player) {
					trigger.addCount = false;
					const stat = player.getStat().card;
					const name = trigger.card.name;
					if (typeof stat[name] === "number") {
						stat[name]--;
					}
				},
				mod: {
					cardUsable(card) {
						if (get.number(card) === "unsure" || card.cards?.some(card => card.hasGaintag("dcqingzheng"))) {
							return Infinity;
						}
					},
				},
			},
		},
	},
};

export const translate = {
	dc_huanjie: "新杀桓阶",
	dc_huanjie_prefix: "新杀",
	dcjianli: "谏立",
	dcjianli_info: "出牌阶段限两次，你可以交给一名其他角色至多两张牌并令其可使用一张手牌，若未使用牌或未造成伤害，其对你造成1点伤害。",
	dcqingzheng: "清政",
	dcqingzheng_info: "每回合每项各限一次，你的体力值/手牌数/装备区牌数发生变化后，若对应值为1，你可：1.摸X张牌；2.回复X点体力；3.从牌堆中将X张装备牌置入装备区。若X大于2，此技能视为未发动过且令你当前手牌无次数限制（X为你的体力值/手牌数/装备区牌数中为1的数量）。",
	"#dcjianli1": "天下十分而公有其九，此天人之应。",
	"#dcjianli2": "天下咸知汉祚已尽，公复何疑? ",
	"#dcqingzheng1": "百姓若得绫罗，吾子无裈亦可。",
	"#dcqingzheng2": "粥饭维艰，恒念居野之饿殍。",
	"#dc_huanjie:die": "人命在天，臣难堪陛下之任。",
};

export const characterTitle = {
	dc_huanjie: "冰鉴丹心",
};

export const rank = "am";

export const rarity = "epic";
