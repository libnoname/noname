import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mb_dm_caozhi: {
		sex: "male",
		group: "devil",
		hp: 3,
		skills: ["mbweiqing", "mbshiwei", "mbshuli"],
		dieAudios: ["2"],
	},
};

export const skill = {
	//魔曹植
	mbweiqing: {
		audio: 10,
		enable: "phaseUse",
		usable: 1,
		weiqingCard(card) {
			return get.type(card) == "trick" && !get.is.convertedCard(card) && !get.is.virtualCard(card);
		},
		onChooseToUse(event) {
			if (!game.online && !event.mbweiqing && event.type == "phase") {
				const list = [];
				game.countPlayer2(current => {
					const history = current.getAllHistory("useCard");
					if (!history.length) return;
					for (let i = 0; i < history.length; i++) {
						const card = history[i].card;
						if (lib.skill.mbweiqing.weiqingCard(card)) {
							list.add(card);
							return;
						}
					}
				});
				event.set("mbweiqing", list);
			}
		},
		filter(event, player) {
			return event.mbweiqing?.length;
		},
		chooseButton: {
			dialog(event, player) {
				const list = event.mbweiqing || [];
				const cards = list.flatMap(card => (Array.isArray(card.cards) ? card.cards : [card]));
				const dialog = ui.create.dialog("维清", cards, "hidden");
				return dialog;
			},
			check(button) {
				const player = get.player();
				const card = button.link;
				if (get.position(card) === "x") return 0;
				return player.getUseValue({
					name: get.name(card),
					nature: get.nature(card),
				});
			},
			backup(links, player) {
				return {
					audio: "mbweiqing",
					logAudio(event, player) {
						if (_status.mbyousijing?.includes(player)) {
							return ["mbweiqing5.mp3", "mbweiqing6.mp3", "mbweiqing7.mp3"];
						}
						return ["mbweiqing1.mp3", "mbweiqing2.mp3"];
					},
					links,
					async content(event, trigger, player) {
						const selected = lib.skill.mbweiqing_backup.links?.[0];
						let card = selected;
						if (get.itemtype(card) !== "card" && Array.isArray(card?.cards)) {
							card = card.cards[0];
						}
						if (!card) return;
						if (get.itemtype(card) !== "card") return;
						//武将牌上的牌除外
						if (get.position(card) === "x") return;
						const owner = get.owner(card);
						if (owner && owner !== player) {
							await player.gain({ cards: [card], animate: "give", source: owner, log: true, bySelf: true });
						} else {
							await player.gain({ cards: [card], animate: "gain2" });
						}
						const result = await player
							.chooseBool({
								prompt: get.prompt("mbweiqing"),
								prompt2: "翻面且本回合使用梅花牌无距离与次数限制",
								ai: () => get.event().goon,
								goon: player.countCards("hs", card => card.name == "sha" && get.suit(card) == "club" && player.getUseValue(card, false, false) > 0) >= 2 || player.isTurnedOver(),
							})
							.forResult();
						if (result?.bool) {
							await player.turnOver();
							player.addTempSkill("mbweiqing_club");
						}
					},
				};
			},
		},
		ai: {
			order: 13,
			result: { player: 1 },
		},
		group: "mbweiqing_draw",
		subSkill: {
			club: {
				charlotte: true,
				mark: true,
				intro: { content: "本回合使用梅花牌无距离与次数限制" },
				mod: {
					cardUsable(card) {
						if (get.suit(card) == "club") {
							return Infinity;
						}
					},
					targetInRange(card) {
						if (get.suit(card) == "club") {
							return true;
						}
					},
				},
			},
			draw: {
				audio: "mbweiqing",
				logAudio(event, player) {
					if (_status.mbyousijing?.includes(player)) {
						return ["mbweiqing8.mp3", "mbweiqing9.mp3", "mbweiqing10.mp3"];
					}
					return ["mbweiqing3.mp3", "mbweiqing4.mp3"];
				},
				trigger: { global: ["turnOverEnd", "useCardAfter"] },
				filter(event, player) {
					return event.name == "turnOver" || event.player.getAllHistory("useCard", evt => lib.skill.mbweiqing.weiqingCard(evt.card)).indexOf(event) == 0;
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					await player.draw();
				},
			},
			backup: {},
		},
	},
	mbshiwei: {
		audio: 4,
		logAudio: index => (typeof index == "number" ? `mbshiwei${index}.mp3` : 2),
		forced: true,
		derivation: "mbyousijing",
		init(player, skill) {
			_status.mbyousijing ??= [];
		},
		trigger: {
			player: "gainAfter",
			global: "loseAsyncAfter",
		},
		filter(event, player) {
			_status.mbyousijing ??= [];
			return event.getg?.(player)?.some(card => get.suit(card) == "club") && !_status.mbyousijing.includes(player);
		},
		async content(event, trigger, player) {
			const num = trigger.getg(player).filter(card => get.suit(card) == "club").length;
			player.addMark(event.name, num, false);
			if (player.countMark(event.name) >= 7) {
				player.clearMark(event.name, false);
				//谁能想到这是个全局技
				_status.mbyousijing.add(player);
				player
					.when({ player: "turnOverEnd" })
					.filter(evt => _status.mbyousijing.includes(player))
					.step(async () => {
						player.logSkill("mbshiwei", null, null, null, [get.rand(3, 4)]);
						_status.mbyousijing.remove(player);
						if (!_status.mbyousijing.length) {
							game.removeGlobalSkill("mbyousijing");
						}
						player.removeTip("mbyousijing");
					});
				player.$fullscreenpop("幽思境", "thunder");
				game.addGlobalSkill("mbyousijing");
				player.addTip("mbyousijing", "幽思境");
			}
		},
		intro: { content: "mark" },
	},
	mbyousijing: {
		audio: 2,
		firstDo: true,
		forced: true,
		locked: false,
		forceaudio: true,
		trigger: { global: "phaseEnd" },
		filter(event, player) {
			if (!_status.mbyousijing.includes(player)) return false;
			const cards = [];
			game.checkGlobalHistory("cardMove", evt => {
				if (evt.name === "lose" && evt.position === ui.discardPile) {
					cards.addArray(evt.cards.filterInD("d"));
				}
				if (evt.name === "cardsDiscard" && !get.info("dcfuxue").isUse(evt)) {
					cards.addArray(evt.cards.filterInD("d"));
				}
			});
			return cards.some(card => get.type(card) == "trick");
		},
		async content(event, trigger, player) {
			let cards = [];
			game.checkGlobalHistory("cardMove", evt => {
				if (evt.name === "lose" && evt.position === ui.discardPile) {
					cards.addArray(evt.cards.filterInD("d"));
				}
				if (evt.name === "cardsDiscard" && !get.info("dcfuxue").isUse(evt)) {
					cards.addArray(evt.cards.filterInD("d"));
				}
			});
			cards = cards.filter(card => get.type(card) == "trick");
			if (cards.some(card => get.suit(card) == "club")) {
				const card = get.cardPile(card => get.type2(card) == "trick" && !cards.includes(card), void 0, "random");
				if (card) cards.push(card);
			}
			if (cards.length) {
				await player.gain({ cards, animate: "gain2" });
			}
		},
	},
	mbshuli: {
		audio: 8,
		logAudio: index => (typeof index == "number" ? `mbshuli${index}.mp3` : 2),
		direct: true,
		enable: "phaseUse",
		usable: 1,
		filterCard: lib.filter.cardDiscardable,
		position: "he",
		check(card) {
			const player = get.player();
			if (player.hasSkill("mbshiwei", null, false, false) && !player.isTempBanned("mbshiwei") && get.suit(card) == "club") {
				return 114514 - get.value(card);
			}
			return 8 - get.value(card);
		},
		async content(event, trigger, player) {
			const suit = get.suit(event.cards[0]);
			_status.mbshuli_suits ??= [];
			const result = await player
				.chooseControl({
					prompt: "黍离：请选择一项",
					controls: ["选项一", "选项二"],
					choiceList: [`获得两张${get.translation(suit)}牌`, `获得一张${get.translation(suit)}【愁醴】`],
					ai() {
						const { suit } = get.event();
						if (_status.mbshuli_suits.includes(suit)) return "选项一";
						return "选项二";
					},
					suit,
				})
				.forResult();
			if (typeof result?.control == "string") {
				const control = result.control;
				const cards = [];
				let card;
				_status.mbyousijing ??= [];
				const bool = _status.mbyousijing.includes(player);
				player.logSkill(event.name, null, null, null, [control == "选项一" ? (bool ? get.rand(5, 6) : get.rand(1, 2)) : bool ? get.rand(7, 8) : get.rand(3, 4)]);
				if (control == "选项一") {
					for (let i = 0; i < 2; i++) {
						card = get.cardPile(card => get.suit(card) == suit && !cards.includes(card));
						if (card) cards.push(card);
					}
				} else {
					if (!_status.mbshuli_suits.includes(suit)) {
						_status.mbshuli_suits.push(suit);
						card = game.createCard2("mbchouli", suit, 7);
					} else {
						card = get.cardPile(card => card.name == "mbchouli" && get.suit(card) == suit);
					}
					if (card) cards.push(card);
				}
				if (cards.length) await player.gain({ cards, animate: "gain2" });
			}
		},
		ai: {
			order: 7,
			result: { player: 1 },
		},
	},
	mbchouli: {
		mod: {
			ignoredHandcard(card, player) {
				if (get.name(card) == "mbchouli") {
					return true;
				}
			},
			cardDiscardable(card, player, name) {
				if (name == "phaseDiscard" && get.name(card) == "mbchouli") {
					return false;
				}
			},
			cardEnabled(card, player) {
				const cards = [];
				if (card.cards) {
					cards.addArray(card.cards);
				}
				if (get.itemtype(card) === "card") {
					cards.push(card);
				}
				for (const cardx of cards) {
					if (cardx.hasGaintag("mbchouli_tag")) {
						return false;
					}
				}
			},
			cardSavable(card, player) {
				const cards = [];
				if (card.cards) {
					cards.addArray(card.cards);
				}
				if (get.itemtype(card) === "card") {
					cards.push(card);
				}
				for (const cardx of cards) {
					if (cardx.hasGaintag("mbchouli_tag")) {
						return false;
					}
				}
			},
			//抽象共用次数
			cardUsable(card, player, num) {
				const stat = player.getStat("card") || {};
				if (card.name == "jiu") {
					return num - (stat.mbchouli || 0);
				}
				if (card.name == "mbchouli") {
					return num - (stat.jiu || 0);
				}
			},
		},
		silent: true,
		firstDo: true,
		trigger: { player: "useCard" },
		filter(event, player) {
			//机制：转换不能回收
			return (
				(event.cards?.some(card => card.name == "mbchouli") &&
					!get.is.convertedCard(event.card) &&
					player.hasHistory("lose", evt => {
						const evtx = evt.relatedEvent || evt.getParent();
						return evtx == event && (evt.hs || []).containsAll(...event.cards);
					})) ||
				get.type2(event.card) == "trick"
			);
		},
		async content(event, trigger, player) {
			if (get.type2(trigger.card) == "trick") {
				player.removeGaintag(
					"mbchouli_tag",
					player.getCards("h").filter(card => get.suit(card) == get.suit(trigger.card))
				);
			} else {
				await game.delayx();
				const cards = trigger.cards;
				if (cards?.length) await player.gain({ cards, animate: "gain2", gaintag: ["mbchouli_tag"] });
			}
		},
	},
};

