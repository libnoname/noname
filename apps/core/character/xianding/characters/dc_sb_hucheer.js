import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_sb_hucheer: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["dcsbkongwu"],
	},
};

export const skill = {
	//这是俺拾嘞（谋胡车儿）
	dcsbkongwu: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return player !== target && target.hasCards("h");
		},
		check(card) {
			return 6 - get.value(card);
		},
		async content(event, trigger, player) {
			const { target } = event;
			const result = await player
				.choosePlayerCard({
					prompt: "孔武：请选择要展示的牌",
					target,
					position: "h",
					forced: true,
				})
				.forResult();
			const { cards } = result;
			if (cards?.length) {
				await player.showCards(cards, `${get.translation(player)}对${get.translation(target)}发动了〖孔武〗`);
				const [card] = cards;
				await target.modedDiscard({ cards: target.getCards("h", { suit: get.suit(card) }) });
				let num = target.countCards("he", cardx => get.type2(card) === get.type2(cardx));
				let isDamaged = false;
				if (num) {
					const vcard = get.autoViewAs({ name: "sha", isCard: true });
					while (num > 0) {
						num--;
						if (player.canUse(vcard, target, false, false)) {
							const next = player.useCard({ card: vcard, targets: [target], addCount: false });
							await next;
							if (target.hasHistory("damage", evt => evt.card === next.card)) {
								isDamaged = true;
							}
						} else {
							break;
						}
					}
				}
				if (!isDamaged) {
					await player.drawTo(player.maxHp);
				}
				player.when({ global: "phaseAnyEnd" }).then(async (event, trigger, player) => {
					if (target.isIn() && target.hp <= player.hp && target.countCards("h") <= player.countCards("h")) {
						player.line(target, "green");
						target.addTempSkill("dcsbkongwu_effect", { player: "phaseAfter" });
					}
				});
			}
		},
		subSkill: {
			effect: {
				trigger: {
					player: ["phaseDrawBegin", "phaseBegin", "equipAfter"],
				},
				direct: true,
				forced: true,
				charlotte: true,
				filter(event, player) {
					if (event.name === "phaseDraw") {
						return !event.numFixed;
					}
					return true;
				},
				async content(event, trigger, player) {
					if (trigger.name === "phaseDraw") {
						trigger.num--;
						player.logSkill(event.name);
					} else {
						player.disableSkill(event.name, get.skillsFromEquips(player.getCards("e")));
					}
				},
				onremove(player, skill) {
					player.enableSkill(skill);
				},
				mark: true,
				marktext: "※",
				intro: {
					content: "摸牌阶段少摸一张牌，装备牌失效",
				},
				mod: {
					attackRangeBase(player, num) {
						if (player !== _status.currentPhase) {
							return;
						}
						return 1;
					},
					globalFrom(from, to, distance) {
						if (from !== _status.currentPhase) {
							return;
						}
						let num = 0;
						for (const i of from.getVCards("e")) {
							const info = get.info(i).distance;
							if (!info) {
								continue;
							}
							if (info.globalFrom) {
								num += info.globalFrom;
							}
						}
						return distance - num;
					},
					globalTo(from, to, distance) {
						if (to !== _status.currentPhase) {
							return;
						}
						let num = 0;
						for (const i of to.getVCards("e")) {
							const info = get.info(i).distance;
							if (!info) {
								continue;
							}
							if (info.globalTo) {
								num += info.globalTo;
							}
							if (info.attackTo) {
								num += info.attackTo;
							}
						}
						return distance - num;
					},
				},
			},
		},
		ai: {
			order: 5,
			result: {
				target(player, target) {
					return -target.countCards("h");
				},
			},
		},
	},
	old_dcsbkongwu: {
		audio: "dcsbkongwu",
		enable: "phaseUse",
		usable: 1,
		filterCard: true,
		selectCard() {
			const player = get.player();
			return [1, player.maxHp];
		},
		position: "he",
		zhuanhuanji: true,
		marktext: "☯",
		mark: true,
		intro: {
			content(storage, player) {
				return `出牌阶段限一次，你可以弃置至多体力上限张牌并选择一名其他角色，${storage ? "视为对其使用等量张【杀】。" : "弃置其等量张牌。"}若此阶段结束时其手牌数和体力值均不大于你，其下回合摸牌阶段少摸一张牌且装备技能失效。`;
			},
		},
		filterTarget: lib.filter.notMe,
		allowChooseAll: true,
		async content(event, trigger, player) {
			const target = event.target;
			player.changeZhuanhuanji(event.name);
			if (player.storage.old_dcsbkongwu) {
				const num = Math.min(event.cards.length, target.countCards("he"));
				if (num > 0) {
					await player.discardPlayerCard("he", target, true, num, "allowChooseAll");
				}
			} else {
				let used = 0;
				const card = { name: "sha", isCard: true };
				while (used < event.cards.length && target.isIn() && player.canUse(card, target, false)) {
					used++;
					await player.useCard(card, target, false);
				}
			}
			player.when("phaseUseEnd").step(async (event, trigger, player) => {
				if (target.isIn() && target.hp <= player.hp && target.countCards("h") <= player.countCards("h")) {
					player.line(target, "green");
					target.addTempSkill("old_dcsbkongwu_effect", { player: "phaseEnd" });
				}
			});
		},
		//这里需要写ai，但是地方太小我写不下
		check(card) {
			return 4 - get.value(card);
		},
		ai: {
			order: 5,
			result: {
				target: -1,
			},
		},
		getSkills(player) {
			return player.getCards("e").reduce((list, card) => {
				const info = get.info(card);
				if (info && info.skills) {
					return list.addArray(info.skills);
				}
				return list;
			}, []);
		},
		subSkill: {
			effect: {
				trigger: {
					player: ["phaseDrawBegin", "phaseBegin", "equipAfter"],
				},
				direct: true,
				forced: true,
				charlotte: true,
				filter(event, player) {
					if (event.name === "phaseDraw") {
						return !event.numFixed;
					}
					return true;
				},
				async content(event, trigger, player) {
					if (trigger.name === "phaseDraw") {
						trigger.num--;
						player.logSkill(event.name);
					} else {
						player.disableSkill(event.name, lib.skill.old_dcsbkongwu.getSkills(player));
					}
				},
				onremove(player, skill) {
					player.enableSkill(skill);
				},
				mark: true,
				marktext: "※",
				intro: {
					content: "摸牌阶段少摸一张牌，装备牌失效",
				},
				mod: {
					attackRangeBase(player, num) {
						if (player !== _status.currentPhase) {
							return;
						}
						return 1;
					},
					globalFrom(from, to, distance) {
						if (from !== _status.currentPhase) {
							return;
						}
						let num = 0;
						for (const i of from.getVCards("e")) {
							const info = get.info(i).distance;
							if (!info) {
								continue;
							}
							if (info.globalFrom) {
								num += info.globalFrom;
							}
						}
						return distance - num;
					},
					globalTo(from, to, distance) {
						if (to !== _status.currentPhase) {
							return;
						}
						let num = 0;
						for (const i of to.getVCards("e")) {
							const info = get.info(i).distance;
							if (!info) {
								continue;
							}
							if (info.globalTo) {
								num += info.globalTo;
							}
							if (info.attackTo) {
								num += info.attackTo;
							}
						}
						return distance - num;
					},
				},
			},
		},
	},
};

