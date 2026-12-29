import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_zhonghui: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["olquanji", "olzili"],
	},
};

export const skill = {
	//界钟会
	olquanji: {
		audio: 2,
		trigger: {
			player: "damageEnd",
			source: "damageSource",
		},
		frequent: true,
		locked: false,
		filter(event) {
			return event.num > 0;
		},
		getIndex: event => event.num,
		async content(event, trigger, player) {
			await player.draw();
			const target = _status.currentPhase;
			if (!target?.isIn()) {
				return;
			}
			const hs = target.getCards("h");
			let result;
			if (hs.length) {
				result =
					hs.length == 1
						? { bool: true, cards: hs }
						: await target
								.chooseCard({
									position: "h",
									forced: true,
									prompt: `权计：将一张手牌作为“权”置于${get.translation(player)}武将牌上`,
								})
								.forResult();
				if (result?.bool && result?.cards?.length) {
					await player.addToExpansion({ cards: result.cards, source: target, animate: "give", gaintag: [event.name] });
				}
			}
			if (player.isMaxHandcard() && player.hasCards("h")) {
				result = await player
					.chooseCard({
						position: "h",
						forced: true,
						prompt: `权计：将一张手牌作为“权”置于武将牌上`,
					})
					.forResult();
				if (result?.bool && result?.cards?.length) {
					await player.addToExpansion({ cards: result.cards, source: player, animate: "give", gaintag: [event.name] });
				}
			}
		},
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
		onremove(player, skill) {
			const cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile({ cards });
			}
		},
		mod: {
			maxHandcard(player, num) {
				return num + player.countExpansions("olquanji");
			},
		},
		ai: {
			maixie: true,
			maixie_hp: true,
			notemp: true,
			threaten: 0.8,
			effect: {
				target(card, player, target) {
					if (get.tag(card, "damage") && (player.hasSkill("paiyi") || player.hasSkill("zili"))) {
						if (player.hasSkillTag("jueqing", false, target)) {
							return [1, -2];
						}
						if (!target.hasFriend()) {
							return;
						}
						if (target.hp >= 4) {
							return [0.5, get.tag(card, "damage") * 2];
						}
						if (!target.hasSkill("paiyi") && target.hp > 1) {
							return [0.5, get.tag(card, "damage") * 1.5];
						}
						if (target.hp == 3) {
							return [0.5, get.tag(card, "damage") * 1.5];
						}
						if (target.hp == 2) {
							return [1, get.tag(card, "damage") * 0.5];
						}
					}
				},
			},
		},
	},
	olzili: {
		skillAnimation: true,
		animationColor: "thunder",
		audio: 2,
		juexingji: true,
		trigger: { global: "phaseZhunbeiBegin" },
		forced: true,
		derivation: "olpaiyi",
		filter(event, player) {
			return player.countExpansions("olquanji") >= 3;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.chooseDrawRecover({
				num1: 2,
				num2: 1,
				forced: true,
				ai(event, player) {
					if (player.hp == 1 && player.getDamagedHp() > 1) {
						return "recover_hp";
					}
					return "draw_card";
				},
			});
			await player.loseMaxHp();
			await player.addSkills("olpaiyi");
		},
		ai: { combo: "olquanji" },
	},
	olpaiyi: {
		enable: "phaseUse",
		audio: 2,
		usable(skill, player) {
			return player.hasSkill("olpaiyi_twice") ? 2 : 1;
		},
		filter(event, player) {
			return player.hasExpansions("olquanji");
		},
		chooseButton: {
			dialog(event, player) {
				return ui.create.dialog("排异", player.getExpansions("olquanji"), "hidden");
			},
			select() {
				const player = get.player();
				const num = Math.ceil(player.countExpansions("olquanji") / 2);
				return num;
			},
			backup(links, player) {
				return {
					audio: "olpaiyi",
					filterTarget: true,
					filterCard() {
						return false;
					},
					selectCard: -1,
					cards: links,
					delay: false,
					content: lib.skill.olpaiyi.contentx,
					ai: {
						order: 10,
						result: {
							target(player, target) {
								if (player != target) {
									return 0;
								}
								if (player.countCards("h") + 2 <= player.hp + player.countExpansions("olquanji")) {
									return 1;
								}
								return 0;
							},
						},
					},
				};
			},
			prompt() {
				return "请选择〖排异〗的目标";
			},
		},
		async contentx(event, trigger, player) {
			const { target } = event;
			const cards = lib.skill.olpaiyi_backup.cards;
			await player.loseToDiscardpile(cards);
			const result = await player
				.chooseControl({
					prompt: `权计：令${get.translation(target)}摸两张牌或对其造成1点伤害`,
					controls: ["摸牌", "伤害"],
					choice: get.damageEffect(target, player, player) > 0 ? 1 : 0,
				})
				.forResult();
			if (typeof result.index == "number") {
				if (result.index == 0) {
					await target.draw({ num: 2 });
				} else {
					await target.damage();
				}
				if (target.countCards("h") > player.countCards("h")) {
					if (result.index == 0) {
						await target.damage();
					} else {
						await target.draw({ num: 2 });
					}
					player.addTempSkill("olpaiyi_twice", "phaseChange");
				}
			}
		},
		subSkill: {
			twice: { charlotte: true },
			backup: {},
		},
		ai: {
			order: 1,
			combo: "olquanji",
			result: {
				player: 1,
			},
		},
	},
};

export const translate = {
	ol_zhonghui: "OL界钟会",
	ol_zhonghui_prefix: "OL界",
	olquanji: "权计",
	olquanji_info: "当你造成或受到1点伤害后，你可以摸一张牌，然后令当前回合角色将一张手牌置于你的武将牌上，称为“权”。然后若你的手牌数最多，你将一张手牌置为“权”。你每有一张“权”，你的手牌上限便+1。",
	olzili: "自立",
	olzili_info: `觉醒技，每个准备阶段，若你“权”的数里大于等于3，你回复1点体力或摸两张牌，然后减少1点体力上限，获得${get.poptip("olpaiyi")}。`,
	olpaiyi: "排异",
	olpaiyi_info: "出牌阶段限一次，你可以移去半数“权”（向上取整），指定一名角色并选择：1.其摸两张牌；2.你对其造成1点伤害。然后若其手牌数大于你，执行另一项，本阶段此技能改为限两次。",
	"#olquanji1": "矛戟参列于心，才理精秀于权。",
	"#olquanji2": "身兼通达之资，能施卓谲之策。",
	"#olzili1": "临蜀道之巍巍，方知往者之可追。",
	"#olzili2": "深鉴之下，履效陈王之途，立命高帝之业。 ",
	"#olpaiyi1": "群鸱环腐鼠，警鹤独高吟。",
	"#olpaiyi2": "艾孛傲如斯，该槛车禽收。",
	"#ol_zhonghui:die": "弓藏犬烹，我有何罪……",
};

export const characterTitle = {
	ol_zhonghui: "登岭峨眉",
};

export const rank = "am";

export const rarity = "epic";
