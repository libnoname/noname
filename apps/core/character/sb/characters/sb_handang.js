import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sb_handang: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["sbgongqi", "sbjiefan"],
	},
};

export const skill = {
	//韩当
	sbgongqi: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		async cost(event, trigger, player) {
			event.result = await player
				.chooseToDiscard({
					prompt: get.prompt(event.skill),
					prompt2: "你可以弃置一张牌，令你本阶段使用牌时，其他角色只能使用或打出与你弃置的牌颜色相同的手牌进行响应。",
					position: "he",
					chooseonly: true,
				})
				.set("ai", card => {
					const ind = get.event().colors.indexOf(get.color(card)) + 1;
					if (ind <= 0) {
						return 0;
					}
					return 1.5 + 2 * ind - get.value(card);
				})
				.set(
					"colors",
					(() => {
						if (!player.countCards("hs", card => player.hasValueTarget(card))) {
							return [];
						}
						const colors = Object.keys(lib.color);
						const infos = colors.map(color => {
							return [
								color,
								game.filterPlayer().map(current => {
									const att = get.attitude(player, current);
									return current
										.getCards("hes", card => {
											if (get.color(card) !== color) {
												return false;
											}
											if (current.hasUseTarget(card, false, false)) {
												return false;
											}
											if (!lib.filter.cardEnabled(card, current, "forceEnable")) {
												return false;
											}
											return true;
										})
										.map(card => {
											return get.value(card) * (att > 0 ? -0.2 : 1);
										})
										.reduce((p, c) => p + c, 0);
								}),
							];
						});
						infos.sort((a, b) => {
							return a[1] - b[1];
						});
						return infos.map(info => info[0]);
					})()
				)
				.forResult();
		},
		locked: false,
		async content(event, trigger, player) {
			const { cards } = event;
			await player.discard({ cards });
			await game.delayx();
			player.addTempSkill("sbgongqi_effect", "phaseChange");
			player.markAuto("sbgongqi_effect", [get.color(cards[0], player)]);
			player.line(game.filterPlayer());
			await game.delayx();
		},
		updateBlocker(player) {
			const list = [];
			const storage = player.storage.sbgongqi_block;
			if (storage?.length) {
				list.addArray(...storage.map(i => i[1]));
			}
			player.storage.sbgongqi_blocker = list;
		},
		mod: {
			attackRange(player, num) {
				return num + 4;
			},
		},
		subSkill: {
			effect: {
				audio: "sbgongqi",
				trigger: {
					player: "useCard",
				},
				onremove: true,
				charlotte: true,
				forced: true,
				async content(event, trigger, player) {
					game.countPlayer(current => {
						if (current === player) {
							return;
						}
						current.addTempSkill("sbgongqi_block", "phaseChange");
						if (!current.storage.sbgongqi_block) {
							current.storage.sbgongqi_block = [];
						}
						current.storage.sbgongqi_block.push([trigger.card, player.getStorage("sbgongqi_effect")]);
						lib.skill.sbgongqi.updateBlocker(current);
					});
				},
				intro: {
					content: "所有其他角色只能使用或打出$的手牌响应你使用的牌",
				},
			},
			block: {
				trigger: {
					player: ["damageBefore", "damageCancelled", "damageZero"],
					target: ["shaMiss", "useCardToExcluded", "useCardToEnd"],
					global: ["useCardEnd"],
				},
				forced: true,
				firstDo: true,
				popup: false,
				charlotte: true,
				onremove: ["sbgongqi_block", "sbgongqi_blocker"],
				filter(event, player) {
					const evt = event.getParent("useCard", true, true);
					if (evt && evt.effectedCount < evt.effectCount) {
						return false;
					}
					if (!event.card || !player.storage.sbgongqi_block) {
						return false;
					}
					return player.getStorage("sbgongqi_block").some(info => {
						return info[0] === event.card;
					});
				},
				async content(event, trigger, player) {
					const storage = player.storage.sbgongqi_block;
					for (const item of storage.slice()) {
						if (item[0] === trigger.card) {
							storage.remove(item);
						}
					}
					if (!storage.length) {
						player.removeSkill("sbgongqi_block");
					} else {
						lib.skill.sbgongqi.updateBlocker(player);
					}
				},
				mod: {
					cardEnabled(card, player) {
						if (!player.storage.sbgongqi_blocker) {
							return;
						}
						const color = get.color(card);
						if (color === "none") {
							return;
						}
						const hs = player.getCards("h");
						const cards = [card];
						if (Array.isArray(card.cards)) {
							cards.addArray(card.cards);
						}
						if (cards.containsSome(...hs) && !player.storage.sbgongqi_blocker.includes(color)) {
							return false;
						}
					},
					cardRespondable(card, player) {
						if (!player.storage.sbgongqi_blocker) {
							return;
						}
						const color = get.color(card);
						if (color === "none") {
							return;
						}
						const hs = player.getCards("h");
						const cards = [card];
						if (Array.isArray(card.cards)) {
							cards.addArray(card.cards);
						}
						const evt = _status.event;
						if (evt.name === "chooseToRespond" && cards.containsSome(...hs) && !player.storage.sbgongqi_blocker.includes(color)) {
							return false;
						}
					},
				},
			},
		},
	},
	sbjiefan: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget: true,
		async content(event, trigger, player) {
			const { target } = event;
			const targets = game.filterPlayer(current => {
				return current.inRange(target);
			});
			const count = targets.length;
			if (!count) {
				target.chat("没人打得到我喔！");
				return;
			}
			const controls = ["选项一", "选项二", "背水！"];
			const { control } = await target
				.chooseControl({ controls })
				.set("choiceList", [`令所有攻击范围内含有你的角色依次弃置一张牌（${get.translation(targets)}）`, `你摸等同于攻击范围内含有你的角色数的牌（${get.cnNumber(count)}张牌）`, `背水！令${get.translation(player)}的〖解烦〗失效直到其杀死一名角色，然后你依次执行上述所有选项`])
				.set("ai", () => {
					return get.event().choice;
				})
				.set(
					"choice",
					(() => {
						const eff1 = targets
							.map(current => {
								let position = "h";
								if (!current.countCards("h")) {
									position += "e";
								}
								return get.effect(current, { name: "guohe_copy", position }, target, target);
							})
							.reduce((p, c) => p + c, 0);
						const eff2 = (get.effect(target, { name: "wuzhong" }, target) * count) / 2;
						if (
							game.hasPlayer(current => {
								const att1 = get.attitude(player, current);
								const att2 = get.attitude(target, current);
								if (att1 < 0 && att2 < 0) {
									return current.getHp() <= 1;
								}
								return false;
							}) &&
							eff1 > 15 &&
							eff2 > 0
						) {
							return "背水！";
						}
						if (eff1 > 3 * eff2) {
							return "选项一";
						}
						return "选项二";
					})()
				)
				.forResult();
			game.log(target, "选择了", `#g${control}`);
			if (control !== "选项二") {
				for (const current of targets) {
					target.line(current, "thunder");
					await current.chooseToDiscard({ prompt: "解烦：请弃置一张牌", position: "he", forced: true });
				}
			}
			if (control !== "选项一") {
				await target.draw(count);
			}
			if (control === "背水！") {
				player.tempBanSkill("sbjiefan", { source: "die" });
			}
		},
		ai: {
			order: 8,
			result: {
				target(player, target) {
					const targets = game.filterPlayer(current => {
						return current.inRange(target);
					});
					return Math.min(2, targets.length) / 2;
				},
			},
		},
	},
};

export const translate = {
	sb_handang: "谋韩当",
	sb_handang_prefix: "谋",
	sbgongqi: "弓骑",
	sbgongqi_info: "①出牌阶段开始时，你可以弃置一张牌，然后本阶段你获得如下效果：当你使用牌时，你令所有其他角色只能使用或打出与你弃置牌颜色相同的手牌响应此牌。②你的攻击范围+4。",
	sbjiefan: "解烦",
	sbjiefan_info: `出牌阶段限一次，你可以令一名角色选择一项：⒈令所有攻击范围内含有其的角色依次弃置一张牌；⒉其摸等同于攻击范围内含有其的角色数的牌；⒊${get.poptip("rule_beishui")}：此技能失效直到你杀死一名角色。`,
	"#sbgongqi1": "敌寇首级，且看吾一箭取之。",
	"#sbgongqi2": "末将尤善骑射，今示于主公一观。",
	"#sbjiefan1": "一箭可解之事，何使公忧烦至此。",
	"#sbjiefan2": "贼盛不畏惧，有吾解烦营。",
	"#sb_handang:die": "吾子难堪大用，主公，勿以重任相托……",
};

export const characterTitle = {
	sb_handang: "石城侯",
};

export const rank = "am";

export const rarity = "legend";
