import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yuantanyuanxiyuanshang: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["dcneifa"],
		names: "袁|谭-袁|尚-袁|熙",
	},
};

export const skill = {
	//三袁
	dcneifa: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		async content(event, trigger, player) {
			await player.draw(3);
			const result = await player
				.chooseToDiscard(true, "he")
				.set("ai", function (cardx) {
					const player = _status.event.player;
					let num = 0;
					let hs = player.getCards("h");
					const muniu = player.getEquip("muniu");
					if (muniu && muniu.cards) {
						hs = hs.concat(muniu.cards);
					}
					if (get.type(cardx) == "basic") {
						const shas = hs.filter(function (card) {
							return card != cardx && get.name(card, player) == "sha" && player.hasValueTarget(card, false);
						});
						const numx = player.countCards("h", function (card) {
							return get.type2(card, player) == "trick";
						});
						num += Math.min(numx, Math.max(0, shas.length - player.getCardUsable("sha"))) * 0.65;
						num +=
							Math.min(
								player.getCardUsable("sha") + numx,
								shas.filter(function (card) {
									return (
										game.countPlayer(function (current) {
											return player.canUse(card, current) && get.effect(current, card, player, player) > 0;
										}) > 1
									);
								}).length
							) * 1.1;
						const taos = Math.min(
							player.maxHp - player.hp,
							hs.filter(function (card) {
								return cardx != card && get.name(card, player) == "tao";
							}).length
						);
						num += taos * player.getDamagedHp() * 1.2;
					} else if (get.type2(cardx) == "trick") {
						const numx = Math.sqrt(
							Math.min(
								5,
								player.countCards("h", function (card) {
									return get.type(card, null, player) == "basic";
								})
							)
						);
						num +=
							hs.filter(function (card) {
								return card != cardx && get.type2(card) == "trick" && player.hasValueTarget(card);
							}).length * 0.65;
					} else {
						num = 4;
					}
					return num * 1.5 - get.value(cardx);
				})
				.forResult();
			if (result.bool && result.cards && result.cards.length && get.type(result.cards[0]) != "equip") {
				const name = get.type(result.cards[0]) == "basic" ? "dcneifa_basic" : "dcneifa_trick";
				player.addTempSkill(name, "phaseUseAfter");
				const num = Math.min(
					5,
					player.countCards("h", function (cardx) {
						const type = get.type(cardx, null, player);
						return (name == "dcneifa_basic") != (type == "basic") && type != "equip";
					})
				);
				if (num > 0) {
					player.addMark(name, num, false);
				} else {
					player.storage[name] = 0;
				}
			}
		},
		ai: {
			threaten: 2.33,
		},
	},
	dcneifa_basic: {
		mark: true,
		marktext: "伐",
		onremove: true,
		intro: {
			name: "内伐 - 基本牌",
			content: "本回合内不能使用锦囊牌，使用【杀】选择目标时可以额外指定一个目标且使用【杀】的目标次数上限+#。",
		},
		mod: {
			cardEnabled(card, player) {
				if (get.type(card, "trick") == "trick") {
					return false;
				}
			},
			cardSavable(card, player) {
				if (get.type(card, "trick") == "trick") {
					return false;
				}
			},
			cardUsable(card, player, num) {
				if (card.name == "sha") {
					return num + player.countMark("dcneifa_basic");
				}
			},
		},
		trigger: { player: "useCard2" },
		sourceSkill: "dcneifa",
		filter(event, player) {
			if (event.card.name != "sha") {
				return false;
			}
			return game.hasPlayer(function (current) {
				return !event.targets.includes(current) && player.canUse(event.card, current, false);
			});
		},
		direct: true,
		async content(event, trigger, player) {
			let result;
			result = await player
				.chooseTarget(get.prompt("dcneifa"), "为" + get.translation(trigger.card) + "额外指定一个目标", (card, currentPlayer, target) => {
					return !get.event().targets.includes(target) && currentPlayer.canUse(get.event().card, target, false);
				})
				.set("targets", trigger.targets)
				.set("ai", target => get.effect(target, get.event().card, get.player(), get.player()))
				.set("card", trigger.card)
				.forResult();
			if (!result.bool) {
				return;
			}
			if (!event.isMine() && !event.isOnline()) {
				await game.delayx();
			}
			event.targets = result.targets;
			player.logSkill("dcneifa", event.targets);
			trigger.targets.addArray(event.targets);
		},
	},
	dcneifa_trick: {
		trigger: { player: "useCard2" },
		direct: true,
		mark: true,
		marktext: "伐",
		onremove: true,
		mod: {
			cardEnabled(card, player) {
				if (get.type(card) == "basic") {
					return false;
				}
			},
			cardSavable(card, player) {
				if (get.type(card) == "basic") {
					return false;
				}
			},
		},
		intro: {
			name: "内伐 - 锦囊牌",
			content: "本回合内不能使用基本牌，且使用普通锦囊牌选择目标时可以增加或减少一个目标。",
		},
		sourceSkill: "dcneifa",
		filter(event, player) {
			if (get.type(event.card) != "trick") {
				return false;
			}
			if (event.targets && event.targets.length > 0) {
				return true;
			}
			var info = get.info(event.card);
			if (info.allowMultiple == false) {
				return false;
			}
			if (event.targets && !info.multitarget) {
				if (
					game.hasPlayer(function (current) {
						return !event.targets.includes(current) && lib.filter.targetEnabled2(event.card, player, current);
					})
				) {
					return true;
				}
			}
			return false;
		},
		async content(event, trigger, player) {
			const prompt2 = "为" + get.translation(trigger.card) + "增加或减少一个目标";
			const result = await player
				.chooseTarget(get.prompt("dcneifa"), function (card, player, target) {
					player = _status.event.player;
					if (_status.event.targets.includes(target)) {
						return true;
					}
					return lib.filter.targetEnabled2(_status.event.card, player, target);
				})
				.set("prompt2", prompt2)
				.set("ai", function (target) {
					const trigger = _status.event.getTrigger();
					const player = _status.event.player;
					return get.effect(target, trigger.card, player, player) * (_status.event.targets.includes(target) ? -1 : 1);
				})
				.set("targets", trigger.targets)
				.set("card", trigger.card)
				.forResult();
			if (!result.bool) {
				return;
			}
			if (!event.isMine() && !event.isOnline()) {
				await game.delayx();
			}
			const targets = result.targets;
			player.logSkill("dcneifa", targets);
			if (trigger.targets.includes(targets[0])) {
				trigger.targets.removeArray(targets);
			} else {
				trigger.targets.addArray(targets);
			}
		},
	},
};

