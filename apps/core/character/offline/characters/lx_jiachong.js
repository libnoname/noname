import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	lx_jiachong: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["lxbeini", "lxdingfa"],
		groupBorder: "jin",
		dieAudios: ["jiachong"],
	},
};

export const skill = {
	//甲虫
	lxbeini: {
		audio: "beini",
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return game.players.length > 1;
		},
		filterTarget(card, player, target) {
			if (!ui.selected.targets?.length) {
				return target != player;
			}
			return true;
		},
		selectTarget: 2,
		targetprompt: ["使用牌", "目标"],
		multiline: true,
		multitarget: true,
		complexTarget: true,
		async content(event, trigger, player) {
			const targets = event.targets;
			const result = await targets[0]
				.chooseToUse({
					filterCard(card) {
						return lib.filter.filterCard.apply(this, arguments) && get.is.damageCard(card);
					},
					prompt: `对${get.translation(targets[1])}使用一张伤害牌或点“取消”交给${get.translation(player)}一张非伤害牌`,
					targetRequired: true,
					complexSelect: true,
					complexTarget: true,
					filterTarget(card, player, target) {
						const { targetx } = get.event();
						if (target != targetx && !ui.selected.targets.includes(targetx)) {
							return false;
						}
						return lib.filter.filterTarget.apply(this, arguments);
					},
				})
				.set("targetx", targets[1])
				.forResult();
			if (!result?.bool && targets[0].hasGainableCards(player, "he", card => !get.is.damageCard(card))) {
				await targets[0].chooseToGive({
					forced: true,
					filterCard(card) {
						return !get.is.damageCard(card);
					},
					prompt: `悖逆：请交给${get.translation(player)}一张非伤害牌`,
					position: "he",
					target: player,
				});
			}
		},
		ai: {
			order: 5,
			result: {
				player: 1,
				target(player, target) {
					if (!ui.selected.targets?.length || game.countPlayer(current => get.attitude(player, current) < 0) > 1) {
						return -1;
					}
					return 0;
				},
			},
		},
	},
	lxdingfa: {
		audio: "dingfa",
		forced: true,
		locked: false,
		trigger: { player: "phaseDiscardEnd" },
		filter(event, player) {
			return get.discarded().some(card => get.is.damageCard(card)) && game.hasPlayer(current => current != player && current.hasCards("he"));
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget({
					prompt: "定法：弃置一名其他角色一张牌",
					filterTarget(card, player, target) {
						return player != target && target.hasCards("he");
					},
					forced: true,
					ai(target) {
						const player = get.player();
						return get.effect(target, { name: "guohe_copy", position: "he" }, player, player);
					},
				})
				.forResult();
			if (result?.bool && result.targets?.length) {
				const target = result.targets[0];
				player.line(target);
				if (target.hasCards("he")) {
					await player.discardPlayerCard({ target, forced: true, position: "he" });
				}
			}
		},
	},
};

export const translate = {
	lx_jiachong: "PE贾充",
	lx_jiachong_prefix: "PE",
	lxbeini: "悖逆",
	lxbeini_info: "出牌阶段限一次，你可选择一名其他角色，令其选择一项：1.对你选择的另一名角色使用一张伤害牌；2.交给你一张非伤害牌。",
	lxdingfa: "定法",
	lxdingfa_info: "弃牌阶段结束时，若此回合有伤害牌进入弃牌堆，你弃置一名其他角色一张牌。",
};

export const characterTitle = {
	lx_jiachong: "凶凶踽行",
};

export const rank = "bp";

export const rarity = "rare";
