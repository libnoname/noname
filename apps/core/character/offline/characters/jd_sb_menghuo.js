import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jd_sb_menghuo: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["jdsbhuoshou", "jdsbzaiqi"],
		dieAudios: ["sb_menghuo"],
		doubleGroup: ["shu", "qun"],
	},
};

export const skill = {
	//九鼎-孟获
	jdsbhuoshou: {
		audio: "sbhuoshou",
		trigger: {
			player: "phaseUseEnd",
		},
		filter(event, player) {
			return player.countCards("h");
		},
		async content(event, trigger, player) {
			await player.discard(player.getCards("h"));
			const nanman = get.autoViewAs({ name: "nanman", isCard: true });
			if (player.hasUseTarget(nanman)) {
				await player.chooseUseTarget(nanman, true, false);
			}
		},
		forced: true,
		group: ["sbhuoshou_cancel", "sbhuoshou_source"],
	},
	jdsbzaiqi: {
		audio: "sbzaiqi",
		trigger: {
			player: "phaseDiscardEnd",
		},
		filter(event, player) {
			return player.getHistory("lose", evt => evt.type === "discard").length;
		},
		async cost(event, trigger, player) {
			const num = player.getHistory("lose", evt => evt.type === "discard").reduce((num, evt) => num + evt.cards2.length, 0);
			event.result = await player
				.chooseTarget(get.prompt2(event.name.slice(0, -5)), [1, num])
				.set("ai", target => {
					const player = get.player();
					const att = get.attitude(player, target);
					return 3 - get.sgn(att) + Math.abs(att / 1000);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const targets = event.targets.sortBySeat();
			while (targets.length) {
				const target = targets.shift();
				const bool = !target.countCards("he")
					? false
					: (
							await target
								.chooseToDiscard(`${get.translation(player)}对你发动了【再起】`, "是否弃置一张牌令其回复1点体力？或者点击“取消”，令该角色摸一张牌。", "he")
								.set("ai", card => {
									const eff = _status.event.eff;
									const att = _status.event.att;
									if ((eff > 0 && att > 0) || (eff <= 0 && att < 0)) {
										return 5.5 - get.value(card);
									}
									return 0;
								})
								.set("eff", get.recoverEffect(player, player, target))
								.set("att", get.attitude(target, player))
								.forResult()
						).bool;
				target.line(player);
				if (bool) {
					await player.recover(target);
				} else {
					await player.draw();
				}
			}
		},
	},
};

export const translate = {
	jd_sb_menghuo: "九鼎孟获",
	jd_sb_menghuo_prefix: "九鼎",
	jdsbhuoshou: "祸首",
	jdsbhuoshou_info: "锁定技。①【南蛮入侵】对你无效。②其他角色使用【南蛮入侵】指定目标后，你代替其成为此牌的伤害来源。③出牌阶段结束时，你弃置所有手牌视为使用一张【南蛮入侵】。",
	jdsbzaiqi: "再起",
	jdsbzaiqi_info: "弃牌阶段结束时，你可以令至多X名角色各选择一项（X为你本回合弃置的牌数）：1.你摸一张牌；2.弃置一张牌，然后你回复1点体力。",
};

export const characterTitle = {
	jd_sb_menghuo: "何惧生死",
};

export const rank = "bp";

export const rarity = "rare";
