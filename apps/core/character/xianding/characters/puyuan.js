import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	puyuan: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["pytianjiang", "pyzhuren"],
	},
};

export const skill = {
	//蒲元
	pytianjiang: {
		audio: 2,
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		forced: true,
		locked: false,
		filter(event, player) {
			return event.name !== "phase" || game.phaseNumber === 0;
		},
		async content(event, trigger, player) {
			const list = [];
			for (let i = 0; i < 2; i++) {
				const card = get.cardPile(
					card => {
						if (get.type(card) !== "equip") {
							return false;
						}
						return list.length === 0 || get.subtype(card) !== get.subtype(list[0]);
					},
					false,
					"random"
				);
				if (card) {
					list.push(card);
				}
			}
			if (!list.length) {
				return;
			}
			await player.gain({
				cards: list,
				animate: "gain2",
			});
			for (const card of list) {
				await game.delay(1);
				if (!player.getCards("h").includes(card)) {
					continue;
				}
				player.$give(card, player, false);
				await player.equip(card);
			}
		},
		group: "pytianjiang_move",
	},
	pytianjiang_move: {
		audio: "pytianjiang",
		prompt: "将装备区里的一张牌移动至其他角色的装备区",
		enable: "phaseUse",
		position: "e",
		sourceSkill: "pytianjiang",
		filter(event, player) {
			return player.hasCards("e");
		},
		check() {
			return 1;
		},
		filterCard: true,
		filterTarget(event, player, target) {
			return target !== player && target.canEquip(ui.selected.cards[0], true);
		},
		prepare: "give",
		discard: false,
		lose: false,
		async content(event, trigger, player) {
			const { cards, target } = event;
			await target.equip(cards[0]);
			if (cards[0].name.indexOf("pyzhuren_") === 0 && !player.getCards("e").includes(cards[0])) {
				await player.draw(2);
			}
		},
		ai: {
			order: (item, player) => {
				if (player.hasCard(i => get.subtype(i) === "equip1", "h")) {
					return 11;
				}
				return 1;
			},
			expose: 0.2,
			result: {
				target(player, target) {
					if (ui.selected.cards.length) {
						const card = ui.selected.cards[0];
						const tv = get.value(card, target);
						const sub = get.subtype(card);
						if (sub === "equip1") {
							let ev = Infinity;
							const te = target.getEquips(1);
							if (!te.length) {
								return tv;
							}
							for (const equip of te) {
								ev = Math.min(ev, get.value(equip));
							}
							if (card.name.indexOf("pyzhuren_") === 0) {
								return 2 + tv - ev;
							}
							return tv - ev;
						}
						if (target.hasCard(i => get.subtype(i) === sub, "he")) {
							return 0;
						}
						const pv = get.value(card, player);
						if (pv > 0 && Math.abs(tv) <= pv) {
							return 0;
						}
						return tv;
					}
					return 0;
				},
			},
		},
	},
	pyzhuren: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterCard: true,
		selectCard: 1,
		check(card) {
			const player = _status.event.player;
			const name = `pyzhuren_${card[card.name === "shandian" ? "name" : "suit"]}`;
			if (!lib.card[name] || (_status.pyzhuren && _status.pyzhuren[name])) {
				if (!player.hasCards("h", "sha")) {
					return 4 - get.value(card);
				}
				return 0;
			}
			return 7 - get.value(card);
		},
		async content(event, trigger, player) {
			//player.addSkill('pyzhuren_destroy');
			if (!_status.pyzhuren) {
				_status.pyzhuren = {};
			}
			const { cards } = event;
			let rand = 0.85;
			const num = get.number(cards[0]);
			if (num > 4) {
				rand = 0.9;
			}
			if (num > 8) {
				rand = 0.95;
			}
			if (num > 12 || cards[0].name === "shandian" || get.isLuckyStar(player)) {
				rand = 1;
			}
			const name = `pyzhuren_${cards[0][cards[0].name === "shandian" ? "name" : "suit"]}`;
			if (!lib.card[name] || _status.pyzhuren[name] || Math.random() > rand) {
				player.popup("杯具");
				game.log(player, "锻造失败");
				const card = get.cardPile(card => card.name === "sha");
				if (card) {
					await player.gain({
						cards: [card],
						animate: "gain2",
					});
				}
				return;
			}
			_status.pyzhuren[name] = true;
			const card = game.createCard(name, cards[0].name === "shandian" ? "spade" : cards[0].suit, 1);
			card.destroyed = "discardPile";
			await player.gain({
				cards: [card],
				animate: "gain2",
			});
		},
		ai: {
			order: 10,
			result: {
				player: 1,
			},
		},
	},
	pyzhuren_heart: {
		audio: true,
		trigger: { source: "damageSource" },
		usable: 1,
		equipSkill: true,
		filter(event, player) {
			return event.getParent().name === "sha";
		},
		async content(event, trigger, player) {
			const result = await player
				.judge({
					judge: card => {
						const player = _status.event.getParent("pyzhuren_heart").player;
						if (player.isHealthy() && get.color(card) === "red") {
							return 0;
						}
						return 2;
					},
				})
				.forResult();
			switch (result.color) {
				case "red":
					await player.recover();
					break;
				case "black":
					await player.draw(2);
					break;
				default:
					break;
			}
		},
		ai: {
			equipValue(card, player) {
				if (player.isDamaged()) {
					return 4.5;
				}
				return 6;
			},
			basic: {
				equipValue: 4.5,
			},
		},
	},
	pyzhuren_diamond: {
		audio: true,
		trigger: { source: "damageBegin1" },
		usable: 2,
		equipSkill: true,
		locked: false,
		mod: {
			cardUsable(card, player, num) {
				const cardx = player.getEquip("pyzhuren_diamond");
				if (card.name === "sha" && (!cardx || player.hasSkill("pyzhuren_diamond", null, false) || (!_status.pyzhuren_diamond_temp && !ui.selected.cards.includes(cardx)))) {
					return num + 1;
				}
			},
			cardEnabled2(card, player) {
				if (!_status.event.addCount_extra || player.hasSkill("pyzhuren_diamond", null, false)) {
					return;
				}
				if (card && card === player.getEquip("pyzhuren_diamond")) {
					_status.pyzhuren_diamond_temp = true;
					const bool = lib.filter.cardUsable(get.autoViewAs({ name: "sha" }, ui.selected.cards.concat([card])), player);
					delete _status.pyzhuren_diamond_temp;
					if (!bool) {
						return false;
					}
				}
			},
		},
		filter(event, player) {
			if (event.getParent().name !== "sha") {
				return false;
			}
			return player.hasCards("he", card => card !== player.getEquip("pyzhuren_diamond"));
		},
		async cost(event, trigger, player) {
			const next = player.chooseToDiscard({
				position: "he",
				filterCard: (card, player) => card !== player.getEquip("pyzhuren_diamond"),
				prompt: get.prompt(event.name.slice(0, -5), trigger.player),
				prompt2: "弃置一张牌，令即将对其造成的伤害+1",
				ai: card => {
					const { goon, target } = get.event();
					if (goon) {
						return 30 / (1 + target.hp) - get.value(card);
					}
					return -1;
				},
			});
			next.set("target", trigger.player);
			next.set(
				"goon",
				get.attitude(player, trigger.player) < 0 &&
					!trigger.player.hasSkillTag("filterDamage", null, {
						player,
						card: trigger.card,
					}) &&
					get.damageEffect(trigger.player, player, player, get.natureList(trigger)) > 0
			);
			event.result = await next.forResult();
		},
		logTarget: "player",
		async content(event, trigger, player) {
			trigger.num++;
		},
		ai: {
			expose: 0.25,
			equipValue(card, player) {
				return Math.min(7, 3.6 + player.countCards("h") / 2);
			},
			basic: { equipValue: 4.5 },
		},
	},
	pyzhuren_club: {
		audio: true,
		trigger: { player: "useCard2" },
		equipSkill: true,
		filter(event, player) {
			if (event.card.name !== "sha" && get.type(event.card) !== "trick") {
				return false;
			}
			const info = get.info(event.card);
			if (info.allowMultiple === false || !event.targets || info.multitarget) {
				return false;
			}
			return game.hasPlayer(current => lib.filter.targetEnabled2(event.card, player, current) && lib.filter.targetInRange(event.card, player, current) && !event.targets.includes(current));
		},
		usable: 2,
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt(event.skill),
					prompt2: `为${get.translation(trigger.card)}额外指定一个目标`,
					filterTarget: (card, player, target) => {
						if (_status.event.targets.includes(target)) {
							return false;
						}
						return lib.filter.targetEnabled2(_status.event.card, player, target) && lib.filter.targetInRange(_status.event.card, player, target);
					},
					ai: target => {
						const trigger = _status.event.getTrigger();
						const player = _status.event.player;
						return get.effect(target, trigger.card, player, player);
					},
				})
				.set("targets", trigger.targets)
				.set("card", trigger.card)
				.forResult();
		},
		async content(event, trigger, player) {
			if (!event.isMine() && !event.isOnline()) {
				await game.delayx();
			}
			trigger.targets.addArray(event.targets);
		},
		ai: {
			equipValue(card, player) {
				if (player.getEnemies().length < 2) {
					if (player.isDamaged()) {
						return 0;
					}
					return 1;
				}
				return 4.5;
			},
			basic: {
				equipValue: 4.5,
			},
		},
		subSkill: {
			lose: {
				audio: "pyzhuren_club",
				forced: true,
				charlotte: true,
				equipSkill: true,
				trigger: {
					player: "loseAfter",
					global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
				},
				filter: (event, player) => player.isDamaged() && !player.hasSkillTag("unequip2"),
				getIndex(event, player) {
					const evt = event.getl(player);
					const lostCards = [];
					for (const card of evt.es) {
						const VEquip = evt.vcard_map.get(card);
						if (VEquip.name === "pyzhuren_club") {
							lostCards.add(VEquip);
						}
					}
					return lostCards.length;
				},
				async content(event, trigger, player) {
					await player.recover();
				},
			},
		},
	},
	pyzhuren_spade: {
		audio: true,
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			return event.card.name === "sha";
		},
		check(event, player) {
			return get.attitude(player, event.target) <= 0;
		},
		equipSkill: true,
		logTarget: "target",
		async content(event, trigger, player) {
			const num = player.getHistory("useSkill", evt => evt.skill === "pyzhuren_spade").length;
			await trigger.target.loseHp(Math.min(num, 5));
		},
		ai: {
			equipValue(card, player) {
				return 1 + 4 * Math.min(5, player.getCardUsable("sha"));
			},
			basic: {
				equipValue: 5,
			},
			jueqing: true,
			unequip_ai: true,
			skillTagFilter(player, tag, arg) {
				if (tag === "unequip_ai") {
					return arg && arg.name === "sha";
				}
			},
		},
	},
	pyzhuren_shandian: {
		audio: true,
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			return event.card.name === "sha";
		},
		check(event, player) {
			return get.attitude(player, event.target) <= 0;
		},
		equipSkill: true,
		logTarget: "target",
		async content(event, trigger, player) {
			const result = await trigger.target
				.judge({
					judge: card => {
						const suit = get.suit(card);
						if (suit === "spade") {
							return -10;
						}
						if (suit === "club") {
							return -5;
						}
						return 0;
					},
					judge2: result => result.color === "black",
				})
				.forResult();
			if (result.suit === "spade") {
				await trigger.target.damage({
					num: 3,
					nature: "thunder",
				});
			} else if (result.suit === "club") {
				await trigger.target.damage({ nature: "thunder" });
				await player.recover();
				await player.draw();
			}
		},
		ai: {
			equipValue(card, player) {
				if (player.isDamaged()) {
					return 6;
				}
				return 4.8;
			},
			basic: {
				equipValue: 5,
			},
		},
	},
};

