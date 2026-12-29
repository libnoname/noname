import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jx_shen_caoren: {
		sex: "male",
		group: "shen",
		hp: 4,
		skills: ["jxjushou"],
		groupInGuozhan: "wei",
	},
};

export const skill = {
	//神曹仁
	jxjushou: {
		trigger: {
			player: "phaseJieshuBegin",
		},
		check(event, player) {
			if (game.countPlayer() > 4) {
				return true;
			}
			return event.player.hp + player.countCards("h") < 4;
		},
		async content(event, trigger, player) {
			const num = game.countPlayer();
			await player.turnOver();
			await player.draw(num);
			let eff = num > 4 ? 4 * (4 - num) : 0;
			for (const current of game.players) {
				eff += get.sgnAttitude(player, current) * (current.countCards("e") + 3 + current.isTurnedOver() ? 5 : -5);
			}
			const result = await player
				.chooseBool("是否令所有角色翻面并摸三张牌？")
				.set("choice", eff > 0)
				.forResult();
			if (result.bool) {
				for (const current of game.players.sortBySeat(player)) {
					if (current.isIn()) {
						await current.turnOver();
						await current.draw(3);
					}
				}
				const lose_list = [];
				for (const current of game.players.sortBySeat(player)) {
					if (current.countCards("e") && current.isIn()) {
						lose_list.push([current, current.getCards("e")]);
					}
				}
				if (lose_list.length) {
					await game
						.loseAsync({
							lose_list: lose_list,
							discarder: player,
						})
						.setContent("discardMultiple");
				}
				await player.changeSkills(["jxtuwei"], ["jxjushou"]);
			}
		},
		ai: {
			effect: {
				target(card, player, target) {
					if (card.name === "guiyoujie") {
						return [0, 1];
					}
				},
			},
		},
		derivation: ["jxtuwei"],
	},
	jxtuwei: {
		enable: "phaseUse",
		intro: {
			content: "已对$发动过【突围】",
		},
		onremove: true,
		onChooseToUse(event) {
			if (!event.jxtuwei && !game.online) {
				const player = get.player();
				const cards = Array.from(ui.discardPile.childNodes).filter(card => get.type(card) === "equip");
				event.set("jxtuwei", cards);
			}
		},
		filter(event, player) {
			if (!game.hasPlayer(current => !player.getStorage("jxtuwei").includes(current))) {
				return false;
			}
			return event.jxtuwei && event.jxtuwei.length;
		},
		chooseButton: {
			dialog(event, player) {
				const list2 = event.jxtuwei;
				const dialog = ui.create.dialog('###突围###<div class="text center">请选择一张装备牌置入一名其他角色的装备区</div>');
				if (list2.length) {
					dialog.add(list2);
				}
				return dialog;
			},
			check(button) {
				const player = _status.event.player;
				const num = get.value(button.link);
				if (!game.hasPlayer(target => !player.getStorage("jxtuwei").includes(target) && get.attitude(player, target) > 0)) {
					return num;
				}
				return 5 / num;
			},
			backup(links, player) {
				return {
					card: links[0],
					filterTarget(card, player, target) {
						return !player.getStorage("jxtuwei").includes(target) && target.canEquip(links[0], true);
					},
					check: () => 1,
					async content(event, trigger, player) {
						const cardx = lib.skill.jxtuwei_backup.card;
						const target = event.targets[0];
						target.$gain2(cardx);
						await game.delayx();
						await target.equip(cardx);
						player.markAuto("jxtuwei", target);
						if (target !== player) {
							const result = await player
								.chooseControl("令其摸一张牌", "对其造成1点伤害", "cancel2")
								.set("ai", () => _status.event.choice)
								.set(
									"choice",
									(() => {
										if (get.damageEffect(target, player, player) > 0) {
											return "对其造成1点伤害";
										}
										if (get.effect(target, { name: "draw" }, player, player) > 0) {
											return "令其摸一张牌";
										}
										return "cancel2";
									})()
								)
								.forResult();
							if (result.index === 0) {
								await target.draw();
							}
							if (result.index === 1) {
								player.line(target, "green");
								await target.damage();
							}
						}
					},
					ai: {
						result: {
							target(player, target) {
								const att = get.attitude(player, target);
								if (att > 0) {
									return 3;
								}
								if (att < 0) {
									return -1;
								}
								return 0;
							},
						},
					},
				};
			},
			prompt(links, player) {
				return `请选择置入${get.translation(links)}的角色`;
			},
		},
		subSkill: {
			backup: {},
		},
	},
};

export const translate = {
	jx_shen_caoren: "荆神曹仁",
	jx_shen_caoren_prefix: "荆神",
	jxjushou: "据守",
	jxjushou_info: `结束阶段，你可以翻面并摸X张牌（X为场上存活人数），然后你可令全场角色翻面并各摸三张牌，若如此做你弃置场上所有装备牌，失去此技能并获得${get.poptip("jxtuwei")}。`,
	jxtuwei: "突围",
	jxtuwei_info: "每名角色限一次。出牌阶段，你可将弃牌堆的一张装备牌置入一名角色对应的装备栏内，然后若其不为你，你可以令其摸一张牌或对其造成1点伤害。",
};

export const characterTitle = {
	jx_shen_caoren: "征南将军",
};

export const rank = "bp";

export const rarity = "epic";
