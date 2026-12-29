import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jd_sb_sunshangxiang: {
		sex: "female",
		group: "shu",
		hp: 4,
		skills: ["jdsbjieyin", "jdsbliangzhu", "jdsbxiaoji"],
		dieAudios: ["sb_sunshangxiang"],
		groupBorder: "wu",
	},
};

export const skill = {
	//九鼎-孙尚香
	jdsbjieyin: {
		audio: "sbjieyin",
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			return game.hasPlayer(current => current.countCards("h") <= player.countCards("h"));
		},
		locked: true,
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.name.slice(0, -5)), (card, player, target) => target.countCards("h") <= player.countCards("h"), true)
				.set("ai", target => get.attitude(get.player(), target) * (target.countCards("h") + 1))
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const num = Math.min(2, Math.max(1, target.countCards("h")));
			let result;
			if (player == target) {
				result = !target.hasCards("h") ? { bool: false } : await player.chooseBool(`你发动了【结姻】`, "点击“确定”获得1点护甲，或点击“取消”回复1点体力并获得所有“妆”，然后减少1点体力上限，变更势力为吴").forResult();
			} else {
				result = await target
					.chooseToGive(player, `${get.translation(player)}对你发动了【结姻】`, `你可以交给${get.translation(player)}${get.cnNumber(num)}张手牌，然后获得1点护甲；或点击“取消”，其回复1点体力并获得所有“妆”，然后其减少1点体力上限，变更势力为吴`, num, "h")
					.set("ai", card => {
						if (_status.event.goon) {
							return 100 - get.value(card);
						}
						return 0;
					})
					.set("goon", get.attitude(target, player) > 1)
					.forResult();
			}
			if (result?.bool) {
				await target.changeHujia(1, null, true);
			} else {
				await player.recover();
				if (player.getExpansions("jdsbliangzhu").length) {
					await player.gain(player.getExpansions("jdsbliangzhu"), "gain2");
				}
				await player.loseMaxHp();
				if (player.group !== "wu") {
					await player.changeGroup("wu");
				}
			}
		},
	},
	jdsbliangzhu: {
		groupSkill: "shu",
		audio: "sbliangzhu",
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.group == "shu" && game.hasPlayer(current => get.info("jdsbliangzhu").filterTarget(null, player, current));
		},
		filterTarget(card, player, target) {
			return player != target && target.hasCards("e");
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			let result = await player.choosePlayerCard(target, "e", true).forResult();
			if (!result?.cards?.length) {
				return;
			}
			const { cards } = result;
			const next = player.addToExpansion(cards, target, "give");
			next.gaintag.add(event.name);
			await next;
			const targets = game.filterPlayer(current => current != player && current.isDamaged());
			if (!targets.length) {
				return;
			}
			result =
				targets.length == 1
					? { bool: true, targets }
					: await player
							.chooseTarget(`选择一名其他角色，令其回复1点体力`, (card, player, target) => {
								return target != player && target.isDamaged();
							})
							.set("ai", target => {
								const player = get.player();
								return get.recoverEffect(target, player, player);
							})
							.forResult();
			if (result?.targets?.length) {
				await result.targets[0].recover();
			}
		},
		marktext: "妆",
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
		onremove(player, skill) {
			const cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile(cards);
			}
		},
		ai: {
			order: 9,
			result: {
				player: 1,
				target: -1,
			},
		},
	},
	jdsbxiaoji: {
		audio: "sbxiaoji",
		inherit: "xiaoji",
		forced: true,
		locked: false,
		groupSkill: "wu",
		filter(event, player) {
			return player.group == "wu";
		},
		async content(event, trigger, player) {
			await player.draw(2);
			if (!game.hasPlayer(current => current.hasDiscardableCards(player, "ej"))) {
				return;
			}
			const result = await player
				.chooseTarget("是否弃置场上的一张牌？", (card, player, target) => {
					return target.countDiscardableCards(player, "ej");
				})
				.set("ai", target => {
					const player = get.player();
					const att = get.attitude(player, target);
					if (att > 0 && (target.countCards("j") > 0 || target.countCards("e", card => get.value(card, target) < 0))) {
						return 2;
					}
					if (att < 0 && target.countCards("e") > 0 && !target.hasSkillTag("noe")) {
						return 1;
					}
					return 0;
				})
				.forResult();
			if (result?.bool && result?.targets?.length) {
				await player.discardPlayerCard(result.targets[0], "ej", true);
			}
		},
	},
};

export const translate = {
	jd_sb_sunshangxiang: "九鼎孙尚香",
	jd_sb_sunshangxiang_prefix: "九鼎",
	jdsbjieyin: "结姻",
	jdsbjieyin_info: "锁定技，出牌阶段开始时，你令一名手牌数不大于你的角色选择一项：1.交给你X张手牌（X=min(2,其手牌数)且至少为1），然后获得1点护甲；2.你回复1点体力并获得所有“妆”，然后减少1点体力上限，变更势力为吴。",
	jdsbliangzhu: "良助",
	jdsbliangzhu_info: "蜀势力技。出牌阶段限一次，你可以将一名其他角色装备区的一张牌置于你的武将牌上，称为“妆”，然后令一名其他角色回复1点体力。",
	jdsbxiaoji: "枭姬",
	jdsbxiaoji_info: "吴势力技。当你失去装备区里的一张牌后，你摸两张牌，然后可以弃置场上的一张牌。",
};

export const characterTitle = {
	jd_sb_sunshangxiang: "花曳心牵",
};

export const rank = "bp";

export const rarity = "rare";
