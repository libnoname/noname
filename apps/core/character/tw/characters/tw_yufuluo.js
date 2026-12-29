import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_yufuluo: {
		sex: "male",
		group: "qun",
		hp: 6,
		skills: ["twjiekuang", "twneirao"],
		names: "null|null",
	},
};

export const skill = {
	//于夫罗
	twjiekuang: {
		audio: 2,
		trigger: { global: "useCardToTargeted" },
		filter(event, player) {
			if (!event.target || event.targets.length > 1) {
				return false;
			}
			if (_status.dying.length) {
				return false;
			}
			if (player == event.player) {
				return false;
			}
			if (event.target.hp >= player.hp) {
				return false;
			}
			if (!["basic", "trick"].includes(get.type(event.card))) {
				return false;
			}
			return true;
		},
		usable: 1,
		async cost(event, trigger, player) {
			const { target } = trigger;
			const { control } = await player
				.chooseControl("失去体力", "减体力上限", "cancel2")
				.set("prompt", get.prompt2(event.name.slice(0, -5), target))
				.set("ai", () => {
					if (_status.event.aisave) {
						if (player.isDamaged()) {
							return "减体力上限";
						}
						return "失去体力";
					}
					return "cancel2";
				})
				.set(
					"aisave",
					(() => {
						var save = false;
						if (get.attitude(player, trigger.target) > 2) {
							if (trigger.card.name == "sha") {
								if (player.countCards("h", "shan") || player.getEquip(2) || trigger.target.hp == 1 || player.hp > trigger.target.hp + 1) {
									if (!trigger.target.countCards("h", "shan") || trigger.target.countCards("h") < player.countCards("h")) {
										save = true;
									}
								}
							} else if (trigger.card.name == "juedou" && trigger.target.hp == 1) {
								save = true;
							} else if (trigger.card.name == "shunshou" && get.attitude(player, trigger.player) < 0 && get.attitude(trigger.player, trigger.target) < 0) {
								save = true;
							}
						}
						return save;
					})()
				)
				.forResult();
			event.result = {
				bool: control != "cancel2",
				targets: [target],
				cost_data: control,
			};
		},
		async content(event, trigger, player) {
			await player[event.cost_data == "失去体力" ? "loseHp" : "loseMaxHp"]();
			player.addTempSkill("twjiekuang_after");
			const evt = trigger.getParent();
			evt.twjiekuang = true;
			evt.targets.remove(trigger.target);
			evt.triggeredTargets4.remove(trigger.target);
			evt.targets.push(player);
			trigger.untrigger();
			await game.delayx();
			trigger.player.line(player);
		},
		subSkill: {
			after: {
				charlotte: true,
				trigger: { global: "useCardAfter" },
				filter(event, player) {
					return event.twjiekuang;
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					player.removeSkill(event.name);
					const card = get.autoViewAs({
						name: trigger.card.name,
						nature: trigger.card.nature,
						isCard: true,
					});
					if (!game.countPlayer2(current => current.hasHistory("damage", evt => evt.card == trigger.card)) && player.canUse(card, trigger.player)) {
						await player.useCard(card, trigger.player);
					}
				},
			},
		},
	},
	twneirao: {
		audio: 2,
		derivation: "twluanlve",
		trigger: { player: "phaseZhunbeiBegin" },
		forced: true,
		juexingji: true,
		skillAnimation: true,
		animationColor: "gray",
		filter(event, player) {
			return Math.max(0, player.hp) + player.maxHp <= 9;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.removeSkills("twjiekuang");
			const handCards = player.getCards("he");
			const num = handCards.length;
			const cards = [];
			const discardEvent = player.discard({ cards: handCards });
			for (let i = 0; i < num; i++) {
				const card = get.cardPile(card => card.name === "sha" && !cards.includes(card));
				if (card) {
					cards.push(card);
				}
			}
			await discardEvent;
			if (cards.length) {
				await player.gain({
					cards,
					animate: "gain2",
				});
			}
			await player.addSkills("twluanlve");
		},
	},
	twluanlve: {
		audio: 2,
		enable: "phaseUse",
		onremove: true,
		locked: false,
		viewAs: {
			name: "shunshou",
			storage: { twluanlve: true },
		},
		viewAsFilter(player) {
			return player.isPhaseUsing() && player.countCards("hs", { name: "sha" }) >= player.countMark("twluanlve");
		},
		filterCard(card, player) {
			if (player.countMark("twluanlve") == 0) {
				return false;
			}
			return card.name == "sha";
		},
		selectCard() {
			var player = _status.event.player;
			if (player.countMark("twluanlve") == 0) {
				return -1;
			}
			return player.countMark("twluanlve");
		},
		onChooseToUse(event) {
			if (!game.online && event.type == "phase") {
				var targets = [];
				game.countPlayer2(current => {
					var history = current.getHistory("useCard");
					if (!history.length) {
						return false;
					}
					for (var evt of history) {
						if (evt.card && evt.card.name == "shunshou" && evt.getParent("phaseUse") === event.getParent("phaseUse")) {
							targets.addArray(evt.targets);
						}
					}
				});
				event.set("twluanlve_ban", targets);
			}
		},
		position: "hs",
		log: false,
		group: ["twluanlve_directHit"],
		async precontent(event, trigger, player) {
			player.logSkill("twluanlve");
			player.addMark("twluanlve", 1, false);
		},
		ai: {
			order() {
				return get.order({ name: "shunshou" }) + 1;
			},
		},
		mod: {
			playerEnabled(card, player, target) {
				if (!_status.event.twluanlve_ban || !Array.isArray(_status.event.twluanlve_ban)) {
					return;
				}
				if (player.isPhaseUsing() && card.name == "shunshou" && card.storage && card.storage.twluanlve && _status.event.twluanlve_ban.includes(target)) {
					return false;
				}
			},
		},
		subSkill: {
			directHit: {
				trigger: { player: "useCard" },
				filter(event, player) {
					return event.card.name == "shunshou";
				},
				direct: true,
				async content(event, trigger, player) {
					trigger.directHit.addArray(game.players);
					game.log(trigger.card, "不可被响应");
				},
				ai: {
					directHit_ai: true,
					skillTagFilter(player, tag, arg) {
						return arg && arg.card && arg.card.name == "shunshou";
					},
				},
			},
		},
	},
};

