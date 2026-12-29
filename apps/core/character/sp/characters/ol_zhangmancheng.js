import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_zhangmancheng: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["olkuangxin", "olleishi"],
	},
};

export const skill = {
	//OL张曼成
	olkuangxin: {
		init(player) {
			player.addSkill("olkuangxin_record");
		},
		onremove(player) {
			player.removeSkill("olkuangxin_record");
		},
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		forced: true,
		async content(event, trigger, player) {
			const list = [];
			for (let i = 1; i <= player.hp; i++) {
				list.add(i);
			}
			const result = await player
				.chooseControl(list)
				.set("prompt", "###狂信###你失去任意点体力，摸等量的牌并展示已损失体力值+1张手牌。")
				.set("ai", () => {
					if (get.player().hp < 3) {
						return 0;
					}
					return get.player().hp - 2;
				})
				.forResult();
			if (!result?.control) {
				return;
			}
			await player.loseHp(result.control);
			await player.draw(result.control);
			const num = player.getDamagedHp() + 1;
			const resultx = await player
				.chooseCard(`狂信：展示${num}张手牌`, "h", num, true)
				.set("ai", card => get.player().getUseValue(card))
				.forResult();
			if (!resultx?.cards?.length) {
				return;
			}
			await player.showCards(resultx.cards, `${get.translation(player)}发动了【狂信】`);
			player.setMark(event.name, resultx.cards.length, false);
		},
		intro: {
			content: "上次展示了#张牌",
		},
		group: ["olkuangxin_recover"],
		subSkill: {
			record: {
				trigger: { player: ["phaseZhunbeiAfter", "phaseBefore", "enterGame"] },
				lastDo: true,
				charlotte: true,
				forced: true,
				popup: false,
				forceDie: true,
				filter(event, player) {
					return event.name != "phase" || game.phaseNumber == 0;
				},
				async content(event, trigger, player) {
					_status.olkuangxin ??= {};
					_status.olkuangxin[player.playerid] = player.hp;
				},
			},
			recover: {
				audio: "olkuangxin",
				trigger: { player: "phaseJieshuBegin" },
				filter(event, player) {
					const number = _status.olkuangxin?.[player.playerid];
					return typeof number === "number" && number !== player.hp;
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					const num = _status.olkuangxin[player.playerid] - player.hp;
					await player[num > 0 ? "recover" : "loseHp"](Math.abs(num));
				},
			},
		},
	},
	olleishi: {
		audio: 2,
		trigger: { player: "useCardAfter" },
		filter(event, player) {
			return (
				player.isPhaseUsing() &&
				player.countMark("olleishi_used") < player.countMark("olkuangxin") &&
				player.hasHistory("lose", evt => {
					const evtx = evt.relatedEvent || evt.getParent();
					if (evtx != event) {
						return false;
					}
					return Object.values(evt.gaintag_map).flat().includes("olleishi");
				})
			);
		},
		async content(event, trigger, player) {
			player.addTempSkill(event.name + "_used", ["phaseUseAfter", "phaseChange"]);
			player.addMark(event.name + "_used", 1, false);
			const result = await player
				.judge()
				.set("callback", () => {
					const player = get.event().getParent(2).player,
						card = get.event().judgeResult.card;
					if (get.position(card, true) == "o") {
						player.gain(card, "gain2");
					}
				})
				.forResult();
			if (result.suit == get.suit(trigger.card)) {
				const resultx = await player
					.chooseTarget(`雷噬：对一名角色造成1点雷电伤害`, true)
					.set("ai", target => get.damageEffect(target, get.player(), get.player(), "thunder"))
					.forResult();
				if (!resultx?.targets?.length) {
					return;
				}
				const target = resultx.targets[0];
				player.line(target, "thunder");
				await target.damage("nocard", "thunder");
			} else {
				const resultx = await player
					.chooseCard(`雷噬：展示一张手牌，本回合下次判定时，若此牌在你的手牌区内，将此牌作为判定牌。`, "h", true)
					.set("ai", card => 6 - get.value(card))
					.forResult();
				if (!resultx?.cards?.length) {
					return;
				}
				const skill = event.name + "_judge";
				player.addGaintag(resultx.cards, skill);
				player.addTempSkill(skill);
				await player.showCards(resultx.cards, `${get.translation(player)}发动【雷噬】展示的牌`);
			}
		},
		group: ["olleishi_mark"],
		ai: {
			combo: "olkuangxin",
		},
		subSkill: {
			judge: {
				audio: "olleishi",
				onremove(player, skill) {
					player.removeGaintag(skill);
				},
				trigger: {
					player: "judgeBefore",
				},
				forced: true,
				popup: false,
				charlotte: true,
				filter(event, player) {
					return !event.directresult && player.countCards("h", card => card.hasGaintag("olleishi_judge"));
				},
				async content(event, trigger, player) {
					const cards = player.getCards("h", card => card.hasGaintag(event.name));
					if (!cards.length) {
						return;
					}
					let result;
					if (cards.length == 1) {
						result = { cards: cards };
					} else {
						result = await player
							.chooseCard(`雷噬：请选择一张牌作为判定牌`, "h", true, (card, player) => {
								return card.hasGaintag(get.event().getParent().name);
							})
							.set("ai", card => -get.value(card))
							.forResult();
					}
					if (!result?.cards?.length) {
						return;
					}
					player.$throw(result.cards);
					trigger.directresult = result.cards[0];
				},
			},
			used: {
				charlotte: true,
				onremove: true,
			},
			mark: {
				trigger: {
					global: "showCardsEnd",
				},
				forced: true,
				charlotte: true,
				popup: false,
				firstDo: true,
				filter(event, player) {
					return event.cards.some(i => get.owner(i) == player);
				},
				async content(event, trigger, player) {
					game.broadcastAll(
						cards => {
							cards.forEach(card => card.addGaintag("olleishi"));
						},
						trigger.cards.filter(i => get.owner(i) === player)
					);
					player.when({ global: "phaseAfter" }).step(async () => {
						player.removeGaintag("olleishi");
					});
				},
			},
		},
	},
};

export const translate = {
	ol_zhangmancheng: "OL张曼成",
	ol_zhangmancheng_prefix: "OL",
	olkuangxin: "狂信",
	olkuangxin_info: "锁定技，出牌阶段开始时，你失去任意点体力，摸等量的牌并展示已损失体力值+1张手牌。结束阶段，你调整体力值与上个准备阶段结束后相同。",
	olleishi: "雷噬",
	olleishi_judge: "雷噬·判",
	olleishi_info: `出牌阶段限X次（X为你上次发动${get.poptip("olkuangxin")}展示牌的数量），你使用本回合展示过的牌结算完成后，可进行一次判定并获得判定牌，若判定结果与使用牌的花色：相同，你对一名角色造成1点雷电伤害；不同，你展示一张牌，本回合下次判定时，若此牌在你的手牌区内，将此牌作为判定牌。`,
	"#olkuangxin1": "汉庭之上，皆为窃天之贼！",
	"#olkuangxin2": "黄天之下，再无饥寒之祸。",
	"#olleishi1": "雷芒裂苍穹，群山已撼，试问谁能挡！",
	"#olleishi2": "天公降怒，雷光闪处，万物皆夷灭！",
	"#ol_zhangmancheng:die": "逡巡不前者，杀！",
};

export const characterTitle = {
	ol_zhangmancheng: "蚁萃宛洛",
};

export const rank = "bp";

export const rarity = "rare";
