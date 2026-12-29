import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	eu_yuejin: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["eu_xiaoguo"],
	},
};

export const skill = {
	eu_xiaoguo: {
		audio: "xiaoguo",
		enable: "phaseUse",
		filterCard(card) {
			return get.type(card) === "basic";
		},
		filterTarget: lib.filter.notMe,
		async content(event, trigger, player) {
			const damage = event.target.damage("nocard");
			await damage;
			if (game.hasGlobalHistory("everything", evt => evt.name === "dying" && evt.reason === damage)) {
				player.tempBanSkill(event.name);
			}
		},
		check(card) {
			return 6 - get.value(card);
		},
		ai: {
			order: 7,
			result: {
				target(player, target) {
					let eff = get.damageEffect(target, player, target);
					if (target.hp === 1 && player.countCards("h", card => get.type(card) === "basic") > 1) {
						eff /= 4;
					}
					return eff;
				},
				player: -1,
			},
		},
	},
};

export const translate = {
	eu_yuejin: "欧陆乐进",
	eu_yuejin_prefix: "欧陆",
	eu_xiaoguo: "骁果",
	eu_xiaoguo_info: "出牌阶段，你可以弃置一张基本牌并对一名其他角色造成1点伤害。若其因此进入濒死，此技能本回合失效。",
};

export const characterTitle = {
	//但是在欧洲
	eu_yuejin: "凯歌高进",
};

export const rank = "ap";

export const rarity = "legend";