export const translate = {
	tw_yufuluo: "于夫罗",
	twjiekuang: "竭匡",
	twjiekuang_info: "每回合限一次。当一名体力值小于你的角色成为其他角色使用基本牌或普通锦囊牌的唯一目标后，若没有角色处于濒死状态，你可以失去1点体力或减1点体力上限，将此牌的目标转移给你。然后此牌结算结束后，若此牌未造成伤害且此牌的使用者是你使用此牌名的牌的合法目标，你视为对此牌的使用者使用一张同名牌。",
	twneirao: "内扰",
	twneirao_info: `觉醒技，准备阶段，若你的体力值与体力上限之和不大于9，你失去${get.poptip("twjiekuang")}，弃置所有牌并从牌堆或弃牌堆中获得等量的【杀】，然后获得${get.poptip("twluanlve")}。`,
	twluanlve: "乱掠",
	twluanlve_info: "①出牌阶段，你可以将X张【杀】当做【顺手牵羊】对一名本阶段未成为过【顺手牵羊】的目标的角色使用（X为你以此法使用【顺手牵羊】的次数）。②当你使用牌时，若此牌为【顺手牵羊】，你令此牌不能被响应。",
	"#twjiekuang1": "昔汉帝安疆之恩，今当竭力以报。",
	"#twjiekuang2": "发兵援汉，以示竭忠之心。",
	"#twneirao1": "家破父亡，请留汉土。",
	"#twneirao2": "虚国匡汉，无力安家。",
	"#tw_yufuluo:die": "胡马依北风，越鸟巢南枝……",
	"#twluanlve1": "合兵寇河内，聚众掠太原。",
	"#twluanlve2": "联白波之众，掠河东之地。",
};

export const characterTitle = {
	tw_yufuluo: "援汉雄狼",
};

export const rank = "bp";

export const rarity = "rare";
