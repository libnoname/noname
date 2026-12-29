import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_guozhao: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["oljiaoyu", "olneixun"],
	},
};

export const skill = {
	//OL郭照
	oljiaoyu: {
		audio: 2,
		trigger: { global: "roundStart" },
		filter(event, player) {
			return [1, 2, 3, 4, 5].some(i => player.countEmptySlot(i));
		},
		forced: true,
		async content(event, trigger, player) {
			let num = [1, 2, 3, 4, 5].map(i => player.countEmptySlot(i)).reduce((p, c) => p + c, 0);
			if (!num) {
				return;
			}
			event.cards ??= [];
			while (num--) {
				const judgeEvent = player.judge();
				judgeEvent.judge2 = result => result.bool;
				judgeEvent.set("callback", async event => {
					event.getParent(2).cards.push(event.judgeResult.card);
				});
				await judgeEvent;
			}
			if (!event.cards.someInD("d")) {
				return;
			}
			event.cards = event.cards.filterInD("d");
			const list = Object.keys(lib.color);
			const color = event.cards
				.map(card => get.color(card))
				.unique()
				.sort((a, b) => list.indexOf(a) - list.indexOf(b));
			if (!color.length) {
				return;
			}
			color.addArray(["red", "black"]);
			const dialog = ["椒遇：选择获得一种颜色的牌"];
			for (let i = 0; i < color.length; i++) {
				const colorx = color[i];
				const cards = event.cards.filter(card => get.color(card) == colorx);
				if (cards.length) {
					dialog.addArray([`<span class="text center">${get.translation(colorx)}</span>`, cards]);
				}
			}
			const result =
				color.length > 1
					? await player
							.chooseControl(color)
							.set("ai", () => {
								let { player, controls } = get.event();
								const { cards } = get.event().getParent();
								return controls.sort((a, b) => {
									return get.value(cards.filter(card => get.color(card) === b)) - get.value(cards.filter(card => get.color(card) === a));
								})[0];
							})
							.set("dialog", dialog)
							.forResult()
					: { control: color[0] };
			const control = result?.control;
			if (control) {
				player.popup(control);
				game.log(player, "声明了", "#g" + get.translation(control));
				const effect = "oljiaoyu_effect";
				player.addTempSkill(effect, "roundStart");
				player.markAuto(effect, [control]);
				player.storage[effect].sort((a, b) => list.indexOf(a) - list.indexOf(b));
				player.addTip(effect, get.translation(effect) + player.getStorage(effect).reduce((str, color) => str + get.translation(color), " "));
				player.addTempSkill("oljiaoyu_phaseChange", "roundStart");
				const cards = event.cards.filter(card => get.color(card) === control);
				if (cards.length) {
					await player.gain(cards, "gain2");
				}
			}
		},
		subSkill: {
			phaseChange: {
				audio: "oljiaoyu",
				trigger: { player: "phaseEnd" },
				forced: true,
				async content(event, trigger, player) {
					player.removeSkill(event.name);
					player.addSkill("oljiaoyu_ban");
					trigger.phaseList.splice(trigger.num, 0, "phaseUse|oljiaoyu");
				},
			},
			ban: {
				charlotte: true,
				mod: {
					cardEnabled(card, player) {
						const event = get.event().getParent("phaseUse");
						if (event._extraPhaseReason !== "oljiaoyu" || event.player !== player) {
							return;
						}
						if (get.color(card) == "unsure") {
							return true;
						}
						if ([card].concat(card.cards || []).some(cardx => !player.getStorage("oljiaoyu_effect").includes(get.color(cardx)))) {
							return false;
						}
					},
					cardSavable(card, player) {
						return lib.skill.oljiaoyu_ban.mod.cardEnabled.apply(this, arguments);
					},
				},
				trigger: { player: "phaseUseBegin" },
				filter(event, player) {
					if (event._extraPhaseReason !== "oljiaoyu") {
						return false;
					}
					return game.hasPlayer(current => player != current);
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const targets = game.filterPlayer(current => player !== current);
					if (targets.length) {
						for (const target of targets) {
							target.addTempSkill("oljiaoyu_debuff", "phaseChange");
							target.storage.oljiaoyu_debuff = player;
						}
					}
				},
			},
			debuff: {
				charlotte: true,
				onremove: true,
				mod: {
					cardEnabled(card, player) {
						const target = player.storage.oljiaoyu_debuff;
						if (!target?.isIn() || !target.countCards("e")) {
							return;
						}
						if (get.color(card) == "unsure") {
							return true;
						}
						if ([card].concat(card.cards || []).some(cardx => target.hasCard(c => get.color(c) === get.color(cardx), "e"))) {
							return false;
						}
					},
					cardSavable(card, player) {
						return lib.skill.oljiaoyu_debuff.mod.cardEnabled.apply(this, arguments);
					},
				},
				trigger: { global: "damageBegin4" },
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					player.removeSkill(event.name);
				},
			},
			effect: {
				charlotte: true,
				onremove(player, skill) {
					delete player.storage[skill];
					player.removeTip(skill);
				},
				intro: { content: "本轮〖椒遇〗声明的颜色为：$" },
			},
		},
	},
	olneixun: {
		audio: 2,
		trigger: { global: "useCardAfter" },
		forced: true,
		filter(event, player) {
			if (event.player == player || event.player != _status.currentPhase) {
				return false;
			}
			if (event.player.getHistory("useCard", evt => get.type(evt.card) != "equip").indexOf(event) !== 0) {
				return false;
			}
			const storage = player.getStorage("oljiaoyu_effect");
			if (!storage.length) {
				return false;
			}
			return storage.includes(get.color(event.card)) ? player.countCards("he") : event.player.countGainableCards(player, "he");
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const { card, player: target } = trigger;
			const bool = player.getStorage("oljiaoyu_effect").includes(get.color(card));
			const effect = event.name + "_effect";
			if (bool && player.countCards("he")) {
				await player.chooseToGive(target, "he", true).set("ai", card => {
					const { player, target } = get.event();
					const att = get.attitude(player, target);
					if (att > 0 && player.hasSkill("oljiaoyu") && get.position(card) == "e") {
						return 10 - get.value(card);
					}
					return 6 - get.value(card);
				});
				player.addTempSkill(effect, { player: "phaseAfter" });
				const next = player.draw();
				next.gaintag.add(effect);
				await next;
			} else if (!bool && target.countGainableCards(player, "he")) {
				player.addTempSkill(effect, { player: "phaseAfter" });
				const next = player.gainPlayerCard(target, "he", true);
				next.gaintag.add(effect);
				await next;
				await target.draw();
			}
		},
		ai: { combo: "oljiaoyu" },
		subSkill: {
			effect: {
				charlotte: true,
				onremove(player, skill) {
					player.removeGaintag(skill);
				},
				mod: {
					ignoredHandcard(card, player) {
						if (card.hasGaintag("olneixun_effect")) {
							return true;
						}
					},
					cardDiscardable(card, player, name) {
						if (name == "phaseDiscard" && card.hasGaintag("olneixun_effect")) {
							return false;
						}
					},
				},
			},
		},
	},
};

