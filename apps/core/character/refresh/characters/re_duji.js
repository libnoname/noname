import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_duji: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["reandong", "reyingshi"],
	},
};

export const skill = {
	//杜畿
	reandong: {
		audio: 2,
		trigger: { player: "damageBegin2" },
		filter(event, player) {
			return event.source && event.source.isIn() && event.source != player;
		},
		logTarget: "source",
		async content(event, trigger, player) {
			const target = trigger.source,
				bool = player.storage.reandong;
			let str = get.translation(player),
				result;
			if (bool) {
				str = "自己";
			}
			let choiceList = ["防止" + str + "即将受到的伤害，且本回合内红桃牌不计入" + (bool ? get.translation(target) : "自己") + "的手牌上限。"];
			if (!target.countCards("h")) {
				choiceList.push("令" + str + "下次发动〖安东〗时改为自行选择");
			} else {
				choiceList.push("令" + str + "观看你的手牌并获得所有红桃牌");
			}
			if (bool) {
				delete player.storage.reandong;
				result = await player.chooseControl().set("choiceList", choiceList).set("prompt", "安东：请选择一项").forResult();
			} else {
				result = await target
					.chooseControl()
					.set("choiceList", choiceList)
					.set("prompt", "安东：请选择一项")
					.set("ai", function (event, target) {
						const player = event.player;
						const trigger = event.getTrigger();
						if (get.attitude(target, player) > 0) {
							return 0;
						}
						const hs = target.getGainableCards(player, "h", card => get.suit(card) == "heart");
						if (hs.length) {
							const recover = hs.filter(card => get.tag(card, "save") || get.tag(card, "recover")).length;
							if (trigger.num <= recover) {
								return 0;
							}
						}
						return 1;
					})
					.forResult();
			}
			if (result?.index == 0) {
				target.addTempSkill("reandong_ignore");
				trigger.cancel();
				await game.delayx();
			} else {
				if (!target.countCards("h")) {
					player.storage.reandong = true;
					await game.delayx();
				} else {
					await player.viewHandcards(target);
					const cards = target.getCards("h", function (card) {
						return get.suit(card, target) == "heart";
					});
					if (cards.length > 0) {
						await player.gain(cards, target, "give", "bySelf");
					}
				}
			}
		},
		ai: {
			maixie: true,
			effect: {
				target(card, player, target) {
					if (player.hasSkillTag("jueqing", false, target)) {
						return [1, -1];
					}
					if (get.tag(card, "damage") && player != target && get.attitude(player, target) < 0) {
						let cards = player.getCards("h", function (cardx) {
							return card != cardx && (!card.cards || !card.cards.includes(cardx)) && get.suit(cardx) == "heart";
						});
						if (!cards.length) {
							return;
						}
						const recover = cards.filter(card => get.tag(card, "save") || get.tag(card, "recover")).length;
						if (recover >= target.getDamagedHp()) {
							let eff = player.needsToDiscard(0, (card, player) => get.suit(card) != "heart" || !player.canIgnoreHandcard(card));
							return [0, 0, 0, eff / 10];
						}
						const val = get.value(cards, target);
						if (val >= 6 + target.getDamagedHp()) {
							return [1, val / 10, 1, -val / 10];
						}
						return [1, 0.6];
					}
				},
			},
		},
		subSkill: {
			ignore: {
				mod: {
					ignoredHandcard(card, player) {
						if (get.suit(card) == "heart") {
							return true;
						}
					},
					cardDiscardable(card, player, name) {
						if (name == "phaseDiscard" && get.suit(card) == "heart") {
							return false;
						}
					},
				},
				charlotte: true,
				marktext: "♥",
				intro: "红桃牌于本回合内不计入手牌上限",
			},
		},
	},
	reyingshi: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		direct: true,
		filter(event, player) {
			return player.countCards("h") > 0 && game.countPlayer() > 1;
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseCardTarget({
					prompt: get.prompt("reyingshi"),
					prompt2: "操作提示：选择一张作为赏金的手牌，然后选择作为赏金猎人的角色A和作为出杀目标的其他角色B",
					filterCard: true,
					selectTarget: 2,
					position: "h",
					filterTarget(card, player, target) {
						if (!ui.selected.targets.length) {
							return true;
						}
						return target != player;
					},
					complexTarget: true,
					targetprompt: ["出杀", "被杀"],
					complexSelect: true,
					ai1(card) {
						return 1 / Math.max(1, get.value(card));
					},
					ai2(target) {
						var player = _status.event.player;
						if (!ui.selected.targets.length) {
							var att = get.attitude(player, target);
							if (att < 0) {
								return 0;
							}
							if (target.hasSha()) {
								return Math.pow(target.countCards("h") + 1, 1.1) * (player == target ? 3 : 1);
							}
							return Math.sqrt(1 + target.countCards("h"));
						}
						return get.effect(target, { name: "sha" }, ui.selected.targets[0], player);
					},
				})
				.forResult();
			if (result?.bool && result.cards?.length && result.targets?.length) {
				const targets = result.targets;
				player.logSkill("reyingshi", targets[1]);
				const card = result.cards[0];
				player.showCards(card, get.translation(player) + "对" + get.translation(targets[1]) + "发动了【应势】");
				player.line(targets[0], "fire");
				const suit = get.suit(card),
					number = get.number(card);
				const cardx = Array.from(ui.cardPile.childNodes).filter(card => {
					if (card.suit == suit && card.number == number) {
						return true;
					}
				});
				if (cardx.length) {
					await player.showCards(cardx, `${get.translation(player)}发动了【应势】`);
				}
				await game.delayx(2);
				const next = targets[0].chooseToUse(
					function (card, player, event) {
						if (get.name(card) != "sha") {
							return false;
						}
						return lib.filter.cardEnabled.apply(this, arguments) && lib.filter.targetEnabled(card, player, (event || _status.event).sourcex);
					},
					"###是否对" + get.translation(targets[1]) + "使用一张【杀】？###若选择使用，则获得赏金（" + get.translation(card) + "）。若造成伤害，则再从牌堆中获得与此牌花色点数相同的牌作为额外赏金。"
				);
				next.set("addCount", false);
				next.set("complexSelect", true);
				next.set("filterTarget", function (card, player, target) {
					if (target != _status.event.sourcex && !ui.selected.targets.includes(_status.event.sourcex)) {
						return false;
					}
					return lib.filter.targetEnabled.apply(this, arguments);
				});
				next.set("sourcex", targets[1]);
				const result2 = await next.forResult();

				const target = targets[0];
				if (result2?.bool && target.isIn()) {
					let cards = [],
						slice = 0;
					if (player != target && player.getCards("h").includes(card)) {
						cards.push(card);
						slice++;
					}
					if (
						target.hasHistory("useCard", function (evt) {
							if (evt.getParent(2) != event) {
								return false;
							}
							return target.hasHistory("sourceDamage", function (evtx) {
								return evtx.card == evt.card;
							});
						})
					) {
						cards.addArray(
							Array.from(ui.cardPile.childNodes).filter(cardx => {
								if (cardx.suit == suit && cardx.number == number) {
									return true;
								}
							})
						);
						if (cards.length > 0) {
							if (!slice) {
								await target.gain(cards, "gain2");
							} else {
								setTimeout(
									function () {
										target.$gain2(cards.slice(slice), true);
									},
									get.delayx(200, 200)
								);
								await target.gain(cards, player, "give");
							}
						}
					} else {
						if (cards.length > 0) {
							await target.gain(cards, player, "give");
						}
					}
				}
			}
		},
	},
};

export const translate = {
	re_duji: "界杜畿",
	re_duji_prefix: "界",
	reandong: "安东",
	reandong_info: `当你受到其他角色造成的伤害时，你可以令伤害来源选择一项：⒈防止此伤害。然后其♥牌不计入本回合的手牌上限；⒉你观看其手牌并获得其中的所有♥牌，若其没有手牌，则你下次发动此技能时改为自行选择。`,
	reyingshi: "应势",
	reyingshi_info: "出牌阶段开始时，你可以展示一张手牌，选择一名角色A和一名其他角色B，展示牌堆中与展示牌花色点数均相同的所有牌。A可以对B使用一张【杀】，然后获得你展示的牌。若A因此【杀】造成过伤害，则A获得牌堆中的展示牌。",
	"#reandong1": "青龙映木，星出其东则天下安。",
	"#reandong2": "以身涉险，剑伐不臣而定河东。",
	"#reyingshi1": "大势如潮，可应之而不可逆之。",
	"#reyingshi2": "应大势伐贼者，当以重酬彰之。",
	"#re_duji:die": "公无渡河，公竟渡河……",
};

export const characterTitle = {
	re_duji: "卧镇京畿",
};

export const rank = "b";

export const rarity = "rare";
