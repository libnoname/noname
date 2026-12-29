import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	huanghao: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["qinqing", "huisheng"],
	},
};

export const skill = {
	huisheng: {
		audio: 2,
		audioname: ["dc_huanghao"],
		trigger: { player: "damageBegin4" },
		filter(event, player) {
			if (!player.countCards("he")) {
				return false;
			}
			if (!event.source || event.source == player || !event.source.isIn()) {
				return false;
			}
			if (player.storage.huisheng && player.storage.huisheng.includes(event.source)) {
				return false;
			}
			return true;
		},
		init(player) {
			player.storage.huisheng ??= [];
		},
		async cost(event, trigger, player) {
			const att = get.attitude(player, trigger.source) > 0;
			let goon = false;
			if (player.hp === 1) {
				goon = true;
			} else {
				let num = 0;
				for (const card of player.iterableGetCards("he")) {
					if (get.value(card) < 8) {
						num++;
						if (num >= 2) {
							goon = true;
							break;
						}
					}
				}
			}

			event.result = await player
				.chooseCard({
					prompt: get.prompt2("huisheng", trigger.source),
					selectCard: [1, player.countCards("he")],
					position: "he",
					ai(card) {
						const { att, goon } = get.event();
						if (att) {
							return 10 - get.value(card);
						}
						if (goon) {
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
		},
		logTarget(event) {
			return event?.source;
		},
		async content(event, trigger, player) {
			await game.delay();
			const cards = event.cards;
			const num = cards.length;
			const goon = num > 2 || get.attitude(trigger.source, player) >= 0;
			let forced = false;
			let str = "获得其中一张牌并防止伤害";
			if (trigger.source.countCards("he") < num) {
				forced = true;
			} else {
				str += `，或取消并弃置${get.cnNumber(cards.length)}张牌`;
			}
			const result = await trigger.source
				.chooseButton({
					createDialog: [str, cards],
					forced,
					ai(button) {
						if (get.event().goon) {
							return get.value(button.link);
						}
						return get.value(button.link) - 8;
					},
				})
				.set("goon", goon)
				.forResult();
			if (result.bool && result.links?.length) {
				const cards = result.links;
				await trigger.source.gain({
					cards,
					source: player,
					animate: "giveAuto",
					bySelf: true,
				});
				trigger.cancel();
				player.storage.huisheng ??= [];
				player.storage.huisheng.push(trigger.source);
			} else {
				await trigger.source.chooseToDiscard({
					selectCard: num,
					position: "he",
					forced: true,
				});
			}
		},
	},
	qinqing: {
		audio: 2,
		mode: ["identity", "versus", "doudizhu"],
		available(mode) {
			if (mode == "versus" && _status.mode != "four") {
				return false;
			}
			if (mode == "identity" && _status.mode == "purple") {
				return false;
			}
			return true;
		},
		getZhu(player) {
			if (get.mode() === "doudizhu") {
				return game.findPlayer(i => i.identity === "zhu");
			}
			return get.zhu(player);
		},
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			const zhu = get.info("qinqing").getZhu(player);
			if (!zhu || (get.mode() !== "doudizhu" && !zhu.isZhu)) {
				return false;
			}
			return game.hasPlayer(current => current !== zhu && current.inRange(zhu));
		},
		async cost(event, trigger, player) {
			const zhu = get.info("qinqing").getZhu(player);

			event.result = await player
				.chooseTarget({
					prompt: get.prompt2("qinqing"),
					filterTarget(card, player, target) {
						const zhu = get.event().zhu;
						return target !== zhu && target.inRange(zhu);
					},
					selectTarget: [1, Infinity],
					ai(target) {
						const player = get.player();
						const he = target.countCards("he");
						const zhu = get.event().zhu;
						if (get.attitude(player, target) > 0) {
							if (he == 0) {
								return 1;
							}
							if (target.countCards("h") > zhu.countCards("h")) {
								return 1;
							}
						} else {
							if (he > 0) {
								return 1;
							}
						}
						return 0;
					},
				})
				.set("zhu", zhu)
				.forResult();
		},
		logTarget: "targets",
		async content(event, trigger, player) {
			const zhu = get.info("qinqing").getZhu(player);
			const targets = event.targets.toSorted(lib.sort.seat);

			for (const target of targets) {
				if (target.countCards("he") > 0) {
					await player.discardPlayerCard({
						target,
						position: "he",
						forced: true,
					});
				}
				await target.draw();
			}

			if (!zhu) {
				return;
			}
			let num = 0;
			const nh = zhu.countCards("h");
			for (const target of targets) {
				if (target.countCards("h") > nh) {
					++num;
				}
			}
			if (num) {
				await player.draw(num);
			}
		},
		ai: {
			threaten: 1.2,
		},
	},
};

export const translate = {
	huanghao: "黄皓",
	qinqing: "寝情",
	qinqing_info: "结束阶段，你可以选择任意名攻击范围内含有主公的角色，然后弃置这些角色各一张牌并令其摸一张牌（无牌则不弃），若如此做，你摸X张牌（X为其中手牌比主公多的角色数）。",
	qinqing_info_doudizhu: "结束阶段，你可以选择任意名攻击范围内含有地主的角色，然后弃置这些角色各一张牌并令其摸一张牌（无牌则不弃），若如此做，你摸X张牌（X为其中手牌比地主多的角色数）。",
	huisheng: "贿生",
	huisheng_info: `当你受到其他角色对你造成的伤害时，你可以令其观看你任意数量的牌并令其选择一项：1.获得这些牌中的一张，防止此伤害，然后你不能再对其发动此技能；2.弃置等量的牌。`,
	"#qinqing1": "陛下勿忧，大将军危言耸听。",
	"#qinqing2": "陛下，莫让他人知晓此事！",
	"#huisheng1": "大人，这些钱够吗？",
	"#huisheng2": "劳烦大人美言几句~",
	"#huanghao:die": "魏军竟然真杀来了！",
};

export const characterTitle = {
	huanghao: "便辟佞慧",
};

export const characterIntro = {
	huanghao: "宦官。为后主刘禅所宠，专秉朝政。黄皓与大将军姜维不睦，维启后主杀之，后主不从。皓阴以心腹阎宇替维。景耀六年，蜀亡，邓艾预欲杀之，皓贿赂左右得免。及后主迁洛阳，皓为司马昭凌迟处死。",
};

export const rank = "b";

export const rarity = "rare";
