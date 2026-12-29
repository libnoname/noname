import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sb_pangtong: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["sblianhuan", "sbniepan"],
	},
};

export const skill = {
	//庞统
	sblianhuan: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			const filterCard = lib.skill.sblianhuan.filterCard;
			if (typeof filterCard !== "function") {
				return false;
			}
			return player.hasCards(lib.skill.sblianhuan.position, card => filterCard(card, player));
		},
		filterTarget(card, player, target) {
			if (player.hasSkill("sblianhuan_blocker")) {
				return false;
			}
			if (!ui.selected.cards.length) {
				return false;
			}
			const vcard = get.autoViewAs({ name: "tiesuo" }, [ui.selected.cards[0]]);
			return player.canUse(vcard, target);
		},
		filterCard: (card, player) => get.suit(card) === "club" && (!player.hasSkill("sblianhuan_blocker") || player.canRecast(card)),
		selectCard: 1,
		position: "hs",
		derivation: "sblianhuan_lv2",
		selectTarget() {
			const card = get.card();
			const player = get.player();
			if (player.hasSkill("sblianhuan_blocker")) {
				return 0;
			}
			if (card === undefined) {
				return 0;
			}
			/** @type { Select } */
			const range = [0, 2];
			game.checkMod(card, player, range, "selectTarget", player);
			return range;
		},
		filterOk() {
			const card = ui.selected.cards[0];
			if (!card) {
				return false;
			}
			if (get.position(card) === "s" && !ui.selected.targets.length) {
				return false;
			}
			return true;
		},
		check(card) {
			return 6 - get.value(card);
		},
		prompt() {
			const player = _status.event.player;
			const use = !player.hasSkill("sblianhuan_blocker");
			return `重铸一张♣手牌${use ? "；或将一张♣手牌当【铁索连环】使用" : ""}`;
		},
		group: ["sblianhuan_use", "sblianhuan_add", "sblianhuan_discard2"],
		multitarget: true,
		multiline: true,
		discard: false,
		lose: false,
		delay: false,
		viewAs: {
			name: "tiesuo",
		},
		prepare: () => void 0,
		async precontent(event, trigger, player) {
			const result = event.result;
			if (!result?.targets?.length) {
				delete result.card;
				return;
			}
			player.addTempSkill("sblianhuan_blocker", "phaseUseAfter");
		},
		async content(event, trigger, player) {
			await player.recast(event.cards);
		},
		ai: {
			order: 7,
			result: {
				player: 1,
				target(player, target) {
					if (player.hasSkill("sblianhuan_blocker")) {
						return 0;
					}
					return lib.card.tiesuo.ai.result.target(player, target);
				},
			},
		},
		subSkill: {
			blocker: { charlotte: true },
			use: {
				audio: "sblianhuan",
				trigger: { player: "useCard" },
				filter(event, player) {
					return event.card.name === "tiesuo" && !player.storage.sblianhuan;
				},
				check(event, player) {
					let eff = 0;
					const targets = event.targets.filter(target => !target.isLinked());
					for (const target of targets) {
						eff += get.attitude(player, target);
					}
					return eff < -1;
				},
				prompt2: "失去1点体力，然后当此牌指定第一个目标后，你随机弃置所有不处于连环状态的目标角色各一张手牌",
				async content(event, trigger, player) {
					await player.loseHp();
					if (!trigger.card.storage) {
						trigger.card.storage = {};
					}
					trigger.card.storage.sblianhuan = true;
					trigger._sblianhuan = true;
					player.addTempSkill("sblianhuan_discard", "phaseUseAfter");
				},
			},
			discard: {
				trigger: { global: "useCardToPlayered" },
				forced: true,
				locked: false,
				popup: false,
				charlotte: true,
				filter(event, player) {
					return event.isFirstTarget && event.card.storage && event.card.storage.sblianhuan;
				},
				async content(event, trigger, player) {
					const targets = trigger.targets.filter(target => !target.isLinked());
					if (!targets.length) {
						return;
					}
					player.logSkill("sblianhuan_discard", targets);
					for (const target of targets) {
						const cards = target.getCards("h", card => lib.filter.cardDiscardable(card, player, "sblianhuan"));
						if (!cards.length) {
							continue;
						}
						player.line(target);
						await target.discard({ cards: [cards.randomGet()] });
					}
				},
			},
			add: {
				trigger: { player: "useCard2" },
				filter(event, player) {
					return event.card.name === "tiesuo" && player.storage.sblianhuan && game.hasPlayer(current => !event.targets.includes(current) && player.canUse(event.card, current));
				},
				async cost(event, trigger, player) {
					event.result = await player
						.chooseTarget({
							prompt: get.prompt("sblianhuan_add"),
							prompt2: `为${get.translation(trigger.card)}额外指定任意个目标`,
							selectTarget: [1, Infinity],
							filterTarget: (card, player, target) => !_status.event.sourcex.includes(target) && player.canUse(_status.event.card, target),
							ai: target => get.effect(target, _status.event.card, _status.event.player, _status.event.player),
						})
						.set("sourcex", trigger.targets)
						.set("card", trigger.card)
						.forResult();
				},
				async content(event, trigger, player) {
					if (!event.isMine() && !event.isOnline()) {
						await game.delayx();
					}
					trigger.targets.addArray(event.targets);
				},
			},
			discard2: {
				trigger: { player: "useCardToPlayered" },
				forced: true,
				locked: false,
				popup: false,
				filter(event, player) {
					return event.isFirstTarget && event.card.name === "tiesuo" && player.storage.sblianhuan && !event.getParent()._sblianhuan;
				},
				async content(event, trigger, player) {
					const targets = trigger.targets.filter(target => !target.isLinked());
					if (!targets.length) {
						return;
					}
					player.logSkill("sblianhuan_discard2", targets);
					for (const target of targets) {
						const cards = target.getCards("h", card => lib.filter.cardDiscardable(card, player, "sblianhuan"));
						if (!cards.length) {
							continue;
						}
						player.line(target);
						await target.discard({ cards: [cards.randomGet()] });
					}
				},
			},
		},
	},
	sbniepan: {
		audio: 2,
		enable: "chooseToUse",
		mark: true,
		skillAnimation: true,
		limited: true,
		animationColor: "orange",
		filter(event, player) {
			return event.type === "dying" && player === event.dying;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.discard({ cards: player.getCards("hej") });
			await player.draw(2);
			if (player.hp < 2) {
				await player.recover(2 - player.hp);
			}
			await player.turnOver(false);
			await player.link(false);
			player.storage.sblianhuan = true;
			game.log(player, "修改了", "#g【连环】");
		},
		ai: {
			order: 1,
			skillTagFilter(player, arg, target) {
				if (player !== target || player.storage.sbniepan) {
					return false;
				}
			},
			save: true,
			result: {
				player(player) {
					if (player.hp <= 0) {
						return 10;
					}
					return 0;
				},
			},
			threaten(player, target) {
				if (!target.storage.sbniepan) {
					return 0.6;
				}
			},
		},
	},
};

