import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_zhuling: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["jixian"],
	},
};

export const skill = {
	//朱灵
	jixian: {
		audio: 2,
		trigger: { player: "phaseDrawAfter" },
		filter(event, player) {
			return game.hasPlayer(current => current != player && lib.skill.jixian.getNum(player, current) > 0 && player.canUse("sha", current, false));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (card, player, target) => {
					return target != player && lib.skill.jixian.getNum(player, target) > 0 && player.canUse("sha", target, false);
				})
				.set("ai", target => {
					const player = get.player();
					return get.effect(target, { name: "sha" }, player, player) * Math.sqrt(lib.skill.jixian.getNum(player, target));
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			const num = lib.skill.jixian.getNum(player, target);
			const sha = get.autoViewAs({ name: "sha", isCard: true });
			if (player.canUse(sha, target, false)) {
				await player.useCard(sha, target, false);
				if (num > 0) {
					await player.draw(num);
				}
				if (!player.hasHistory("sourceDamage", evt => evt.getParent(3) == event)) {
					await player.loseHp();
				}
			}
		},
		getNum(player, target) {
			let num = 0;
			if (target.isHealthy()) {
				num++;
			}
			if (target.getEquips(2).length) {
				num++;
			}
			const countSkill = player => {
				return player.getSkills(null, false, false).filter(skill => {
					const info = get.info(skill);
					if (!info || info.charlotte) {
						return false;
					}
					if (info.zhuSkill) {
						return player.hasZhuSkill(skill);
					}
					return true;
				}).length;
			};
			if (countSkill(player) < countSkill(target)) {
				num++;
			}
			return num;
		},
	},
};

export const translate = {
	ol_zhuling: "OL朱灵",
	ol_zhuling_prefix: "OL",
	jixian: "急陷",
	jixian_info: "摸牌阶段结束时，你可以选择一名满足以下至少一项条件的角色：⒈装备区内有防具牌；⒉拥有的普通技能数大于你；⒊体力值等于体力上限。你视为对其使用一张【杀】，然后摸X张牌（X为其于此【杀】结算前满足的条件数）；若此【杀】未造成伤害，则你失去1点体力。",
	"#jixian1": "全军出击，速攻敌城。",
	"#jixian2": "勿以我为念，攻城！",
	"#ol_zhuling:die": "母亲，弟弟，我来了……",
};

export const characterTitle = {
	ol_zhuling: "良将之亚",
};

export const rank = "b";

export const rarity = "rare";
