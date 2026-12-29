import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	caobao: {
		sex: "male",
		group: "qun",
		hp: 4,
		maxHp: 5,
		skills: ["yanjiu", "poyin"],
	},
};

export const skill = {
	//曹豹
	yanjiu: {
		audio: 2,
		forced: true,
		trigger: { global: "roundEnd" },
		getNum(player) {
			return player.countRoundHistory("useCard", evt => evt.card.name == "jiu");
		},
		async content(event, trigger, player) {
			const num = get.info(event.name).getNum(player);
			if (num > 0) {
				await player.loseHp(num);
				if (game.hasPlayer(current => current != player)) {
					const result = await player
						.chooseTarget(lib.filter.notMe, "请选择一名其他角色，其下次受到【杀】的伤害+1", true)
						.set("ai", target => {
							const player = get.player();
							return -get.attitude(player, target);
						})
						.forResult();
					if (result?.bool) {
						const target = result.targets[0];
						player.line(target);
						target.addSkill(event.name + "_effect");
						target.addMark(event.name + "_effect", 1, false);
					}
				}
			} else {
				await player.recover();
			}
		},
		subSkill: {
			effect: {
				charlotte: true,
				onremove: true,
				trigger: { player: "damageBegin3" },
				filter(event, player) {
					return event.card?.name == "sha";
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					trigger.num += player.countMark(event.name);
					player.removeSkill(event.name);
				},
				intro: { content: "下次受到【杀】的伤害时，此伤害+#" },
			},
		},
	},
	poyin: {
		audio: 2,
		forced: true,
		trigger: { player: "phaseBegin" },
		async content(event, trigger, player) {
			let result = await player.draw({ num: player.maxHp }).forResult();
			if (get.itemtype(result?.cards) != "cards") {
				return;
			}
			const list = [player.getDamagedHp(), player.getHp()].sort((a, b) => a - b);
			const hs = player.getCards("h", card => result.cards.includes(card));
			if (hs.length <= list[1]) {
				result = { bool: true, cards: hs };
			} else {
				result = await player
					.chooseCard({
						prompt: `迫饮：选择其中${get.cnNumber(list[0])}张或${get.cnNumber(list[1])}张牌视为【酒】`,
						forced: true,
						position: "h",
						selectCard: list,
						filterCard(card, player) {
							return get.event().cards?.includes(card);
						},
						filterOk() {
							return get.event().list.includes(ui.selected.cards?.length);
						},
						ai(card) {
							const num = get.event().selectCard[0];
							if (num == 0) {
								if (player.getHp() >= 3) {
									return 0;
								}
								return 6 - get.value(card);
							} else {
								if (ui.selected.cards.length == get.event().selectCard[0]) {
									return 0;
								}
								return 6 - get.value(card);
							}
						},
					})
					.set("list", list)
					.set("cards", result.cards)
					.forResult();
			}
			if (result?.cards?.length) {
				player.addSkill(`${event.name}_jiu`);
				player.addGaintag(result.cards, `${event.name}_jiu`);
			}
		},
		group: "poyin_end",
		subSkill: {
			end: {
				audio: "poyin",
				trigger: { player: "phaseEnd" },
				forced: true,
				logTarget(event, player, name) {
					return game.filterPlayer(target => target.isMaxHandcard()).sortBySeat();
				},
				async content(event, trigger, player) {
					const { targets } = event;
					for (const target of targets.sortBySeat()) {
						if (!target.isIn()) {
							continue;
						}
						const reality = player.countCards("h", "jiu") > player.countCards("h", card => get.name(card) != "jiu");
						const result = await target
							.chooseBool({
								prompt: `迫饮：请猜测${get.translation(player)}手牌中的【酒】是否多于其余手牌`,
								choice: (() => {
									const view = target.hasSkillTag("viewHandcard", null, player, true);
									if (view) {
										return reality;
									}
									if (player == target) {
										return !reality;
									}
									return Math.random() > 0.5;
								})(),
							})
							.forResult();
						const bool = Boolean(result?.bool);
						if (bool == reality) {
							target.popup("猜测正确");
							game.log(target, "#g猜测正确");
							const card = get.cardPile2(card => get.name(card) == "sha");
							if (card) {
								await target.gain({ cards: [card], animate: "gain2" });
							}
						} else {
							target.popup("猜测错误");
							game.log(target, "#g猜测错误");
							const result = await player
								.chooseCard({
									prompt: `迫饮：你可以重铸任意张牌`,
									selectCard: [1, Infinity],
									filterCard: lib.filter.cardRecastable,
									allowChooseAll: true,
									position: "he",
									ai(card) {
										const player = get.player();
										if (player.hasSkill("yanjiu") && get.name(card) == "jiu") {
											return 8 - get.value(card);
										}
										return 6 - get.value(card);
									},
								})
								.forResult();
							if (result?.bool && result.cards?.length) {
								await player.recast(result.cards);
							}
						}
					}
				},
			},
			jiu: {
				charlotte: true,
				onremove(player, skill) {
					player.removeGaintag(skill);
				},
				mod: {
					cardname(card, player) {
						if (get.itemtype(card) == "card" && card.hasGaintag("poyin_jiu")) {
							return "jiu";
						}
					},
				},
			},
		},
	},
};

export const translate = {
	caobao: "曹豹",
	yanjiu: "厌酒",
	yanjiu_info: "锁定技，每轮结束时，若X为0，则你回复1点体力；否则你失去X点体力，然后令一名其他角色下次受到【杀】的伤害+1（X为你本轮使用的【酒】数量）。",
	poyin: "迫饮",
	poyin_info: "锁定技。①回合开始时，你摸体力上限张牌，然后令其中体力值或已损失体力值张牌视为【酒】。②回合结束时，手牌最多的角色猜测你手牌中的【酒】是否多于其余手牌，若其猜对，则其从牌堆中获得一张【杀】；否则你可以重铸任意张牌。",
	"#yanjiu1": "喝喝喝！就知道喝！",
	"#yanjiu2": "这入喉的酒，就是穿肠的药！",
	"#poyin1": "黑厮不讲情面！哪有不吃酒还要被罚的道理！",
	"#poyin2": "适才服了汤药，医嘱不可饮酒~",
	"#caobao:die": "俺不敢啦！俺不敢啦！",
};

export const characterTitle = {
	caobao: "杯盏游神",
};

export const characterIntro = {
	caobao: "曹豹（？—196年），东汉末年徐州牧陶谦部将，后转仕刘备，官至下邳相。<br>兴平元年（194年），曹操第二次东征徐州，曹豹与刘备在郯县以东迎击，被曹操击破。陶谦病逝后，刘备接任徐州牧，曹豹转投刘备，被任命为下邳相，负责镇守战略要地下邳。建安元年（196年），袁术攻打徐州，刘备率军迎战，留张飞守下邳。曹豹与张飞发生冲突，张飞欲杀曹豹。曹豹率众坚营自守，并派人联络吕布袭取下邳。据《英雄记》记载，曹豹在吕布抵达前已被张飞杀害，其部下许耽开城迎吕布入城，导致张飞败逃、刘备失去徐州根据地。<br>小说《三国演义》中，曹豹之女为吕布次妻。张飞设宴时曹豹因拒酒遭鞭打，怀恨在心，连夜写信引吕布袭取徐州，后在追击张飞时被刺死。",
};

export const rank = "bm";

export const rarity = "rare";