export const translate = {
	dc_sb_hucheer: "新杀谋胡车儿",
	dc_sb_hucheer_prefix: "新杀谋",
	dcsbkongwu: "孔武",
	dcsbkongwu_info: "出牌阶段限一次，你可以选择一名其他角色并展示其一张手牌。该角色弃置手牌中所有与此牌花色相同的牌，然后你视为对其使用X张【杀】 （X为该角色手牌和装备区里与此牌类别相同的牌数）。若其没有因此受到伤害，你将手牌摸至体力上限。此阶段结束时，若其手牌数和体力值均小于等于你，其装备区里的牌失效至其下回合结束且下回合摸牌阶段摸牌数减一。",
	old_dcsbkongwu: "孔武",
	old_dcsbkongwu_info: "转换技，出牌阶段限一次，你可以弃置至多体力上限张牌，选择一名其他角色：阳，弃置其至多等量张牌；阴，视为对其使用等量张【杀】。此阶段结束时，若其手牌数和体力值均不大于你，其下回合摸牌阶段摸牌数-1且装备区里的所有牌失效。",
	"#dcsbkongwu1": "莫说兵器，取汝首级也易如反掌。",
	"#dcsbkongwu2": "臂有千斤力，何惧万人敌。",
	"#dc_sb_hucheer:die": "典……典将军，您还没睡啊。",
};

export const dynamicTranslate = {
	old_dcsbkongwu(player) {
		const bool = player.storage.old_dcsbkongwu;
		let yang = "弃置其至多等量张牌",
			yin = "视为对其使用等量张【杀】";
		if (bool) {
			yin = `<span class='bluetext'>${yin}</span>`;
		} else {
			yang = `<span class='firetext'>${yang}</span>`;
		}
		let start = "转换技，出牌阶段限一次，你可以弃置至多体力上限张牌，选择一名其他角色：",
			end = "。此阶段结束时，若其手牌数和体力值均不大于你，其下回合摸牌阶段摸牌数-1且装备区里的所有牌失效。";
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
};

export const characterTitle = {
	dc_sb_hucheer: "有力逮戟",
};

export const rank = "c";

export const rarity = "junk";
