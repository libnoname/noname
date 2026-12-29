import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_sp_zhugeliang: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["bazhen", "olhuoji", "olkanpo", "cangzhuo"],
		names: "诸葛|亮",
		clans: ["琅琊诸葛氏"],
	},
};

export const skill = {
	//OL界火诸葛
	olhuoji: {
		audio: "rehuoji",
		audioname: ["ol_sp_zhugeliang", "ol_pangtong"],
		trigger: { player: "huogongBegin" },
		forced: true,
		locked: false,
		popup: false,
		group: "olhuoji_viewAs",
		async content(event, trigger, player) {
			trigger.set("chooseToShow", async (event, player, target) => {
				const { showPosition = "h" } = event;
				const cards = target.getCards(showPosition).randomGets(1);
				return { bool: true, cards: cards };
			});
			trigger.set("filterDiscard", card => {
				const { cards2 } = get.event().getParent("huogong", true);
				return get.color(card) == get.color(cards2[0]);
			});
		},
		async huogongContent(event, trigger, player) {
			const { target } = event;
			if (target.countCards("h") == 0) {
				return;
			}
			const cards = target.getCards("h").randomGets(1),
				card = cards[0];
			await target.showCards(cards).setContent(async (event, trigger, player) => {});
			event.dialog = ui.create.dialog(get.translation(target) + "展示的手牌", cards);
			event.videoId = lib.status.videoId++;

			game.broadcast("createDialog", event.videoId, get.translation(target) + "展示的手牌", cards);
			game.addVideo("cardDialog", null, [get.translation(target) + "展示的手牌", get.cardsInfo(cards), event.videoId]);
			game.log(target, "展示了", card);
			const result = await player
				.chooseToDiscard({ color: get.color(card) }, "h", function (card) {
					var evt = _status.event.getParent();
					if (get.damageEffect(evt.target, evt.player, evt.player, "fire") > 0) {
						return 7 - get.value(card, evt.player);
					}
					return -1;
				})
				.set("prompt", false)
				.forResult();
			//game.delay(2);
			if (result?.bool) {
				await target.damage("fire");
			} else {
				target.addTempSkill("huogong2");
			}
			event.dialog.close();
			game.addVideo("cardDialog", null, event.videoId);
			game.broadcast("closeDialog", event.videoId);
		},
		subSkill: { viewAs: { inherit: "rehuoji", audio: "rehuoji" } },
	},
	olkanpo: {
		audio: "rekanpo",
		audioname: ["ol_sp_zhugeliang", "ol_pangtong"],
		trigger: { player: "useCard" },
		forced: true,
		locked: false,
		popup: false,
		group: "olkanpo_viewAs",
		filter(event, player) {
			return event.card.name == "wuxie";
		},
		async content(event, trigger, player) {
			trigger.directHit.addArray(game.players);
		},
		subSkill: { viewAs: { inherit: "rekanpo", audio: "rekanpo" } },
	},
	cangzhuo: {
		trigger: { player: "phaseDiscardBegin" },
		frequent: true,
		audio: 2,
		filter(event, player) {
			return (
				player.getHistory("useCard", function (card) {
					return get.type(card.card, "trick") == "trick";
				}).length == 0
			);
		},
		async content(event, trigger, player) {
			player.addTempSkill("cangzhuo2");
		},
	},
	cangzhuo2: {
		mod: {
			ignoredHandcard(card, player) {
				if (get.type(card, "trick") == "trick") {
					return true;
				}
			},
			cardDiscardable(card, player, name) {
				if (name == "phaseDiscard" && get.type(card, "trick") == "trick") {
					return false;
				}
			},
		},
	},
	rehuoji: {
		position: "hes",
		audio: 2,
		audioname: ["ol_sp_zhugeliang", "ol_pangtong"],
		enable: "chooseToUse",
		filterCard(card) {
			return get.color(card) == "red";
		},
		viewAs: {
			name: "huogong",
		},
		viewAsFilter(player) {
			if (!player.countCards("hes", { color: "red" })) {
				return false;
			}
		},
		prompt: "将一张红色牌当火攻使用",
		check(card) {
			var player = get.player();
			if (player.countCards("h") > player.hp) {
				return 6 - get.value(card);
			}
			return 4 - get.value(card);
		},
		ai: {
			fireAttack: true,
		},
	},
	rekanpo: {
		mod: {
			aiValue(player, card, num) {
				if (get.name(card) != "wuxie" && get.color(card) != "black") {
					return;
				}
				var cards = player.getCards("hs", function (card) {
					return get.name(card) == "wuxie" || get.color(card) == "black";
				});
				cards.sort(function (a, b) {
					return (get.name(b) == "wuxie" ? 1 : 2) - (get.name(a) == "wuxie" ? 1 : 2);
				});
				var geti = function () {
					if (cards.includes(card)) {
						return cards.indexOf(card);
					}
					return cards.length;
				};
				if (get.name(card) == "wuxie") {
					return Math.min(num, [6, 4, 3][Math.min(geti(), 2)]) * 0.6;
				}
				return Math.max(num, [6, 4, 3][Math.min(geti(), 2)]);
			},
			aiUseful() {
				return lib.skill.rekanpo.mod.aiValue.apply(this, arguments);
			},
		},
		locked: false,
		audio: 2,
		audioname: ["ol_sp_zhugeliang", "ol_pangtong"],
		position: "hes",
		enable: "chooseToUse",
		filterCard(card) {
			return get.color(card) == "black";
		},
		viewAsFilter(player) {
			return player.countCards("hes", { color: "black" }) > 0;
		},
		viewAs: {
			name: "wuxie",
		},
		prompt: "将一张黑色牌当无懈可击使用",
		check(card) {
			return 8 - get.value(card);
		},
	},
	reshuangxiong: {
		audio: "shuangxiong",
		audioname: ["re_yanwen"],
		group: ["reshuangxiong_judge", "reshuangxiong_gain"],
		subSkill: {
			judge: {
				audio: "reshuangxiong",
				logAudio: () => 1,
				trigger: { player: "phaseDrawBegin1" },
				check(event, player) {
					if (player.countCards("h") > player.hp) {
						return true;
					}
					if (player.countCards("h") > 3) {
						return true;
					}
					return false;
				},
				filter(event, player) {
					return !event.numFixed;
				},
				prompt2() {
					return "放弃摸牌，然后亮出牌堆顶的两张牌并选择获得其中的一张。本回合内可以将与此牌颜色不同的一张手牌当做【决斗】使用";
				},
				async content(event, trigger, player) {
					// step 0
					trigger.changeToZero();
					event.cards = get.cards(2);
					event.videoId = lib.status.videoId++;
					game.broadcastAll(
						function (player, id, cards) {
							const str = player == game.me && !_status.auto ? "【双雄】选择获得其中一张牌" : "双雄";
							const dialog = ui.create.dialog(str, cards);
							dialog.videoId = id;
						},
						player,
						event.videoId,
						event.cards
					);
					event.time = get.utc();
					game.addVideo("showCards", player, ["双雄", get.cardsInfo(event.cards)]);
					game.addVideo("delay", null, 2);

					// step 1
					const result = await player
						.chooseButton([1, 1], true)
						.set("dialog", event.videoId)
						.set("ai", function (button) {
							const playerx = _status.event.player;
							const color = get.color(button.link);
							let value = get.value(button.link, playerx);
							if (playerx.countCards("h", { color: color }) > playerx.countCards("h", ["red", "black"].remove(color)[0])) {
								value += 5;
							}
							return value;
						})
						.forResult();

					// step 2
					if (result.bool && result.links) {
						const cards2 = [];
						for (const link of result.links) {
							cards2.push(link);
							event.cards.remove(link);
						}
						await game.cardsDiscard(event.cards);
						event.card2 = cards2[0];
					}

					const time = 1000 - (get.utc() - event.time);
					if (time > 0) {
						await game.delay(0, time);
					}

					// step 3
					game.broadcastAll("closeDialog", event.videoId);
					const card2 = event.card2;
					if (card2) {
						await player.gain(card2, "gain2");
						player.addTempSkill("reshuangxiong_viewas");
						player.markAuto("reshuangxiong_viewas", [get.color(card2, false)]);
					}
				},
			},
			gain: {
				trigger: {
					player: "damageEnd",
				},
				audio: "reshuangxiong",
				filter(event, player) {
					const evt = event.getParent();
					return evt?.name == "juedou" && evt[player == evt.player ? "targetCards" : "playerCards"]?.someInD("od");
				},
				async cost(event, trigger, player) {
					let evt = trigger.getParent();
					let cards = evt[player == evt.player ? "targetCards" : "playerCards"].slice(0).filterInD("od");
					event.result = await player.chooseBool("是否发动【双雄】，获得" + get.translation(cards) + "?").forResult();
					event.result.cards = cards;
				},
				async content(event, trigger, player) {
					await player.gain(event.cards, "gain2");
				},
			},
			viewas: {
				charlotte: true,
				onremove: true,
				audio: "reshuangxiong",
				logAudio: () => "shuangxiong_re_yanwen2.mp3",
				enable: "chooseToUse",
				viewAs: { name: "juedou" },
				position: "hs",
				viewAsFilter(player) {
					return player.hasCard(card => lib.skill.reshuangxiong_viewas.filterCard(card, player), "hs");
				},
				filterCard(card, player) {
					const color = get.color(card),
						colors = player.getStorage("reshuangxiong_viewas");
					for (const i of colors) {
						if (color != i) {
							return true;
						}
					}
					return false;
				},
				prompt() {
					const colors = _status.event.player.getStorage("reshuangxiong_viewas");
					let str = "将一张颜色";
					for (let i = 0; i < colors.length; i++) {
						if (i > 0) {
							str += "或";
						}
						str += "不为";
						str += get.translation(colors[i]);
					}
					str += "的手牌当做【决斗】使用";
					return str;
				},
				check(card) {
					const player = _status.event.player;
					const raw = player.getUseValue(card, null, true);
					const eff = player.getUseValue(get.autoViewAs({ name: "juedou" }, [card]));
					return eff - raw;
				},
				ai: { order: 7 },
			},
		},
	},
	reshuangxiong1: {
		audio: "shuangxiong1",
		audioname2: {
			re_yanwen: "shuangxiong_re_yanwen1",
		},
		trigger: { player: "phaseDrawBegin1" },
		sourceSkill: "reshuangxiong",
		check(event, player) {
			if (player.countCards("h") > player.hp) {
				return true;
			}
			if (player.countCards("h") > 3) {
				return true;
			}
			return false;
		},
		filter(event, player) {
			return !event.numFixed;
		},
		prompt2() {
			return "放弃摸牌，然后亮出牌堆顶的两张牌并选择获得其中的一张。本回合内可以将与此牌颜色不同的一张手牌当做【决斗】使用";
		},
		async content(event, trigger, player) {
			const cards = event.cards.slice(0);
			let result;

			// step 0
			trigger.changeToZero();
			event.cards = get.cards(2);
			event.videoId = lib.status.videoId++;
			game.broadcastAll(
				(player, id, cardsInner) => {
					const str = player == game.me && !_status.auto ? "【双雄】选择获得其中一张牌" : "双雄";
					const dialog = ui.create.dialog(str, cardsInner);
					dialog.videoId = id;
				},
				player,
				event.videoId,
				event.cards
			);
			event.time = get.utc();
			game.addVideo("showCards", player, ["双雄", get.cardsInfo(event.cards)]);
			game.addVideo("delay", null, 2);

			// step 1
			result = await player
				.chooseButton([1, 1], true)
				.set("dialog", event.videoId)
				.set("ai", function (button) {
					const playerx = _status.event.player;
					const color = get.color(button.link);
					let value = get.value(button.link, playerx);
					if (playerx.countCards("h", { color }) > playerx.countCards("h", ["red", "black"].remove(color)[0])) {
						value += 5;
					}
					return value;
				})
				.forResult();

			// step 2
			if (result?.bool && result.links) {
				const cards2 = [];
				for (const link of result.links) {
					cards2.push(link);
					cards.remove(link);
				}
				await game.cardsDiscard(cards);
				event.card2 = cards2[0];
			}

			const time = 1000 - (get.utc() - event.time);
			if (time > 0) {
				await game.delay(0, time);
			}

			// step 3
			game.broadcastAll("closeDialog", event.videoId);
			const card2 = event.card2;
			if (card2) {
				await player.gain(card2, "gain2");
				player.addTempSkill("shuangxiong2");
				player.markAuto("shuangxiong2", [get.color(card2, false)]);
			}
		},
	},
	reshuangxiong2: {
		trigger: {
			player: "damageEnd",
		},
		direct: true,
		sourceSkill: "reshuangxiong",
		filter(event, player) {
			var evt = event.getParent();
			return (evt && evt.name == "juedou" && evt[player == evt.player ? "targetCards" : "playerCards"].length) > 0;
		},
		async content(event, trigger, player) {
			const evt = trigger.getParent();
			let cards = (evt[player == evt.player ? "targetCards" : "playerCards"] || []).slice(0);
			cards = cards.filter(card => get.position(card) == "d");
			if (!cards.length) {
				return;
			}
			event.cards = cards;

			const result = await player
				.chooseBool("是否发动【双雄】，获得" + get.translation(event.cards) + "?")
				.set("ai", () => true)
				.forResult();

			if (result.bool) {
				player.logSkill("reshuangxiong");
				await player.gain(cards, "gain2");
			}
		},
	},
	new_yajiao: {
		audio: "reyajiao",
		trigger: { player: ["useCard", "respond"] },
		frequent: true,
		filter(event, player) {
			return player != _status.currentPhase;
		},
		async content(event, trigger, player) {
			event.card = get.cards()[0];
			await player.showCards(event.card);
			event.same = get.type2(event.card) == get.type2(trigger.card);
			const result = await player
				.chooseTarget(`涯角：令一名角色获得${get.translation(event.card)}`, true)
				.set("ai", target => {
					const { player, du, same } = get.event();
					let att = get.attitude(player, target);
					if (du) {
						if (target.hasSkillTag("nodu")) {
							return 0;
						}
						return -att;
					}
					if (!same) {
						att += target == player ? 1 : 0;
					}
					if (att > 0) {
						return att + Math.max(0, 5 - target.countCards("h"));
					}
					return att;
				})
				.set("du", event.card.name == "du")
				.set("same", event.same)
				.forResult();
			if (result?.targets?.length) {
				player.line(result.targets, "green");
				await result.targets[0].gain(event.card, "gain2");
				if (!event.same) {
					await player.chooseToDiscard(true, "he");
				}
			}
		},
		ai: {
			effect: {
				target(card, player, target) {
					if (get.tag(card, "respond") && target.countCards("h") > 1) {
						return [1, 0.2];
					}
				},
			},
		},
	},
};