export const translate = {
	puyuan: "蒲元",
	pytianjiang: "天匠",
	pytianjiang_info: `游戏开始时，你随机获得两张不同副类别的装备牌，并置入你的装备区。出牌阶段，你可以将装备区的牌移动至其他角色的装备区（可替换原装备）。若你以此法移动了${get.poptip("pyzhuren")}的衍生装备，你摸两张牌。`,
	pytianjiang_move: "天匠",
	pyzhuren: "铸刃",
	pyzhuren_info: "出牌阶段限一次，你可以弃置一张手牌。根据此牌的花色点数，你有一定概率打造成功并获得一张武器牌（若打造失败或武器已有则改为摸一张【杀】，花色决定武器名称，点数决定成功率）。此武器牌进入弃牌堆时，将其移出游戏。",
	pyzhuren_destroy: "铸刃",
	pyzhuren_heart: "红缎枪",
	pyzhuren_heart_info: "每回合限一次，当你使用【杀】造成伤害后，你可以进行判定，若结果为：红色，你回复1点体力；黑色：你摸两张牌。",
	pyzhuren_diamond: "烈淬刀",
	pyzhuren_diamond_info: "每回合限两次，当你使用【杀】对目标角色造成伤害时，你可以弃置一张牌，令此伤害+1。你使用【杀】的次数上限+1。",
	pyzhuren_club: "水波剑",
	pyzhuren_club_info: "每回合限两次，当你使用普通锦囊牌或【杀】时，你可以为此牌增加一个目标。当你失去装备区里的【水波剑】后，你回复1点体力。",
	pyzhuren_spade: "混毒弯匕",
	pyzhuren_spade_info: "当你使用【杀】指定目标后，你可令其失去X点体力（X为此技能本回合内发动过的次数且至多为5）。",
	pyzhuren_shandian: "天雷刃",
	pyzhuren_shandian_info: "当你使用【杀】指定目标后，可令其进行判定，若结果为：黑桃，其受到3点雷属性伤害；梅花，其受到1点雷属性伤害，你回复1点体力并摸一张牌。",
	"#pytianjiang1": "天赐匠法，精心锤炼。",
	"#pytianjiang2": "巧夺天工，超凡脱俗。",
	"#pyzhuren1": "此刀，可劈铁珠之筒。",
	"#pyzhuren2": "造刀三千口，用法各不同。",
	"#puyuan:die": "铸木镂冰，怎成大器？！",
};

export const characterTitle = {
	puyuan: "淬炼百兵",
};

export const characterIntro = {
	puyuan: "蒲元是三国时蜀汉杰出的工匠。为诸葛亮造刀三千口，并且制作木牛流马。后来姜维为他写过两部传记《蒲元传》《蒲元别传》。",
};

export const rank = "bm";

export const rarity = "rare";
