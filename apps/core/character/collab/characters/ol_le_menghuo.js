import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_le_menghuo: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["oljunzhu", "olrehuanshi"],
		groupBorder: "qun",
	},
};

export const skill = {
	//仓田真白
	oljunzhu: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return player.hasUseTarget(new lib.element.VCard({ name: "kuratamashiro" }));
		},
		forced: true,
		async content(event, trigger, player) {
			await player.chooseUseTarget(new lib.element.VCard({ name: "kuratamashiro" }), true, false);
		},
		subSkill: {
			effect: {
				charlotte: true,
				marktext: "?",
				mark: true,
				intro: {
					content(storage, player, skill) {
						if (player.marks[skill].firstChild.innerHTML !== "👍") return "未知此菌子效果";
						return "获得正面效果，美味！<br>使用牌时概率触发正面效果";
					},
				},
				init(player, skill) {
					if (
						get.nameList(player).some(name => {
							if (lib.character[name]?.skills?.includes("manyi")) return true;
							return ["孟获", "祝融", "诸葛亮", "鲍三娘", "关索"].includes(get.rawName(name));
						}) &&
						player.isUnderControl(true)
					) {
						game.broadcastAll(
							(player, skill) => {
								if (!player.marks[skill]) player.markSkill(skill);
								player.marks[skill].firstChild.innerHTML = "👍";
							},
							player,
							skill
						);
					}
				},
				trigger: { player: ["phaseBegin", "useCard"] },
				filter(event, player) {
					if (event.name === "phase") return true;
					return Math.random() > 0.5 && _status.currentPhase === player;
				},
				forced: true,
				async content(event, trigger, player) {
					if (trigger.name === "phase") {
						game.broadcastAll(
							(player, skill) => {
								if (!player.marks[skill]) player.markSkill(skill);
								player.marks[skill].firstChild.innerHTML = "👍";
							},
							player,
							event.name
						);
						player.popup("洗具", "wood");
						return;
					}
					switch (get.rand(1, 5)) {
						case 1:
							await player.draw(2);
							break;
						case 2:
							await player.recover();
							break;
						case 3:
							if (lib.skill.dcshixian.filterx(trigger)) {
								trigger.effectCount++;
								game.log(trigger.card, "额外结算一次");
							}
							break;
						case 4:
							let map = {},
								numx = 0;
							if (_status.connectMode) game.broadcastAll(() => (_status.noclearcountdown = true));
							while (numx < 2) {
								const result = await player
									.chooseTarget("请分配第" + (numx + 1) + "点伤害", true)
									.set("ai", target => {
										const player = get.player();
										return get.damageEffect(target, player, player, "thunder");
									})
									.set("animate", false)
									.forResult();
								if (result?.bool && result.targets?.length) {
									numx++;
									const target = result.targets[0];
									if (!map[target.playerid]) map[target.playerid] = 1;
									else map[target.playerid]++;
								} else break;
							}
							if (_status.connectMode) game.broadcastAll(() => delete _status.noclearcountdown);
							if (Object.keys(map).length) {
								const targets = Object.keys(map)
									.map(i => (_status.connectMode ? lib.playerOL : game.playerMap)[i])
									.sortBySeat();
								player.line(targets);
								for (const i of targets) await i.damage(map[i.playerid]);
							}
							break;
						case 5:
							let skills = lib.skill[event.name].skillList.filter(skill => !player.hasSkill(skill, null, false, false));
							if (skills.length) await player.addTempSkills(skills.randomGet());
							break;
					}
				},
				skillList: ["qice", "wusheng", "lihun", "xinanguo", "keji", "spolzhujiu", "juesi", "mashu"],
			},
			debuff: {
				charlotte: true,
				marktext: "?",
				mark: true,
				intro: {
					content(storage, player, skill) {
						if (player.marks[skill].firstChild.innerHTML !== "👎") return "未知此菌子效果";
						return "获得负面效果，拉完！<br>使用牌时概率触发负面效果";
					},
				},
				init(player, skill) {
					if (
						get.nameList(player).some(name => {
							if (lib.character[name]?.skills?.includes("manyi")) return true;
							return ["孟获", "祝融", "诸葛亮", "鲍三娘", "关索"].includes(get.rawName(name));
						}) &&
						player.isUnderControl(true)
					) {
						game.broadcastAll(
							(player, skill) => {
								if (!player.marks[skill]) player.markSkill(skill);
								player.marks[skill].firstChild.innerHTML = "👎";
							},
							player,
							skill
						);
					}
				},
				trigger: { player: ["phaseBegin", "useCard"] },
				filter(event, player) {
					if (event.name === "phase") return true;
					return Math.random() > 0.5 && _status.currentPhase === player;
				},
				forced: true,
				async content(event, trigger, player) {
					if (trigger.name === "phase") {
						game.broadcastAll(
							(player, skill) => {
								if (!player.marks[skill]) player.markSkill(skill);
								player.marks[skill].firstChild.innerHTML = "👎";
							},
							player,
							event.name
						);
						player.popup("杯具", "fire");
						return;
					}
					switch (get.rand(1, 5)) {
						case 1:
							const cards = player.getDiscardableCards(player, "he").randomGets(get.rand(1, 2));
							if (cards.length) await player.discard(cards);
							break;
						case 2:
							await player.loseHp();
							break;
						case 3:
							if (Array.isArray(trigger.targets) && trigger.targets.length > 0) {
								const num = trigger.targets.length;
								trigger.targets = [];
								trigger.untrigger();
								await game.delayx();
								const targets = game
									.filterPlayer(target => {
										if (get.type(trigger.card) === "delay") return target.canAddJudge(trigger.card);
										return lib.filter.targetEnabled2(trigger.card, trigger.player, target);
									})
									.randomGets(num);
								trigger.targets = targets.sortBySeat();
								player.line(targets, "wood");
								game.log(trigger.card, "的目标被改为", targets);
							}
							break;
						case 4: {
							const card = player.getCards("h", card => player.canRecast(card)).randomGet();
							if (card) await player.recast(card);
							break;
						}
						case 5:
							let skills = lib.skill[event.name].skillList.filter(skill => !player.hasSkill(skill, null, false, false));
							if (skills.length) await player.addTempSkills(skills.randomGet());
							break;
					}
				},
				skillList: ["zili", "zaoxian", "juyi", "hongju", "rekurou", "ranshang", "dushi", "fanxiang"],
			},
		},
	},
	olrehuanshi: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return player.hasCards("he", cardx => {
				const suit = get.suit(cardx);
				if (player.getStorage("olrehuanshi_used").includes(suit)) return false;
				return player.hasCards("h", card => {
					if (card === cardx || suit !== get.suit(card) || !["basic", "trick"].includes(get.type(card))) return false;
					return event.filterCard(get.autoViewAs({ name: card.name, nature: card.nature, cards: [cardx] }, [cardx]), player, event);
				});
			});
		},
		filterCard(cardx, player, event) {
			const suit = get.suit(cardx);
			event = event || _status.event;
			const filter = event._backup.filterCard;
			if (player.getStorage("olrehuanshi_used").includes(suit)) return false;
			if (!ui.selected.cards.length) {
				return player.hasCards("h", card => {
					if (card === cardx || suit !== get.suit(card) || !["basic", "trick"].includes(get.type(card))) return false;
					return filter(get.autoViewAs({ name: card.name, nature: card.nature, cards: [cardx] }, [cardx]), player, event);
				});
			}
			const card = ui.selected.cards[0];
			if (get.position(cardx) !== "h" || suit !== get.suit(card) || !["basic", "trick"].includes(get.type(cardx))) return false;
			return filter(get.autoViewAs({ name: cardx.name, nature: cardx.nature, cards: [card] }, [card]), player, event);
		},
		selectCard: 2,
		position: "he",
		complexCard: true,
		lose: false,
		discard: false,
		delay: false,
		check(card) {
			if (!ui.selected.cards.length) return 7 - get.value(card);
			return get.player().getUseValue(card);
		},
		prompt() {
			return `<span class="text-align: left;">${[lib.translate.olrehuanshi_info, "※操作提示：请先选择一张被转化牌，再选择此牌要转化的源手牌"].join("<br>")}</span>`;
		},
		async content(event, trigger, player) {
			player.addTempSkill(`${event.name}_used`, "phaseUseAfter");
			player.markAuto(`${event.name}_used`, [get.suit(event.cards[0])]);
			const evt = event.getParent(2);
			game.broadcastAll(cards => {
				const [cardx, card] = cards;
				lib.skill.olrehuanshi_backup.viewAs = get.autoViewAs({ name: card.name, nature: card.nature, cards: [cardx] }, [cardx]);
				lib.skill.olrehuanshi_backup.card = cardx;
			}, event.cards);
			evt.set("_backupevent", "olrehuanshi_backup");
			evt.set("openskilldialog", `${get.translation(event.name)}：将${get.translation(event.cards[0])}当作【${get.translation(event.cards[1])}】使用`);
			evt.backup("olrehuanshi_backup");
			evt.goto(0);
		},
		ai: {
			order(item, player) {
				const event = get.event();
				player = player || event.player;
				const cards = player.getCards("h", card => {
					const suit = get.suit(card);
					if (player.getStorage("olrehuanshi_used").includes(suit) || !["basic", "trick"].includes(get.type(card))) return false;
					return player.hasCards("he", cardx => {
						if (cardx === card || get.suit(cardx) !== suit) return false;
						return event.filterCard(get.autoViewAs({ name: card.name, nature: card.nature, cards: [cardx] }, [cardx]), player, event);
					});
				});
				if (!cards.some(card => player.hasValueTarget(card, true, true))) return 0;
				return Math.max(...cards.filter(card => player.hasValueTarget(card, true, true)).map(card => get.order(card, player))) + 0.1;
			},
			result: { player: 1 },
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
			},
			backup: {
				filterCard(card) {
					return card === lib.skill.olrehuanshi_backup.card;
				},
				selectCard: -1,
				position: "he",
				log: false,
			},
		},
	},
};

export const translate = {
	ol_le_menghuo: "OL乐孟获",
	ol_le_menghuo_prefix: "OL乐",
	oljunzhu: "菌煮",
	oljunzhu_info: `锁定技，准备阶段，你视为使用一张${get.poptip("kuratamashiro")}。只有懂的人能识别菌子效果。`,
	olrehuanshi: "幻视",
	olrehuanshi_info: "出牌阶段每种花色限一次，你可以将一张牌当作手牌中另一张与此牌花色相同的基本牌或普通锦囊牌使用。",
	"#oljunzhu1": "治大国如烹小鲜，煮好一锅菌子比当个好君主难得多！",
	"#oljunzhu2": "一场好雨刚歇，正是吃菌子的好季节！",
	"#olrehuanshi1": "采蘑菇的小姑娘，背着一个大箩筐~",
	"#olrehuanshi2": "老话说得好，先菌…先君子后小人！",
	"#ol_le_menghuo:die": "我好像…看到了…",
};

export const rank = "bp";

export const rarity = "epic";
