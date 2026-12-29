import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_lvfan: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["mbdiaodu", "mbdiancai", "spyanji"],
	},
};

export const skill = {
	//吕范
	spdiaodu: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt("spdiaodu"),
					prompt2: "令一名角色摸一张牌，然后移动其装备区内的一张牌",
					ai(target) {
						const player = _status.event.player;
						const att = get.attitude(player, target);
						if (att > 0) {
							if (target.hasCards("e", card => get.value(card, target) <= 0 && game.hasPlayer(current => current !== target && current.canEquip(card, false) && get.effect(current, card, player, player) > 0))) {
								return 2 * att;
							}
							if (!target.hasCards("e", card => game.hasPlayer(current => current !== target && current.canEquip(card)))) {
								return 1;
							}
							return 0;
						}
						if (att >= 0) {
							return 0;
						}
						if (target.hasCards("e", card => get.value(card, target) >= 4.5 && game.hasPlayer(current => current !== target && current.canEquip(card) && get.effect(current, card, player, player) > 0))) {
							return -att;
						}
						return 0;
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			event.target = target;
			await target.draw();
			const es = target.getCards("e", card => game.hasPlayer(current => current !== target && current.canEquip(card)));
			if (!es.length) {
				return;
			}
			let card;
			if (es.length === 1) {
				card = es[0];
			} else {
				const result = await player
					.chooseButton({
						createDialog: [`移动${get.translation(target)}的一张装备牌`, es],
						forced: true,
						ai(button) {
							const player = get.player();
							const evt = get.event().getParent();
							if (evt == null) {
								return 0;
							}
							const target = evt.target;
							const card = button.link;
							if (!game.hasPlayer(current => current !== target && current.canEquip(card) && get.effect(current, card, player, player) > 0)) {
								return 0;
							}
							return -get.value(card, target) * get.attitude(player, target);
						},
					})
					.forResult();
				if (!result?.bool || !result.links?.length) {
					return;
				}
				card = result.links[0];
			}
			const result = await player
				.chooseTarget({
					prompt: `选择${get.translation(card)}的移动目标`,
					filterTarget(card, player, target) {
						return target.canEquip(get.event().card);
					},
					forced: true,
					ai(target) {
						const evt = get.event();
						return get.effect(target, evt.card, evt.player, evt.player);
					},
				})
				.set("card", card)
				.forResult();
			if (!result?.bool || !result.targets?.length) {
				return;
			}
			const target2 = result.targets[0];
			target.line(target2);
			target.$give(card, target2);
			await game.delay(0.5);
			await target2.equip(card);
		},
	},
	spdiancai: {
		audio: 2,
		trigger: { global: "phaseJieshuBegin" },
		filter(event, player) {
			return player !== event.player && player.hasHistory("lose", evt => evt.hs && evt.hs.length > 0);
		},
		async cost(event, trigger, player) {
			let num = player
				.getHistory("lose", evt => evt.hs)
				.map(evt => evt.hs.length)
				.reduce((a, b) => a + b);
			num = Math.min(num, game.countPlayer());
			event.result = await player
				.chooseTarget({
					prompt: get.prompt("spdiancai"),
					prompt2: `令至多${get.cnNumber(num)}名角色各摸一张牌`,
					selectTarget: [1, num],
					ai(target) {
						const player = get.player();
						return get.attitude(player, target);
					},
				})
				.forResult();
			if (event.result.targets?.length) {
				event.result.targets.sortBySeat(trigger.player);
			}
		},
		async content(event, trigger, player) {
			const targets = event.targets;
			if (targets.length === 1) {
				await targets[0].draw();
				return;
			}
			await game.asyncDraw(targets);
			await game.delayx();
		},
	},
	mbdiaodu: {
		audio: "spdiaodu",
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return game.hasPlayer(target => target.hasCards("e", card => game.hasPlayer(current => current !== player && current !== target && current.canEquip(card))));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2("mbdiaodu"),
					filterTarget(card, player, target) {
						return target.hasCards("e", card => game.hasPlayer(current => current !== player && current !== target && current.canEquip(card)));
					},
					ai(target) {
						const player = get.player();
						const att = get.attitude(player, target);
						if (att > 0 && target.hasCard(card => get.value(card, target) <= 0 && game.hasPlayer(current => current !== player && current !== target && current.canEquip(card, false) && get.effect(current, card, player, player) > 0), "e")) {
							return 2 * att;
						}
						if (att < 0 && target.hasCard(card => get.value(card, target) >= 4.5 && game.hasPlayer(current => current !== player && current !== target && current.canEquip(card) && get.effect(current, card, player, player) > 0), "e")) {
							return -att;
						}
						return 0;
					},
				})
				.forResult();
		},
		logTarget: "targets",
		async content(event, trigger, player) {
			const target = event.targets[0];

			const es = target.getCards("e", card => game.hasPlayer(current => current !== target && current.canEquip(card)));
			const result =
				es.length === 1
					? { bool: true, links: es }
					: await player
							.chooseButton({
								createDialog: [`移动${get.translation(target)}的一张装备牌`, es],
								forced: true,
								ai(button) {
									const { player, target } = get.event();
									const card = button.link;
									if (game.hasPlayer(current => current !== player && current !== target && current.canEquip(card) && get.effect(current, card, player, player) > 0)) {
										return -get.value(card, target) * get.attitude(player, target);
									}
									return 0;
								},
							})
							.set("target", target)
							.forResult();
			if (!result?.bool || !result.links?.length) {
				return;
			}
			const card = result.links[0];

			const result2 = await player
				.chooseTarget({
					prompt: `请选择${get.translation(card)}的移动目标`,
					filterTarget(card, player, target) {
						const { card2 } = get.event();
						return target !== player && target.canEquip(card2);
					},
					forced: true,
					ai(target) {
						const { player, card } = get.event();
						return get.effect(target, card, player, player);
					},
				})
				.set("card", card)
				.forResult();
			if (!result2?.bool || !result2.targets?.length) {
				return;
			}
			const target2 = result2.targets[0];
			target.line(target2);
			target.$give(card, target2);
			await game.delay(0.5);
			await target2.equip(card);
			await target.draw();
		},
	},
	mbdiancai: {
		audio: "spdiancai",
		trigger: { global: "phaseUseEnd" },
		filter(event, player) {
			if (_status.currentPhase === player) {
				return false;
			}
			let num = 0;
			player.getHistory("lose", evt => {
				if (evt.cards2 && evt.getParent("phaseUse") === event) {
					num += evt.cards2.length;
				}
			});
			return num >= player.hp && player.countCards("h") < player.maxHp;
		},
		frequent: true,
		async content(event, trigger, player) {
			const num = player.maxHp - player.countCards("h");
			if (num > 0) {
				await player.draw(num);
			}
		},
	},
	spyanji: {
		audio: 3,
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			return ["zhengsu_leijin", "zhengsu_bianzhen", "zhengsu_mingzhi"].some(i => !player.hasSkill(i));
		},
		onremove: true,
		logAudio: () => 1,
		async cost(event, trigger, player) {
			const result = await player
				.chooseButton([get.prompt(event.skill), [["zhengsu_leijin", "zhengsu_bianzhen", "zhengsu_mingzhi"].filter(i => !player.hasSkill(i)), "vcard"]])
				.set("ai", () => Math.random())
				.forResult();
			event.result = {
				bool: result.bool,
				cost_data: result.links?.[0][2],
			};
		},
		async content(event, trigger, player) {
			const name = event.cost_data;
			player.addTempSkill("spyanji_share", {
				player: ["phaseDiscardAfter", "phaseAfter"],
			});
			player.addTempSkill(name, { player: ["phaseDiscardAfter", "phaseAfter"] });
			player.markAuto("spyanji", name);
			player.popup(name, "thunder");
			await game.delayx();
		},
		subSkill: {
			share: {
				audio: "spyanji",
				charlotte: true,
				trigger: { player: "phaseDiscardEnd" },
				forced: true,
				getIndex(event, player) {
					return player.getStorage("spyanji");
				},
				logAudio(event, player, _3, data) {
					if (!player.storage[data]) {
						return "spyanji3.mp3";
					}
					return "spyanji2.mp3";
				},
				async content(event, trigger, player) {
					player.unmarkAuto("spyanji", event.indexedData);
					if (!player.storage[event.indexedData]) {
						player.popup("整肃失败", "fire");
						game.log(player, "整肃失败");
						return;
					}
					player.popup("整肃成功", "wood");
					game.log(player, "整肃成功");
					await player.chooseDrawRecover(2, "整肃奖励：摸两张牌或回复1点体力", true);
				},
			},
		},
	},
};

