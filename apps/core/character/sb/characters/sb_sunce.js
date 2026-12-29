import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sb_sunce: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["sbjiang", "sbhunzi", "sbzhiba"],
		isZhugong: true,
	},
};

export const skill = {
	//阿笨
	sbjiang: {
		audio: 2,
		trigger: {
			player: "useCardToPlayered",
			target: "useCardToTargeted",
		},
		filter(event, player) {
			return event.card.name === "juedou" || (event.card.name === "sha" && get.color(event.card) === "red");
		},
		frequent: true,
		onremove: true,
		group: ["sbjiang_add", "sbjiang_qiben"],
		async content(event, trigger, player) {
			await player.draw();
		},
		ai: {
			effect: {
				target_use(card, player, target) {
					if (card.name === "sha" && get.color(card) === "red") {
						return [1, 0.6];
					}
				},
				player_use(card, player, target) {
					if (card.name === "sha" && get.color(card) === "red") {
						return [1, 1];
					}
				},
			},
		},
		subSkill: {
			add: {
				audio: "sbjiang",
				trigger: { player: "useCard2" },
				direct: true,
				filter(event, player) {
					if (event.card.name !== "juedou") {
						return false;
					}
					const info = get.info(event.card);
					if (info.allowMultiple === false) {
						return false;
					}
					if (!event.targets || info.multitarget) {
						return false;
					}
					return game.hasPlayer(current => !event.targets.includes(current) && lib.filter.targetEnabled2(event.card, player, current) && lib.filter.targetInRange(event.card, player, current));
				},
				async content(event, trigger, player) {
					const result = await player
						.chooseTarget({
							prompt: get.prompt("sbjiang_add"),
							prompt2: `为${get.translation(trigger.card)}额外指定一个目标，然后失去1点体力`,
							filterTarget: (_card, player, target) => {
								if (_status.event.targets.includes(target)) {
									return false;
								}
								return lib.filter.targetEnabled2(_status.event.card, player, target);
							},
							ai: target => {
								const trigger = _status.event.getTrigger();
								const player = _status.event.player;
								const eff = get.effect(target, trigger.card, player, player);
								if (player.hasZhuSkill("sbzhiba") && !player.hasMark("sbjiang")) {
									return eff;
								}
								if (eff + get.effect(player, { name: "losehp" }, player) / 8 > 0) {
									return eff;
								}
								return 0;
							},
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
					player.logSkill("sbjiang_add", result.targets);
					trigger.targets.addArray(result.targets);
					await player.loseHp();
				},
			},
			qiben: {
				audio: "sbjiang",
				enable: "phaseUse",
				usable(skill, player) {
					return player.hasMark("sbjiang") ? game.countPlayer(current => current.group === "wu" && current !== player) + 1 : 1;
				},
				viewAs: { name: "juedou" },
				filterCard: true,
				position: "h",
				selectCard: -1,
				prompt() {
					const player = _status.event.player;
					const limit = player.hasMark("sbjiang") ? game.countPlayer(current => current.group === "wu" && current !== player) + 1 : 1;
					return `出牌阶段限${get.cnNumber(limit)}次。你可以将所有手牌当【决斗】使用`;
				},
				filter(event, player) {
					const hs = player.getCards("h");
					if (!hs.length) {
						return false;
					}
					for (const card of hs) {
						const mod2 = game.checkMod(card, player, "unchanged", "cardEnabled2", player);
						if (mod2 === false) {
							return false;
						}
					}
					return event.filterCard(get.autoViewAs({ name: "juedou" }, hs));
				},
				ai: {
					order: 0.001,
					result: {
						player(player, target) {
							const cards = player.getCards("h");
							return get.value(cards, player) * Math.sqrt(cards.length) <= 12;
						},
					},
					nokeep: true,
					skillTagFilter(player, tag, arg) {
						if (tag !== "nokeep") {
							return;
						}
						if (arg && (!arg.card || get.name(arg.card) !== "tao")) {
							return false;
						}
						const limit = player.hasMark("sbjiang") ? game.countPlayer(current => current.group === "wu" && current !== player) + 1 : 1;
						return player.isPhaseUsing() && (player.getStat("skill").sbjiang_qiben || 0) < limit && player.hasCard(card => get.name(card) !== "tao", "h");
					},
				},
			},
		},
	},
	sbhunzi: {
		audio: 2,
		trigger: { player: "dyingAfter" },
		juexingji: true,
		forced: true,
		skillAnimation: true,
		animationColor: "wood",
		derivation: ["sbyingzi", "gzyinghun"],
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.loseMaxHp();
			await player.changeHujia(1, null, true);
			await player.draw(3);
			await player.addSkills(["sbyingzi", "gzyinghun"]);
		},
		ai: {
			threaten(player, target) {
				if (target.hp === 1) {
					return 2;
				}
				return 0.5;
			},
			maixie: true,
			effect: {
				target(card, player, target) {
					if (!target.hasFriend() || target.hp > 1) {
						return;
					}
					if (get.tag(card, "damage") === 1 && ((target.hasZhuSkill("sbzhiba") && game.countPlayer(current => current !== target && current.group === "wu")) || player.countCards("hs", card => player.canSaveCard(card, target)) + target.countCards("hs", card => target.canSaveCard(card, target)) > 0) && !target.isTurnedOver() && _status.currentPhase !== target && get.distance(_status.currentPhase, target, "absolute") <= 3) {
						return [0.5, 1];
					}
				},
			},
		},
	},
	sbzhiba: {
		audio: 2,
		trigger: { player: "dying" },
		filter(event, player) {
			if (!player.hasZhuSkill("sbzhiba")) {
				return false;
			}
			return player.hp <= 0;
		},
		zhuSkill: true,
		limited: true,
		skillAnimation: true,
		animationColor: "wood",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const targets = game.filterPlayer(current => current.group === "wu" && current !== player).sortBySeat(_status.currentPhase);
			const num = targets.length;
			let recoverEvent;
			if (num > 0) {
				recoverEvent = player.recover(num);
			}
			player.addMark("sbjiang", 1, false);
			player.addTempSkill("sbzhiba_draw");
			if (recoverEvent) {
				await recoverEvent;
			}
			for (const target of targets) {
				await target.damage({ nosource: true });
			}
		},
		subSkill: {
			draw: {
				trigger: { global: "dieAfter" },
				filter(event, player) {
					return event.getParent(3).name === "sbzhiba";
				},
				forced: true,
				charlotte: true,
				async content(event, trigger, player) {
					await player.draw(3);
				},
			},
		},
	},
};

