import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ps_gaowang: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["psmiaoyu", "pschangshi"],
		dieAudios: ["shichangshi"],
	},
};

export const skill = {
	// 高望
	psmiaoyu: {
		audio: "scsmiaoyu",
		trigger: { global: "recoverEnd" },
		filter(event, player) {
			return event.player.isIn();
		},
		check(event, player) {
			return get.attitude(player, event.player) <= 0;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const { player: target } = trigger;
			player.addTempSkill(event.name + "_effect");
			player.markAuto(event.name + "_effect", [target]);
			const gainEvent = target.gain(get.cards(), "draw");
			gainEvent.giver = player;
			await gainEvent;
		},
		subSkill: {
			effect: {
				charlotte: true,
				onremove: true,
				trigger: { global: "phaseEnd" },
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					for (const target of player.getStorage(event.name)) {
						if (!target.isIn()) {
							continue;
						}
						const num = game.getGlobalHistory("everything", evt => evt.name == "psmiaoyu").length;
						player.line(target, "green");
						await target.loseHp(num);
					}
				},
			},
		},
	},
};

export const translate = {
	ps_gaowang: "蛇高望",
	ps_gaowang_prefix: "蛇",
	psmiaoyu: "妙语",
	psmiaoyu_info: "一名角色回复体力后，你可以将牌堆顶的一张牌交给其，若如此做，当前回合结束时，其失去X点体力（X为此技能本回合发动的次数）。",
};

export const characterTitle = {
	ps_gaowang: "龙凤交欢",
};

export const rank = "c";

export const rarity = "rare";
