import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jd_sb_yujin: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["sbxiayuan", "jdsbjieyue"],
		dieAudios: ["sb_yujin"],
	},
};

export const skill = {
	//九鼎-种地的
	jdsbjieyue: {
		audio: "sbjieyue",
		trigger: {
			player: "phaseJieshuBegin",
		},
		filter(event, player) {
			return game.hasPlayer(current => current !== player);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(lib.filter.notMe, get.prompt2(event.name.slice(0, -5)))
				.set("ai", target => get.attitude(get.player(), target) / Math.sqrt(Math.min(1, target.hp + target.hujia)))
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			await target.draw(2);
			await target.changeHujia(1, null, true);
			if (target.countCards("he")) {
				await target.chooseToGive(player, "he", Math.min(2, target.countCards("he")), true);
			}
		},
	},
};

export const translate = {
	jd_sb_yujin: "九鼎于禁",
	jd_sb_yujin_prefix: "九鼎",
	jdsbjieyue: "节钺",
	jdsbjieyue_info: "结束阶段，你可以令一名其他角色摸两张牌并获得1点护甲，然后其须交给你两张牌。",
};

export const characterTitle = {
	jd_sb_yujin: "威严毅重",
};

export const rank = "bp";

export const rarity = "rare";
