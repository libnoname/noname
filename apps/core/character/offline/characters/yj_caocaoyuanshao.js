import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yj_caocaoyuanshao: {
		sex: "male",
		group: "wei",
		doubleGroup: ["wei", "qun"],
		hp: 4,
		skills: ["yjguibei", "yjjiechu", "yjdaojue", "yjtuonan"],
		names: "曹|操-袁|绍",
	},
};

export const skill = {
	// 曹操＆袁绍
	yjguibei: {
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		forced: true,
		filter(event, player) {
			return game.hasPlayer(current => current !== player) && (event.name !== "phase" || game.phaseNumber === 0);
		},
		async content(event, trigger, player) {
			await player.draw(4);
			const zhu = game.findPlayer(i => i.getSeatNum() === 1);
			if (zhu && zhu.getPrevious() !== player) {
				game.broadcastAll(
					(target1, target2) => {
						game.swapSeat(target1, target2);
					},
					player,
					zhu.getPrevious()
				);
			}
			const newzhu = game.findPlayer(i => i.getSeatNum() === 1);
			if (trigger.name === "phase" && newzhu !== zhu && !trigger._finished) {
				trigger.finish();
				trigger._finished = true;
				trigger._triggered = 5;
				const evt = newzhu.insertPhase();
				delete evt.skill;
				const evt2 = trigger.getParent();
				if (evt2.name === "phaseLoop" && evt2._isStandardLoop) {
					evt2.player = newzhu;
				}
				//跳过新回合的phaseBefore
				evt.pushHandler("onPhase", (event, option) => {
					if (event.step === 0 && option.state === "begin") {
						event.step = 1;
					}
				});
			}
			await game.delay();
		},
	},
	yjjiechu: {
		mark: true,
		zhuanhuanji: true,
		marktext: "☯",
		intro: {
			content(storage, player, skill) {
				if (storage) {
					return "当你成为【杀】的目标时，你可以弃置一张手牌改变【杀】的花色和属性。";
				}
				return "出牌阶段，你可以视为使用一张【顺手牵羊】，结算结束后成为目标的角色可以对你使你一张【杀】。";
			},
		},
		group: ["yjjiechu_use", "yjjiechu_sha"],
		subSkill: {
			sha: {
				trigger: {
					target: "useCardToTarget",
				},
				filter(event, player) {
					return player.storage?.yjjiechu && event?.card.name === "sha";
				},
				async cost(event, trigger, player) {
					const suits = [];
					let bool = false;
					game.getAllGlobalHistory("everything", evt => {
						if (evt.name === "damage" && evt.player === player && evt.card) {
							suits.add(get.suit(evt.card));
						}
					});
					if (suits.includes(get.suit(trigger.card)) && player.hasSkill("yjdaojue")) {
						bool = true;
					}
					const list = lib.linked.slice(0).remove("kami");
					if (
						list.some(nature => {
							if (nature === trigger.card?.nature) {
								return false;
							}
							const card = new lib.element.VCard(trigger.card, trigger.cards, null, nature);
							return get.effect(player, card, trigger.player, player) > get.effect(player, trigger.card, trigger.player, player);
						})
					) {
						bool = true;
					}
					event.result = await player
						.chooseToDiscard(get.prompt("yjjiechu"), "chooseonly", "h")
						.set("prompt2", `你可以弃置一张手牌，改变${get.translation(trigger.card)}的花色和属性。`)
						.set("resultx", bool)
						.set("ai", card => {
							if (!get.event().resultx) {
								return 0;
							}
							return 7 - get.value(card);
						})
						.forResult();
				},
				async content(event, trigger, player) {
					player.changeZhuanhuanji("yjjiechu");
					await player.discard(event.cards);
					const suits = lib.suit.slice(0).remove(get.suit(trigger.card));
					const natures = lib.linked.slice(0).remove("kami").remove(trigger.card.nature);
					const records = suits.slice(0);
					game.getAllGlobalHistory("everything", evt => {
						if (evt.name === "damage" && evt.player === player && evt.card) {
							records.remove(get.suit(evt.card));
						}
					});
					let nature = trigger.card.nature;
					for (const i of natures) {
						const card1 = new lib.element.VCard(trigger.card, trigger.cards, null, i);
						const card2 = new lib.element.VCard(trigger.card, trigger.cards, null, nature);
						const eff1 = get.effect(player, card1, trigger.player, player);
						const eff2 = get.effect(player, card2, trigger.player, player);
						if (eff1 > eff2) {
							nature = i;
						}
					}
					const result = await player
						.chooseButton(["劫出：改变此牌的花色和属性", [suits.map(i => ["", "", `lukai_${i}`]), "vcard"], [natures.map(i => [i, get.translation(i)]), "tdnodes"]], 2, true)
						.set("filterButton", button => {
							if (!ui.selected.buttons.length) {
								return true;
							}
							const bool = link => Array.isArray(link);
							return bool(button.link) !== bool(ui.selected.buttons[0].link);
						})
						.set("records", records)
						.set("nature", nature)
						.set("ai", button => {
							const { records, nature } = get.event();
							if (Array.isArray(button.link)) {
								if (records.includes(button.link[2].slice(6))) {
									return 1 + Math.random();
								}
								return Math.random();
							}
							if (nature === button.link) {
								return 1 + Math.random();
							}
							return Math.random();
						})
						.forResult();
					if (!result.bool) {
						return;
					}
					if (Array.isArray(result.links[0])) {
						result.links.reverse();
					}
					const naturex = result.links[0];
					const suit = result.links[1][2].slice(6);
					player.popup(get.translation(suit));
					game.log(trigger.card, "被转为了", `#y${get.translation(suit)}`, "花色");
					game.broadcastAll(
						(card, suit) => {
							card.suit = suit;
						},
						trigger.card,
						suit
					);
					player.popup(`${get.translation(naturex)}杀`, naturex);
					game.log(trigger.card, "被转为了", `#y${get.translation(naturex)}`, "属性");
					game.setNature(trigger.card, naturex);
				},
			},
			effect: {
				trigger: {
					player: "useCardAfter",
				},
				filter(event, player) {
					return event.targets.length && event?.card?.storage?.yjjiechu;
				},
				charlotte: true,
				silent: true,
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					for (const c of trigger.targets.filter(c => c.isIn()).sortBySeat()) {
						await c
							.chooseToUse(
								(card, player, event, ...args) => {
									if (get.name(card) !== "sha") {
										return false;
									}
									return lib.filter.filterCard(card, player, event, ...args);
								},
								`你可对${get.translation(player)}使用一张杀`
							)
							.set("targetRequired", true)
							.set("complexTarget", true)
							.set("complexSelect", true)
							.set("filterTarget", (card, player, target, ...args) => {
								const sourcex = get.event().sourcex;
								if (target !== sourcex && !ui.selected.targets.includes(sourcex)) {
									return false;
								}
								return lib.filter.filterTarget(card, player, target, ...args);
							})
							.set("sourcex", player);
					}
				},
			},
			use: {
				enable: "phaseUse",
				prompt: "你可以视为使用一张【顺手牵羊】，结算结束后成为目标的角色可以对你使用一张【杀】。",
				viewAs: {
					name: "shunshou",
					storage: {
						yjjiechu: true,
					},
					isCard: true,
				},
				filterCard: () => false,
				selectCard: -1,
				viewAsFilter(player) {
					return !player.storage?.yjjiechu;
				},
				async precontent(event, trigger, player) {
					player.addTempSkill("yjjiechu_effect");
					player.changeZhuanhuanji("yjjiechu");
				},
			},
		},
	},
	yjdaojue: {
		dutySkill: true,
		onremove(player, skill) {
			player.removeTip(skill);
		},
		derivation: ["yjqingzheng", "yjzhian", "feiying", "rehujia", "olsbshenli", "yjzhuni", "olsbshishou"],
		group: ["yjdaojue_effect", "yjdaojue_achieve", "yjdaojue_fail"],
		subSkill: {
			fail: {
				trigger: {
					player: "useCardAfter",
				},
				filter(event, player) {
					return player.getAllHistory("useCard", evt => evt.getParent(3).skill === "yjdaojue_effect").length === 3;
				},
				skillAnimation: true,
				animationColor: "metal",
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					player.awakenSkill("yjdaojue");
					player.removeTip("yjdaojue");
					player.popup("袁绍");
					game.log(player, "使命失败");
					await player.removeSkills("yjjiechu");
					await player.changeGroup("qun");
					await player.addSkills(["olsbshenli", "yjzhuni", "olsbshishou"]);
				},
			},
			achieve: {
				trigger: {
					player: "gainAfter",
					global: "loseAsyncAfter",
				},
				skillAnimation: true,
				animationColor: "metal",
				forced: true,
				locked: false,
				filter(event, player) {
					return (
						player
							.getAllHistory("gain", evt => evt.getParent(2).skill === "yjdaojue_effect")
							.map(c => c.cards.length)
							.reduce((sum, cur) => sum + cur, 0) >= 3
					);
				},
				async content(event, trigger, player) {
					player.awakenSkill("yjdaojue");
					player.removeTip("yjdaojue");
					player.popup("曹操");
					game.log(player, "成功完成使命");
					await player.removeSkills("yjjiechu");
					await player.changeGroup("wei");
					await player.addSkills(["yjzhian", "yjqingzheng", "rehujia"]);
				},
			},
			effect: {
				audio: "yjdaojue",
				trigger: {
					player: "damageBegin4",
				},
				forced: true,
				locked: false,
				filter(event, player) {
					return lib.suit.includes(get.suit(event.card)) && game.getAllGlobalHistory("everything", evt => evt.name === "damage" && evt.player === player && get.suit(evt?.card, player) === get.suit(event?.card, player), event).length === 1;
				},
				async content(event, trigger, player) {
					trigger.cancel();
					player.addTip(
						"yjdaojue",
						`道抉 ${game
							.getAllGlobalHistory("everything", evt => evt.name === "damage" && evt.player === player && lib.suit.includes(get.suit(evt?.card, player)), trigger)
							.map(c => get.suit(c?.card, player))
							.unique()
							.reduce((str, i) => str + get.translation(i), "")}`
					);
					const card = trigger.cards.filter(c => get.position(c, true) === "o");
					if (!card.length) {
						await player
							.chooseToUse((card, player, event, ...args) => {
								if (get.name(card) !== "sha") {
									return false;
								}
								return lib.filter.filterCard(card, player, event, ...args);
							}, "是否对所有角色使用一张杀？")
							.set("targetRequired", true)
							.set("complexSelect", true)
							.set("selectTarget", -1)
							.set("filterTarget", (card, player, target, ...args) => lib.filter.targetEnabled(card, player, target, ...args));
						return;
					}
					const result = await player
						.chooseControlList(get.prompt(event.name), [`获得${get.translation(card)}`, "使用一张指定所有其他角色的【杀】。"], true)
						.set("ai", () => {
							if (
								get
									.event()
									.card.map(c => get.value(c))
									.reduce((sum, cur) => sum + cur, 0) > 4
							) {
								return 0;
							}
							return 1;
						})
						.set("card", card)
						.forResult();
					if (result.index === 0) {
						await player.gain(card, "gain2", "log");
					} else if (player.hasUsableCard("sha", "use")) {
						await player
							.chooseToUse(
								(card, player, event, ...args) => {
									if (get.name(card) !== "sha") {
										return false;
									}
									return lib.filter.filterCard(card, player, event, ...args);
								},
								"对所有角色使用一张杀",
								true
							)
							.set("targetRequired", true)
							.set("complexSelect", true)
							.set("selectTarget", -1)
							.set("filterTarget", (card, player, target, ...args) => lib.filter.targetEnabled(card, player, target, ...args));
					}
				},
			},
		},
	},
	yjzhian: {
		audio: "twzhian",
		trigger: {
			global: "useCardAfter",
		},
		filter(event, player) {
			if (get.type(event.card) === "basic") {
				return false;
			}
			return player.isDamaged() || player.countCards("h") || !player.hasSkill("yjzhian_delete");
		},
		usable(skill, player) {
			return Math.max(1, player.getDamagedHp());
		},
		async cost(event, trigger, player) {
			const cards = trigger.cards?.filterInD("ejod") || [];
			const list = ["选项一", "选项二", "选项三", "cancel2"];
			const choiceList = [`弃置一张手牌${cards.length ? `并获得${get.translation(cards)}` : ""}`, "回复1点体力，此技能本轮失效", `对${get.translation(trigger.player)}造成${get.cnNumber(Math.max(1, player.getDamagedHp()))}点伤害，获得〖飞影〗并删去此项`];
			let choice = "cancel2";
			if (player.isDamaged()) {
				if (player.hp <= 1) {
					choice = "选项二";
				}
			} else {
				list.remove("选项二");
				choiceList[1] = `<span style="opacity:0.5">${choiceList[1]}</span>`;
			}
			if (!player.countCards("h")) {
				list.remove("选项一");
				choiceList[0] = `<span style="opacity:0.5">${choiceList[0]}</span>`;
			} else {
				if (cards.length && player.hp > 1) {
					let result = 0;
					const card = trigger.card;
					const owner = get.owner(card);
					if (owner) {
						if (get.position(card) === "j") {
							const vcard = { name: card.viewAs || card.name, cards: [card] };
							result += get.effect(player, vcard, player, player) * get.sgn(get.attitude(player, owner));
						} else {
							result += (get.value(card, owner) - 0.01) * get.sgn(get.attitude(player, owner));
						}
					} else {
						result += cards.reduce((sum, i) => sum + get.value(i, player), 0);
					}
					result -= get.recoverEffect(player);
					if (
						result >
						player
							.getCards("h")
							.map(i => get.value(i))
							.minBy(i => i)
					) {
						choice = "选项一";
					}
				}
			}
			if (player.hasSkill("yjzhian_delete")) {
				list.remove("选项三");
				choiceList[2] = `<span style="opacity:0.5">${choiceList[2]}</span>`;
			} else if (get.damageEffect(trigger.player, player) > 0 && choice === "cancel2") {
				choice = "选项三";
			}
			const result = await player
				.chooseControl(list)
				.set("prompt", get.prompt(event.skill, trigger.player))
				.set("choiceList", choiceList)
				.set("ai", () => get.event().choice)
				.set("choice", choice)
				.forResult();
			event.result = {
				bool: result.control !== "cancel2",
				cost_data: result.control,
				targets: [trigger.player],
			};
		},
		async content(event, trigger, player) {
			switch (event.cost_data) {
				case "选项一": {
					await player.chooseToDiscard("h", true);
					await player.gain(trigger.cards.filterInD("odej"), "gain2");
					break;
				}
				case "选项二": {
					await player.recover();
					player.tempBanSkill(event.name, "roundEnd");
					break;
				}
				case "选项三": {
					player.addSkill("yjzhian_delete");
					await trigger.player.damage(Math.max(1, player.getDamagedHp()));
					await player.addSkills("feiying");
				}
			}
		},
		subSkill: {
			delete: {
				charlotte: true,
			},
		},
		derivation: "feiying",
	},
	yjqingzheng: {
		audio: "sbqingzheng",
		inherit: "mbcmqingzheng",
		async content(event, trigger, player) {
			const {
				targets: [target],
				cards: cards1,
			} = event;
			await player.showHandcards();
			await player.discard(cards1);
			if (
				!target.countCards("h") ||
				lib.suits
					.slice()
					.filter(suit => target.hasCard((card, playerx) => get.suit(card, playerx) === suit, "h"))
					.every(suit => target.hasCard((card, playerx) => get.suit(card, playerx) === suit && !lib.filter.cardDiscardable(card, player), "h"))
			) {
				if (target.countCards("h")) {
					await target.showHandcards();
				}
				return;
			}
			const list = get.addNewRowList(target.getCards("h"), "suit", target);
			const result = await player
				.chooseButton(
					[
						[
							[[`清正：弃置${get.translation(target)}一种花色的所有牌`], "addNewRow"],
							[
								dialog => {
									dialog.classList.add("fullheight");
									dialog.forcebutton = false;
									dialog._scrollset = false;
								},
								"handle",
							],
							list.map(item => [Array.isArray(item) ? item : [item], "addNewRow"]),
						],
					],
					true
				)
				.set("filterButton", button => {
					const player = get.player();
					if (!button.links.length || button.links.some(card => !lib.filter.cardDiscardable(card, player, get.event().getParent().name))) {
						return false;
					}
					return true;
				})
				.set("ai", button => {
					const player = get.player();
					return button.links.length;
				})
				.forResult();
			if (!result?.links?.length) {
				return;
			}
			await target.showHandcards();
			const cards2 = target.getCards("h", card => result.links.includes(get.suit(card, target)));
			if (cards2.length) {
				await target.modedDiscard(cards2, player);
			}
			if (cards1.length > cards2.length) {
				await target.damage(player);
			}
		},
		persevereSkill: false,
	},
	yjzhuni: {
		inherit: "jsrgzhuni",
		async contentAfter(event, trigger, player) {
			const num = event.getParent().maxTicket;
			if (num && typeof num === "number") {
				await player.draw(num);
			}
		},
	},
	yjtuonan: {
		trigger: {
			player: "dying",
		},
		mark: true,
		skillAnimation: true,
		limited: true,
		animationColor: "orange",
		unique: true,
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.recover();
			const skills = player.getSkills(null, false, false).filter(skill => {
				const info = get.info(skill);
				if (!info || info.charlotte || get.skillInfoTranslation(skill, player).length === 0) {
					return false;
				}
				const list = get.skillCategoriesOf(skill, player);
				list.removeArray(["Charlotte"]);
				return list.length;
			});
			if (!skills.length) {
				return;
			}
			const result =
				skills.length > 1
					? await player
							.chooseButton(["脱难：失去一个有标签的技能", [skills, "skill"]], true)
							.set("displayIndex", false)
							.set("ai", button => {
								const { link } = button;
								if (link === "petuonan") {
									return 2;
								}
								return 1;
							})
							.forResult()
					: { bool: true, links: skills };
			if (result?.bool && result?.links?.length) {
				await player.removeSkills(result.links);
			}
		},
	},
};

