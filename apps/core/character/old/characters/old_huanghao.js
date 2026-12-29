import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	old_huanghao: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["oldqinqing", "oldhuisheng"],
		dieAudios: ["huanghao"],
	},
};

export const skill = {
	oldqinqing: {
		audio: "qinqing",
		mode: ["identity", "versus"],
		available(mode) {
			if (mode == "versus" && _status.mode != "four") {
				return false;
			}
			if (mode == "identity" && _status.mode == "purple") {
				return false;
			}
			return true;
		},
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			var zhu = get.zhu(player);
			if (!zhu || !zhu.isZhu) {
				return false;
			}
			return game.hasPlayer(function (current) {
				return current != zhu && current != player && current.inRange(zhu);
			});
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2("dcqinqing"),
					filterTarget(card, player, target) {
						const zhu = get.zhu(player);
						return target !== player && target.inRange(zhu);
					},
					ai(target) {
						const zhu = get.zhu(player);
						const he = target.countCards("he");
						if (get.attitude(_status.event.player, target) > 0) {
							if (target.countCards("h") > zhu.countCards("h") + 1) {
								return 0.1;
							}
						} else {
							if (he > zhu.countCards("h") + 1) {
								return 2;
							}
							if (he > 0) {
								return 1;
							}
						}
						return 0;
					},
				})
				.forResult();
		},
		logTarget: "targets",
		async content(event, trigger, player) {
			const target = event.targets[0];

			if (target.countDiscardableCards(player, "he")) {
				await player.discardPlayerCard({
					target,
					position: "he",
					forced: true,
				});
			}
			await target.draw();

			const zhu = get.zhu(player);
			if (zhu && zhu.isIn()) {
				if (target.countCards("h") > zhu.countCards("h")) {
					await player.draw();
				}
			}
		},
	},
	oldhuisheng: {
		audio: "huisheng",
		trigger: { player: "damageBegin4" },
		direct: true,
		filter(event, player) {
			if (!player.countCards("he")) {
				return false;
			}
			if (!event.source || event.source == player || !event.source.isIn()) {
				return false;
			}
			if (player.storage.oldhuisheng && player.storage.oldhuisheng.includes(event.source)) {
				return false;
			}
			return true;
		},
		init(player) {
			if (player.storage.oldhuisheng) {
				player.storage.oldhuisheng = [];
			}
		},
		async content(event, trigger, player) {
			if (!player.storage.oldhuisheng) {
				player.storage.oldhuisheng = [];
			}
			player.storage.oldhuisheng.push(trigger.source);

			const att = get.attitude(player, trigger.source) > 0;
			let goon = false;

			if (player.hp === 1) {
				goon = true;
			} else {
				const he = player.getCards("he");
				let num = 0;
				for (const card of he) {
					if (get.value(card) < 8) {
						num++;
						if (num >= 2) {
							goon = true;
							break;
						}
					}
				}
			}

			const result = await player
				.chooseCard({
					prompt: get.prompt2("oldhuisheng", trigger.source),
					position: "he",
					selectCard: [1, player.countCards("he")],
					ai(card) {
						if (_status.event.att) {
							return 10 - get.value(card);
						}
						if (_status.event.goon) {
							return 8 - get.value(card);
						}
						if (!ui.selected.cards.length) {
							return 7 - get.value(card);
						}
						return 0;
					},
				})
				.set("goon", goon)
				.set("att", att)
				.forResult();

			if (!result.bool) {
				return;
			}

			player.logSkill("oldhuisheng", trigger.source);
			await game.delay();

			const num = result.cards?.length ?? 0;
			const sourceGoon = num > 2 || get.attitude(trigger.source, player) >= 0;

			let forced = false;
			let str = "获得其中一张牌并防止伤害";
			if (trigger.source.countCards("he") < num) {
				forced = true;
			} else {
				str += "，或取消并弃置" + get.cnNumber(num) + "张牌";
			}

			const result2 = await trigger.source
				.chooseButton({
					forced,
					createDialog: [str, result.cards],
					ai(button) {
						if (_status.event.goon) {
							return get.value(button.link);
						}
						return get.value(button.link) - 8;
					},
				})
				.set("goon", sourceGoon)
				.forResult();

			if (result2.bool) {
				const card = result2.links?.[0];
				await trigger.source.gain({
					cards: [card],
					source: player,
					animate: "giveAuto",
					bySelf: true,
				});
				trigger.cancel();
			} else {
				await trigger.source.chooseToDiscard({
					selectCard: num,
					position: "he",
					forced: true,
				});
			}
		},
	},
};

export const translate = {
	old_huanghao: "旧黄皓",
	old_huanghao_prefix: "旧",
	oldqinqing: "寝情",
	oldqinqing_info: "结束阶段，你可以选择一名攻击范围内含有主公的其他角色，然后你弃置该角色的一张牌（无牌则不弃），并令其摸一张牌。若该角色的手牌数大于主公，你摸一张牌。",
	oldhuisheng: "贿生",
	oldhuisheng_info: "每名角色限一次。当你受到其他角色对你造成的伤害时，你可以令其观看你任意数量的牌并令其选择一项：1.获得这些牌中的一张并防止此伤害；2.弃置等量的牌。",
};

export const characterTitle = {
	old_huanghao: "恃权贪贿",
};

export const rank = "c";