export const translate = {
	mb_dm_caozhi: "手杀魔曹植",
	mb_dm_caozhi_prefix: "手杀|魔",
	mbweiqing: "维清",
	mbweiqing_info: "有角色翻面或本局首次使用非转化非虚拟的普通锦囊牌后，你摸一张牌。出牌阶段限一次，你可从游戏内获得一名角色本局使用的首张非转化非虚拟的普通锦囊牌，然后你可翻面且你本回合使用梅花牌无距离次数限制。",
	mbshiwei: "式微",
	mbshiwei_info: `锁定技，你累计获得七张梅花牌后，进入${get.poptip("mbyousijing")}直到你翻面。`,
	mbyousijing: "幽思境",
	mbyousijing_info: "每回合结束时，你获得本回合不因使用而进入弃牌堆的普通锦囊牌，若其中有梅花牌，你再随机获得一张锦囊牌。",
	mbshuli: "黍离",
	mbshuli_info: `出牌阶段限一次，你可弃置一张牌并选择一项：1.获得两张花色相同的牌；2.获得一张花色相同的${get.poptip("mbchouli")}。`,
	mbchouli: "愁醴",
	mbchouli_tag: "invisible",
	mbchouli_info: "此牌不计入手牌上限且使用效果与【酒】相同。此牌从手牌使用时，回到手牌，且无法被使用直到你使用一张与之花色相同的锦囊牌。",
	"#mbweiqing1": "欲通雅理实丽，效吾万一便可。",
	"#mbweiqing2": "莫忧寿尽荣止，谁堪望吾行尘？",
	"#mbweiqing3": "昔日洛水共仙游，步履凌波。",
	"#mbweiqing4": "前朝从明临高门，宇内肃恭。",
	"#mbweiqing5": "竭心力展思兮，竟逐残镜碎月。",
	"#mbweiqing6": "搦素笔尽作兮，唯存前梦一晌。",
	"#mbweiqing7": "渡日月兮穿山海，望故城作今墟。",
	"#mbweiqing8": "展毫锋兮如嚆矢，陈思宥于滥觞。",
	"#mbweiqing9": "凭词华之愆殃兮，冕文冠于千秋！",
	"#mbweiqing10": "盖九州之华藻兮，越吾身之拘囚！",
	"#mbshiwei1": "自认俗世云中客，却随落英罹尘罗。",
	"#mbshiwei2": "难复登台风华貌，唯书大雅作哀吟。",
	"#mbshiwei3": "余生仍长寂，自问胡不归？",
	"#mbshiwei4": "远地唯幽夜，书罢返釜中。",
	"#mbyousijing1": "洛水秋华落，黄初冬雨漏。",
	"#mbyousijing2": "雄邺春意寡，西园夏正寒。",
	"#mbshuli1": "且远人间烟火，以飨谪仙之忧。",
	"#mbshuli2": "知我者虽少，容我者更无。",
	"#mbshuli3": "以酒伴愁有涯，而吾文思无涯。",
	"#mbshuli4": "此醴酌罢，更无所求。",
	"#mbshuli5": "孰定清浊？思致力强。",
	"#mbshuli6": "圣人愚怯，奚恕余彰？",
	"#mbshuli7": "前梦萦回，且饮流光。",
	"#mbshuli8": "泉下故骨，各尽杯觞。",
	"#mb_dm_caozhi1:die": "凫归……宓归……伏归……",
	"#mb_dm_caozhi2:die": "未感怆心绝肠苦，徒觉醉客衣含霜……",
};

export const characterTitle = {
	mb_dm_caozhi: "顾望怀愁",
};

export const rank = "ap";

export const rarity = "legend";
