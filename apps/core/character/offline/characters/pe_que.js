import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	pe_que: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["peyingzhen", "peyuanjue", "peaoyong"],
		names: "null|null",
	},
};

export const skill = {
	//曲阿小将
	peyingzhen: {
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		filter(event, player) {
			if (!game.countPlayer(current => current !== player)) {
				return false;
			}
			return event.name !== "phase" || game.phaseNumber === 0;
		},
		async cost(event, trigger, player) {
			const targets = game.filterPlayer(current => current !== player);
			event.result =
				targets.length > 1
					? await player
							.chooseTarget(
								get.prompt2(event.skill),
								(card, player, target) => {
									if (target === player) {
										return false;
									}
									if (ui.selected.targets.length) {
										const targetx = ui.selected.targets[0];
										return target === targetx.getPrevious() || target === targetx.getNext();
									}
									return true;
								},
								true,
								2
							)
							.set("targetprompt", ["执行回合", "交换位置"])
							.set("complexTarget", true)
							.set("ai", target => {
								const att = get.attitude(get.player(), target);
								if (ui.selected.targets.length) {
									return -att;
								}
								return att;
							})
							.forResult()
					: {
							bool: true,
							targets: targets,
						};
		},
		async content(event, trigger, player) {
			const targets = event.targets;
			if (targets.length > 1) {
				game.broadcastAll(
					(target1, target2) => {
						game.swapSeat(target1, target2);
					},
					player,
					targets[1]
				);
			}
			await game.delay(3);
			const evt = player.insertPhase();
			evt.pushHandler("onPhase", (event, option) => {
				if (event.step === 0 && option.state === "begin") {
					event.step = 1;
				}
			});
			targets[0].insertPhase();
			if (trigger.name === "phase" && !trigger._finished) {
				const first = game.findPlayer(current => current.getSeatNum() === 1) || trigger.player;
				trigger.finish();
				trigger._finished = true;
				trigger._triggered = 5;
				const evtx = first.insertPhase();
				delete evtx.skill;
				const evt2 = trigger.getParent();
				if (evt2.name === "phaseLoop" && evt2._isStandardLoop) {
					evt2.player = first;
				}
			}
		},
	},
	peyuanjue: {
		trigger: {
			player: "phaseDrawBefore",
		},
		zhuanhuanji: true,
		mark: true,
		marktext: "☯",
		intro: {
			content(storage, player, skill) {
				if (storage) {
					return "所有角色的基本牌视为无次数限制的【杀】";
				} else if (storage === false) {
					return "所有角色与你互相计算距离为1，你视为拥有〖同忾〗";
				}
				return get.skillInfoTranslation(skill, player, false);
			},
		},
		async content(event, trigger, player) {
			trigger.cancel();
			player.changeZhuanhuanji(event.name);
			if (player.getStorage(event.name, false)) {
				player.removeAdditionalSkill(event.name);
			} else {
				player.addAdditionalSkill(event.name, ["petongkai"]);
			}
		},
		locked: false,
		mod: {
			globalFrom(from, to) {
				if (from.storage.peyuanjue === false) {
					return -Infinity;
				}
			},
			globalTo(from, to) {
				if (to.storage.peyuanjue === false) {
					return -Infinity;
				}
			},
		},
		global: "peyuanjue_viewas",
		derivation: "petongkai",
		subSkill: {
			viewas: {
				mod: {
					cardname(card, player) {
						if (game.hasPlayer(current => current.hasSkill("peyuanjue") && current.getStorage("peyuanjue") === true) && lib.card[card.name]?.type === "basic") {
							return "sha";
						}
					},
					cardUsable(card, player) {
						if (!game.hasPlayer(current => current.hasSkill("peyuanjue") && current.getStorage("peyuanjue") === true) || card.name !== "sha") {
							return;
						}
						if (!card.cards || card.cards.length !== 1) {
							return;
						}
						if (get.suit(card) === "unsure" || lib.card[card.cards[0].name]?.type === "basic") {
							return Infinity;
						}
					},
				},
			},
		},
	},
	peaoyong: {
		trigger: {
			player: "gainAfter",
			global: "loseAsyncAfter",
		},
		persevereSkill: true,
		filter(event, player) {
			return event.getParent(2, true)?.name !== "peaoyong" && event.getg(player)?.length;
		},
		async cost(event, trigger, player) {
			const result = await player
				.chooseControl(["选项一", "选项二", "选项三", "背水！", "cancel2"])
				.set("choiceList", ["选项一：摸一张牌", "选项二：回复1点体力", "选项三：使用一张牌", "背水，减少1点体力上限"])
				.set("displayIndex", false)
				.set("ai", () => (get.player().hp <= 2 ? "选项二" : "选项一"))
				.set("prompt", get.prompt(event.skill))
				.forResult();
			event.result = {
				bool: result.index !== 4,
				cost_data: result.index,
			};
		},
		async content(event, trigger, player) {
			const num = event.cost_data;
			if (num === 3) {
				player.popup("背水", "thunder");
			}
			if (num === 0 || num === 3) {
				await player.draw();
			}
			if (num === 1 || num === 3) {
				await player.recover();
			}
			if (num === 2 || num === 3) {
				await player.chooseToUse({
					filterCard(card, player, event) {
						if (get.itemtype(card) !== "card") {
							return false;
						}
						return lib.filter.filterCard.apply(this, arguments);
					},
					prompt: "鏊勇：是否使用一张牌？",
					addCount: false,
				});
			}
			if (num === 3) {
				await player.loseMaxHp();
			}
		},
	},
	petongkai: {
		trigger: { global: "useCardToTargeted" },
		filter(event, player) {
			return get.is.damageCard(event.card) && get.distance(player, event.target) <= 1 && event.target.isIn();
		},
		logTarget: "target",
		async content(event, trigger, player) {
			await player.draw();
			if (trigger.target === player || !trigger.target?.isIn() || !player.countCards("he")) {
				return;
			}
			const result = await player.chooseToGive(true, "he", trigger.target).set("visibleMove", true).forResult();
			if (!result?.bool) {
				return;
			}
			await game.delay();
			const card = result.cards[0];
			if (trigger.target.getCards("h").includes(card) && get.type(card) === "equip") {
				trigger.target.chooseUseTarget(card);
			}
		},
		ai: { threaten: 1.1 },
	},
};

