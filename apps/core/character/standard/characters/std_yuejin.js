import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_yuejin: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["stdxiaoguo"],
		dieAudios: ["yuejin"],
		img: "image/character/gz_yuejin.jpg",
	},
};

export const skill = {
	//主公吕布
	stdqingjiao: {
		audio: 2,
		trigger: {
			player: "phaseJieshuBegin",
		},
		zhuSkill: true,
		filter(event, player) {
			return player.hasHistory("sourceDamage", evt => evt.player !== player && evt.player?.group === "qun");
		},
		forced: true,
		async content(event, trigger, player) {
			await player.draw();
		},
	},
	//标准版乐进
	stdxiaoguo: {
		audio: "xiaoguo",
		trigger: { global: "phaseJieshuBegin" },
		filter(event, player) {
			return (
				event.player.isIn() &&
				event.player !== player &&
				player.hasCards("h", card => {
					if (_status.connectMode) {
						return true;
					}
					return get.type(card) === "basic" && lib.filter.cardDiscardable(card, player);
				})
			);
		},
		async cost(event, trigger, player) {
			const target = trigger.player;

			event.result = await player
				.chooseToDiscard({
					prompt: get.prompt(event.skill),
					filterCard(card, player) {
						return get.type(card) === "basic";
					},
					chooseonly: true,
					ai(card) {
						return get.event().eff - get.useful(card);
					},
				})
				.set(
					"eff",
					(() => {
						if (target.hasSkillTag("noe")) {
							return get.attitude(_status.event.player, target);
						}
						return get.damageEffect(target, player, _status.event.player);
					})()
				)
				.forResult();
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const target = trigger.player;
			await player.discard({
				cards: event.cards,
				discarder: player,
			});
			const { bool } = await target
				.chooseToDiscard({
					prompt: "弃置一张装备牌，或受到1点伤害",
					filterCard: get.filter({ type: "equip" }),
					position: "he",
					ai(card) {
						if (get.event().damage > 0) {
							return 0;
						}
						if (get.event().noe) {
							return 12 - get.value(card);
						}
						return -get.event().damage - get.value(card);
					},
				})
				.set("damage", get.damageEffect(target, player, target))
				.set("noe", target.hasSkillTag("noe"))
				.forResult();
			if (!bool) {
				await target.damage();
			}
		},
	},
};

export const translate = {
	std_yuejin: "标乐进",
	std_yuejin_prefix: "标",
	stdxiaoguo: "骁果",
	stdxiaoguo_info: "其他角色的结束阶段开始时，你可以弃置一张基本牌，令该角色选择一项：1.弃置一张装备牌；2.受到你对其造成的1点伤害。",
	stdqingjiao: "轻狡",
	stdqingjiao_info: "主公技，锁定技，结束阶段，若你本回合对其他群势力角色造成过伤害，你摸一张牌。",
};

export const characterTitle = {
	std_yuejin: "奋强突固",
};

export const rank = "d";

export const rarity = "junk";
