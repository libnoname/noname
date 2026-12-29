import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jy_pangtong: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["jylianhuan", "jysuozhou", "jyyuhuo"],
	},
};

export const skill = {
	// 庞统
	jylianhuan: {
		enable: "phaseUse",
		usable: 1,
		viewAs: { name: "tiesuo", isCard: true },
		filterCard: () => false,
		selectCard: -1,
		log: false,
		async precontent(event, trigger, player) {
			player.logSkill("jylianhuan");
			await player.loseHp();
		},
		ai: {
			order: 10,
			result: {
				target(player, target) {
					if (player.getHp() < 2) {
						return 0;
					}
					const att = get.attitude(player, target);
					if (player.hasSkill("jyyuhuo")) {
						return !target.isLinked() && att > 0 && player !== target ? 1 : -1;
					}
					return lib.card.tiesuo.ai.result.target(player, target);
				},
			},
		},
	},
	jysuozhou: {
		trigger: { player: "useCard", target: "useCardToTarget" },
		filter(event, player) {
			return get.suit(event.card) === "club" && game.hasPlayer(current => current.isLinked());
		},
		usable: 1,
		logTarget: () => game.filterPlayer(current => current.isLinked()).sortBySeat(),
		check(event, player) {
			return (
				get
					.info("jysuozhou")
					.logTarget()
					.reduce((sum, current) => sum + get.effect(current, { name: "draw" }, player, player), 0) > 0
			);
		},
		async content(event, trigger, player) {
			await game.asyncDraw(event.targets);
		},
	},
	jyyuhuo: {
		trigger: { global: "damageBegin4" },
		filter(event, player) {
			return event.player !== player && event.player.isLinked();
		},
		forced: true,
		async content(event, trigger, player) {
			if (trigger.hasNature()) {
				trigger.num++;
			} else {
				trigger.num--;
			}
		},
	},
};

export const translate = {
	jy_pangtong: "荆扬庞统",
	jy_pangtong_prefix: "荆扬",
	jylianhuan: "连环",
	jylianhuan_info: "出牌阶段限一次。你可以失去1点体力并视为使用一张【铁索连环】。",
	jysuozhou: "索舟",
	jysuozhou_info: "每回合限一次，当你成为梅花牌的目标或使用梅花牌时，你可以令所有已横置的角色摸一张牌。",
	jyyuhuo: "浴火",
	jyyuhuo_info: "锁定技，已横置的其他角色受到的属性伤害+1，非属性伤害-1。",
};

export const characterTitle = {
	jy_pangtong: "玉帛雕翎",
};

export const rank = "c";

export const rarity = "rare";
