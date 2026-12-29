import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mb_chengyu: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["mbshefu", "mbbenyu"],
		dieAudios: ["chengyu"],
	},
};

export const skill = {
	//程昱
	mbshefu: {
		audio: "shefu",
		onremove(player, skill) {
			delete player.storage[skill];
			const cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile({ cards });
			}
		},
		intro: {
			content: "cards",
			mark(dialog, storage = [], player) {
				const cards = storage.map(arr => arr[1]);
				const names = storage.map(arr => arr[0]);
				if (cards.length) {
					if (player.isUnderControl(true)) {
						dialog.addAuto(cards);
						const { buttons } = dialog;
						buttons.forEach((button, index) => ui.create.cardTempName(get.autoViewAs({ name: names[index] }), button));
					} else {
						return "共有" + get.cnNumber(cards.length) + "张“伏兵”";
					}
				}
			},
		},
		trigger: { player: "phaseJieshuBegin" },
		getList(player, exclude) {
			return get.inpileVCardList(info => {
				if (!["basic", "trick", "delay"].includes(info[0]) || (exclude && exclude == info[2])) {
					return false;
				}
				if (info[2] == "sha" && info[3]) {
					return false;
				}
				return !player.getStorage("mbshefu").some(arr => arr[0] == info[2]);
			});
		},
		filter(event, player) {
			return get.info("mbshefu").getList(player).length > 0 && player.hasCards("he");
		},
		async cost(event, trigger, player) {
			const result = await player
				.chooseButton({
					createDialog: [get.prompt2(event.skill), [get.info(event.skill).getList(player), "vcard"]],
					ai(button) {
						const { rand } = get.event();
						switch (button.link[2]) {
							case "sha":
								return 5 + rand[1];
							case "tao":
								return 4 + rand[2];
							case "shan":
								return 4.5 + rand[4];
							case "wuzhong":
								return 4 + rand[5];
							case "shunshou":
								return 3 + rand[6];
							case "nanman":
								return 2 + rand[7];
							case "wanjian":
								return 2 + rand[8];
							default:
								return rand[0];
						}
					},
				})
				.set("rand", [Math.random(), Math.random(), Math.random(), Math.random(), Math.random(), Math.random(), Math.random(), Math.random()])
				.forResult();
			if (result?.bool && result.links?.length) {
				const {
					links: [link],
				} = result;
				event.result = {
					bool: true,
					cost_data: link[2],
				};
			}
		},
		async content(event, trigger, player) {
			const { cost_data: name } = event;
			if (!player.hasCards("he")) {
				return;
			}
			const result = await player.chooseCard({ position: "he", prompt: "设伏：选择一张牌作为“伏兵”", forced: true }).forResult();
			const { cards } = result;
			if (cards?.length) {
				await player.addToExpansion({ cards, source: player, animate: "give", gaintag: [event.name] });
				if (player.getExpansions(event.name).includes(cards[0])) {
					player.markAuto(event.name, [[name, cards[0]]]);
				}
			}
		},
		group: "mbshefu_exclude",
		subSkill: {
			exclude: {
				audio: "shefu",
				trigger: { global: "useCard" },
				filter(event, player) {
					if (_status.currentPhase == player || event.player == player || event.all_excluded) {
						return false;
					}
					return player.getStorage("mbshefu").some(arr => arr[0] == get.name(event.card));
				},
				logTarget: "player",
				prompt2(event, player) {
					return `移去“伏兵”令其${event.targets?.length ? `对${get.translation(event.targets)}` : ""}使用的${get.translation(event.card)}无效并摸一张牌`;
				},
				check(event, player) {
					const { card, player: target, targets } = event;
					const name = get.name(card);
					let effect = 0;
					if (name == "wuxie" || name == "shan") {
						if (get.attitude(player, target) < -1) {
							effect = -1;
						}
					} else if (targets?.length) {
						for (let i = 0; i < targets.length; i++) {
							effect += get.effect(targets[i], card, target, player);
						}
					}
					if (effect < 0) {
						if (name == "sha") {
							if (targets[0] == player) {
								return !player.countCards("h", "shan");
							} else {
								return targets[0].hp == 1 || (targets[0].countCards("h") <= 2 && targets[0].hp <= 2);
							}
						} else {
							return true;
						}
					}
					return false;
				},
				async content(event, trigger, player) {
					const { card } = trigger;
					const {
						targets: [target],
					} = event;
					const name = get.name(card);
					const skill = "mbshefu";
					/**@type {[string, Card][]} */
					const storage = player.getStorage(skill);
					const index = storage.findIndex(arr => arr[0] == name);
					if (index !== -1) {
						const list = storage[index].slice();
						storage.splice(index, 1);
						player.setStorage(skill, storage, true);
						await player.loseToDiscardpile({ cards: [list[1]] });
						game.log(card, "被无效了");
						trigger.targets.length = 0;
						trigger.all_excluded = true;
						await player.draw();
					}
				},
			},
		},
	},
	mbbenyu: {
		audio: "benyu",
		trigger: { player: "damageEnd" },
		filter(event, player) {
			if (!event.source?.isIn()) {
				return false;
			}
			const nh1 = player.countCards("h");
			const nh2 = event.source.countCards("h");
			return nh1 < nh2 || (nh1 > nh2 && player.countDiscardableCards(player, "h") > nh2);
		},
		logTarget: "source",
		async cost(event, trigger, player) {
			const num1 = player.countCards("h");
			const num2 = trigger.source.countCards("h");
			if (num1 > num2) {
				event.result = await player
					.chooseToDiscard({
						prompt: get.prompt(event.skill, trigger.source),
						prompt2: `你可以弃置至少${get.cnNumber(num2 + 1)}张手牌并对其造成1点伤害`,
						selectCard: [num2 + 1, Infinity],
						position: "h",
						allowChooseAll: true,
						chooseonly: true,
						ai(card) {
							const trigger = get.event().getTrigger();
							const { player, num } = get.event();
							if (ui.selected.cards.length >= num) {
								return -1;
							}
							if (get.damageEffect(trigger.source, player, player) > 0 && (get.value(card, player) < 0 || num <= 2)) {
								return 8 - get.value(card);
							}
							return -1;
						},
					})
					.set("num", num2 + 1)
					.forResult();
			} else {
				event.result = await player
					.chooseBool({
						prompt: get.prompt(event.skill, trigger.source),
						prompt2: `你可以摸${get.cnNumber(Math.min(5, num2 - num1))}张牌`,
					})
					.forResult();
			}
		},
		async content(event, trigger, player) {
			const num1 = player.countCards("h");
			const num2 = trigger.source.countCards("h");
			if (event.cards?.length) {
				await player.discard(event.cards);
				await trigger.source.damage();
			} else {
				await player.draw(Math.min(5, num2 - num1));
			}
		},
	},
};

export const translate = {
	mb_chengyu: "手杀程昱",
	mb_chengyu_prefix: "手杀",
	mbshefu: "设伏",
	mbshefu_info: "①结束阶段，你可以记录一个未被记录的非装备牌名并扣置一张牌，称为“伏兵”。②你的回合外，当其他角色使用牌时，你可以移去一张记录名称相同的“伏兵”，令此牌无效并摸一张牌。",
	mbbenyu: "贲育",
	mbbenyu_info: "当你受到伤害后，若你的手牌数：小于X，你可以将手牌摸至X张（至多摸五张）；大于X，你可以弃置至少X+1张手牌，对伤害来源造成1点伤害（X为伤害来源的手牌数）。",
};

export const characterTitle = {
	mb_chengyu: "泰山捧日",
};

export const rank = "bm";

export const rarity = "rare";