export const translate = {
	ol_sp_zhugeliang: "界卧龙",
	ol_sp_zhugeliang_prefix: "界",
	rehuoji: "火计",
	rehuoji_info: "你可一张红色牌当作【火攻】使用。",
	rekanpo: "看破",
	rekanpo_info: "你可以将一张黑色牌当作【无懈可击】使用。",
	reshuangxiong: "双雄",
	reshuangxiong1: "双雄",
	reshuangxiong2: "双雄",
	reshuangxiong_info: "摸牌阶段，你可以放弃摸牌。若如此做，你亮出牌堆顶的两张牌并选择获得其中的一张。然后，你本回合内可以将与此牌颜色不同的一张手牌当做【决斗】使用。当你受到此【决斗】造成的伤害时，你可以获得对方于此【决斗】中打出的所有【杀】。",
	new_yajiao: "涯角",
	new_yajiao_info: "每当你于回合外使用或打出牌时，你可以亮出牌堆顶的一张牌，并将其交给一名角色。若此牌与你此次使用或打出的牌类别不同，则你弃置一张牌。",
	cangzhuo: "藏拙",
	cangzhuo_info: "弃牌阶段开始时，若你本回合内没有使用过锦囊牌，则你的锦囊牌不计入手牌上限。",
	olhuoji: "火计",
	olhuoji_info: "①你可以将一张红色牌当【火攻】使用。②你使用【火攻】的作用效果改为“目标角色随机展示一张手牌A，然后你可以弃置一张与A颜色相同的手牌，对目标造成1点火属性伤害”。",
	olkanpo: "看破",
	olkanpo_info: "①你可以将一张黑色牌当【无懈可击】使用。②你使用的【无懈可击】不可被响应。",
	"#cangzhuo1": "藏巧于拙，用晦而明。",
	"#cangzhuo2": "寓清于浊，以屈为伸。",
	"#ol_sp_zhugeliang:die": "星途半废，夙愿未完……",
	"#bazhen_ol_sp_zhugeliang1": "八阵连心，日月同辉。",
	"#bazhen_ol_sp_zhugeliang2": "此阵变化，岂是汝等可解？",
	"#rehuoji_ol_sp_zhugeliang1": "东风，让这火烧得再猛烈些吧！",
	"#rehuoji_ol_sp_zhugeliang2": "赤壁借东风，燃火灭魏军。",
	"#rekanpo_ol_sp_zhugeliang1": "还有什么是我看不破的？",
	"#rekanpo_ol_sp_zhugeliang2": "此计奥妙，我已看破。",
};

export const characterTitle = {
	ol_sp_zhugeliang: "隆中对",
};

export const rank = "b";

export const rarity = "rare";