export const translate = {
	sb_pangtong_prefix: "谋",
	sb_pangtong: "谋庞统",
	sblianhuan: "连环",
	sblianhuan_info: "①出牌阶段，你可以重铸一张♣手牌。②出牌阶段限一次。你可以将一张♣手牌当【铁索连环】使用。③当你使用【铁索连环】时，你可以失去1点体力，然后当此牌指定第一个目标后，你随机弃置每名不处于连环状态的目标角色一张手牌。",
	sblianhuan_lv2: "连环·改",
	sblianhuan_lv2_info: "①出牌阶段，你可以重铸一张♣手牌。②出牌阶段限一次。你可以将一张♣手牌当【铁索连环】使用。③当你使用【铁索连环】时，你可以额外指定任意名角色为目标。④当你使用【铁索连环】指定第一个目标后，你随机弃置每名不处于连环状态的目标角色一张手牌。",
	sbniepan: "涅槃",
	sbniepan_info: `限定技，当你处于濒死状态时，你可以弃置区域里的所有牌，摸两张牌，将体力回复至2点，复原武将牌，然后修改${get.poptip("sblianhuan")}。`,
	"#sblianhuan1": "任凭潮涌，连环无惧！",
	"#sblianhuan2": "并排横江，可利水战！",
	"#sbniepan1": "凤雏涅槃，只为再生！",
	"#sbniepan2": "烈火焚身，凤羽更丰！",
	"#sb_pangtong:die": "落凤坡，果真为我葬身之地……",
};

export const dynamicTranslate = {
	sblianhuan(player) {
		var str = "①出牌阶段，你可以重铸一张♣手牌。②出牌阶段限一次。你可以将一张♣手牌当【铁索连环】使用。";
		if (!player.storage.sblianhuan) {
			str += "③当你使用【铁索连环】时，你可以失去1点体力，然后当此牌指定第一个目标后，你随机弃置每名不处于连环状态的目标角色一张手牌。";
		} else {
			str += "③当你使用【铁索连环】时，你可以额外指定任意名角色为目标。④当你使用【铁索连环】指定第一个目标后，你随机弃置每名不处于连环状态的目标角色一张手牌。";
		}
		return str;
	},
};

export const characterTitle = {
	sb_pangtong: "铁索连舟",
};

export const rank = "c";

export const rarity = "junk";