export const translate = {
	yj_caocaoyuanshao: "曹操袁绍",
	yjguibei: "贵卑",
	yjguibei_info: "锁定技，游戏开始时，你摸四张牌，然后你与一号位的上家交换座次。",
	yjjiechu: "劫出",
	yjjiechu_info: "转换技，阳：出牌阶段，你可以视为使用一张【顺手牵羊】，结算结束后成为目标的角色可以对你使用一张【杀】；阴：当你成为【杀】的目标时，你可以弃置一张手牌改变【杀】的花色和属性。",
	yjdaojue: "道抉",
	yjdaojue_info: `使命技，当你首次受到一种花色的牌造成的伤害时，你防止此伤害，然后选择一项：1.获得造成伤害的牌；2.使用一张指定所有其他角色的【杀】。成功：当你因此技能获得至少三张牌后，你失去技能${get.poptip("yjjiechu")}，变更势力至魏，然后获得技能${get.poptip("yjqingzheng")}${get.poptip("yjzhian")}和${get.poptip("rehujia")}。失败：当你因此技能使用的第三张【杀】结算结束后，你失去技能${get.poptip("yjjiechu")}，变更势力至群，然后获得技能${get.poptip("olsbshenli")}${get.poptip("yjzhuni")}和${get.poptip("olsbshishou")}。`,
	yjtuonan: "脱难",
	yjtuonan_info: "限定技，你进入濒死状态时，你可以回复1点体力，然后失去一个带有标签的技能。",
	yjzhuni: "诛逆",
	yjzhuni_info: "出牌阶段限一次，你可以令所有角色同时选择一名其他角色，若有以此法被选择次数唯一最多的角色，你本回合对其使用牌无距离和次数限制，然后你摸等同于其以此法被选择次数的牌。",
	yjqingzheng: "清正",
	yjqingzheng_info: "出牌阶段开始时，你可以展示所有手牌并弃置其中一种花色的所有牌，然后展示一名其他角色的所有手牌井弃置其中一种花色的所有牌，若你以此法被弃置的牌数大于其以此法被弃置的牌数，你对其造成1点伤害。",
	yjzhian: "冶暗",
	yjzhian_info: `每回合限X次，当一名角色使用的非基本牌结算结束后，你可以选择一项：①弃置一张手牌，获得场上或弃牌堆中的此牌；②回复1点体力，此技能本轮失效；③对其造成X点伤害，然后你获得${get.poptip("feiying")}井删去此选项(X为你已损失体力值且至少为1)。`,
};

export const dynamicTranslate = {
	yjjiechu(player) {
		const bool = player.getStorage("yjjiechu", false);
		let yang = "出牌阶段，你可以视为使用一张【顺手牵羊】，结算结束后成为目标的角色可以对你使用一张【杀】",
			yin = "当你成为【杀】的目标时，你可以弃置一张手牌改变【杀】的花色和属性";
		if (bool) {
			yin = `<span class='bluetext'>${yin}</span>`;
		} else {
			yang = `<span class='firetext'>${yang}</span>`;
		}
		let start = "转换技，",
			end = "。";
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
};

export const characterTitle = {
	yj_caocaoyuanshao: "总角之交",
};

export const characterIntro = {
	yj_caocaoyuanshao: "请分别查看「曹操」和「袁绍」的武将介绍。",
};

export const rank = "ap";

export const rarity = "epic";
