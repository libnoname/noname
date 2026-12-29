import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sb_guojia: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["sbtiandu", "sbyiji"],
	},
};

export const skill = {
	// 谋郭嘉
	sbtiandu: {
		zhuanhuanji: true,
		mark: true,
		marktext: "☯",
		intro: {
			content(storage) {
				return `出牌阶段开始时，${storage ? "你进行判定并获得判定牌，然后若判定结果与你本局游戏因〖天妒〗弃置的牌花色相同，你受到1点无来源伤害。" : "你可以弃置两张手牌，然后视为使用一张普通锦囊牌"}`;
			},
		},
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		filter(event, player, name) {
			const storage = player.storage.sbtiandu;
			if (storage) {
				return true;
			}
			return player.countCards("h", card => _status.connectMode || lib.filter.cardDiscardable(card, player)) > 1;
		},
		async cost(event, trigger, player) {
			const skillName = event.name.slice(0, -5);
			const storage = player.storage[skillName];
			if (storage) {
				event.result = {
					bool: true,
				};
			} else {
				event.result = await player
					.chooseToDiscard({ prompt: get.prompt(skillName), prompt2: "弃置两张手牌，然后视为使用一张普通锦囊牌", position: "h", selectCard: 2, chooseonly: true })
					.set("ai", card => {
						const player = get.player();
						const list = get.inpileVCardList(info => {
							if (info[0] !== "trick") {
								return false;
							}
							const cardx = { name: info[2], nature: info[3], isCard: true };
							return player.hasUseTarget(cardx) || (get.info(cardx).notarget && lib.filter.cardEnabled(cardx, player));
						});
						if (!list.length) {
							return 0;
						}
						if (player.getStorage("sbtiandu_record").includes(get.suit(card, player))) {
							return 1;
						}
						return 6 - get.value(card);
					})
					.forResult();
			}
		},
		async content(event, trigger, player) {
			const { name: skillName, cards } = event;
			player.changeZhuanhuanji(skillName);
			if (cards?.length) {
				await player.discard({ cards });
			}
			const storage = player.storage[skillName];
			const record = player.getStorage(`${skillName}_record`);
			if (storage) {
				const suits = cards.map(card => get.suit(card, player)).toUniqued();
				if (suits.some(suit => !record.includes(suit))) {
					player.addSkill(`${skillName}_record`);
					player.markAuto(
						`${skillName}_record`,
						suits.filter(suit => !record.includes(suit))
					);
					lib.skill[skillName].subSkill.record.init(player, `${skillName}_record`);
				}
				const list = get.inpileVCardList(info => {
					if (info[0] !== "trick") {
						return false;
					}
					const card = { name: info[2], nature: info[3], isCard: true };
					return player.hasUseTarget(card) || (get.info(card).notarget && lib.filter.cardEnabled(card, player));
				});
				if (!list.length) {
					return;
				}
				const { bool, links } = await player
					.chooseButton({ createDialog: ["天妒：视为使用其中一张锦囊牌", [list, "vcard"]] })
					.set("ai", button => {
						const player = get.player();
						const { link } = button;
						return player.getUseValue({ name: link[2], nature: link[3] });
					})
					.forResult();
				if (bool) {
					await player.chooseUseTarget({ card: { name: links[0][2], nature: links[0][3], isCard: true }, forced: true });
				}
			} else {
				const judgeEvent = player.judge({ judge: card => 1 });
				judgeEvent.judge2 = result => result.bool;
				judgeEvent.set("callback", async event => {
					if (get.position(event.card, true) === "o") {
						await player.gain({ cards: [event.card], animate: "gain2" });
					}
					if (record.includes(event.judgeResult.suit)) {
						await player.damage("nosource");
					}
				});
				await judgeEvent;
			}
		},
		getSuits(player) {
			const cards = player
				.getAllHistory("lose", evt => evt.getParent(2).name === "sbtiandu")
				.map(evt => evt.cards2)
				.flat();
			return cards.map(card => get.suit(card, player)).toUniqued();
		},
		init(player, skill) {
			const info = get.info(skill).getSuits(player);
			if (info.length) {
				player.addSkill(`${skill}_record`);
				player.markAuto(`${skill}_record`, info);
			}
		},
		onremove(player, skill) {
			player.removeSkill(`${skill}_record`);
		},
		subSkill: {
			record: {
				charlotte: true,
				init(player, skill) {
					const info = get.info("sbtiandu").getSuits(player);
					player.addTip(skill, get.translation(skill) + info.reduce((str, suit) => str + get.translation(suit), ""));
				},
				onremove(player, skill) {
					delete player.storage[skill];
					player.removeTip(skill);
				},
				intro: { content: "本局游戏已因【天妒】弃置过$花色" },
			},
		},
	},
	sbyiji: {
		audio: 2,
		trigger: { player: ["damageEnd", "dying"] },
		filter(event, player, name) {
			if (event.name === "damage") {
				return event.num > 0;
			}
			return game.getRoundHistory("everything", evt => evt.name === "dying" && evt.player === player).indexOf(event) === 0;
		},
		frequent: true,
		async content(event, trigger, player) {
			const mode = get.mode();
			const name = trigger.name;
			const yiji = mode === "identity" || (mode === "doudizhu" && name === "dying");
			let num = name === "damage" || !["identity", "doudizhu"].includes(mode) ? 2 : 1;
			const next = player.draw(num);
			if (yiji) {
				next.gaintag = ["sbyiji"];
			}
			await next;
			if (!game.hasPlayer(target => target !== player) || !player.hasCard(card => !yiji || card.hasGaintag("sbyiji"), "h")) {
				return;
			}
			if (_status.connectMode) {
				game.broadcastAll(() => (_status.noclearcountdown = true));
			}
			const given_map = [];
			while (
				num > 0 &&
				player.hasCard(card => {
					if (card.hasGaintag("olsujian_given")) {
						return false;
					}
					return !yiji || card.hasGaintag("sbyiji");
				}, "h") &&
				game.hasPlayer(target => target !== player)
			) {
				const result = await player
					.chooseCardTarget({
						filterCard(card, player) {
							if (card.hasGaintag("olsujian_given")) {
								return false;
							}
							return !get.event().yiji || card.hasGaintag("sbyiji");
						},
						selectCard: [1, num],
						filterTarget: lib.filter.notMe,
						prompt: "遗计：请选择要分配的卡牌和目标",
						prompt2: `（还可分配${num}张）`,
						ai1(card) {
							return !ui.selected.cards.length && card.name === "du" ? 1 : 0;
						},
						ai2(target) {
							const player = get.event().player;
							const card = ui.selected.cards[0];
							if (card) {
								return get.value(card, target) * get.attitude(player, target);
							}
							return 0;
						},
						yiji: yiji,
						position: "eh".slice(-1 + (!["identity", "doudizhu"].includes(mode) && name === "dying")), //三若为，怎么若都为构思
					})
					.forResult();
				if (result?.bool && result?.cards?.length && result?.targets?.length) {
					const { cards } = result;
					num -= cards.length;
					const target = result.targets[0];
					if (given_map.some(i => i[0] === target)) {
						given_map[given_map.indexOf(given_map.find(i => i[0] === target))][1].addArray(cards);
					} else {
						given_map.push([target, cards]);
					}
					player.addGaintag(cards, "olsujian_given");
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
			if (yiji) {
				player.removeGaintag("sbyiji");
			}
			if (given_map.length) {
				await game
					.loseAsync({
						gain_list: given_map,
						player: player,
						cards: given_map.slice().flatMap(list => list[1]),
						giver: player,
						animate: "giveAuto",
					})
					.setContent("gaincardMultiple");
			}
		},
		ai: {
			maixie: true,
			maixie_hp: true,
			effect: {
				target(card, player, target) {
					if (get.tag(card, "damage")) {
						if (player.hasSkillTag("jueqing", false, target)) {
							return [1, -2];
						}
						if (!target.hasFriend()) {
							return;
						}
						if (target.hp >= 4) {
							return [1, 2];
						}
						if (target.hp === 3) {
							return [1, 1.5];
						}
						if (target.hp === 2) {
							return [1, 0.5];
						}
					}
				},
			},
		},
	},
};

export const translate = {
	sb_guojia: "谋郭嘉",
	sb_guojia_prefix: "谋",
	sbtiandu: "天妒",
	sbtiandu_info: `转换技，出牌阶段开始时，阳：你可以弃置两张手牌，然后视为使用一张普通锦囊牌；阴：你进行判定并获得判定牌，然后若判定结果与你本局游戏因${get.poptip("sbtiandu")}弃置的牌花色相同，你受到1点无来源伤害。`,
	sbyiji: "遗计",
	sbyiji_info: "当你受到伤害后，你可以摸两张牌，然后你可以将至多等量张手牌交给任意名其他角色。当你每轮首次进入濒死状态时，你可以摸两张牌，然后你可以将至多等量张牌交给任意名其他角色。",
	sbyiji_info_identity: "当你受到伤害后，你可以摸两张牌，然后你可以将这些牌交给任意名其他角色。当你每轮首次进入濒死状态时，你可以摸一张牌，然后你可以将这些牌交给任意名其他角色。",
	sbyiji_info_doudizhu: "当你受到伤害后，你可以摸两张牌，然后你可以将至多等量张手牌交给任意名其他角色。当你每轮首次进入濒死状态时，你可以摸一张牌，然后你可以将这些牌交给任意名其他角色。",
	"#sbtiandu1": "顺应天命，即为大道所归。",
	"#sbtiandu2": "计高于人，为天所妒……",
	"#sbyiji1": "身不能征伐，此计或可襄君太平！",
	"#sbyiji2": "此身赴黄泉，望明公见计如晤。",
	"#sb_guojia:die": "蒙天所召，嘉先去矣，咳咳咳……",
};

export const dynamicTranslate = {
	sbtiandu(player) {
		const bool = player.storage.sbtiandu;
		let yang = "你可以弃置两张手牌，然后视为使用一张普通锦囊牌",
			yin = `你进行判定并获得判定牌，然后若判定结果与你本局游戏因${get.poptip("sbtiandu")}弃置的牌花色相同，你受到1点无来源伤害`;
		if (bool) {
			yin = `<span class='bluetext'>${yin}</span>`;
		} else {
			yang = `<span class='firetext'>${yang}</span>`;
		}
		let start = "转换技，出牌阶段开始时，",
			end = "。";
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
};

export const characterTitle = {
	sb_guojia: "奉己佐君",
};

export const rank = "b";

export const rarity = "rare";
