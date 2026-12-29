import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	old_liubiao: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["oldzishou", "zongshi"],
		dieAudios: ["liubiao"],
	},
};

export const skill = {
	oldzishou: {
		audio: "zishou",
		audioname: ["re_liubiao"],
		trigger: { player: "phaseDrawBegin2" },
		check(event, player) {
			return (player.countCards("h") <= 2 && player.getDamagedHp() >= 2) || player.skipList.includes("phaseUse");
		},
		filter(event, player) {
			return !event.numFixed && player.isDamaged();
		},
		async content(event, trigger, player) {
			trigger.num += player.getDamagedHp();
			player.skip("phaseUse");
		},
		ai: {
			threaten: 1.5,
		},
	},
};

export const translate = {
	old_liubiao: "旧刘表",
	old_liubiao_prefix: "旧",
	oldzishou: "自守",
	oldzishou_info: "摸牌阶段，若你已受伤，你可令额定摸牌数+X（X为你已损失的体力值），然后跳过下一个出牌阶段。",
};

export const characterTitle = {
	old_liubiao: "跨蹈汉南",
};

export const rank = "c";
