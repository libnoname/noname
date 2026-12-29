import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yangwan: {
		sex: "female",
		group: "shu",
		hp: 3,
		skills: ["youyan", "zhuihuan"],
	},
};

export const skill = {
	//杨婉
	youyan: {
		getCards(event, player) {
			const cards2 = [];
			if (event.name === "cardsDiscard") {
				const evtx = event.getParent();
				if (evtx.name !== "orderingDiscard") {
					return false;
				}
				const evtx2 = evtx.relatedEvent || evtx.getParent();
				if (["useCard", "respond"].includes(evtx2.name)) {
					return false;
				}
				player.getHistory("lose", evtx3 => {
					const evtx4 = evtx3.relatedEvent || evtx3.getParent();
					if (evtx2 !== evtx4) {
						return false;
					}
					if (!evtx3.cards2 || !evtx3.cards2.length) {
						return false;
					}
					cards2.addArray(evtx3.cards2.filterInD("d"));
				});
			} else if (event.name === "loseAsync") {
				player.hasHistory("lose", evt => {
					if (evt.getParent() !== event || evt.position !== ui.discardPile) {
						return false;
					}
					cards2.addArray(evt.cards2.filterInD("d"));
				});
			} else {
				cards2.addArray(event.getd(player).filterInD("d"));
			}
			return cards2;
		},
		audio: 2,
		trigger: {
			player: ["loseAfter", "equipAfter"],
			global: ["loseAsyncAfter", "cardsDiscardAfter"],
		},
		filter(event, player) {
			if (player !== _status.currentPhase) {
				return false;
			}
			const cards2 = get.info("youyan").getCards(event, player);
			if (!cards2.length) {
				return false;
			}
			const list = [];
			for (const i of cards2) {
				list.add(get.suit(i, player));
				if (list.length >= lib.suit.length) {
					return false;
				}
			}
			const evt = event.getParent("phaseUse");
			if (evt?.player === player && !player.getStorage("youyan_used").includes(evt)) {
				return true;
			}
			const evtx = event.getParent("phaseDiscard");
			if (evtx?.player === player && !player.getStorage("youyan_used").includes(evtx)) {
				return true;
			}
			return false;
		},
		frequent: true,
		prompt2(event, player) {
			const cards2 = get.info("youyan").getCards(event, player);
			return `获得与${get.translation(cards2)}花色${cards2.length > 1 ? "各" : ""}不相同的牌各一张`;
		},
		async content(event, trigger, player) {
			const evt = trigger.getParent("phaseUse");
			if (evt?.player === player) {
				player.addTempSkill(`${event.name}_used`, "phaseUseAfter");
				player.markAuto(`${event.name}_used`, [evt]);
			} else {
				const evtx = trigger.getParent("phaseDiscard");
				if (evtx?.player === player) {
					player.addTempSkill(`${event.name}_used`, "phaseDiscardAfter");
					player.markAuto(`${event.name}_used`, [evtx]);
				}
			}
			const list = [];
			const cards = [];
			const cards2 = get.info(event.name).getCards(trigger, player);
			for (const i of cards2) {
				list.add(get.suit(i, player));
			}
			for (const i of lib.suit) {
				if (list.includes(i)) {
					continue;
				}
				const card = get.cardPile2(card => {
					return get.suit(card, false) === i;
				});
				if (card) {
					cards.push(card);
				}
			}
			if (cards.length) {
				await player.gain(cards, "gain2");
			}
		},
		ai: {
			effect: {
				player_use(card, player, target) {
					if (
						typeof card === "object" &&
						player === _status.currentPhase &&
						//(!player.storage.counttrigger||!player.storage.counttrigger.youyan)&&
						player.needsToDiscard() === 1 &&
						card.cards &&
						card.cards.filter(i => {
							return get.position(i) === "h";
						}).length > 0 &&
						!get.tag(card, "draw") &&
						!get.tag(card, "gain") &&
						!get.tag(card, "discard")
					) {
						return "zeroplayertarget";
					}
				},
			},
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
			},
		},
	},
	zhuihuan: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt(event.skill),
					prompt2: "令一名角色获得“追还”效果",
					ai: target => {
						const player = get.player();
						let att = get.attitude(player, target);
						if (target.hasSkill("maixie") || target.hasSkill("maixie_defend")) {
							att /= 3;
						}
						if (target !== player) {
							att /= Math.pow(game.players.length - get.distance(player, target, "absolute"), 0.7);
						}
						if (!target.hasSkill("zhuihuan_effect")) {
							att *= 1.5;
						}
						return att;
					},
				})
				.set("animate", false)
				.forResult();
		},
		logLine: false,
		async content(event, trigger, player) {
			const [target] = event.targets;
			target.addTempSkill(`${event.name}_effect`, { player: "phaseZhunbei" });
			await game.delayx();
		},
		subSkill: {
			effect: {
				trigger: { player: "phaseZhunbeiBegin" },
				charlotte: true,
				forced: true,
				onremove: true,
				getIndex(event, player) {
					return player.getStorage("zhuihuan_effect").sortBySeat();
				},
				filter(event, player, name, target) {
					return target?.isIn();
				},
				logTarget(event, player, triggername, target) {
					return target;
				},
				async content(event, trigger, player) {
					const [target] = event.targets;
					if (target.hp > player.hp) {
						await target.damage(2);
					} else if (target.hasCards("h")) {
						await target.randomDiscard({ num: 2, position: "h" });
					}
				},
				group: "zhuihuan_record",
			},
			record: {
				trigger: { player: "damageEnd" },
				forced: true,
				silent: true,
				popup: false,
				charlotte: true,
				filter(event, player) {
					return get.itemtype(event.source) === "player";
				},
				async content(event, trigger, player) {
					player.markAuto("zhuihuan_effect", [trigger.source]);
				},
			},
		},
	},
	zhuihuan2_new: {
		trigger: { player: "phaseZhunbeiBegin" },
		charlotte: true,
		forced: true,
		onremove: true,
		sourceSkill: "zhuihuan",
		filter(event, player) {
			const source = player.storage.zhuihuan2_new?.find(source => source.isIn());
			if (!source) {
				return false;
			}
			return source.hp > player.hp || source.hasCards("h");
		},
		logTarget(event, player) {
			return player.storage.zhuihuan2_new.filter(target => target.isIn());
		},
		async content(event, trigger, player) {
			const targets = player.storage.zhuihuan2_new;
			player.removeSkill("zhuihuan2_new");
			for (const target of targets) {
				if (!target.isIn()) {
					continue;
				}
				if (target.hp > player.hp) {
					await target.damage(2);
				} else if (target.hasCards("h")) {
					await target.randomDiscard({ num: 2, position: "h" });
				}
			}
		},
		group: "zhuihuan2_new_count",
		subSkill: {
			count: {
				trigger: { player: "damage" },
				forced: true,
				silent: true,
				popup: false,
				charlotte: true,
				filter(event, player) {
					return get.itemtype(event.source) === "player";
				},
				async content(event, trigger, player) {
					player.markAuto("zhuihuan2_new", [trigger.source]);
				},
			},
		},
	},
	zhuihuan2: {
		trigger: { player: "damageEnd" },
		forced: true,
		charlotte: true,
		logTarget: "source",
		sourceSkill: "zhuihuan",
		filter(event, player) {
			const source = event.source;
			if (source.hp > player.hp) {
				return true;
			}
			return source.hasCards("h");
		},
		async content(event, trigger, player) {
			if (player.hp < trigger.source.hp) {
				await trigger.source.damage();
			} else {
				await trigger.source.randomDiscard({ position: "h" });
			}
		},
		mark: true,
		intro: {
			content: "当你受到伤害后，若伤害来源体力值大于你，则你对其造成1点伤害，否则其随机弃置一张手牌",
		},
	},
};

