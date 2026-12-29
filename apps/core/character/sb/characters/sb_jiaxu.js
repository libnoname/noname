import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sb_jiaxu: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["sbwansha", "sbluanwu", "sbweimu"],
	},
};

export const skill = {
	//贾诩
	sbwansha: {
		audio: 2,
		trigger: { global: "dying" },
		filter(event, player) {
			const position = player.storage.sbwansha ? "hej" : "h";
			return event.player.countCards(position) && player.countMark("sbwansha_used") < 2;
		},
		check(event, player) {
			return get.attitude(player, event.player) <= 0;
		},
		logTarget: "player",
		//round: 1,
		async content(event, trigger, player) {
			player.addTempSkill(`${event.name}_used`, "roundStart");
			player.addMark(`${event.name}_used`, 1, false);
			const target = trigger.player;
			const position = player.storage.sbwansha ? "hej" : "h";
			const num = 3;
			const prompt = `选择其中〇至${get.cnNumber(num)}张牌`;
			let result;
			result = await player.choosePlayerCard({ target, position, selectButton: [0, num], forced: true, prompt, visible: true }).forResult();
			//if (!result?.cards?.length) {
			//return;
			//}
			const { cards } = result;
			if (game.hasPlayer(current => current !== target)) {
				result = await target
					.chooseControl()
					.set("choiceList", [`令${get.translation(player)}将${player === target ? get.translation(cards) : "其选择的牌"}分配给其他角色`, `弃置所有未被${get.translation(player)}选择的牌`])
					.set("ai", () => {
						return get.event().goon ? 0 : 1;
					})
					.set(
						"goon",
						(() => {
							const att = get.sgnAttitude(target, player);
							const hs = target.countCards(position);
							if (att > 0 || hs > 5) {
								return true;
							}
							if (hs < 2) {
								return false;
							}
							let num;
							if (att === 0) {
								num = Math.min(hs, 2);
								return hs > 2 * num;
							}
							num = Math.min(hs, 0.5 + 1.2 * Math.random());
							return hs > 3 * num;
						})()
					)
					.forResult();
			} else {
				result = { index: 1 };
			}
			if (result?.index === 0 && cards.length) {
				if (_status.connectMode) {
					game.broadcastAll(() => (_status.noclearcountdown = true));
				}
				const given_map = {};
				while (cards.length && game.hasPlayer(current => current !== target)) {
					let result;
					if (cards.length === 1) {
						result = { bool: true, links: cards.slice() };
					} else {
						result = await player
							.chooseCardButton("完杀：请选择要分配的牌", cards, [1, cards.length], true)
							.set("ai", button => {
								if (!ui.selected.buttons.length) {
									return get.buttonValue(button);
								}
								return 0;
							})
							.forResult();
					}
					if (result?.links?.length) {
						const gives = result.links;
						result = await player
							.chooseTarget({
								prompt: `选择获得${get.translation(gives)}的角色`,
								forced: true,
								filterTarget: (card, player, target) => target !== get.event().getTrigger().player,
							})
							.set("ai", target => {
								return get.attitude(get.event().player, target) * get.sgn(get.sgn(get.event().goon) + 0.5);
							})
							.set(
								"goon",
								gives.reduce((sum, card) => sum + get.value(card), 0)
							)
							.forResult();
						if (result?.bool && result?.targets?.length) {
							cards.removeArray(gives);
							const id = result.targets[0].playerid;
							if (!given_map[id]) {
								given_map[id] = [];
							}
							given_map[id].addArray(gives);
						} else {
							break;
						}
					} else {
						break;
					}
				}
				if (_status.connectMode) {
					game.broadcastAll(() => delete _status.noclearcountdown);
				}
				const list = [];
				for (const i in given_map) {
					const source = (_status.connectMode ? lib.playerOL : game.playerMap)[i];
					player.line(source, "green");
					game.log(source, "获得了", given_map[i]);
					list.push([source, given_map[i]]);
				}
				await game
					.loseAsync({
						gain_list: list,
						giver: player,
						animate: "draw",
					})
					.setContent("gaincardMultiple");
			} else if (result?.index === 1) {
				const discard = target.getCards(position).removeArray(cards);
				if (discard.length) {
					await target.discard({ cards: discard });
				}
			}
		},
		global: "sbwansha_global",
		subSkill: {
			used: {
				onremove: true,
				charlotte: true,
				intro: {
					content: "本轮已发动#次",
				},
			},
			global: {
				mod: {
					cardEnabled(card, player) {
						const source = _status.currentPhase;
						if (card.name === "tao" && source?.isIn() && source !== player && source.hasSkill("sbwansha") && !player.isDying()) {
							return false;
						}
					},
					cardSavable(card, player) {
						const source = _status.currentPhase;
						if (card.name === "tao" && source?.isIn() && source !== player && source.hasSkill("sbwansha") && !player.isDying()) {
							return false;
						}
					},
				},
			},
		},
	},
	sbluanwu: {
		audio: 4,
		logAudio: () => 2,
		inherit: "luanwu",
		async contentBefore(event, trigger, player) {
			player.addTempSkill(`${event.skill}_add`);
			player.awakenSkill(event.skill);
		},
		async content(event, trigger, player) {
			const { target } = event;
			const result = await target
				.chooseToUse({
					prompt: "乱武：使用一张【杀】或失去1点体力",
					filterCard: (card, player, event) => {
						if (get.name(card) !== "sha") {
							return false;
						}
						return lib.filter.filterCard(card, player, event);
					},
					filterTarget: (card, player, target) => {
						if (player === target || target === get.event().targetx) {
							return false;
						}
						const dist = get.distance(player, target);
						if (dist > 1) {
							if (game.hasPlayer(current => current !== player && get.distance(player, current) < dist)) {
								return false;
							}
						}
						return lib.filter.filterTarget(card, player, target);
					},
				})
				.set("ai2", (...args) => get.effect_use(...args) - get.event().effect)
				.set("effect", get.effect(target, { name: "losehp" }, target, target))
				.set("addCount", false)
				.set("targetx", player)
				.forResult();
			if (!result?.bool) {
				await target.loseHp();
			}
		},
		subSkill: {
			add: {
				audio: ["sbluanwu3.mp3", "sbluanwu4.mp3"],
				trigger: { global: "loseHpEnd" },
				filter(event, player) {
					if (event.getParent().name !== "sbluanwu") {
						return false;
					}
					return ["sbwansha", "sbweimu"].some(skill => player.hasSkill(skill, null, null, false) && !player.storage[skill]);
				},
				async cost(event, trigger, player) {
					const choices = [];
					const list = ["sbwansha", "sbweimu"];
					const choiceList = ["修改【完杀】", "修改【帷幕】"];
					for (let i = 0; i < 2; i++) {
						if (!player.hasSkill(list[i], null, null, false) || player.storage[list[i]]) {
							choiceList[i] = `<span style="opacity:0.5;">${choiceList[i]}</span>`;
						} else {
							choices.push(`选项${get.cnNumber(i + 1, true)}`);
						}
					}
					const { control } = await player
						.chooseControl({ controls: [...choices, "cancel2"] })
						.set("choiceList", choiceList)
						.set("prompt", get.prompt(event.name.slice(0, -5)))
						.set("ai", () => {
							const choices = get.event().controls.slice().remove("cancel2");
							return choices.randomGet();
						})
						.forResult();
					event.result = {
						bool: control !== "cancel2",
						cost_data: control,
					};
				},
				async content(event, trigger, player) {
					const list = ["sbwansha", "sbweimu"];
					const index = ["选项一", "选项二"].indexOf(event.cost_data);
					player.storage[list[index]] = true;
				},
			},
		},
		derivation: ["sbwansha_rewrite", "sbweimu_rewrite"],
	},
	sbwansha_rewrite: { nopop: true },
	sbweimu_rewrite: {
		locked: true,
		nopop: true,
	},
	sbweimu: {
		audio: 4,
		trigger: {
			player: "addJudgeBefore",
			target: "useCardToTarget",
			global: "roundStart",
		},
		logAudio: index => (typeof index === "number" ? `sbweimu${index}.mp3` : 4),
		filter(event, player) {
			if (event.name === "useCardToTarget") {
				return get.type(event.card, null, false) === "trick" && get.color(event.card) === "black";
			}
			if (event.name === "addJudge") {
				return get.color(event.card) === "black";
			}
			if (!player.storage.sbweimu) {
				// || game.roundNumber < 2
				return false;
			}
			/*let num = 0;
			game.countPlayer2(current => {
				if (player === current) {
					return false;
				}
				num += current.getRoundHistory("useCard", evt => evt.targets?.includes(player), 1).length;
			});*/
			return Array.from(ui.discardPile.childNodes).some(card => get.info("sbweimu").filterCardx(card)); //num <= 1 &&
		},
		filterCardx(card) {
			return get.subtype(card) === "equip2" || (get.type(card) === "trick" && get.color(card) === "black");
		},
		forced: true,
		popup: false,
		async content(event, trigger, player) {
			if (trigger.name === "useCardToTarget" || trigger.name === "addJudge") {
				player.logSkill("sbweimu", null, null, null, [get.rand(1, 2)]);
			} else {
				player.logSkill("sbweimu", null, null, null, [get.rand(3, 4)]);
			}
			if (trigger.name === "useCardToTarget") {
				trigger.targets.remove(player);
				trigger.getParent().triggeredTargets2.remove(player);
				trigger.untrigger();
			} else if (trigger.name === "addJudge") {
				trigger.cancel();
				const owner = get.owner(trigger.card);
				if (owner?.getCards("hej").includes(trigger.card)) {
					await owner.lose({ cards: [trigger.card], position: ui.discardPile });
				} else {
					await game.cardsDiscard(trigger.card);
				}
				game.log(trigger.card, "进入了弃牌堆");
			} else {
				const cards = Array.from(ui.discardPile.childNodes).filter(card => get.info("sbweimu").filterCardx(card));
				await player.gain({ cards: [cards.randomGet()], animate: "gain2" });
			}
		},
		ai: {
			effect: {
				target(card, player, target, current) {
					if (get.type(card, "trick") === "trick" && get.color(card) === "black") {
						return "zeroplayertarget";
					}
				},
			},
		},
	},
};