export const translate = {
	yuantanyuanxiyuanshang: "袁谭袁尚袁熙",
	dcneifa: "内伐",
	dcneifa_info: "出牌阶段开始时，你可以摸三张牌，然后弃置一张牌。若你弃置的牌类型为：基本牌，本阶段你不能使用锦囊牌，且【杀】的使用次数上限+X且可以额外指定一名目标；锦囊牌，本阶段你不能使用基本牌，且使用普通锦囊牌选择目标时可以增加或减少一个目标（X为你发动此技能弃牌后手牌中因此而不能使用的牌的数量且最多为5。你以此法选择的额外目标均无距离限制）。",
	"#dcneifa1": "同室操戈，胜者王、败者寇。",
	"#dcneifa2": "兄弟无能，吾当继袁氏大统。",
	"#yuantanyuanxiyuanshang:die": "同室内伐，贻笑大方……",
};

export const characterTitle = {
	yuantanyuanxiyuanshang: "兄弟阋墙",
};

export const characterIntro = {
	yuantanyuanxiyuanshang: "袁谭、袁尚的武将介绍请移步「袁谭袁尚」，此处为袁熙的介绍。<br>袁熙（？－207年），字显奕（《后汉书》、《东光世系》作显雍），汝南郡汝阳县（今河南商水）人，是东汉末年占据河北的军阀袁绍次子，袁绍打败公孙瓒后，令袁熙为幽州刺史。袁绍官渡兵败后不久病死，其兄长袁谭、弟弟袁尚各自独立，互相攻伐，曹操趁机进攻袁谭、袁尚，并逐渐占河北。袁熙接纳兵败的袁尚后，因为属下叛变而逃往乌桓，被曹操击败后，逃往辽东太守公孙康帐下，却被公孙康杀死，二人首级被献给曹操。",
};

export const rank = "a";

export const rarity = "epic";
