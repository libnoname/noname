import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sb_yl_luzhi: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["sbmingren", "sbweiliu"],
	},
};

export const skill = {
	//卢植
	sbmingren: {
		audio: 2,
		trigger: {
			player: "enterGame",
			global: ["phaseBefore", "loseAfter"],
		},
		filter(event, player) {
			if (event.name === "lose") {
				const evt = event.getl(event.player);
				return event.position === ui.discardPile && event.getlx !== false && evt.xs?.some(card => evt.gaintag_map[card.cardid]?.includes("sbmingren"));
			}
			return event.name !== "phase" || game.phaseNumber === 0;
		},
		intro: {
			content: "expansion",
		},
		forced: true,
		async content(event, trigger, player) {
			await player.draw(2);
			if (player.hasCards("h") && game.hasPlayer(target => !target.hasExpansions(event.name))) {
				const result = await player
					.chooseCardTarget({
						prompt: "明任：将一张牌置于一名角色武将牌上，称为“任”",
						filterCard: true,
						position: "h",
						filterTarget(card, player, target) {
							return !target.hasExpansions("sbmingren");
						},
						ai1(card) {
							return 6 - get.value(card);
						},
						ai2(target) {
							return Math.random();
						},
						forced: true,
					})
					.forResult();
				const { cards, targets } = result;
				if (cards?.length && targets?.length) {
					player.line(targets);
					await targets[0].addToExpansion({ cards, source: player, animate: "giveAuto", gaintag: [event.name] });
				}
			}
		},
	},
	sbweiliu: {
		audio: "sbzhenliang",
		trigger: {
			global: "phaseBegin",
		},
		filter(event, player) {
			const cards = event.player.getExpansions("sbmingren");
			if (!cards.length) {
				return false;
			}
			const choices = ["gain", "damage"].removeArray(player.getStorage("sbweiliu_used"));
			return choices.length > 0;
		},
		async cost(event, trigger, player) {
			const controls = ["选项一", "选项二", "cancel2"];
			const target = trigger.player;
			const card = target.getExpansions("sbmingren")[0];
			const color = get.color(card);
			const num = player.getAllHistory("useSkill", evt => evt.skill === event.skill).length + 1;
			const choiceList = [`弃置${get.cnNumber(num)}张${get.translation(color)}牌对一名角色造成1点伤害`, `从牌堆获得${get.cnNumber(num)}张${get.translation(color)}牌`];
			const choices = ["gain", "damage"].removeArray(player.getStorage("sbweiliu_used"));
			if (!choices.includes("damage")) {
				controls.remove("选项一");
				choiceList[0] = `<span style="text-decoration: line-through;">${choiceList[0]}</span>`;
			}
			if (!choices.includes("gain")) {
				controls.remove("选项二");
				choiceList[1] = `<span style="text-decoration: line-through;">${choiceList[1]}</span>`;
			}
			const result = await player
				.chooseControl({
					prompt: get.prompt2(event.skill, target),
					controls,
					choiceList,
					choice: get.rand(0, choices.length),
				})
				.forResult();
			if (result.control !== "cancel2") {
				event.result = {
					bool: true,
					cost_data: {
						control: ["damage", "gain"][["选项一", "选项二"].indexOf(result.control)],
						num,
						color,
					},
				};
			}
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const {
				cost_data: { control, num, color },
				targets: [target],
				name,
			} = event;
			player.addTempSkill(`${name}_used`, "roundStart");
			player.markAuto(`${name}_used`, control);
			if (control === "damage") {
				const hs = player.getDiscardableCards(player, "he", { color });
				const result = await player
					.chooseCardTarget({
						prompt: `卫旒：弃置${get.cnNumber(num)}张${get.translation(color)}牌对一名角色造成1点伤害`,
						filterCard(card, player) {
							return get.color(card) === get.event().color && lib.filter.cardDiscardable(card, player, "sbweiliu");
						},
						selectCard: hs.length <= num ? -1 : num,
						filterTarget: lib.filter.all,
						ai1(card) {
							return 6.5 - get.value(card);
						},
						ai2(target) {
							return get.damageEffect(target, get.player(), get.player());
						},
						forced: true,
					})
					.set("color", color)
					.forResult();
				const { cards, targets } = result;
				if (cards?.length && targets?.length) {
					player.line(targets);
					await player.modedDiscard({ cards });
					await targets[0].damage();
				}
			} else {
				const cards = [];
				while (cards.length < num) {
					const card = get.cardPile2(card => get.color(card) === color && !cards.includes(card));
					if (card) {
						cards.push(card);
					} else {
						break;
					}
				}
				if (cards.length) {
					await player.gain({ cards, animate: "gain2" });
				}
			}
			player.addTempSkill(`${name}_effect`);
			player.setStorage(`${name}_effect`, [control, num, color, target]);
			player.addTip(`${name}_effect`, `卫旒 ${control === "damage" ? "摸" : "弃"}${num}${get.translation(color).slice(0, 1)}`);
		},
		ai: {
			combo: "sbmingren",
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
			},
			effect: {
				charlotte: true,
				onremove(player, skill) {
					delete player.storage[skill];
					player.removeTip(skill);
				},
				trigger: {
					global: "phaseEnd",
				},
				forced: true,
				popup: false,
				filter(event, player) {
					return event.player === player.getStorage("sbweiliu_effect")[3] && event.player?.isIn();
				},
				logTarget: "player",
				async content(event, trigger, player) {
					const target = event.targets[0];
					const [name, num, color] = player.getStorage(event.name).slice();
					player.removeSkill(event.name);
					let numx = 0;
					target.checkHistory(name === "damage" ? "gain" : "lose", evt => {
						if (name === "damage") {
							numx += evt.cards.filter(card => get.color(card) === color).length;
						} else if (evt.type === "discard") {
							numx += evt.cards2.filter(card => get.color(card) === color).length;
						}
					});
					if (numx >= num) {
						player.popup("达成条件", "blue");
						if (target.hasExpansions("sbmingren")) {
							await target.loseToDiscardpile({ cards: target.getExpansions("sbmingren") });
						}
					}
				},
			},
		},
	},
	old_sbmingren: {
		inherit: "nzry_mingren",
		drawNum: 3,
	},
	sbzhenliang: {
		inherit: "nzry_zhenliang",
		audio: 2,
		drawNum: 2,
		intro: {
			content(storage, player) {
				if (storage) {
					return "你的回合外，一名角色使用或打出牌结算完成后，若此牌与“任”类别相同，则你可以令至多两名角色各摸两张牌。";
				}
				return "出牌阶段限一次，你可以弃置与攻击范围内的一名角色体力值之差张与“任”颜色相同的牌（至少一张），对其造成1点伤害。";
			},
		},
		trigger: { global: ["useCardAfter", "respondAfter"] },
		filter(event, player) {
			const cards = player.getExpansions("nzry_mingren");
			if (!cards.length) {
				return false;
			}
			if (event.name === "chooseToUse") {
				if (player.storage.sbzhenliang || player.hasSkill("sbzhenliang_used", null, null, false)) {
					return false;
				}
				const color = get.color(cards[0]);
				if (!player.countCards("he", card => get.color(card) === color)) {
					return false;
				}
				return game.hasPlayer(current => {
					return (
						player.inRange(current) &&
						player.countCards("he", card => {
							return get.color(card) === color;
						}) >= Math.max(1, Math.abs(player.getHp() - current.getHp()))
					);
				});
			} else {
				if (_status.currentPhase === player || !player.storage.sbzhenliang) {
					return false;
				}
				return get.type2(event.card) === get.type2(cards[0]);
			}
		},
		selectCard: [1, Infinity],
		complexSelect: true,
		complexCard: true,
		filterTarget(card, player, target) {
			return player.inRange(target) && ui.selected.cards.length === Math.max(1, Math.abs(player.getHp() - target.getHp()));
		},
		prompt: "弃置与攻击范围内的一名角色体力值之差张与“任”颜色相同的牌（至少一张），对其造成1点伤害",
		subSkill: { used: { charlotte: true } },
	},
};

