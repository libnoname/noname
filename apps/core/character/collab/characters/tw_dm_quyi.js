import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_dm_quyi: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["retieji", "dmchongqi", "dmfanquan"],
	},
};

export const skill = {
	//魔白马
	dmchongqi: {
		audio: 2,
		trigger: {
			player: "useCardToPlayered",
		},
		usable: 1,
		filter(event, player) {
			return event.card.name == "sha" && event.target.countDiscardableCards(player, "he");
		},
		check(event, player) {
			return get.effect(event.target, { name: "guohe_copy2" }, player, player) > 0;
		},
		logTarget: "target",
		async content(event, trigger, player) {
			const target = event.targets[0];
			if (target.countDiscardableCards(player, "he")) {
				await player.discardPlayerCard(target, "he", true);
			}
			if (player.inRange(target) && !target.inRange(player)) {
				game.log(player, "触发了", "#y游击", "效果");
				player.popup("游击", "fire");
				const evt = trigger.getParent();
				evt.baseDamage ??= 1;
				evt.baseDamage++;
			}
		},
	},
	dmfanquan: {
		audio: 2,
		trigger: {
			player: "damageEnd",
		},
		filter(event, player) {
			return game.hasPlayer(current => current != player);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), lib.filter.notMe)
				.set("ai", target => {
					const player = get.player();
					const eff = get.damageEffect(target, player, player);
					if (player.inRange(target) && target.inRange(player)) {
						return eff * 2;
					}
					return eff;
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			await target.damage();
			if (player.inRange(target) && target.inRange(player)) {
				game.log(player, "触发了", "#y搏击", "效果");
				player.popup("搏击", "fire");
				if (trigger.num > 0) {
					await target.damage(trigger.num);
				}
				const skill = "dmfanquan_range";
				player.addTempSkill(skill);
				player.addMark(skill, 1, false);
			}
		},
		subSkill: {
			range: {
				charlotte: true,
				onremove: true,
				intro: {
					content: "计算与其他角色的距离+#",
				},
				mod: {
					globalFrom(from, to, distance) {
						return distance + from.countMark("dmfanquan_range");
					},
				},
			},
		},
	},
	bachiqionggouyu_skill: {
		trigger: {
			player: ["phaseUseEnd", "phaseDrawBegin"],
		},
		forced: true,
		equipSkill: true,
		filter(event, player) {
			const damageed = player.isDamaged();
			if (event.name == "phaseUSe") {
				return damageed;
			} else {
				return !damageed && !event.numFixed;
			}
		},
		async content(event, trigger, player) {
			if (trigger.name == "phaseUse") {
				await player.recover();
			} else {
				trigger.num += 2;
			}
		},
	},
	bazhijing_skill: {
		trigger: {
			player: ["damageAfter", "damageBegin"],
		},
		equipSkill: true,
		forced: true,
		init(player) {
			player.setStorage("bazhijing", []);
		},
		filter(event, player, triggername) {
			if (player.hasSkillTag("unequip2")) {
				return false;
			}
			if (
				event.source &&
				event.source.hasSkillTag("unequip", false, {
					name: event.card ? event.card.name : null,
					target: player,
					card: event.card,
				})
			) {
				return false;
			}
			const bool = player.getStorage("bazhijing").includes(event.card.name);
			if (triggername == "damageAfter") {
				return !bool;
			} else {
				return bool;
			}
		},
		async content(event, trigger, player) {
			if (event.triggername == "damageAfter") {
				player.markAuto("bazhijing", trigger.card.name);
			} else {
				trigger.cancel();
			}
		},
	},
};

export const translate = {
	bachiqionggouyu_skill: "八尺琼勾玉",
	bachiqionggouyu_skill_info: "锁定技，出牌阶段结束时回复1点体力；摸牌阶段开始时，若你的体力为满，则摸牌数+2。",
	bazhijing_skill: "八咫鏡",
	bazhijing_skill_info: "锁定技，在你受到一张锦囊牌伤害后，防止同名锦囊牌对你造成的伤害，失去此装备后清除记录。",
	tw_dm_quyi: "TW魔麴义",
	tw_dm_quyi_prefix: "TW|魔",
	dmchongqi: "冲骑",
	dmchongqi_info: `每回合限一次，你使用【杀】指定目标后，可以弃置目标角色一张牌。${get.poptip("rule_youji")}：此【杀】伤害+1。`,
	dmfanquan: "反拳",
	dmfanquan_info: `你受到伤害后，可以选择一名其他角色，令其受到1点伤害。${get.poptip("rule_boji")}：其受到X点伤害，本回合你计算与其他角色距离+1（X为你受到的伤害值）。`,
};

export const characterTitle = {
	tw_dm_quyi: "暗月魔潮",
};

export const rank = "b";

export const rarity = "epic";
