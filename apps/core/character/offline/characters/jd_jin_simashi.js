import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jd_jin_simashi: {
		sex: "male",
		group: "jin",
		hp: 3,
		maxHp: 4,
		skills: ["taoyin", "yimie", "jdtairan", "ruilve"],
		isZhugong: true,
		hasHiddenSkill: true,
		dieAudios: ["jin_simashi"],
		names: "司马|师",
	},
};

export const skill = {
	//九鼎-司马师
	jdtairan: {
		audio: "tairan",
		inherit: "tairan",
		trigger: {
			player: "phaseJieshuBegin",
		},
		async content(event, trigger, player) {
			const maxHp = player.maxHp;
			const hp = maxHp - player.getHp();
			if (hp > 0) {
				await player.recoverTo(maxHp);
			}
			const num = maxHp - player.countCards("h");
			if (num > 0) {
				await player.drawTo(maxHp);
			}
			player.when("phaseUseBegin").step(async () => {
				if (hp > 0) {
					await player.loseHp(hp);
				}
				if (player.countCards("h") && num > 0) {
					await player.chooseToDiscard("h", num, true);
				}
			});
		},
	},
};

export const translate = {
	jd_jin_simashi: "九鼎司马师",
	jd_jin_simashi_prefix: "九鼎",
	jdtairan: "泰然",
	jdtairan_info: "锁定技，结束阶段，你将体力回复至体力上限，并将手牌摸至体力上限。然后你的下一个出牌阶段开始时，你失去上一次以此法回复的体力值的体力，弃置X张手牌（X为你上次以此法获得的牌数）。",
};

export const characterTitle = {
	jd_jin_simashi: "桀骜睥睨",
};

export const rank = "bp";

export const rarity = "rare";