export const translate = {
	ol_guozhao: "OL郭照",
	ol_guozhao_prefix: "OL",
	oljiaoyu: "椒遇",
	oljiaoyu_info: "锁定技，每轮开始时，你进行X次判定（X为你空置装备栏数），然后你声明一种颜色并获得此颜色的判定牌，且你的下回合结束时，你执行一个额外的出牌阶段。此阶段内：你不能使用与声明颜色不同的牌；其他角色不能使用与你装备区牌颜色相同的牌直到有角色受到伤害时。",
	olneixun: "内训",
	olneixun_info: `锁定技，其他角色于回合内使用第一张非装备牌后，若此牌与你本轮${get.poptip("oljiaoyu")}声明的颜色相同/不同，你交给/获得其一张牌，然后失去牌的角色摸一张牌。你以此法获得的牌不计入手牌上限直到你回合结束。`,
	"#oljiaoyu1": "椒房熠辉，长寄心于君王。",
	"#oljiaoyu2": "妾本蒲柳，幸载皇恩，昭母仪于天下。",
	"#olneixun1": "妾充女君之位，当处中馈之任。",
	"#olneixun2": "诸宫人非圣贤，偶有失亦可谅。",
	"#ol_guozhao:die": "我本浮萍，何能长居椒房?",
};

export const characterTitle = {
	ol_guozhao: "碧海青天",
};

export const rank = "am";

export const rarity = "epic";