export const translate = {
	sb_jiaxu: "谋贾诩",
	sb_jiaxu_prefix: "谋",
	sbwansha: "完杀",
	sbwansha_info: "①你的回合内，不处于濒死状态的其他角色不能使用【桃】。②每轮限两次，一名角色进入濒死状态时，你可以观看其手牌并选择其中零至三张牌（其他人不可见），然后其选择一项：1.你将这些牌分配给任意名不为其的角色；2.其弃置除这些牌以外的牌。",
	sbwansha_rewrite: "完杀·改",
	sbwansha_rewrite_info: "①你的回合内，不处于濒死状态的其他角色不能使用【桃】。②每轮限两次，一名角色进入濒死状态时，你可以观看其手牌并选择其区域内的零至三张牌（其他人不可见），然后其选择一项：1.你将这些牌分配给任意名不为其的角色；2.其弃置除这些牌以外的牌。",
	sbluanwu: "乱武",
	sbluanwu_info: `限定技，出牌阶段，你可令所有其他角色依次选择一项：①对距离最近（或之一）的另一名其他角色使用一张【杀】；②失去1点体力。一名角色因此失去体力后，你可以修改${get.poptip("sbwansha")}或者${get.poptip("sbweimu")}。`,
	sbweimu: "帷幕",
	sbweimu_info: "锁定技。当你成为黑色锦囊牌的目标时，取消之。",
	sbweimu_rewrite: "帷幕·改",
	sbweimu_rewrite_info: "锁定技。①当你成为黑色锦囊牌的目标时，取消之。②每轮开始时，你从弃牌堆中随机获得一张黑色锦囊牌或防具牌。",
	"#sbwansha1": "世人皆行殊途，于死亦有同归！",
	"#sbwansha2": "九幽泉下，是你最好的归宿。",
	"#sbluanwu1": "降则任人鱼肉，竭战或可保生！",
	"#sbluanwu2": "一将功成需万骨，何妨多添此一城！",
	"#sbluanwu3": "人之道，损不足以奉有余！",
	"#sbluanwu4": "寒烟起于朽木，白骨亦可生花！",
	"#sbweimu1": "执棋之人，不可入局者共论！",
	"#sbweimu2": "世有千万门法，与我均无纠葛。",
	"#sbweimu3": "方圆之间，参透天地万物心！",
	"#sbweimu4": "帐前独知形表，幕后可见人心！",
	"#sb_jiaxu:die": "踽踽黄泉，与吾行世又有何异？",
};

export const dynamicTranslate = {
	sbwansha(player) {
		const storage = player.storage.sbwansha;
		var str = "①你的回合内，不处于濒死状态的其他角色不能使用【桃】。②每轮限两次，一名角色进入濒死状态时，你可以观看其手牌并选择其";
		str += storage ? "区域内的" : "中";
		str += "零至三张牌（其他角色不可见），然后其选择一项：1.你将这些牌分配给任意名不为其的角色；2.其弃置除这些牌以外的牌。";
		return str;
	},
	sbweimu(player) {
		const storage = player.storage.sbweimu;
		var str = "锁定技。";
		str += storage ? "①" : "";
		str += "当你成为黑色锦囊牌的目标时，取消之。";
		if (storage) {
			str += "②每轮开始时，你从弃牌堆中随机获得一张黑色锦囊牌或防具牌。";
		}
		return str;
	},
};

export const characterTitle = {
	sb_jiaxu: "计深似海",
};

export const rank = "c";

export const rarity = "rare";