export const translate = {
	sp_lvfan: "手杀吕范",
	sp_lvfan_prefix: "手杀",
	spdiaodu: "调度",
	spdiaodu_info: "准备阶段，你可令一名角色摸一张牌，然后移动其装备区内的一张牌。",
	spdiancai: "典财",
	spdiancai_info: "其他角色的结束阶段开始时，你可以令至多X名角色各摸一张牌（X为你本回合失去的手牌数）。",
	mbdiaodu: "调度",
	mbdiaodu_info: "准备阶段，你可以移动一名角色装备区内的一张牌（不能移动给自己），然后其摸一张牌。",
	mbdiancai: "典财",
	mbdiancai_info: "其他角色的出牌阶段阶段结束后，若你本阶段失去的牌数不小于你的体力值，则你可将手牌数补至体力上限。",
	spyanji: "严纪",
	spyanji_info: `出牌阶段开始时，你可以进行“${get.poptip("rule_zhengsu")}”。`,
	"#spdiaodu1": "兵甲统一分配，不可私自易之！",
	"#spdiaodu2": "兵器调度已定，忤者军法从事！",
	"#spdiancai1": "国无九年之蓄，为政安敢奢靡！",
	"#spdiancai2": "上下尚俭戒奢，以足天下之用！",
	"#spyanji1": "料覆之日已到，帐簿速速呈来！",
	"#spyanji2": "所记无有纰漏，余财尚可维持！",
	"#spyanji3": "帐簿收支不符，何人敢做假账！",
	"#sp_lvfan:die": "今日朝事，可有……",
};

export const characterTitle = {
	sp_lvfan: "持筹廉悍",
};

export const rank = "c";

export const rarity = "junk";
