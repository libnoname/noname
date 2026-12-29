import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_dc_yanghu: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["stdmingfa"],
		groupBorder: "jin",
	},
};

export const skill = {
	//羊祜
	stdmingfa: {
		audio: "dcmingfa",
		enable: "phaseUse",
		filter(event, player) {
			return game.hasPlayer(target => target.getHp() > 1);
		},
		filterTarget(card, player, target) {
			return target.getHp() > 1;
		},
		async content(event, trigger, player) {
			const target = event.target;
			await target.damage();
			if (target.isIn()) {
				player.tempBanSkill("stdmingfa", "forever");
				player.addSkill("stdmingfa_used");
				player.markAuto("stdmingfa_used", [target]);
			}
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
				trigger: { global: ["dieAfter", "recoverAfter"] },
				filter(event, player) {
					return player.getStorage("stdmingfa_used").includes(event.player);
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					player.storage.temp_ban_stdmingfa?.delete?.(); // optional cleanup if needed
					delete player.storage[`temp_ban_stdmingfa`];
					player.popup("明伐");
					game.log(player, "恢复了技能", "#g【明伐】");
					player.removeSkill("stdmingfa_used");
				},
			},
		},
		ai: {
			order: 10,
			result: {
				target(player, target) {
					return get.sgn(get.attitude(player, target)) * get.damageEffect(target, player, player);
				},
			},
		},
	},
};

export const translate = {
	std_dc_yanghu: "标羊祜",
	std_dc_yanghu_prefix: "标",
	stdmingfa: "明伐",
	stdmingfa_info: "出牌阶段，你可以对一名体力值大于1的角色造成1点伤害，然后此技能失效直至其死亡或回复体力。",
};

export const characterTitle = {
	std_dc_yanghu: "丹青墨泽",
};

export const rank = "b";

export const rarity = "rare";
