import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dukui: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["dcfanyin", "dcpeiqi"],
	},
};

export const skill = {
	//杜夔
	dcfanyin: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			return ui.cardPile.childNodes.length > 0;
		},
		frequent: true,
		async content(event, trigger, player) {
			while (true) {
				let card = false;
				if (typeof event.numx !== "number") {
					let num = false;
					for (let i = 0; i < ui.cardPile.childNodes.length; i++) {
						const cardx = ui.cardPile.childNodes[i];
						const numc = get.number(cardx, false);
						if (!num || numc < num) {
							num = numc;
							card = cardx;
							if (num === 1) {
								break;
							}
						}
					}
					event.numx = num;
				} else {
					card = get.cardPile2(card => {
						return get.number(card, false) === event.numx;
					});
					if (!card) {
						let closestNum;
						for (let i = event.numx + 1; i <= 13; i++) {
							card = get.cardPile2(card => {
								return get.number(card, false) === i;
							});
							if (card) {
								closestNum = i;
								break;
							}
						}
						if (closestNum) {
							event.numx = closestNum;
						}
					}
				}
				if (!card) {
					return;
				}
				event.card = card;
				await game.cardsGotoOrdering(card);
				await player.showCards(card, `${get.translation(player)}发动了【泛音】`);
				const result = !player.hasUseTarget(card, false)
					? { index: 1 }
					: await player
							.chooseControl()
							.set("choiceList", [`使用${get.translation(card)}（无距离限制）`, "令本回合使用的下一张牌可以多选择一个目标（有距离限制）"])
							.set("ai", () => {
								const player = get.player();
								const { card } = get.event().getParent();
								if (player.hasValueTarget(card, false)) {
									return 0;
								}
								return 1;
							})
							.forResult();
				if (typeof result?.index === "number") {
					if (result.index === 0) {
						const cardx = get.autoViewAs(card);
						await player.chooseUseTarget(cardx, [card], true, false, "nodistance");
					} else {
						player.addTempSkill(`${event.name}_effect`);
						player.addMark(`${event.name}_effect`, 1, false);
					}
					event.numx *= 2;
					if (event.numx > 13) {
						break;
					}
				} else {
					break;
				}
			}
		},
		subSkill: {
			effect: {
				audio: "dcfanyin",
				trigger: { player: "useCard2" },
				charlotte: true,
				onremove: true,
				filter(event, player) {
					return ["basic", "trick"].includes(get.type(event.card, null, false));
				},
				async cost(event, trigger, player) {
					const num = player.countMark(event.skill);
					player.removeSkill(event.skill);
					let goon = false;
					const info = get.info(trigger.card);
					if (info.allowMultiple === false) {
						return;
					}
					if (trigger.targets && !info.multitarget) {
						if (
							game.hasPlayer(current => {
								return !trigger.targets.includes(current) && lib.filter.targetEnabled2(trigger.card, player, current) && lib.filter.targetInRange(trigger.card, player, current);
							})
						) {
							goon = true;
						}
					}
					if (!goon) {
						return;
					}
					event.result = await player
						.chooseTarget(get.prompt(event.skill), `为${get.translation(trigger.card)}增加至多${get.cnNumber(num)}个目标`, [1, num], (card, player, target) => {
							const evt = get.event().getTrigger();
							return !evt.targets.includes(target) && lib.filter.targetEnabled2(evt.card, player, target) && lib.filter.targetInRange(evt.card, player, target);
						})
						.set("ai", target => {
							return get.effect(target, get.event().getTrigger().card, get.player());
						})
						.forResult();
				},
				async content(event, trigger, player) {
					if (!event.isMine() && !event.isOnline()) {
						await game.delayx();
					}
					game.log(event.targets, "也成为了", trigger.card, "的目标");
					trigger.targets.addArray(event.targets);
				},
				intro: { content: "使用下一张牌选择目标后，可以增加#个目标" },
			},
		},
	},
	dcpeiqi: {
		audio: 2,
		trigger: { player: "damageEnd" },
		filter(event, player) {
			return player.canMoveCard();
		},
		check(event, player) {
			return player.canMoveCard(true);
		},
		async content(event, trigger, player) {
			const result = await player.moveCard({ forced: true }).forResult();
			if (!result.bool || !player.canMoveCard()) {
				return;
			}
			const players = game.filterPlayer();
			const allInRange = players.every((current, index) => players.slice(index + 1).every(target => current.inRange(target) && current.inRangeOf(target)));
			if (allInRange) {
				await player.moveCard();
			}
		},
	},
};

export const translate = {
	dukui: "杜夔",
	dcfanyin: "泛音",
	dcfanyin_info: "出牌阶段开始时，你可以亮出牌堆中点数最小的一张牌A。然后你选择一项，并可以亮出一张点数为X的牌B（X为牌A点数的二倍，若牌B不存在，则牌B改为点数最不小于X的牌）且重复此流程：⒈使用此牌B（无距离限制）；⒉你于本回合内使用的下一张基本牌或普通锦囊牌选择目标后，可以增加一个目标（有距离限制）。",
	dcpeiqi: "配器",
	dcpeiqi_info: "当你受到伤害后，你可以移动场上的一张牌。然后若场上所有角色均在彼此的攻击范围内，则你可以再移动场上的一张牌。",
	"#dcfanyin1": "此音可协，此律可振。",
	"#dcfanyin2": "玄妙殊巧，可谓绝技。",
	"#dcpeiqi1": "声依永，律和声。",
	"#dcpeiqi2": "音律不协，不可用也。",
	"#dukui:die": "此钟不堪用，再铸！",
};

export const characterTitle = {
	dukui: "律吕调阳",
};

export const characterIntro = {
	dukui: "杜夔，字公良，河南人，擅长音律，聪明过人。管弦等各种乐器，他无所不能。他长期总管歌舞音乐，精心研究，继承复兴了前代古乐，并有所创新。仕于曹操、曹丕之世，以通晓音乐称于世。早年任雅乐郎，汉中平五年（188年），因病离职。州郡的司徒以礼相请，他因时世混乱而奔荆州。荆州牧刘表的儿子刘琮投降曹操后，曹操以杜夔为军谋祭酒 ，参与太乐署之事，令他创制雅乐。魏文帝曹丕黄初年间，任太乐令、协律都尉。",
};

export const rank = "c";

export const rarity = "rare";