export const translate = {
	pe_que: "曲阿小将",
	peyingzhen: "应阵",
	peyingzhen_info: "游戏开始时，你与一名其他角色的上家或下家交换位置，然后你与其依次执行一个额外回合。",
	peyuanjue: "援绝",
	peyuanjue_info: `转换技，摸牌阶段开始时，你可以跳过摸牌阶段，阳：令所有角色的基本牌视为无次数限制的【杀】；阴：令所有角色与你互相计算距离为1，且你视为拥有${get.poptip("petongkai")}。`,
	peaoyong: "鏊勇",
	peaoyong_info: `${get.poptip("rule_chihengji")}，你不因此技能获得牌时，可以选择一项：1.摸一张牌；2.回复1点体力；3.使用一张牌；${get.poptip("rule_beishui")}：减少1点体力上限。`,
	petongkai: "同忾",
	petongkai_info: "一名角色成为伤害牌的目标时，若你与其的距离不大于1，你可以摸一张牌，然后展示并交给其一张牌；若此牌为装备牌，其可使用之。",
};

export const dynamicTranslate = {
	peyuanjue(player) {
		const bool = player.storage.peyuanjue;
		let yang = "令所有角色的基本牌视为无次数限制的【杀】",
			yin = `令所有角色与你互相计算距离为1，且你视为拥有${get.poptip("petongkai")}`;
		if (bool) {
			yin = `<span class='bluetext'>${yin}</span>`;
		} else {
			yang = `<span class='firetext'>${yang}</span>`;
		}
		let start = "转换技，摸牌阶段开始时，你可以跳过摸牌阶段，",
			end = "。";
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
};

export const characterTitle = {
	pe_que: "神人何惧",
};

export const characterIntro = {
	pe_que: "曲阿小将，《三国演义》虚构人物。太史慈神亭酣战孙策时，独自抵挡程普等十二将。",
};

export const rank = "s";

export const rarity = "legend";