export const translate = {
	sb_yl_luzhi: "谋卢植",
	sb_yl_luzhi_prefix: "谋",
	sbmingren: "明任",
	sbmingren_info: "锁定技，游戏开始时或者“任”牌进入弃牌堆后，你摸两张牌，然后将一张手牌扣置于一名角色的武将牌上，称为“任”。",
	sbweiliu: "卫旒",
	sbweiliu_info: "每轮每项限一次，有“任”的角色回合开始时，你可以选择一项执行：1.弃置X张与“任”颜色相同的牌，对一名角色造成1点伤害；2.从牌堆获得X张与“任”颜色相同的牌。（X为你本局游戏“明任”的发动次数）该角色的回合结束时，若其本回合达成了你未执行的一项，你将其“任”置入弃牌堆。",
	old_sbmingren: "明任",
	old_sbmingren_info: "①游戏开始时，你摸三张牌，然后将一张手牌置于你的武将牌上，称为“任”。②结束阶段，你可以用一张手牌替换“任”。",
	sbzhenliang: "贞良",
	sbzhenliang_info: "转换技，阳：出牌阶段限一次，你可以弃置X张与“任”颜色相同的牌并对攻击范围内的一名角色造成1点伤害（X为你与其体力值之差且X至少为1）。阴：你的回合外，一名角色使用或打出牌结算完成后，若此牌与“任”类别相同，则你可以令至多两名角色各摸两张牌。",
	"#sbmingren1": "老夫蒙国重恩，敢不捐躯以报！",
	"#sbmingren2": "父不爱无益之子，君不蓄无用之臣！",
	"#sbzhenliang1": "汉室艰祸繁兴，老夫岂忍宸极失御！",
	"#sbzhenliang2": "犹思中兴之美，尚怀来苏之望！",
	"#sb_yl_luzhi:die": "历数有尽，天命有归……",
};

export const dynamicTranslate = {
	sbzhenliang(player) {
		const bool = player.storage.sbzhenliang;
		let yang = "出牌阶段限一次，你可以弃置X张与“任”颜色相同的牌并对攻击范围内的一名角色造成1点伤害（X为你与其体力值之差且X至少为1）",
			yin = "你的回合外，一名角色使用或打出牌结算完成后，若此牌与“任”类别相同，则你可以令至多两名角色各摸两张牌";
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
	sb_yl_luzhi: "国之桢干",
};

export const rank = "c";

export const rarity = "junk";
