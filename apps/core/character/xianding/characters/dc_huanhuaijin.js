import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_huanhuaijin: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["dclianyou", "dccili"],
	},
};

export const skill = {
	// 环怀瑾
	dclianyou: {
		audio: 2,
		trigger: { player: ["damageEnd", "phaseBegin"] },
		filter(event, player) {
			return !(player.getStorage("dclianyou").includes("recover") && player.getStorage("dclianyou").includes("equip") && player.getStorage("dclianyou").includes("draw"));
		},
		async cost(event, trigger, player) {
			const choiceList = [];
			const name = "dclianyou";
			if (!player.getStorage(name).includes("recover")) {
				if (game.hasPlayer(current => current.isDamaged())) {
					choiceList.push(["recover", "令一名角色回复1点体力"]);
				}
			}
			if (!player.getStorage(name).includes("equip")) {
				choiceList.push(["equip", "令一名角色随机使用两张装备牌"]);
			}
			if (!player.getStorage(name).includes("draw")) {
				choiceList.push(["draw", "摸三张牌并可以交给一名其他角色三张牌"]);
			}
			if (choiceList.length) {
				const result = await player
					.chooseButton({
						createDialog: [`${get.prompt("dclianyou")}选择一项`, [choiceList, "textbutton"]],
						selectButton: 1,
						ai(button) {
							if (button.link === "recover") {
								let max = 0;
								for (const current of game.filterPlayer()) {
									const num = current.getDamagedHp() * get.recoverEffect(current, player, player);
									if (num > max) {
										max = num;
									}
								}
								return max;
							}
							if (button.link === "draw") {
								return 3.95 + 0.1 * Math.random();
							}
							if (button.link === "equip") {
								return 4;
							}
							return 0;
						},
					})
					.set("choiceList", choiceList)
					.forResult();
				if (result.bool) {
					player.markAuto(name, result.links[0]);
					event.result = { bool: true, cost_data: { choice: result.links[0] } };
				}
			}
		},
		async content(event, trigger, player) {
			const { choice } = event.cost_data;
			if (choice === "recover") {
				const result = await player
					.chooseTarget({
						prompt: "怜幼：令一名角色回复1点体力",
						filterTarget(card, player, target) {
							return target.isDamaged();
						},
						forced: true,
						ai(target) {
							return target.getDamagedHp() * get.recoverEffect(target, player, player);
						},
					})
					.forResult();
				if (result.bool) {
					await result.targets[0].recover();
				}
			} else if (choice === "equip") {
				const result = await player
					.chooseTarget({
						prompt: "怜幼：选择一名角色，随机使用两张装备牌",
						forced: true,
						ai(target) {
							return get.attitude(get.player(), target);
						},
					})
					.forResult();
				if (result?.targets?.length) {
					const target = result.targets[0];
					for (let i = 1; i <= 2; i++) {
						const card = get.cardPile(card => get.type(card) === "equip" && target.canUse(card, target), undefined, "bottom");
						if (!card) {
							break;
						}
						await target.chooseUseTarget({
							card,
							forced: true,
							nopopup: true,
						});
					}
				}
			} else if (choice === "draw") {
				await player.draw(3);
				const result = await player
					.chooseCardTarget({
						filterTarget(card, player, target) {
							return lib.filter.notMe;
						},
						prompt: "怜幼：是否交给一名其他角色三张牌？",
						selectCard: 3,
						position: "he",
						ai1(card) {
							return 1 / Math.max(0.1, get.value(card));
						},
						ai2(target) {
							const player2 = get.player();
							return get.attitude(player2, target);
						},
					})
					.forResult();
				if (result?.cards?.length && result.targets?.length) {
					const {
						cards,
						targets: [target],
					} = result;
					player.line(target);
					await player.give(cards, target);
				}
			}
		},
		group: ["dclianyou_restore"],
		subSkill: {
			restore: {
				charlotte: true,
				forced: true,
				firstDo: true,
				popup: false,
				trigger: {
					global: "roundStart",
				},
				async content(event, trigger, player) {
					["recover", "equip", "draw"].forEach(index => player.unmarkAuto("dclianyou", index));
				},
			},
		},
	},
	dccili: {
		audio: 2,
		trigger: { global: "roundStart" },
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt(event.skill),
					prompt2: "记录一名角色的体力值，根据其用牌数对其执行不同效果",
					ai(target) {
						if (target.hasJudge("lebu")) {
							return -get.attitude(player, target) / 2;
						}
						return get.attitude(player, target);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			player.addSkill("dccili_mark");
			player.setStorage("dccili_mark", [target, target.getHp(), 0], true);
			player
				.when({ global: "phaseEnd" })
				.filter((event2, player2) => {
					return event2.player === target;
				})
				.then(async (event, trigger, player2) => {
					const record = player.getStorage("dccili_mark");
					player.removeSkill("dccili_mark");
					if (!record || record[0] !== target) {
						return;
					}
					const num = record[2];
					if (record[1] > 0) {
						const bool = get.attitude(player, target) > 0 ? true : false;
						if (num < record[1]) {
							const result = await player
								.chooseBool({
									prompt: `慈厉：是否令${get.translation(target)}随机弃置${get.cnNumber(record[1])}张牌？`,
									choice: !bool,
								})
								.forResult();
							if (!result.bool) {
								return;
							}
							const cards = target.getCards("he", card => lib.filter.cardDiscardable(card, player, "dccili")).randomGets(Math.min(record[1], 5));
							await target.discard(cards);
						} else {
							const result = await player
								.chooseBool({
									prompt: `慈厉：是否令${get.translation(target)}摸${get.cnNumber(record[1])}张牌？`,
									choice: bool,
								})
								.forResult();
							if (!result.bool) {
								return;
							}
							await target.draw(Math.min(record[1], 5));
						}
					}
					player.unmarkAuto("dccili_mark");
					player.removeSkill("dccili_mark");
				});
		},
		subSkill: {
			mark: {
				charlotte: true,
				mark: true,
				marktext: "慈",
				intro: {
					name: "慈厉",
					markcount: () => 0,
					content(storage, player) {
						if (!storage) {
							return;
						}
						const name = storage[0];
						const num = storage[1];
						const times = storage[2];
						return `${get.translation(name)}啊，下回合结束前用不到${num}张牌，要打皮鼓的哟<br>你已经用了${times}张牌`;
					},
				},
				direct: true,
				firstDo: true,
				trigger: { global: "useCard" },
				filter(event, player) {
					return event.player === player.getStorage("dccili_mark")[0];
				},
				async content(event, trigger, player) {
					const data = player.getStorage("dccili_mark");
					player.setStorage("dccili_mark", [data[0], data[1], data[2] + 1]);
				},
			},
		},
	},
};

export const translate = {
	dc_huanhuaijin: "环怀瑾",
	dclianyou: "怜幼",
	dclianyou_info: "每轮每项限一次，你的回合开始时或受到伤害后可选择一项：1.令一名角色回复1点体力；2.令一名角色随机使用牌堆或弃牌堆中两张装备牌；3.摸三张牌并可以交给一名其他角色三张牌。",
	dccili: "慈厉",
	dccili_info: "每轮开始时，你可记录一名角色的体力值。直到其下回合结束时，若其此期间使用的牌数小于/不小于记录值，你可以令其随机弃置/摸记录值张牌（至多五张）。",
	"#dclianyou1": "莫惊，莫啼，阿娘守着你~",
	"#dclianyou2": "我儿入怀，方觉天下皆安。",
	"#dccili1": "廊外风霜重，回堂再添衣。",
	"#dccili2": "温良恭俭让，勿忘之本心。",
	"#dc_huanhuaijin:die": "我儿仓舒何在？",
};

export const characterTitle = {
	dc_huanhuaijin: "慧心育麟",
};

export const rank = "am";

export const rarity = "epic";
