import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_shen_zhangliao: {
		sex: "male",
		group: "shen",
		hp: 5,
		skills: ["dccuxi", "dcduorui", "dczhiti"],
		groupInGuozhan: "wei",
		dieAudios: ["shen_zhangliao"],
	},
};

export const skill = {
	//神张辽
	dccuxi: {
		audio: 2,
		trigger: { global: "phaseBegin" },
		filter(event, player) {
			return event.player !== player && event.player.isIn() && player.hasDiscardableCards(player, "he");
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseToDiscard({
					prompt: `是否弃置一张牌对${get.translation(trigger.player)}发动“${get.translation(event.skill)}”？`,
					prompt2: "令其跳过下一个摸牌阶段并令你摸两张牌，或受到你造成的1点伤害",
					position: "he",
					ai(card) {
						const { player, target } = get.event();
						if (get.attitude(player, target) > 0) return 0;
						return 6 - get.value(card);
					},
					chooseonly: true,
				})
				.set("target", trigger.player)
				.forResult();
		},
		logTarget: "player",
		async content(event, trigger, player) {
			await player.discard({ cards: event.cards, discarder: player });
			const result = await trigger.player
				.chooseControl({
					choiceList: [`跳过下个摸牌阶段并令${get.translation(player)}摸两张牌`, `受到${get.translation(player)}造成的1点伤害`],
					ai(event, player) {
						if (get.damageEffect(player, event.player, player) >= 0 || player.getHp() > 3) {
							return 1;
						}
						return 0;
					},
				})
				.forResult();
			if (result?.control && result.control !== "cancel2") {
				if (result.index === 0) {
					trigger.player.skip("phaseDraw");
					trigger.player.line(player);
					await player.draw(2);
				} else {
					await trigger.player.damage({ num: 1, source: player });
				}
			}
		},
	},
	dcduorui: {
		audio: "drlt_duorui",
		forced: true,
		trigger: { source: "damageBegin1" },
		filter(event, player) {
			return event.player.hasEnabledSlot() && player !== event.player;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const target = event.targets[0];
			const storage = player.getStorage(event.name, []);
			let phseUse = trigger.getParent(evt => evt.name === "phaseUse" && evt.player === player, true);
			let info = storage.find(info => info.player === target && info.phaseUse === phseUse);
			let infoIndex = storage.findIndex(info => info.player === target && info.phaseUse === phseUse);
			if (phseUse === undefined) {
				phseUse = "next";
			}
			if (!info) {
				infoIndex = "add";
				info = { player: target, phaseUse: phseUse };
			}
			const result = await target.chooseToDisable({ source: player }).forResult();
			if (result?.control && result.control !== "cancel2") {
				info.equip ??= [];
				info.equip.push(result.control);
			}
			if (info.equip?.length) {
				if (infoIndex === "add") {
					storage.add(info);
				} else {
					storage[infoIndex] = info;
				}
				player.setStorage(event.name, storage, true);
			}
		},
		group: "dcduorui_restore",
		subSkill: {
			restore: {
				charlotte: true,
				trigger: { player: "phaseUseBegin" },
				filter(event, player) {
					const storage = player.getStorage("dcduorui", []);
					return storage.some(info => {
						if (!info.player?.isIn() || info.phaseUse === event) {
							return false;
						}
						return info.equip?.length;
					});
				},
				forced: true,
				silent: true,
				async content(event, trigger, player) {
					lib.tempSortSeat = player;
					const storage = player.getStorage("dcduorui", []).sort(({ player: a }, { player: b }) => lib.sort.seat(a, b));
					delete lib.tempSortSeat;
					const newStorage = [];
					while (storage.length) {
						const info = storage.shift();
						if (!info.player?.isIn() || info.phaseUse === trigger) {
							newStorage.push(info);
						}
						if (!info.equip?.length) {
							continue;
						}
						await info.player.enableEquip(info.equip);
					}
					player.setStorage("dcduorui", newStorage, true);
				},
			},
		},
	},
	dczhiti: {
		audio: "drlt_zhiti",
		trigger: { player: "phaseDrawBegin2" },
		filter(event, player) {
			if (event.numFixed) {
				return false;
			}
			return game.hasPlayer(current => current.hasDisabledSlot());
		},
		forced: true,
		async content(event, trigger, player) {
			trigger.num += Math.min(
				5,
				game.filterPlayer().reduce((sum, current) => sum + current.countDisabledSlot(), 0)
			);
		},
		group: "dczhiti_drawEnd",
		subSkill: {
			drawEnd: {
				audio: "dczhiti",
				trigger: { global: "phaseDiscardEnd" },
				filter(event, player) {
					return event.player !== player && event.player.hasDisabledSlot() && event.player.hasDiscardableCards(player, "hej");
				},
				forced: true,
				logTarget: "player",
				async content(event, trigger, player) {
					const num = Math.min(trigger.player.countDisabledSlot(), trigger.player.countCards("hej"));
					await player.discardPlayerCard({
						target: trigger.player,
						position: "hej",
						selectButton: num,
						allowChooseAll: true,
						forced: true,
					});
				},
			},
		},
	},
};

export const translate = {
	dc_shen_zhangliao: "新杀神张辽",
	dc_shen_zhangliao_prefix: "新杀|神",
	dccuxi: "猝袭",
	dccuxi_info: "其他角色回合开始时，你可以弃置一张牌，然后令其选择一项：1.跳过下一个摸牌阶段并令你摸两张牌；2.受到你造成的1点伤害。",
	dcduorui: "夺锐",
	dcduorui_info: "锁定技，你对其他角色造成伤害时，你废除其一个装备栏直到你的下个出牌阶段开始。",
	dczhiti: "止啼",
	dczhiti_info: "锁定技，摸牌阶段你多摸X张牌（X为场上所有被废除的装备栏数且至多为5）；其他角色弃牌阶段结束时，若其有被废除的装备栏，你弃置其区域内等量张牌。",
	"#dccuxi1": "辽来！辽来！",
	"#dccuxi2": "逍遥津水赤，尽是吴儿血!",
};

export const characterTitle = {
	dc_shen_zhangliao: "雁门之刑天",
};

export const rank = "am";

export const rarity = "epic";