export const translate = {
	yangwan: "杨婉",
	youyan: "诱言",
	youyan_info: "出牌阶段/弃牌阶段各限一次。当有牌进入弃牌堆后，若其中有你不因使用或打出而失去的牌，你可以从牌堆中获得你本次失去的牌中没有的花色的牌各一张。",
	zhuihuan: "追还",
	zhuihuan2: "追还",
	zhuihuan2_new: "追还",
	zhuihuan_info: "结束阶段开始时，你可以选择一名角色（对其他角色不可见）。记录所有对该角色造成过伤害的角色。该角色的下个准备阶段开始时停止记录，且所有记录过的角色：若体力值大于该角色，则受到其造成的2点伤害；若体力值小于等于该角色，则随机弃置两张手牌。",
	"#youyan1": "诱言者，为人所不齿。",
	"#youyan2": "诱言之弊，不可不慎。",
	"#zhuihuan1": "伤人者，追而还之！",
	"#zhuihuan2": "追而还击，皆为因果。",
	"#yangwan:die": "遇人不淑……",
};

export const characterTitle = {
	yangwan: "融沫之鲡",
};

export const characterIntro = {
	yangwan: "杨氏（婉字出自小说，史书无记载），生卒年不详，东汉末年凉州人。早年嫁于东汉前将军、槐里侯马腾之子马超，追随马超转战并州、雍州、凉州，为马超生下子嗣。公元212年，马超联军在渭南战败后，杨婉随马超逃亡凉州，很快马超反攻吞并陇上诸郡县。公元213年，杨婉为了帮助马超，结识王异，了解马超这些投降部下。可惜被王异蛊惑，遭致马超大败。自己和孩子都被赵衢、梁宽杀害。",
};

export const rank = "b";

export const rarity = "rare";