export const translate = {
	sb_sunce_prefix: "谋",
	sb_sunce: "谋孙策",
	sbjiang: "激昂",
	sbjiang_info: "①当你使用【决斗】或红色【杀】指定目标后，或当你成为【决斗】或红色【杀】的目标后，你摸一张牌。②当你使用【决斗】时，你可以额外指定一名目标，然后你失去1点体力。③出牌阶段限一次。你可以将所有手牌当【决斗】使用。",
	sbhunzi: "魂姿",
	sbhunzi_info: `觉醒技，当你脱离濒死状态后，你减1点体力上限，获得1点护甲，摸三张牌。然后你获得${get.poptip("sbyingzi")}和${get.poptip("gzyinghun")}。`,
	sbzhiba: "制霸",
	sbzhiba_info: "主公技，限定技。当你进入濒死状态时，你可以回复X-1点体力并修改〖激昂③〗为“出牌阶段限X次”（X为场上其他吴势力角色数+1）。然后其他吴势力角色依次受到1点无来源伤害，且当有角色因此死亡后，你摸三张牌。",
	"#sbjiang1": "义武奋扬，荡尽犯我之寇！",
	"#sbjiang2": "锦绣江东，岂容小丑横行！",
	"#sbhunzi1": "群雄逐鹿之时，正是吾等崭露头角之日！",
	"#sbhunzi2": "胸中远志几时立，正逢建功立业时！",
	"#sbzhiba1": "知君英豪，望来归效！",
	"#sbzhiba2": "孰胜孰负，犹未可知！",
	"#sb_sunce:die": "大志未展，权弟当继……",
	"#sbyingzi_sb_sunce1": "今与公瑾相约，共图天下霸业！",
	"#sbyingzi_sb_sunce2": "空言岂尽意，跨马战沙场！",
	"#yinghun_sb_sunce1": "父亲英魂犹在，助我定乱平贼！",
	"#yinghun_sb_sunce2": "扫尽门庭之寇，贼自畏我之威！",
};

export const dynamicTranslate = {
	sbjiang(player) {
		var str = "①当你使用【决斗】或红色【杀】指定目标后，或当你成为【决斗】或红色【杀】的目标后，你摸一张牌。②当你使用【决斗】时，你可以额外指定一名目标，然后你失去1点体力。③出牌阶段限";
		if (player.countMark("sbjiang")) {
			str += "X次。你可以将所有手牌当【决斗】使用（X为场上其他吴势力角色数+1）。";
		} else {
			str += "一次。你可以将所有手牌当【决斗】使用。";
		}
		return str;
	},
};

export const characterTitle = {
	sb_sunce: "江东的小霸王",
};

export const rank = "bp";

export const rarity = "legend";
