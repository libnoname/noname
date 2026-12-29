import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sb_yujin: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["sbxiayuan", "sbjieyue"],
	},
};

export const skill = {
	//于禁
	sbxiayuan: {
		audio: 2,
		trigger: { global: "damageEnd" },
		filter(event, player) {
			return event.player !== player && event.hujia && !event.player.hujia && event.player.isIn() && player.countCards("h") > 1 && !player.hasSkill("sbxiayuan_round", null, false, false);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseToDiscard({
					selectCard: 2,
					position: "h",
					prompt: get.prompt("sbxiayuan", trigger.player),
					prompt2: `弃置两张手牌，令其获得${get.cnNumber(trigger.hujia)}点护甲`,
					chooseonly: true,
					ai: card => (_status.event.goon ? 5 - get.value(card) : 0),
				})
				.set("goon", get.attitude(player, trigger.player) > 0)
				.forResult();
		},
		logTarget: "player",
		async content(event, trigger, player) {
			player.addTempSkill("sbxiayuan_round", "roundStart");
			player.discard({ cards: event.cards });
			const target = trigger.player;
			await target.changeHujia(trigger.hujia, null, true);
			await game.delayx();
		},
		subSkill: { round: { charlotte: true } },
		ai: {
			combo: "sbjieyue",
			expose: 0.2,
		},
	},
	sbjieyue: {
		audio: 4,
		trigger: { player: "phaseJieshuBegin" },
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt("sbjieyue"),
					prompt2: "令一名其他角色获得1点护甲，然后该角色可以交给你一张牌。",
					filterTarget: lib.filter.notMe,
					ai(target) {
						return get.attitude(_status.event.player, target) / Math.sqrt(Math.min(1, target.hp + target.hujia));
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			await target.changeHujia(1, null, true);
			const result = await target
				.chooseCard({
					prompt: `是否交给${get.translation(player)}一张牌？`,
					position: "he",
					ai(card) {
						return 0.1 - get.value(card);
					},
				})
				.forResult();
			if (result.bool && result.cards?.length) {
				target.give(result.cards, player);
			}
		},
		ai: {
			threaten: 2.7,
			expose: 0.2,
		},
	},
};

export const translate = {
	sb_yujin_prefix: "谋",
	sb_yujin: "谋于禁",
	sbxiayuan: "狭援",
	sbxiayuan_info: "每轮限一次。其他角色受到伤害后，若其因此伤害触发过护甲效果且其没有护甲，则你可弃置两张手牌，令其获得X点护甲（X为其因此伤害触发护甲效果而失去的护甲数量）。",
	sbjieyue: "节钺",
	sbjieyue_info: "结束阶段，你可以令一名其他角色获得1点护甲。然后其可以交给你一张牌。",
	"#sbxiayuan1": "速置粮草，驰援天柱山。",
	"#sbxiayuan2": "援军既至，定攻克此地！",
	"#sbjieyue1": "尔等小儿，徒费兵力！",
	"#sbjieyue2": "侧翼迎敌，拱卫中军！",
	"#sbjieyue3": "调兵遣将，以御敌势！",
	"#sbjieyue4": "雕虫小技，静待则已！",
	"#sb_yujin:die": "禁……愧于丞相……",
};

export const characterTitle = {
	sb_yujin: "威严毅重",
};

export const rank = "b";

export const rarity = "junk";
